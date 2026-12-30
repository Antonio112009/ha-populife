"""Regression tests for the HTTP client on old and new Home Assistant versions."""

from unittest.mock import patch

import httpx2

from homeassistant.const import EVENT_HOMEASSISTANT_CLOSE
from homeassistant.core import HomeAssistant

from custom_components.populife.cloud_http import async_get_cloud_http_client


async def test_borrow_home_assistant_httpx2(hass: HomeAssistant) -> None:
    """A compatible HA client is never replaced or closed by the integration."""
    async with httpx2.AsyncClient(
        transport=httpx2.MockTransport(lambda _request: httpx2.Response(200))
    ) as shared:
        with patch(
            "custom_components.populife.cloud_http.get_async_client",
            return_value=shared,
        ):
            assert async_get_cloud_http_client(hass) is shared
            assert async_get_cloud_http_client(hass) is shared
            assert not shared.is_closed


async def test_old_home_assistant_client_fallback(hass: HomeAssistant) -> None:
    """An incompatible client is not passed to the SDK; fallback is closed on HA shutdown."""
    with (
        patch(
            "custom_components.populife.cloud_http.get_async_client",
            return_value=object(),
        ),
        patch.object(type(hass.bus), "async_listen_once") as listen,
    ):
        client = async_get_cloud_http_client(hass)
        try:
            assert isinstance(client, httpx2.AsyncClient)
            assert async_get_cloud_http_client(hass) is client
            listen.assert_called_once()
            event, close = listen.call_args.args
            assert event == EVENT_HOMEASSISTANT_CLOSE
            assert not client.is_closed
            await close(None)
            assert client.is_closed
        finally:
            if not client.is_closed:
                await client.aclose()
