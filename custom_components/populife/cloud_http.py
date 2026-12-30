"""Provide a compatible HTTP client on both generations of Home Assistant."""

from __future__ import annotations

import httpcore2  # noqa: F401 - preload the lazy HTTP transport before the event loop
import httpx2

from homeassistant.const import EVENT_HOMEASSISTANT_CLOSE
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.httpx_client import get_async_client
from homeassistant.util.hass_dict import HassKey
from homeassistant.util.ssl import get_default_context

_DATA_CLIENT: HassKey[httpx2.AsyncClient] = HassKey("populife_httpx2_client")


@callback
def async_get_cloud_http_client(hass: HomeAssistant) -> httpx2.AsyncClient:
    """Borrow HA's httpx2 client, or manage one shared fallback on HA 2026.10."""
    shared: object = get_async_client(hass)
    if isinstance(shared, httpx2.AsyncClient):
        return shared

    if (client := hass.data.get(_DATA_CLIENT)) is None:
        # HA's SSL context is prewarmed; do not read certificates on the loop.
        client = httpx2.AsyncClient(
            verify=get_default_context(),
            timeout=35.0,
            limits=httpx2.Limits(keepalive_expiry=15),
        )
        hass.data[_DATA_CLIENT] = client

        async def _async_close_client(event: object) -> None:
            hass.data.pop(_DATA_CLIENT, None)
            await client.aclose()

        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_CLOSE, _async_close_client)
    return client
