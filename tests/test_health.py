"""Structured health journal, error categories and persistence."""

from datetime import timedelta

from bleak.exc import BleakError
import pytest
from ttlock_ble.exceptions import (
    CredentialAlreadyExistsError,
    CredentialNotFoundError,
    LinkLostError,
    LockRejectedError,
    ReplyTimeoutError,
    StorageFullError,
    TTLockError,
)

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from custom_components.populife.health import HealthJournal, async_remove_health, classify


@pytest.mark.parametrize(
    ("error", "reason", "code"),
    [
        (LinkLostError("secret 123456"), "link_lost", None),
        (ReplyTimeoutError("secret 123456"), "timeout", None),
        (TimeoutError(), "timeout", None),
        (BleakError("secret 123456"), "bluetooth_error", None),
        (TTLockError("secret 123456"), "protocol_error", None),
        (LockRejectedError("secret 123456", 4), "lock_rejected", 4),
        (CredentialAlreadyExistsError("secret 123456", 5), "credential_exists", 5),
        (CredentialNotFoundError("secret 123456", 6), "credential_not_found", 6),
        (StorageFullError("secret 123456", 7), "storage_full", 7),
        (RuntimeError("secret 123456"), "unexpected_error", None),
    ],
)
async def test_classify_and_redact(hass: HomeAssistant, error, reason, code) -> None:
    journal = HealthJournal(hass, "test")
    journal.record("unlock", "send", "failed", error=error, expected="unlocked")
    row = journal.rows()[0]
    assert (row["reason"], row["code"]) == (reason, code)
    assert "secret" not in str(row)
    assert "123456" not in str(row)
    await journal.async_flush()


def test_verification_preserves_typed_cause() -> None:
    error = HomeAssistantError(translation_domain="populife", translation_key="state_unconfirmed")
    error.__cause__ = LinkLostError("SECRET")
    assert classify(error) == ("state_unconfirmed", "link_lost", None)


async def test_persistent_grouping_retention_and_removal(hass: HomeAssistant, freezer) -> None:
    journal = HealthJournal(hass, "test")
    for _ in range(4):
        journal.record("refresh", "connect", "failed", reason="device_not_found")
    assert len(journal.rows()) == 1
    assert journal.rows()[0]["count"] == 4
    # Motor attempts are always individually represented.
    for _ in range(110):
        journal.record(
            "unlock",
            "verify",
            "failed",
            reason="state_mismatch",
            expected="unlocked",
            reported="locked",
        )
    for i in range(110):
        journal.record("refresh", "send", "failed", error=LockRejectedError("secret", i))
    assert len(journal.rows()) == 200
    assert len([r for r in journal.rows() if r["operation"] == "unlock"]) == 100
    await journal.async_flush()
    reloaded = HealthJournal(hass, "test")
    await reloaded.async_load()
    assert reloaded.rows() == journal.rows()
    freezer.move_to(dt_util.utcnow() + timedelta(days=31))
    assert reloaded.rows() == []
    await reloaded.async_flush()
    reloaded.record("lock", "verify", "confirmed", expected="locked", reported="locked")
    await reloaded.async_flush()
    await async_remove_health(hass, "test")
    removed = HealthJournal(hass, "test")
    await removed.async_load()
    assert removed.rows() == []
