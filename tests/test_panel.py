"""Tests for the sidebar panel: its websocket API, its JavaScript and its registration."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

from habluetooth import BaseHaRemoteScanner
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    MockUser,
    async_capture_events,
)
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator, WebSocketGenerator

from homeassistant.auth.const import GROUP_ID_USER
from homeassistant.auth.models import User
from homeassistant.components import bluetooth
from homeassistant.const import CONF_ADDRESS, EVENT_CALL_SERVICE
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import area_registry as ar, device_registry as dr

from custom_components.populife.const import CONF_ALLOWED_USERS, CONF_KEY, CONF_LOCATION, DOMAIN
from custom_components.populife.panel import ACCESS_URL_PATH, DATA_PANEL, PANEL_URL_PATH

from . import ADDRESS, inject, make_key, service_info


@pytest.fixture
async def household_user(hass: HomeAssistant, hass_owner_user: MockUser) -> User:
    """A regular, non-admin user (created after the owner, who is an admin)."""
    return await hass.auth.async_create_user("Guest", group_ids=[GROUP_ID_USER])


async def _setup(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    inject(hass, service_info())
    await hass.async_block_till_done()


async def _ws(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    message: dict[str, Any],
    user: User | None = None,
) -> dict[str, Any]:
    token = None
    if user is not None:
        refresh = await hass.auth.async_create_refresh_token(user, "https://example.com/app")
        token = hass.auth.async_create_access_token(refresh)
    client = await hass_ws_client(hass, access_token=token) if token else await hass_ws_client(hass)
    await client.send_json_auto_id(message)
    return await client.receive_json()


async def test_safes_lists_entities_and_access(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    household_user: User,
    config_entry: MockConfigEntry,
) -> None:
    """The panel gets each safe's entities, and whether the caller may operate it."""
    await _setup(hass, config_entry)
    result = await _ws(hass, hass_ws_client, {"type": "populife/safes"})
    assert result["success"]
    (safe,) = result["result"]["safes"]
    assert safe["entry_id"] == config_entry.entry_id
    assert safe["admin_key"] is True
    assert safe["can_operate"] is True
    assert safe["entities"]["lock"] == "lock.office_safe"
    assert safe["entities"]["operation"] == "event.office_safe_operation"
    assert safe["entities"]["sync_clock"] == "button.office_safe_sync_clock"
    # The volume select only exists on safes with a speaker.
    assert "volume" not in safe["entities"]

    result = await _ws(hass, hass_ws_client, {"type": "populife/safes"}, household_user)
    assert result["error"]["code"] == "not_allowed"


async def test_passcodes_only_for_those_allowed(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    household_user: User,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
) -> None:
    """Full codes reach admins only, never allowed operators."""
    await _setup(hass, config_entry)
    await config_entry.runtime_data.async_add_passcode("482916", None, None, "Mama")
    message = {"type": "populife/passcodes", "entry_id": config_entry.entry_id}

    result = await _ws(hass, hass_ws_client, message)
    assert result["result"]["passcodes"][0]["code"] == "482916"
    assert result["result"]["fingerprints"] == []

    result = await _ws(hass, hass_ws_client, message, household_user)
    assert not result["success"]
    assert result["error"]["code"] == "not_allowed"

    hass.config_entries.async_update_entry(
        config_entry, options={CONF_ALLOWED_USERS: [household_user.id]}
    )
    result = await _ws(hass, hass_ws_client, message, household_user)
    assert result["error"]["code"] == "not_allowed"


async def test_unknown_safe(
    hass: HomeAssistant, hass_ws_client: WebSocketGenerator, config_entry: MockConfigEntry
) -> None:
    """Asking for a safe that isn't loaded is an error."""
    await _setup(hass, config_entry)
    result = await _ws(hass, hass_ws_client, {"type": "populife/passcodes", "entry_id": "nope"})
    assert result["error"]["code"] == "not_found"


async def test_generate(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    household_user: User,
    config_entry: MockConfigEntry,
) -> None:
    """Generated codes have 6 digits and are only handed to those allowed."""
    await _setup(hass, config_entry)
    message = {"type": "populife/generate", "entry_id": config_entry.entry_id}
    result = await _ws(hass, hass_ws_client, message)
    code = result["result"]["code"]
    assert len(code) == 6
    assert code.isdigit()
    result = await _ws(hass, hass_ws_client, message, household_user)
    assert result["error"]["code"] == "not_allowed"


async def test_serves_the_panel_script(
    hass: HomeAssistant, hass_client: ClientSessionGenerator, config_entry: MockConfigEntry
) -> None:
    """Home Assistant serves the built panel from the integration."""
    await _setup(hass, config_entry)
    client = await hass_client()
    response = await client.get(f"/{DOMAIN}_static/populife-panel.js")
    assert response.status == 200
    assert "populife-panel" in await response.text()


async def test_panel_added_and_removed(hass: HomeAssistant, config_entry: MockConfigEntry) -> None:
    """With the frontend running, the panel appears with the first safe and goes with the last."""
    hass.config.components.add("frontend")
    with (
        patch(
            "homeassistant.components.panel_custom.async_register_panel", AsyncMock()
        ) as register,
        patch("homeassistant.components.frontend.async_remove_panel") as remove,
    ):
        await _setup(hass, config_entry)
        assert register.await_count == 2
        kwargs = register.await_args_list[0].kwargs
        member = register.await_args_list[1].kwargs
        assert member["frontend_url_path"] == ACCESS_URL_PATH
        assert member["require_admin"] is False
        assert member["webcomponent_name"] == "populife-access-panel"
        assert kwargs["frontend_url_path"] == PANEL_URL_PATH
        assert kwargs["webcomponent_name"] == "populife-panel"
        assert kwargs["require_admin"] is True
        assert kwargs["module_url"].startswith(f"/{DOMAIN}_static/populife-panel.js?v=")
        assert hass.data[DATA_PANEL] is True

        # A reload doesn't register it twice.
        assert await hass.config_entries.async_unload(config_entry.entry_id)
        assert [call.args for call in remove.call_args_list] == [
            (hass, PANEL_URL_PATH),
            (hass, ACCESS_URL_PATH),
        ]
        assert DATA_PANEL not in hass.data


async def test_no_panel_without_frontend(
    hass: HomeAssistant, config_entry: MockConfigEntry
) -> None:
    """Without Home Assistant's frontend (as in these tests) no panel is registered."""
    with patch("homeassistant.components.panel_custom.async_register_panel") as register:
        await _setup(hass, config_entry)
        assert await hass.config_entries.async_unload(config_entry.entry_id)
    register.assert_not_called()


@pytest.mark.parametrize("allowed", [False, True])
async def test_management_websocket_denies_non_admin(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    household_user: User,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
    *,
    allowed: bool,
) -> None:
    await _setup(hass, config_entry)
    if allowed:
        hass.config_entries.async_update_entry(
            config_entry, options={CONF_ALLOWED_USERS: [household_user.id]}
        )
    for command, fields in (
        ("safes", {}),
        ("passcodes", {"entry_id": config_entry.entry_id}),
        ("generate", {"entry_id": config_entry.entry_id}),
        ("add_passcode", {"entry_id": config_entry.entry_id, "code": "482916"}),
        ("delete_passcode", {"entry_id": config_entry.entry_id, "code": "482916"}),
    ):
        result = await _ws(
            hass, hass_ws_client, {"type": f"populife/{command}", **fields}, household_user
        )
        assert result["error"]["code"] == "not_allowed"
    mock_client.connect.assert_not_awaited()


async def test_admin_websocket_mutations_do_not_emit_service_calls(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
) -> None:
    await _setup(hass, config_entry)
    events = async_capture_events(hass, EVENT_CALL_SERVICE)
    data = {"entry_id": config_entry.entry_id, "code": "482916"}
    result = await _ws(
        hass, hass_ws_client, {"type": "populife/add_passcode", **data, "name": "Guest"}
    )
    assert result["success"], result
    mock_client.add_passcode.assert_awaited_once_with("482916")
    assert config_entry.runtime_data.passcode_overview()[0]["name"] == "Guest"
    assert "482916" not in str(hass.states.async_all())
    assert "482916" not in str(events)
    result = await _ws(hass, hass_ws_client, {"type": "populife/delete_passcode", **data})
    assert result["success"], result
    mock_client.delete_passcode.assert_awaited_once_with("482916")
    assert config_entry.runtime_data.passcode_overview() == []
    assert "482916" not in str(events)


async def test_invalid_code_websocket(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
) -> None:
    await _setup(hass, config_entry)
    result = await _ws(
        hass,
        hass_ws_client,
        {
            "type": "populife/add_passcode",
            "entry_id": config_entry.entry_id,
            "code": "\uff11\uff12\uff13\uff14",
        },
    )
    assert not result["success"]
    mock_client.connect.assert_not_awaited()


async def test_multi_safe_assignment_and_areas(  # noqa: PLR0915
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    household_user: User,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
) -> None:
    """Per-entry assignments are enforced in the member API and lock actions."""
    second_address = "AA:BB:CC:DD:EE:01"
    key = make_key(admin=True, address=second_address)
    key.lockAlias = "Archive safe"
    second = MockConfigEntry(
        domain=DOMAIN,
        unique_id=second_address,
        title="Archive safe",
        data={CONF_ADDRESS: second_address, CONF_KEY: key.to_dict()},
        options={CONF_LOCATION: "Office"},
    )
    second.add_to_hass(hass)
    hass.config_entries.async_update_entry(
        config_entry,
        options={
            CONF_ALLOWED_USERS: [household_user.id],
            CONF_LOCATION: "Hague House",
        },
    )
    await _setup(hass, config_entry)
    await hass.async_block_till_done()
    inject(hass, service_info(address=second_address))
    await hass.async_block_till_done()
    areas = ar.async_get(hass)
    studio = areas.async_create("Studio A")
    archive = areas.async_create("Archive")
    devices = dr.async_get(hass)
    for address, area, entry in [
        (ADDRESS, studio, config_entry),
        (second_address, archive, second),
    ]:
        device = devices.async_get_device_by_connection(
            (dr.CONNECTION_BLUETOOTH, address), entry.entry_id
        )
        assert device is not None
        devices.async_update_device(device.id, area_id=area.id)

    admin = await _ws(hass, hass_ws_client, {"type": "populife/safes"})
    assert len(admin["result"]["safes"]) == 2
    assert {(s["location"], s["area"]) for s in admin["result"]["safes"]} == {
        ("Hague House", "Studio A"),
        ("Office", "Archive"),
    }
    result = await _ws(hass, hass_ws_client, {"type": "populife/accessible_safes"}, household_user)
    assert result["success"]
    (safe,) = result["result"]["safes"]
    assert safe["entry_id"] == config_entry.entry_id
    assert safe["location"] == "Hague House"
    assert safe["area"] == "Studio A"
    assert safe["can_operate"]
    assert set(safe["entities"]) <= {"lock", "battery", "signal"}
    assert "address" not in safe
    assert "admin_key" not in safe
    assert second.entry_id not in str(result)
    await hass.services.async_call(
        "lock",
        "unlock",
        {"entity_id": safe["entities"]["lock"]},
        context=Context(user_id=household_user.id),
        blocking=True,
    )
    mock_client.unlock.assert_awaited_once()
    other = next(s for s in admin["result"]["safes"] if s["entry_id"] == second.entry_id)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            "lock",
            "unlock",
            {"entity_id": other["entities"]["lock"]},
            context=Context(user_id=household_user.id),
            blocking=True,
        )
    mock_client.unlock.assert_awaited_once()
    # Revoke while the web page could still be displaying the old list.
    hass.config_entries.async_update_entry(config_entry, options={CONF_LOCATION: "Hague House"})
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            "lock",
            "unlock",
            {"entity_id": safe["entities"]["lock"]},
            context=Context(user_id=household_user.id),
            blocking=True,
        )
    mock_client.unlock.assert_awaited_once()
    denied = await _ws(hass, hass_ws_client, {"type": "populife/accessible_safes"}, household_user)
    assert denied["result"]["safes"] == []

    # Move both safes to the same site AND Area and assign them to the same member.
    # Site/Area metadata never merges devices or shares authorization implicitly.
    hass.config_entries.async_update_entry(
        config_entry,
        options={CONF_LOCATION: "Hague House", CONF_ALLOWED_USERS: [household_user.id]},
    )
    hass.config_entries.async_update_entry(
        second, options={CONF_LOCATION: "Hague House", CONF_ALLOWED_USERS: [household_user.id]}
    )
    archive_device = devices.async_get_device_by_connection(
        (dr.CONNECTION_BLUETOOTH, second_address), second.entry_id
    )
    assert archive_device is not None
    devices.async_update_device(archive_device.id, area_id=studio.id)
    both = await _ws(hass, hass_ws_client, {"type": "populife/accessible_safes"}, household_user)
    safes = both["result"]["safes"]
    assert len(safes) == 2
    assert {(s["location"], s["area"]) for s in safes} == {("Hague House", "Studio A")}
    assert {s["entry_id"] for s in safes} == {config_entry.entry_id, second.entry_id}
    assert len({s["entities"]["lock"] for s in safes}) == 2


async def test_connectivity_topology(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
) -> None:
    """Multiple scanners see a safe; slot data and cached ads are separate, no BLE I/O."""
    await _setup(hass, config_entry)
    unrelated = "AA:BB:CC:DD:EE:09"
    local = SimpleNamespace(
        source="local",
        name="HA Bluetooth",
        connectable=True,
        scanning=True,
        details=SimpleNamespace(scanner_type=SimpleNamespace(value="uart")),
        get_allocations=lambda: None,
    )
    proxy = SimpleNamespace(
        source="proxy",
        name="Upstairs ESP32",
        connectable=True,
        scanning=False,
        details=SimpleNamespace(scanner_type=SimpleNamespace(value="remote")),
        get_allocations=lambda: SimpleNamespace(
            slots=3, free=1, allocated=[ADDRESS.lower(), unrelated]
        ),
    )
    passive = SimpleNamespace(
        source="passive",
        name="Advertisement-only",
        connectable=False,
        scanning=True,
        details=SimpleNamespace(scanner_type=SimpleNamespace(value="remote")),
        get_allocations=lambda: None,
    )
    removed = SimpleNamespace(source="removed")

    def sighting(scanner, rssi):
        return SimpleNamespace(scanner=scanner, advertisement=SimpleNamespace(rssi=rssi))

    with (
        patch(
            "homeassistant.components.bluetooth.async_current_scanners",
            return_value=[local, proxy, passive],
        ),
        patch(
            "homeassistant.components.bluetooth.async_scanner_devices_by_address",
            return_value=[
                sighting(local, -80),
                sighting(proxy, -48),
                sighting(removed, -30),
            ],
        ) as by_address,
        patch(
            "homeassistant.components.bluetooth.async_last_service_info",
            return_value=SimpleNamespace(source="local"),
        ),
        patch("homeassistant.components.bluetooth.async_address_present", return_value=True),
    ):
        result = await _ws(hass, hass_ws_client, {"type": "populife/connectivity"})
    assert result["success"]
    data = result["result"]
    assert len(data["adapters"]) == 3
    assert data["safes"][0]["preferred_source"] == "local"
    assert data["safes"][0]["allocated_sources"] == ["proxy"]
    assert data["safes"][0]["sightings"] == [
        {"source": "local", "rssi": -80},
        {"source": "proxy", "rssi": -48},
    ]
    assert data["safes"][0]["last_ble_contact"] is None
    assert unrelated not in str(data)
    assert "adminPs" not in str(data)
    by_address.assert_called_once_with(hass, ADDRESS, connectable=False)
    mock_client.connect.assert_not_awaited()


async def test_connectivity_removed_proxy(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    config_entry: MockConfigEntry,
) -> None:
    """A removed proxy must not be shown as a current route, even with cached HA data."""
    await _setup(hass, config_entry)
    with (
        patch("homeassistant.components.bluetooth.async_current_scanners", return_value=[]),
        patch(
            "homeassistant.components.bluetooth.async_scanner_devices_by_address", return_value=[]
        ),
        patch(
            "homeassistant.components.bluetooth.async_last_service_info",
            return_value=SimpleNamespace(source="old-proxy"),
        ),
        patch("homeassistant.components.bluetooth.async_address_present", return_value=False),
    ):
        result = await _ws(hass, hass_ws_client, {"type": "populife/connectivity"})
    assert result["success"]
    assert result["result"]["adapters"] == []
    safe = result["result"]["safes"][0]
    assert not safe["reachable"]
    assert safe["preferred_source"] is None
    assert safe["allocated_sources"] == []


async def test_connectivity_denied_before_scanner_lookup(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    config_entry: MockConfigEntry,
    household_user: User,
) -> None:
    await _setup(hass, config_entry)
    with patch("homeassistant.components.bluetooth.async_current_scanners") as scanners:
        result = await _ws(hass, hass_ws_client, {"type": "populife/connectivity"}, household_user)
    assert result["error"]["code"] == "not_allowed"
    scanners.assert_not_called()


async def test_connectivity_ha_manager_and_last_contact(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
) -> None:
    """Use HA's real remote scanner class and manager, not patched topology functions."""
    await _setup(hass, config_entry)
    scanner = BaseHaRemoteScanner("proxy", "upstairs-proxy", connectable=True)
    stop = scanner.async_setup()
    unregister = bluetooth.async_register_scanner(hass, scanner)
    try:
        info = service_info()
        scanner._async_on_advertisement(
            info.address,
            info.rssi,
            info.name,
            info.service_uuids,
            info.service_data,
            info.manufacturer_data,
            info.tx_power,
            {},
            info.time,
        )
        result = await _ws(hass, hass_ws_client, {"type": "populife/connectivity"})
        assert result["success"]
        safe = result["result"]["safes"][0]
        assert safe["reachable"]
        assert safe["sightings"] == [{"source": "proxy", "rssi": info.rssi}]
        assert safe["last_ble_contact"] is None
        await config_entry.runtime_data._async_get_client()
        after = await _ws(hass, hass_ws_client, {"type": "populife/connectivity"})
        assert after["result"]["safes"][0]["last_ble_contact"]
        mock_client.connect.assert_awaited_once()
    finally:
        unregister()
        stop()


async def test_health_is_admin_only_and_persists(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    household_user: User,
    config_entry: MockConfigEntry,
    mock_client: MagicMock,
) -> None:
    """Only administrators get health records, including after reload."""
    await _setup(hass, config_entry)
    hass.config_entries.async_update_entry(
        config_entry, options={CONF_ALLOWED_USERS: [household_user.id]}
    )
    coordinator = config_entry.runtime_data
    coordinator.health.record(
        "unlock",
        "verify",
        "failed",
        reason="state_mismatch",
        expected="unlocked",
        reported="locked",
    )
    denied = await _ws(hass, hass_ws_client, {"type": "populife/health"}, household_user)
    assert denied["error"]["code"] == "not_allowed"
    result = await _ws(hass, hass_ws_client, {"type": "populife/health"})
    assert result["success"]
    assert result["result"]["safes"][0]["records"][0]["reason"] == "state_mismatch"
    assert "passcode" not in str(result)
    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    result = await _ws(hass, hass_ws_client, {"type": "populife/health"})
    assert result["result"]["safes"][0]["records"][0]["reported"] == "locked"
    mock_client.connect.assert_not_awaited()
