"""Passcode management and credential privacy regression tests."""

from __future__ import annotations

import datetime as dt
from unittest.mock import MagicMock

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from ttlock_ble import KeyboardPwdType, LogOperate, PasscodeEntry

from homeassistant.components import persistent_notification
from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er

from custom_components.populife.const import CONF_SHOW_PASSCODES, DOMAIN
from custom_components.populife.passcodes import conflicts, generate

from . import ADDRESS, inject, service_info
from .test_event import log_entry

PASSCODES = "sensor.office_safe_passcodes"
LAST_USER = "sensor.office_safe_last_unlocked_by"


async def _setup(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    inject(hass, service_info())
    await hass.async_block_till_done()


async def test_add_permanent_named_code(
    hass: HomeAssistant, config_entry: MockConfigEntry, mock_client: MagicMock
) -> None:
    await _setup(hass, config_entry)
    coordinator = config_entry.runtime_data
    await coordinator.async_add_passcode("482916", None, None, "Mama")
    await hass.async_block_till_done()
    mock_client.add_passcode.assert_awaited_once_with("482916")
    mock_client.sync_time.assert_not_awaited()
    assert coordinator.passcode_overview()[0]["name"] == "Mama"
    assert hass.states.get(PASSCODES).state == "1"
    assert "passcodes" not in hass.states.get(PASSCODES).attributes
    assert "482916" not in str(hass.states.async_all())


async def test_add_temporary_code_syncs_clock(
    hass: HomeAssistant, config_entry: MockConfigEntry, mock_client: MagicMock
) -> None:
    await hass.config.async_set_time_zone("Europe/London")
    await _setup(hass, config_entry)
    coordinator = config_entry.runtime_data
    start = dt.datetime(2026, 11, 7, 9, tzinfo=dt.UTC)
    end = dt.datetime(2026, 11, 9, 20, tzinfo=dt.UTC)
    await coordinator.async_add_passcode("7319", start, end, "Guest")
    mock_client.sync_time.assert_awaited_once()
    mock_client.add_passcode.assert_awaited_once_with(
        "7319", pwd_type=KeyboardPwdType.PERIOD, start_date="2611070900", end_date="2611092000"
    )
    row = coordinator.passcode_overview()[0]
    assert (row["name"], row["type"]) == ("Guest", "timed")
    assert row["end"].startswith("2026-11-09T20:00:00")


async def test_credential_validation(
    hass: HomeAssistant, config_entry: MockConfigEntry, mock_client: MagicMock
) -> None:
    await _setup(hass, config_entry)
    coordinator = config_entry.runtime_data
    await coordinator.passcodes.async_add("1234", "Kid", None, None)
    with pytest.raises(ServiceValidationError, match="clashes") as error:
        await coordinator.async_add_passcode("12345", None, None)
    assert "12345" not in str(error.value)
    for invalid in ("12", "\uff11\uff12\uff13\uff14"):
        with pytest.raises(ServiceValidationError, match="4 to 9 digits"):
            await coordinator.async_add_passcode(invalid, None, None)
    mock_client.add_passcode.assert_not_awaited()


async def test_delete_and_clear(
    hass: HomeAssistant, config_entry: MockConfigEntry, mock_client: MagicMock
) -> None:
    await _setup(hass, config_entry)
    coordinator = config_entry.runtime_data
    await coordinator.async_add_passcode("482916", None, None, "Mama")
    await coordinator.async_add_passcode("7319", None, None)
    await coordinator.async_delete_passcode("482916")
    mock_client.delete_passcode.assert_awaited_once_with("482916")
    assert coordinator.passcodes.name("482916") is None
    await coordinator.async_clear_passcodes()
    assert coordinator.passcode_overview() == []


async def test_legacy_console_removed(hass: HomeAssistant, config_entry: MockConfigEntry) -> None:
    registry = er.async_get(hass)
    old = registry.async_get_or_create(
        "text",
        DOMAIN,
        f"{ADDRESS}_passcode_code",
        config_entry=config_entry,
        suggested_object_id="legacy_secret",
    )
    hass.config_entries.async_update_entry(config_entry, options={CONF_SHOW_PASSCODES: True})
    persistent_notification.async_create(
        hass, "Legacy code", notification_id=f"{DOMAIN}_{config_entry.entry_id}_passcode"
    )
    await _setup(hass, config_entry)
    assert registry.async_get(old.entity_id) is None
    assert hass.states.get(old.entity_id) is None
    assert CONF_SHOW_PASSCODES not in config_entry.options
    assert hass.states.get("text.office_safe_passcode") is None
    assert (
        f"{DOMAIN}_{config_entry.entry_id}_passcode"
        not in persistent_notification._async_get_or_create_notifications(hass)
    )


async def test_names_survive_restart_and_merge_with_safe(
    hass: HomeAssistant, config_entry: MockConfigEntry, mock_client: MagicMock
) -> None:
    """Names are stored, and the list merges them with what the safe reports."""
    await _setup(hass, config_entry)
    await config_entry.runtime_data.async_add_passcode("482916", None, None, "Mama")
    assert await hass.config_entries.async_reload(config_entry.entry_id)
    await hass.async_block_till_done()
    inject(hass, service_info(battery=86))
    await hass.async_block_till_done()

    mock_client.get_passcodes.return_value = [
        PasscodeEntry("482916", KeyboardPwdType.PERMANENT, None, None, None),
        PasscodeEntry("2580", KeyboardPwdType.PERIOD, None, dt.datetime(2026, 12, 1), None),  # noqa: DTZ001
    ]
    response = await hass.services.async_call(
        DOMAIN,
        "list_passcodes",
        {ATTR_ENTITY_ID: "lock.office_safe"},
        blocking=True,
        return_response=True,
    )
    listed = {p["passcode"]: p["name"] for p in response["lock.office_safe"]["passcodes"]}
    assert listed == {"482916": "Mama", "2580": None}
    rows = config_entry.runtime_data.passcode_overview()
    assert [(r["name"], r["code"], r["on_safe"]) for r in rows] == [
        ("Mama", "482916", True),
        (None, "2580", True),
    ]
    assert rows[1]["type"] == "period"


async def test_who_opened(
    hass: HomeAssistant, config_entry: MockConfigEntry, mock_client: MagicMock
) -> None:
    """A keypad opening is attributed to the code's name, never showing the code."""
    await _setup(hass, config_entry)
    coordinator = config_entry.runtime_data
    await coordinator.passcodes.async_add("482916", "Mama", None, None)
    await coordinator._async_process_log([log_entry(1, LogOperate.MOBILE_UNLOCK, 0)])
    await coordinator._async_process_log(
        [log_entry(2, LogOperate.KEYBOARD_PASSWORD_UNLOCK, 5, password="482916")]
    )
    await hass.async_block_till_done()
    event = hass.states.get("event.office_safe_operation")
    assert event.attributes["user"] == "Mama"
    assert "482916" not in str(event.attributes)
    assert hass.states.get(LAST_USER).state == "Mama"

    # An unnamed code still fires, without a user.
    await coordinator._async_process_log(
        [log_entry(3, LogOperate.KEYBOARD_PASSWORD_UNLOCK, 6, password="999999")]
    )
    await hass.async_block_till_done()
    assert hass.states.get("event.office_safe_operation").attributes["user"] is None


def test_conflicts_and_generate() -> None:
    """Prefix clashes go both ways; generation gives up when nothing is free."""
    assert conflicts("1234", ["12345"])
    assert conflicts("12345", ["1234"])
    assert not conflicts("1235", ["1234"])
    with pytest.raises(RuntimeError):
        generate([str(n) for n in range(10)], length=1)
