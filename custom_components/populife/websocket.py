"""Websocket API for the Populife panel.

The panel reads entity states the usual way and runs commands through the entities' actions,
which check access themselves. Credential management uses admin-only websocket commands
so the panel never publishes credentials to entity states or the service-call event bus.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Final

import probatio

from homeassistant.auth.permissions.const import POLICY_CONTROL, POLICY_READ
from homeassistant.components.websocket_api import async_register_command
from homeassistant.components.websocket_api.const import ERR_NOT_FOUND
from homeassistant.components.websocket_api.decorators import async_response, websocket_command
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry as ar,
    config_validation as cv,
    device_registry as dr,
    entity_registry as er,
)

from .access import user_may_operate
from .connectivity import async_connectivity
from .const import CONF_LOCATION, DOMAIN
from .passcodes import generate

if TYPE_CHECKING:
    from homeassistant.components.websocket_api.connection import ActiveConnection

    from .coordinator import PopulifeConfigEntry

# (platform, unique-id key) of every entity the panel shows, by the name it uses for it.
PANEL_ENTITIES: Final = {
    "lock": ("lock", "lock"),
    "battery": ("sensor", "battery"),
    "signal": ("sensor", "rssi"),
    "clock_drift": ("sensor", "clock_drift"),
    "last_unlock": ("sensor", "last_unlock"),
    "last_unlock_method": ("sensor", "last_unlock_method"),
    "last_unlocked_by": ("sensor", "last_unlock_user"),
    "fingerprints": ("sensor", "fingerprints"),
    "passcodes": ("sensor", "passcodes"),
    "operation": ("event", "operation"),
    "refresh": ("button", "refresh"),
    "sync_clock": ("button", "sync_time"),
    "auto_lock": ("number", "auto_lock_delay"),
    "lock_sound": ("switch", "lock_sound"),
    "volume": ("select", "lock_volume"),
}
ERR_NOT_ALLOWED: Final = "not_allowed"


@callback
def async_setup(hass: HomeAssistant) -> None:
    """Register the panel's websocket commands."""
    async_register_command(hass, ws_safes)
    async_register_command(hass, ws_connectivity)
    async_register_command(hass, ws_health)
    async_register_command(hass, ws_accessible_safes)
    async_register_command(hass, ws_passcodes)
    async_register_command(hass, ws_generate)
    async_register_command(hass, ws_add_passcode)
    async_register_command(hass, ws_delete_passcode)


def _loaded_entries(hass: HomeAssistant) -> list[PopulifeConfigEntry]:
    return [
        entry
        for entry in hass.config_entries.async_loaded_entries(DOMAIN)
        if getattr(entry, "runtime_data", None) is not None
    ]


def _entities_for(hass: HomeAssistant, entry: PopulifeConfigEntry) -> dict[str, str]:
    registry = er.async_get(hass)
    return {
        name: entity_id
        for name, (platform, key) in PANEL_ENTITIES.items()
        if (
            entity_id := registry.async_get_entity_id(
                platform, DOMAIN, f"{entry.runtime_data.address}_{key}"
            )
        )
    }


def _location_for(
    hass: HomeAssistant, entry: PopulifeConfigEntry, lock: str | None
) -> dict[str, str | None]:
    """Use the HA lock's explicit area first, then the device's area."""
    registered = er.async_get(hass).async_get(lock) if lock else None
    device = dr.async_get(hass).async_get_device_by_connection(
        (dr.CONNECTION_BLUETOOTH, entry.runtime_data.address), entry.entry_id
    )
    area_id = (registered.area_id if registered else None) or (device.area_id if device else None)
    area = ar.async_get(hass).async_get_area(area_id) if area_id else None
    return {
        "location": entry.options.get(CONF_LOCATION) or None,
        "area": area.name if area else None,
    }


@websocket_command({probatio.Required("type"): f"{DOMAIN}/safes"})
@callback
def ws_safes(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """List all safes and management data for HA administrators."""
    if not _is_admin(connection, msg):
        return
    safes = []
    for entry in _loaded_entries(hass):
        coordinator = entry.runtime_data
        entities = _entities_for(hass, entry)
        safes.append(
            {
                "entry_id": entry.entry_id,
                "title": entry.title,
                "address": coordinator.address,
                "admin_key": coordinator.has_admin,
                "can_operate": True,
                "entities": entities,
                **_location_for(hass, entry, entities.get("lock")),
            }
        )
    connection.send_result(msg["id"], {"safes": safes})


@websocket_command({probatio.Required("type"): f"{DOMAIN}/connectivity"})
@callback
def ws_connectivity(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Show registered Bluetooth routes to safes without sending any BLE requests."""
    if not _is_admin(connection, msg):
        return
    safes = []
    for entry in _loaded_entries(hass):
        coordinator = entry.runtime_data
        entities = _entities_for(hass, entry)
        safes.append(
            {
                "entry_id": entry.entry_id,
                "title": entry.title,
                "address": coordinator.address,
                "last_ble_contact": coordinator.last_ble_contact,
                **_location_for(hass, entry, entities.get("lock")),
            }
        )
    connection.send_result(msg["id"], async_connectivity(hass, safes))


@websocket_command({probatio.Required("type"): f"{DOMAIN}/health"})
@callback
def ws_health(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Show local structured operation history and current safe health to admins."""
    if not _is_admin(connection, msg):
        return
    safes = []
    for entry in _loaded_entries(hass):
        coordinator = entry.runtime_data
        entities = _entities_for(hass, entry)
        safes.append(
            {
                "entry_id": entry.entry_id,
                "title": entry.title,
                "available": coordinator.available,
                "battery": coordinator.state.battery,
                "reported": (
                    coordinator.state.lock_state.name.lower()
                    if coordinator.state.lock_state is not None
                    else None
                ),
                "last_ble_contact": coordinator.last_ble_contact,
                "records": coordinator.health.rows(),
                **_location_for(hass, entry, entities.get("lock")),
            }
        )
    connection.send_result(msg["id"], {"safes": safes})


@websocket_command({probatio.Required("type"): f"{DOMAIN}/accessible_safes"})
@callback
def ws_accessible_safes(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """List only assigned safes, with no credentials or management entity IDs."""
    user = connection.user
    safes = []
    for entry in _loaded_entries(hass):
        if not user_may_operate(entry, user) or user is None:
            continue
        entities = _entities_for(hass, entry)
        lock = entities.get("lock")
        if lock is None or not user.permissions.check_entity(lock, POLICY_READ):
            continue
        safes.append(
            {
                "entry_id": entry.entry_id,
                "title": entry.title,
                "can_operate": user.permissions.check_entity(lock, POLICY_CONTROL),
                "entities": {
                    key: entity_id
                    for key, entity_id in entities.items()
                    if key in ("lock", "battery", "signal")
                    and user.permissions.check_entity(entity_id, POLICY_READ)
                },
                **_location_for(hass, entry, lock),
            }
        )
    connection.send_result(msg["id"], {"safes": safes})


def _is_admin(connection: ActiveConnection, msg: dict[str, Any]) -> bool:
    """Allow only active HA admins, before revealing whether an entry exists."""
    user = connection.user
    if user is not None and user.is_active and user.is_admin:
        return True
    connection.send_error(msg["id"], ERR_NOT_ALLOWED, "Administrator access required")
    return False


def _entry_for(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> PopulifeConfigEntry | None:
    """Return the requested safe's entry, or send an error and return None."""
    if not _is_admin(connection, msg):
        return None
    entry = next((e for e in _loaded_entries(hass) if e.entry_id == msg["entry_id"]), None)
    if entry is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "No such safe")
        return None
    return entry


@websocket_command(
    {probatio.Required("type"): f"{DOMAIN}/passcodes", probatio.Required("entry_id"): str}
)
@callback
def ws_passcodes(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Return the full passcode list and fingerprint slots, for administrators."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    coordinator = entry.runtime_data
    connection.send_result(
        msg["id"],
        {
            "passcodes": coordinator.passcode_overview(),
            "fingerprints": coordinator.details.fingerprints,
        },
    )


@websocket_command(
    {probatio.Required("type"): f"{DOMAIN}/generate", probatio.Required("entry_id"): str}
)
@callback
def ws_generate(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Return a random 6-digit code that clashes with no known code."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"code": generate(entry.runtime_data.known_codes())})


# Credentials sent by the admin panel bypass HA service-call events. Keep service
# actions for existing trusted automations, but the panel never uses them for PINs.
@websocket_command(
    {
        probatio.Required("type"): f"{DOMAIN}/add_passcode",
        probatio.Required("entry_id"): str,
        probatio.Required("code"): cv.matches_regex(r"^[0-9]{4,9}$"),
        probatio.Optional("name"): cv.string,
        probatio.Optional("start"): cv.datetime,
        probatio.Optional("end"): cv.datetime,
    }
)
@async_response
async def ws_add_passcode(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Create a credential directly without placing its digits on the event bus."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    await entry.runtime_data.async_add_passcode(
        msg["code"], msg.get("start"), msg.get("end"), msg.get("name")
    )
    connection.send_result(msg["id"])


@websocket_command(
    {
        probatio.Required("type"): f"{DOMAIN}/delete_passcode",
        probatio.Required("entry_id"): str,
        probatio.Required("code"): cv.matches_regex(r"^[0-9]{4,9}$"),
    }
)
@async_response
async def ws_delete_passcode(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remove a credential without a service-call event."""
    if (entry := _entry_for(hass, connection, msg)) is None:
        return
    await entry.runtime_data.async_delete_passcode(msg["code"])
    connection.send_result(msg["id"])
