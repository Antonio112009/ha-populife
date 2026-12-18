"""Bounded, local, credential-free history of Populife operations and failures."""

from __future__ import annotations

import asyncio
from datetime import timedelta
from typing import TYPE_CHECKING, Any, Final, TypedDict

from bleak.exc import BleakError
from ttlock_ble.exceptions import (
    CredentialAlreadyExistsError,
    CredentialNotFoundError,
    LinkLostError,
    LockRejectedError,
    ReplyTimeoutError,
    StorageFullError,
    TTLockError,
    UnsupportedFeatureError,
)

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

MAX_PER_KIND: Final = 100
RETENTION_DAYS: Final = 30
SAVE_DELAY: Final = 5
MOTOR: Final = frozenset(("lock", "unlock"))


class HealthRecord(TypedDict):
    """Only controlled labels, numbers and timestamps; never exception text."""

    time: str
    operation: str
    phase: str
    outcome: str
    reason: str | None
    cause: str | None
    code: int | None
    expected: str | None
    reported: str | None
    duration_ms: int
    count: int


# Specific exceptions precede their base classes.
_ERROR_TYPES: Final = (
    (asyncio.CancelledError, "cancelled"),
    (LinkLostError, "link_lost"),
    (ReplyTimeoutError, "timeout"),
    (TimeoutError, "timeout"),
    (UnsupportedFeatureError, "unsupported_feature"),
    (StorageFullError, "storage_full"),
    (CredentialAlreadyExistsError, "credential_exists"),
    (CredentialNotFoundError, "credential_not_found"),
    (LockRejectedError, "lock_rejected"),
    (BleakError, "bluetooth_error"),
    (TTLockError, "protocol_error"),
)
_MAX_ERROR_BYTE: Final = 255


def classify(error: BaseException) -> tuple[str, str | None, int | None]:
    """Classify an exception and its original typed cause, without exposing its text."""
    if isinstance(error, HomeAssistantError):
        key = error.translation_key
        cause = classify(error.__cause__) if error.__cause__ is not None else None
        if key in {"device_not_found", "key_rejected", "state_unconfirmed", "state_mismatch"}:
            return key, cause[0] if cause else None, cause[2] if cause else None
        if key == "command_failed" and cause:
            return cause
    reason = next(
        (label for cls, label in _ERROR_TYPES if isinstance(error, cls)), "unexpected_error"
    )
    code = error.error_code if isinstance(error, LockRejectedError) else None
    return reason, None, code if isinstance(code, int) and 0 <= code <= _MAX_ERROR_BYTE else None


class HealthJournal:
    """Store separate bounded motor and system histories across HA restarts."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        """Initialize local storage."""
        self._store: Store[dict[str, list[HealthRecord]]] = Store(
            hass, 1, f"{DOMAIN}.{entry_id}.health", serialize_in_event_loop=True
        )
        self._rows: list[HealthRecord] = []
        self._dirty = False

    async def async_load(self) -> None:
        """Load previously recorded entries and prune expired data."""
        if stored := await self._store.async_load():
            self._rows = stored.get("records", [])
        self._prune()

    def _prune(self) -> None:
        cutoff = (dt_util.utcnow() - timedelta(days=RETENTION_DAYS)).isoformat()
        rows = [row for row in self._rows if row["time"] >= cutoff]
        motor = [row for row in rows if row["operation"] in MOTOR][-MAX_PER_KIND:]
        system = [row for row in rows if row["operation"] not in MOTOR][-MAX_PER_KIND:]
        pruned = sorted([*motor, *system], key=lambda row: row["time"])
        if len(pruned) != len(self._rows):
            self._dirty = True
        self._rows = pruned

    @callback
    def record(  # noqa: PLR0913 -- structured, explicit non-secret fields
        self,
        operation: str,
        phase: str,
        outcome: str,
        *,
        error: BaseException | None = None,
        reason: str | None = None,
        expected: str | None = None,
        reported: str | None = None,
        duration_ms: int = 0,
    ) -> None:
        """Record a terminal outcome; no BLE or synchronous storage I/O."""
        cause = None
        code = None
        if error is not None:
            reason, cause, code = classify(error)
        row: HealthRecord = {
            "time": dt_util.utcnow().isoformat(),
            "operation": operation,
            "phase": phase,
            "outcome": outcome,
            "reason": reason,
            "cause": cause,
            "code": code,
            "expected": expected,
            "reported": reported,
            "duration_ms": max(0, duration_ms),
            "count": 1,
        }
        if operation not in MOTOR:
            cutoff = (dt_util.utcnow() - timedelta(minutes=5)).isoformat()
            for previous in reversed(self._rows):
                if previous["time"] < cutoff:
                    break
                if (
                    previous["operation"],
                    previous["phase"],
                    previous["outcome"],
                    previous["reason"],
                    previous["cause"],
                    previous["code"],
                ) == (
                    row["operation"],
                    row["phase"],
                    row["outcome"],
                    row["reason"],
                    row["cause"],
                    row["code"],
                ):
                    row["count"] += previous["count"]
                    self._rows.remove(previous)
                    break
        self._rows.append(row)
        self._prune()
        self._dirty = True
        self._store.async_delay_save(self._data, SAVE_DELAY)

    @callback
    def rows(self) -> list[HealthRecord]:
        """Return a copy of retained history, newest first."""
        self._prune()
        return [row.copy() for row in reversed(self._rows)]

    @callback
    def _data(self) -> dict[str, list[HealthRecord]]:
        return {"records": list(self._rows)}

    async def async_flush(self) -> None:
        """Flush the buffered journal on unload; HA also flushes on shutdown."""
        if self._dirty:
            await self._store.async_save(self._data())
            self._dirty = False


async def async_remove_health(hass: HomeAssistant, entry_id: str) -> None:
    """Remove the local journal when the safe is removed."""
    await Store[dict[str, Any]](hass, 1, f"{DOMAIN}.{entry_id}.health").async_remove()
