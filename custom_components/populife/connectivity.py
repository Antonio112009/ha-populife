"""Read-only Bluetooth topology for configured safes, using HA-owned scanners."""

from __future__ import annotations

from typing import Any

from homeassistant.components import bluetooth
from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util


@callback
def async_connectivity(hass: HomeAssistant, safes: list[dict[str, Any]]) -> dict[str, Any]:
    """Snapshot registered adapters, cached sightings and reported slot allocations.

    HA owns route selection. An advertisement source is not an established connection;
    allocations are optional adapter reports, not proof an operation reached the bolt.
    Never send the list of unrelated addresses held by an adapter.
    """
    scanners = bluetooth.async_current_scanners(hass)
    known = {safe["address"].upper() for safe in safes}
    adapters = []
    visible_sources = {scanner.source for scanner in scanners}
    connectable_sources = {scanner.source for scanner in scanners if scanner.connectable}
    allocated: dict[str, list[str]] = {}
    for scanner in scanners:
        slots = scanner.get_allocations()
        if slots is not None:
            for address in set(slots.allocated):
                if address.upper() in known:
                    allocated.setdefault(address.upper(), []).append(scanner.source)
        adapters.append(
            {
                "source": scanner.source,
                "name": scanner.name,
                "kind": scanner.details.scanner_type.value,
                "connectable": scanner.connectable,
                "scanning": scanner.scanning,
                "slots": (
                    {"total": slots.slots, "free": slots.free} if slots is not None else None
                ),
            }
        )

    for safe in safes:
        address = safe["address"]
        sightings = bluetooth.async_scanner_devices_by_address(hass, address, connectable=False)
        by_source = {
            sighting.scanner.source: {
                "source": sighting.scanner.source,
                "rssi": sighting.advertisement.rssi,
            }
            for sighting in sightings
            if sighting.scanner.source in visible_sources
        }
        preferred = bluetooth.async_last_service_info(hass, address, connectable=True)
        # A cached preferred advertisement may outlive a removed scanner.
        safe["sightings"] = sorted(by_source.values(), key=lambda row: row["source"])
        safe["preferred_source"] = (
            preferred.source
            if preferred is not None
            and preferred.source in by_source
            and preferred.source in connectable_sources
            else None
        )
        safe["allocated_sources"] = sorted(set(allocated.get(address.upper(), [])))
        safe["reachable"] = bool(connectable_sources.intersection(by_source)) and (
            bluetooth.async_address_present(hass, address, connectable=True)
        )

    return {
        "updated_at": dt_util.utcnow().isoformat(),
        "adapters": sorted(adapters, key=lambda adapter: (adapter["name"], adapter["source"])),
        "safes": safes,
    }
