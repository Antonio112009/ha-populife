"""Bluetooth coordinator for a Populife safe.

State arrives passively: the firmware folds bolt position, battery and a "new log records"
flag into every advertisement, so Home Assistant tracks the safe without holding a
connection. A connection is only opened on demand (commands, the admin settings, the
one-time refresh after startup, and fetching new log records) and is dropped shortly
afterwards to free the adapter or ESPHome proxy slot.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field, replace
import logging
from time import monotonic
from typing import TYPE_CHECKING, Any, override

from bleak.exc import BleakError
from ttlock_ble import (
    AutoLockLimits,
    KeyboardPwdType,
    LockAdvertisement,
    LockEvent,
    LockState,
    LockVolume,
    TTLockClient,
    TTLockError,
)

from homeassistant.components import bluetooth
from homeassistant.components.bluetooth.passive_update_coordinator import (
    PassiveBluetoothDataUpdateCoordinator,
)
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr, issue_registry as ir
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    ATTRIBUTION_WINDOW_SECONDS,
    BATTERY_OK_LEVEL,
    DISCONNECT_DELAY_SECONDS,
    DOMAIN,
    KEEP_ALIVE_SECONDS,
    KEY_REJECTED_ERRORS,
    LOG_SYNC_MIN_INTERVAL_SECONDS,
    LOW_BATTERY_LEVEL,
    REFRESH_RETRY_SECONDS,
    STATE_CONFIRM_ATTEMPTS,
    STATE_CONFIRM_INTERVAL,
    STATE_CONFIRM_TIMEOUT,
)
from .health import HealthJournal, classify
from .operation_log import (
    ACTION_LOCK,
    ACTION_UNLOCK,
    METHOD_APP,
    VIA_HOME_ASSISTANT,
    Operation,
    describe,
)
from .passcodes import PASSCODE_MAX_LENGTH, PASSCODE_MIN_LENGTH, PasscodeBook, conflicts

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable, Coroutine
    import datetime as dt

    from ttlock_ble import (
        DeviceInfo,
        DeviceProperties,
        FingerprintEntry,
        LogEntry,
        PasscodeEntry,
        VirtualKey,
    )

    from homeassistant.config_entries import ConfigEntry

_LOGGER = logging.getLogger(__name__)

type PopulifeConfigEntry = ConfigEntry[PopulifeCoordinator]

STORAGE_VERSION = 1
# add_passcode takes lock-local times as YYMMDDHHmm.
_PASSCODE_TIME_FORMAT = "%y%m%d%H%M"


@dataclass(slots=True)
class PopulifeState:
    """Latest known state of the safe."""

    lock_state: LockState | None = None
    battery: int | None = None
    rssi: int | None = None
    is_dormant: bool = False
    is_locking: bool = False
    is_unlocking: bool = False
    # Admin settings: unknown until read over a connection.
    auto_lock_seconds: int | None = None
    auto_lock_limits: AutoLockLimits | None = None
    lock_sound: bool | None = None
    lock_volume: LockVolume | None = None
    # Seconds the safe's clock is ahead of Home Assistant (negative: behind).
    clock_drift: float | None = None
    fingerprint_count: int | None = None
    passcode_count: int | None = None
    # From the operation log.
    last_unlock: dt.datetime | None = None
    last_unlock_method: str | None = None
    # The name given to the keypad code that opened it last, when it has one.
    last_unlock_user: str | None = None


@dataclass(slots=True)
class PopulifeDetails:
    """What the safe reports about itself, for diagnostics (admin reads)."""

    features: list[str] | None = None
    properties: DeviceProperties | None = None
    fingerprints: list[dict[str, Any]] = field(default_factory=list)


def parse_advertisement(
    service_info: bluetooth.BluetoothServiceInfoBleak,
) -> LockAdvertisement | None:
    """Return the TTLock advertisement for `service_info`'s own address, if any."""
    address = service_info.address.upper()
    for company_id, payload in service_info.manufacturer_data.items():
        advertisement = LockAdvertisement.from_manufacturer_data(company_id, payload)
        if advertisement is not None and advertisement.lock_mac == address:
            return advertisement
    return None


def is_key_rejected(err: TTLockError) -> bool:
    """Return True when the safe refused the key itself rather than the command."""
    return str(err).startswith(KEY_REJECTED_ERRORS)


def _aware(value: dt.datetime) -> dt.datetime:
    """Treat a naive time (as the UI's date-time picker sends) as Home Assistant local time."""
    return value if value.tzinfo else value.replace(tzinfo=dt_util.get_default_time_zone())


def _passcode_time(value: dt.datetime) -> str:
    """Format `value` in the safe's local wall-clock time, as passcode commands expect."""
    return dt_util.as_local(value).strftime(_PASSCODE_TIME_FORMAT)


def _local_iso(value: dt.datetime | None) -> str | None:
    """Return a lock-local naive time as an ISO string in Home Assistant's zone."""
    return value.replace(tzinfo=dt_util.get_default_time_zone()).isoformat() if value else None


def _fingerprint_dict(entry: FingerprintEntry) -> dict[str, Any]:
    # The template id stays out: it identifies the finger, and listing needs only the slot.
    return {
        "slot": entry.slot,
        "start": _local_iso(entry.start_date),
        "end": _local_iso(entry.end_date),
    }


def _passcode_dict(entry: PasscodeEntry) -> dict[str, Any]:
    return {
        "passcode": entry.passcode,
        "type": entry.pwd_type.name.lower(),
        "start": _local_iso(entry.start_date),
        "end": _local_iso(entry.end_date),
    }


def _order(operation: Operation) -> tuple[str, int]:
    """Sort key for log records: time first, then the safe's record number."""
    assert operation.time is not None
    return (operation.time.isoformat(), operation.record_number)


class PopulifeCoordinator(PassiveBluetoothDataUpdateCoordinator):
    """Track advertisements and run commands for one safe."""

    def __init__(
        self, hass: HomeAssistant, config_entry: PopulifeConfigEntry, key: VirtualKey
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            _LOGGER,
            key.lockMac.upper(),
            bluetooth.BluetoothScanningMode.PASSIVE,
            connectable=True,
        )
        self.config_entry = config_entry
        self.key = key
        # Admin commands need the admin password itself: an owner's cloud key
        # (`is_admin()`) carries it, and a hand-entered key may carry it without
        # the cloud `userType`. Without it the library refuses before connecting.
        self.has_admin = key.adminPs.isdigit()
        self.state = PopulifeState()
        self.details = PopulifeDetails()
        # Passcode names (kept by Home Assistant; the safe stores none), the codes the safe
        # last reported, and the console's form.
        self.passcodes = PasscodeBook(hass, config_entry.entry_id)
        self.health = HealthJournal(hass, config_entry.entry_id)
        self.safe_passcodes: list[dict[str, Any]] = []
        self._client: TTLockClient | None = None
        self.last_ble_contact: str | None = None
        self._command_lock = asyncio.Lock()
        self._cancel_disconnect: CALLBACK_TYPE | None = None
        self._settings_loaded = False
        self._operation_listeners: list[Callable[[Operation], None]] = []
        # One refresh (state, device info, settings, log) per Home Assistant start. Retries
        # and deferred log syncs run on timers: Home Assistant doesn't deliver repeated,
        # identical advertisements, so the next one may never come.
        self._refreshed = False
        self._refresh_running = False
        self._cancel_refresh_retry: CALLBACK_TYPE | None = None
        self._last_log_sync: float | None = None
        self._log_sync_running = False
        self._cancel_log_sync: CALLBACK_TYPE | None = None
        # The newest log record already turned into events, kept across restarts.
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, f"{DOMAIN}.{config_entry.entry_id}.log"
        )
        self._last_record: tuple[str, int] | None = None
        # Locks and unlocks sent from Home Assistant, waiting for their log record:
        # (monotonic time, action, who sent it).
        self._sent: list[tuple[float, str, str]] = []

    async def async_load(self) -> None:
        """Load what the coordinator keeps across restarts."""
        if (stored := await self._store.async_load()) and "time" in stored:
            self._last_record = (str(stored["time"]), int(stored["number"]))
        await self.passcodes.async_load()
        await self.health.async_load()

    @callback
    @override
    def _async_handle_bluetooth_event(
        self,
        service_info: bluetooth.BluetoothServiceInfoBleak,
        change: bluetooth.BluetoothChange,
    ) -> None:
        """Fold a fresh advertisement into the state."""
        self.state.rssi = service_info.rssi
        if (advertisement := parse_advertisement(service_info)) is not None:
            self._async_set_battery(advertisement.battery)
            self.state.is_dormant = advertisement.is_dormant
            # A dormant frame clears the bolt bit regardless of the real bolt
            # position, so keep the last trustworthy state instead.
            if advertisement.lock_state is not None and not self._command_lock.locked():
                self.state.lock_state = advertisement.lock_state
            self._async_maybe_connect(has_new_records=advertisement.has_new_records)
        super()._async_handle_bluetooth_event(service_info, change)

    @callback
    def _async_maybe_connect(self, *, has_new_records: bool) -> None:
        """Start the post-startup refresh, or fetch log records the safe flags as new."""
        if not self._refreshed:
            if not self._refresh_running and self._cancel_refresh_retry is None:
                self._async_start_refresh()
            return
        if has_new_records:
            self._async_request_log_sync()

    @callback
    def _async_start_refresh(self) -> None:
        self._refresh_running = True
        self._async_background(self._async_refresh(), "refresh")

    @callback
    def _async_retry_refresh(self, _now: object) -> None:
        self._cancel_refresh_retry = None
        if self.available and not self._refreshed:
            self._async_start_refresh()

    @callback
    def _async_request_log_sync(self) -> None:
        """Sync the log now, or once the minimum interval since the last sync has passed."""
        if self._cancel_log_sync is not None:
            return
        last = self._last_log_sync
        wait = 0.0 if last is None else LOG_SYNC_MIN_INTERVAL_SECONDS - (monotonic() - last)
        if wait <= 0:
            self._async_schedule_log_sync()
            return

        @callback
        def _deferred(_now: object) -> None:
            self._cancel_log_sync = None
            self._async_schedule_log_sync()

        self._cancel_log_sync = async_call_later(self.hass, wait, _deferred)

    @callback
    def _async_background(self, coro: Coroutine[Any, Any, None], name: str) -> None:
        self.config_entry.async_create_background_task(
            self.hass, coro, f"{DOMAIN} {self.address} {name}"
        )

    @callback
    def _async_set_battery(self, battery: int) -> None:
        """Record the battery level and raise or clear the low-battery repair."""
        self.state.battery = battery
        issue_id = f"low_battery_{self.config_entry.entry_id}"
        if battery < LOW_BATTERY_LEVEL:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue_id,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key="low_battery",
                translation_placeholders={
                    "name": self.config_entry.title,
                    "battery": str(battery),
                },
            )
        elif battery >= BATTERY_OK_LEVEL:
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)

    async def async_lock(self, actor: str | None = None) -> None:
        """Lock the safe; `actor` is who asked, for the log."""
        await self._async_command(TTLockClient.lock, LockState.LOCKED, unlocking=False)
        self._async_note_sent(ACTION_LOCK, actor)

    async def async_unlock(self, actor: str | None = None) -> None:
        """Unlock the safe; `actor` is who asked, for the log."""
        await self._async_command(TTLockClient.unlock, LockState.UNLOCKED, unlocking=True)
        self._async_note_sent(ACTION_UNLOCK, actor)

    @callback
    def _async_note_sent(self, action: str, actor: str | None) -> None:
        """Remember who sent a command, so its log record can name them.

        The safe logs Home Assistant's commands as made by its Bluetooth key, the same key
        for every Home Assistant user; only Home Assistant knows who pressed the button.
        """
        now = monotonic()
        self._sent = [s for s in self._sent if now - s[0] < ATTRIBUTION_WINDOW_SECONDS]
        if actor is None:
            return
        self._sent.append((now, action, actor))
        if action == ACTION_UNLOCK:
            self.state.last_unlock = dt_util.now()
            self.state.last_unlock_method = METHOD_APP
            self.state.last_unlock_user = actor
            self.async_update_listeners()

    def _attribute(self, operation: Operation) -> Operation:
        """Name the Home Assistant user behind an app lock or unlock Home Assistant sent."""
        if operation.method != METHOD_APP:
            return operation
        now = monotonic()
        for index, (sent, action, actor) in enumerate(self._sent):
            if action == operation.action and now - sent < ATTRIBUTION_WINDOW_SECONDS:
                del self._sent[index]
                return replace(operation, user=actor, via=VIA_HOME_ASSISTANT)
        return operation

    async def _async_confirm_state(
        self, client: TTLockClient, expected: LockState
    ) -> LockState | None:
        """Read the bolt state after an acknowledged operation, with a bounded grace period."""
        actual = None
        try:
            async with asyncio.timeout(STATE_CONFIRM_TIMEOUT):
                for attempt in range(STATE_CONFIRM_ATTEMPTS):
                    if attempt:
                        await asyncio.sleep(STATE_CONFIRM_INTERVAL)
                    actual, battery = await client.query_state()
                    if battery is not None:
                        self._async_set_battery(battery)
                    if actual is expected:
                        break
        except (TTLockError, BleakError, TimeoutError) as err:
            # The control itself may have completed. A failed readback must not
            # report the requested state, or start reauthentication on its own.
            _LOGGER.debug(
                "%s: bolt state verification failed: %s", self.address, type(err).__name__
            )
            await self._async_disconnect()
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="state_unconfirmed",
            ) from err
        return actual

    async def _async_command(
        self,
        command: Callable[[TTLockClient], Awaitable[object]],
        result: LockState,
        *,
        unlocking: bool,
    ) -> None:
        action = "unlock" if unlocking else "lock"
        phase = "connect"
        actual: LockState | None = None

        async def operate(client: TTLockClient) -> LockState | None:
            nonlocal phase
            phase = "send"
            await command(client)
            phase = "verify"
            return await self._async_confirm_state(client, result)

        async with self._command_lock:
            started = monotonic()
            self.state.is_unlocking = unlocking
            self.state.is_locking = not unlocking
            self.async_update_listeners()
            try:
                actual = await self._async_run_locked(operate)
                self.state.lock_state = actual
                self._validate_readback(actual, result)
            except (Exception, asyncio.CancelledError) as err:
                # A known mismatch is a real observation. A lost command/reply,
                # cancellation or unexpected error after sending is ambiguous.
                if phase != "connect" and actual is None:
                    self.state.lock_state = None
                if phase != "connect":
                    self._async_warn_unconfirmed_command(result, actual)
                self.health.record(
                    action,
                    phase,
                    "cancelled" if isinstance(err, asyncio.CancelledError) else "failed",
                    error=err,
                    expected=result.name.lower(),
                    reported=actual.name.lower() if actual is not None else None,
                    duration_ms=round((monotonic() - started) * 1000),
                )
                if phase != "connect" and actual is None and self._client is not None:
                    await self._async_disconnect()
                raise
            else:
                ir.async_delete_issue(
                    self.hass, DOMAIN, f"command_unconfirmed_{self.config_entry.entry_id}"
                )
                self.health.record(
                    action,
                    "verify",
                    "confirmed",
                    expected=result.name.lower(),
                    reported=result.name.lower(),
                    duration_ms=round((monotonic() - started) * 1000),
                )
            finally:
                self.state.is_locking = self.state.is_unlocking = False
                self.async_update_listeners()
        # The link is still open, so these cost no extra connection.
        if self.has_admin and not self._settings_loaded:
            self._settings_loaded = True
            self._async_background(self._async_load_settings(), "settings")
        self._async_schedule_log_sync()

    @callback
    def _async_warn_unconfirmed_command(
        self, expected: LockState, actual: LockState | None
    ) -> None:
        """Expose one unresolved command verification warning per safe in HA Repairs."""
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            f"command_unconfirmed_{self.config_entry.entry_id}",
            is_fixable=False,
            is_persistent=True,
            severity=ir.IssueSeverity.WARNING,
            translation_key="command_unconfirmed",
            translation_placeholders={
                "name": self.config_entry.title,
                "expected": expected.name.lower(),
                "actual": actual.name.lower() if actual is not None else "unknown",
            },
        )

    @staticmethod
    def _validate_readback(actual: LockState | None, expected: LockState) -> None:
        """Reject missing or mismatched firmware state reports."""
        if actual is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="state_unconfirmed")
        if actual is not expected:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="state_mismatch",
                translation_placeholders={
                    "expected": expected.name.lower(),
                    "actual": actual.name.lower(),
                },
            )

    async def async_run[T](
        self, command: Callable[[TTLockClient], Awaitable[T]], *, operation: str
    ) -> T:
        """Run a non-motor operation and record failures with an explicit operation label."""
        phase = "connect"

        async def invoke(client: TTLockClient) -> T:
            nonlocal phase
            phase = "send"
            return await command(client)

        async with self._command_lock:
            started = monotonic()
            try:
                return await self._async_run_locked(invoke)
            except (Exception, asyncio.CancelledError) as err:
                self.health.record(
                    operation,
                    phase,
                    "cancelled" if isinstance(err, asyncio.CancelledError) else "failed",
                    error=err,
                    duration_ms=round((monotonic() - started) * 1000),
                )
                raise

    async def _async_run_locked[T](self, command: Callable[[TTLockClient], Awaitable[T]]) -> T:
        try:
            client = await self._async_get_client()
            result = await command(client)
        except (TTLockError, BleakError, TimeoutError) as err:
            await self._async_disconnect()
            if isinstance(err, TTLockError) and is_key_rejected(err):
                self.config_entry.async_start_reauth(self.hass)
                raise HomeAssistantError(
                    translation_domain=DOMAIN,
                    translation_key="key_rejected",
                    translation_placeholders={"error": "Bluetooth authentication rejected"},
                ) from err
            reason, _, _ = classify(err)
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="command_failed",
                translation_placeholders={"error": reason.replace("_", " ")},
            ) from err
        self._schedule_disconnect()
        return result

    async def _async_refresh(self) -> None:
        """Read everything once after startup; retry on a timer if the safe can't be reached."""
        try:
            await self.async_refresh_all()
        except HomeAssistantError as err:
            _LOGGER.debug("%s: refresh failed, will retry: %s", self.address, err)
            self._cancel_refresh_retry = async_call_later(
                self.hass, REFRESH_RETRY_SECONDS, self._async_retry_refresh
            )
        finally:
            self._refresh_running = False

    async def async_refresh_all(self) -> None:
        """Read state, device info and clock, then admin data and new log records.

        Raises `HomeAssistantError` when the safe can't be reached; the admin
        reads and the log only log their failures.
        """

        async def read(
            client: TTLockClient,
        ) -> tuple[tuple[LockState | None, int | None], DeviceInfo, dt.datetime]:
            return (
                await client.query_state(),
                await client.get_device_info(),
                await client.get_lock_time(),
            )

        (lock_state, battery), info, lock_time = await self.async_run(read, operation="refresh")
        self._refreshed = True
        if lock_state is not None:
            self.state.lock_state = lock_state
        if battery is not None:
            self._async_set_battery(battery)
        self.state.clock_drift = round(
            (lock_time - dt_util.now().replace(tzinfo=None)).total_seconds(), 1
        )
        self._async_update_device(info)
        self.async_update_listeners()
        if self.has_admin:
            self._settings_loaded = True
            await self._async_load_settings()
        await self.async_sync_log()

    @callback
    def _async_update_device(self, info: DeviceInfo) -> None:
        """Store model, firmware, hardware and serial number on the device."""
        registry = dr.async_get(self.hass)
        device = registry.async_get_device_by_connection(
            (dr.CONNECTION_BLUETOOTH, self.address), self.config_entry.entry_id
        )
        if device is None:
            return
        registry.async_update_device(
            device.id,
            model=info.model or device.model,
            sw_version=info.firmware_revision or device.sw_version,
            hw_version=info.hardware_revision or device.hw_version,
            serial_number=info.serial_number or device.serial_number,
        )

    async def async_refresh_auto_lock(self) -> None:
        """Read the auto-lock delay and the range the firmware accepts."""

        async def read(client: TTLockClient) -> tuple[AutoLockLimits, int]:
            return await client.get_auto_lock_limits(), await client.get_auto_lock_time()

        self.state.auto_lock_limits, self.state.auto_lock_seconds = await self.async_run(
            read, operation="read_auto_lock"
        )
        self.async_update_listeners()

    async def async_set_auto_lock(self, seconds: int) -> None:
        """Set the auto-lock delay; 0 turns auto-lock off."""
        await self.async_run(
            lambda client: client.set_auto_lock_time(seconds), operation="set_auto_lock"
        )
        self.state.auto_lock_seconds = seconds
        self.async_update_listeners()

    async def async_refresh_lock_sound(self) -> None:
        """Read whether the safe beeps, and how loud on hardware with a speaker."""
        sound = await self.async_run(lambda client: client.get_lock_sound(), operation="read_sound")
        self.state.lock_sound = sound.enabled
        self.state.lock_volume = sound.volume
        self.async_update_listeners()

    async def async_set_lock_volume(self, volume: LockVolume) -> None:
        """Set the beep volume."""
        await self.async_run(lambda client: client.set_lock_volume(volume), operation="set_volume")
        self.state.lock_volume = volume
        self.async_update_listeners()

    async def async_set_lock_sound(self, *, enabled: bool) -> None:
        """Turn the beep on or off."""
        await self.async_run(
            lambda client: client.set_lock_sound(enabled=enabled), operation="set_sound"
        )
        self.state.lock_sound = enabled
        self.async_update_listeners()

    async def async_sync_time(self) -> float:
        """Set the safe's clock to Home Assistant's local time; return the drift it had."""
        drift = await self.async_run(
            lambda client: client.sync_time(local_time=dt_util.now()), operation="sync_clock"
        )
        self.state.clock_drift = 0.0
        self.async_update_listeners()
        return drift

    async def _async_load_settings(self) -> None:
        """Read the admin settings and what the safe reports about itself."""
        for refresh in (
            self.async_refresh_auto_lock,
            self.async_refresh_lock_sound,
            self._async_refresh_features,
            self._async_refresh_properties,
            self._async_refresh_fingerprints,
            self._async_refresh_passcode_count,
        ):
            try:
                await refresh()
            except HomeAssistantError as err:
                _LOGGER.debug("%s: could not read %s: %s", self.address, refresh.__name__, err)

    async def _async_refresh_features(self) -> None:
        features = await self.async_run(
            lambda client: client.get_device_features(), operation="read_features"
        )
        self.details.features = [feature.name.lower() for feature in features.known]

    async def _async_refresh_properties(self) -> None:
        properties = await self.async_run(
            lambda client: client.get_device_properties(), operation="read_properties"
        )
        self.details.properties = properties
        registry = dr.async_get(self.hass)
        device = registry.async_get_device_by_connection(
            (dr.CONNECTION_BLUETOOTH, self.address), self.config_entry.entry_id
        )
        if device is not None and properties.model_variant:
            registry.async_update_device(device.id, model_id=properties.model_variant)

    async def _async_refresh_fingerprints(self) -> None:
        entries = await self.async_run(
            lambda client: client.get_fingerprints(), operation="read_fingerprints"
        )
        self.details.fingerprints = [_fingerprint_dict(entry) for entry in entries]
        self.state.fingerprint_count = len(entries)
        self.async_update_listeners()

    async def _async_refresh_passcode_count(self) -> None:
        entries = await self.async_run(
            lambda client: client.get_passcodes(), operation="read_passcodes"
        )
        self._async_set_safe_passcodes([_passcode_dict(entry) for entry in entries])

    @callback
    def _async_set_safe_passcodes(self, passcodes: list[dict[str, Any]]) -> None:
        self.safe_passcodes = passcodes
        self.state.passcode_count = len(passcodes)
        self.async_update_listeners()

    # Operation log

    @callback
    def async_add_operation_listener(self, listener: Callable[[Operation], None]) -> CALLBACK_TYPE:
        """Call `listener` for every new operation-log record; return a remover."""
        self._operation_listeners.append(listener)

        @callback
        def remove() -> None:
            self._operation_listeners.remove(listener)

        return remove

    @callback
    def _async_schedule_log_sync(self) -> None:
        if not self._log_sync_running:
            self._async_background(self.async_sync_log(), "log")

    async def async_sync_log(self) -> None:
        """Fetch log records the safe hasn't reported yet and turn new ones into events."""
        if self._log_sync_running:
            return
        self._log_sync_running = True
        self._last_log_sync = monotonic()
        try:
            entries: list[LogEntry] = await self.async_run(
                lambda client: client.get_operation_log(), operation="sync_log"
            )
        except HomeAssistantError as err:
            _LOGGER.debug("%s: could not read the operation log: %s", self.address, err)
            return
        finally:
            self._log_sync_running = False
        await self._async_process_log(entries)

    async def _async_process_log(self, entries: list[LogEntry]) -> None:
        dated = [
            op for entry in entries if (op := describe(entry, self.passcodes.name)).time is not None
        ]
        if not dated:
            return
        baseline = self._last_record
        # The first sync ever only sets the starting point: replaying the safe's whole
        # history as events would flood the logbook.
        new = (
            []
            if baseline is None
            else [
                self._attribute(op)
                for op in sorted((op for op in dated if _order(op) > baseline), key=_order)
            ]
        )
        unlocks = [op for op in (dated if baseline is None else new) if op.action == ACTION_UNLOCK]
        if unlocks:
            latest = max(unlocks, key=_order)
            self.state.last_unlock = latest.time
            self.state.last_unlock_method = latest.method
            self.state.last_unlock_user = latest.user
        for operation in new:
            for listener in list(self._operation_listeners):
                listener(operation)
        newest = _order(max(dated, key=_order))
        if baseline is None or newest > baseline:
            self._last_record = newest
            await self._store.async_save({"time": newest[0], "number": newest[1]})
        self.async_update_listeners()

    # Keypad passcodes (admin)

    def _require_admin(self) -> None:
        if not self.has_admin:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="admin_required"
            )

    def known_codes(self) -> set[str]:
        """Every code Home Assistant knows of: named ones and the ones the safe reported."""
        return set(self.passcodes.codes) | {str(p["passcode"]) for p in self.safe_passcodes}

    async def async_add_passcode(
        self,
        code: str,
        start: dt.datetime | None,
        end: dt.datetime | None,
        name: str | None = None,
    ) -> tuple[dt.datetime | None, dt.datetime | None]:
        """Add a keypad passcode: permanent, or valid from `start` (default now) to `end`.

        Returns the validity window actually used. A temporary code is checked against the
        safe's own clock, so the clock is synced first, over the same connection.
        """
        self._require_admin()
        if (
            not code.isascii()
            or not code.isdigit()
            or not PASSCODE_MIN_LENGTH <= len(code) <= PASSCODE_MAX_LENGTH
        ):
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="passcode_invalid"
            )
        if conflicts(code, self.known_codes() - {code}):
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="passcode_conflict",
            )
        if end is None:
            await self.async_run(lambda client: client.add_passcode(code), operation="add_passcode")
            await self.passcodes.async_add(code, name, None, None)
            self._async_note_added(code)
            return None, None
        begin = _aware(start) if start else dt_util.now()
        end = _aware(end)
        if end <= begin:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="passcode_period_invalid"
            )

        async def add_timed(client: TTLockClient) -> None:
            await client.sync_time(local_time=dt_util.now())
            await client.add_passcode(
                code,
                pwd_type=KeyboardPwdType.PERIOD,
                start_date=_passcode_time(begin),
                end_date=_passcode_time(end),
            )

        await self.async_run(add_timed, operation="add_passcode")
        self.state.clock_drift = 0.0
        await self.passcodes.async_add(code, name, begin, end)
        self._async_note_added(code)
        return begin, end

    @callback
    def _async_note_added(self, code: str) -> None:
        if all(str(p["passcode"]) != code for p in self.safe_passcodes):
            self._async_set_safe_passcodes([*self.safe_passcodes, {"passcode": code}])
        self.async_update_listeners()

    async def async_delete_passcode(self, code: str) -> None:
        """Delete a keypad passcode, whether permanent or time-limited."""
        self._require_admin()
        try:
            await self.async_run(
                lambda client: client.delete_passcode(code), operation="delete_passcode"
            )
        except HomeAssistantError:
            await self.async_run(
                lambda client: client.delete_passcode(code, pwd_type=KeyboardPwdType.PERIOD),
                operation="delete_passcode",
            )
        await self.passcodes.async_remove(code)
        self._async_set_safe_passcodes(
            [p for p in self.safe_passcodes if str(p["passcode"]) != code]
        )

    async def async_clear_passcodes(self) -> None:
        """Delete every keypad passcode on the safe."""
        self._require_admin()
        await self.async_run(lambda client: client.clear_passcodes(), operation="clear_passcodes")
        await self.passcodes.async_clear()
        self._async_set_safe_passcodes([])

    async def async_list_passcodes(self) -> list[dict[str, Any]]:
        """Return the keypad passcodes the safe reports, with the names Home Assistant keeps."""
        self._require_admin()
        await self._async_refresh_passcode_count()
        return [{**p, "name": self.passcodes.name(str(p["passcode"]))} for p in self.safe_passcodes]

    def passcode_overview(self) -> list[dict[str, Any]]:
        """Every known code with its name and validity, for admin-only responses."""
        on_safe = {str(p["passcode"]): p for p in self.safe_passcodes}
        rows: list[dict[str, Any]] = []
        for code in sorted(self.known_codes()):
            named = self.passcodes.codes.get(code, {})
            reported = on_safe.get(code, {})
            rows.append(
                {
                    "name": named.get("name"),
                    "code": code,
                    "type": named.get("type") or reported.get("type"),
                    "start": named.get("start") or reported.get("start"),
                    "end": named.get("end") or reported.get("end"),
                    "on_safe": code in on_safe,
                }
            )
        return sorted(rows, key=lambda row: ((row["name"] or "~").lower(), row["code"]))

    async def async_list_fingerprints(self) -> list[dict[str, Any]]:
        """Return the enrolled fingerprints: slot and validity."""
        self._require_admin()
        await self._async_refresh_fingerprints()
        return self.details.fingerprints

    # Connection

    async def _async_get_client(self) -> TTLockClient:
        """Reuse the open connection, or connect through the best adapter / proxy."""
        if self._client is not None and self._client.is_connected:
            return self._client
        device = bluetooth.async_ble_device_from_address(self.hass, self.address, connectable=True)
        if device is None:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="device_not_found",
                translation_placeholders={"address": self.address},
            )
        client = TTLockClient.from_ble_device(
            device,
            self.key,
            keep_alive_after_command=KEEP_ALIVE_SECONDS,
        )
        client.add_event_listener(self._async_handle_lock_event)
        await client.connect()
        self.last_ble_contact = dt_util.utcnow().isoformat()
        self._client = client
        return client

    @callback
    def _async_handle_lock_event(self, event: LockEvent) -> None:
        """Apply a push from the open connection (keypad, fingerprint, re-latch, log entry)."""
        _LOGGER.debug("%s: lock event %s", self.address, event)
        if event.battery is not None:
            self._async_set_battery(event.battery)
        if event.lock_state is not None:
            self.state.lock_state = event.lock_state
        if event.record_id is not None:
            # A record was written while connected: read it with its type and time.
            self._async_schedule_log_sync()
        self.async_update_listeners()

    @callback
    def _schedule_disconnect(self) -> None:
        if self._cancel_disconnect is not None:
            self._cancel_disconnect()
        self._cancel_disconnect = async_call_later(
            self.hass, DISCONNECT_DELAY_SECONDS, self._async_delayed_disconnect
        )

    async def _async_delayed_disconnect(self, _now: object) -> None:
        self._cancel_disconnect = None
        async with self._command_lock:
            await self._async_disconnect()

    async def _async_disconnect(self) -> None:
        if (client := self._client) is None:
            return
        self._client = None
        client.remove_event_listener(self._async_handle_lock_event)
        try:
            await client.disconnect()
        except (TTLockError, BleakError, TimeoutError) as err:
            self.health.record("disconnect", "disconnect", "failed", error=err)
            _LOGGER.debug("%s: error while disconnecting: %s", self.address, type(err).__name__)

    async def async_shutdown(self) -> None:
        """Cancel pending work and drop the connection on unload."""
        for cancel in (self._cancel_disconnect, self._cancel_refresh_retry, self._cancel_log_sync):
            if cancel is not None:
                cancel()
        self._cancel_disconnect = self._cancel_refresh_retry = self._cancel_log_sync = None
        await self._async_disconnect()
        await self.health.async_flush()
