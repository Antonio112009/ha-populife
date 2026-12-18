"""Constants for the Populife integration."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "populife"
MANUFACTURER: Final = "Populife"
# Who an unlock is attributed to when an automation or script sent it without a user.
AUTOMATION: Final = "Automation"

# Config entry data keys.
CONF_KEY: Final = "key"
CONF_AES_KEY: Final = "aes_key"
CONF_UNLOCK_KEY: Final = "unlock_key"
CONF_ADMIN_PASSWORD: Final = "admin_password"
CONF_VERIFICATION_CODE: Final = "verification_code"
CONF_BACK: Final = "back"
CONF_FLAG_POS: Final = "flag_pos"
CONF_GROUP_ID: Final = "group_id"
CONF_LOCK_DATA: Final = "lock_data"
CONF_ORG_ID: Final = "org_id"

# Frame header defaults for V3 firmware when the key is entered by hand; the
# cloud supplies the real values when keys are imported from an account.
DEFAULT_GROUP_ID: Final = 1
DEFAULT_ORG_ID: Final = 1

# The TTLock cloud returns this when the account has never been used from
# this install id and wants an emailed/SMS confirmation code first.
ERR_NEW_DEVICE_LOGIN: Final = -1014

# How long the BLE link stays open after a command so pushed events (keypad,
# fingerprint, re-latch) still reach us, and when we drop it to free the
# adapter / proxy slot for other devices.
KEEP_ALIVE_SECONDS: Final = 10.0
DISCONNECT_DELAY_SECONDS: Final = 15.0

# A successful control reply is an acknowledgement, not proof of bolt movement.
# Read back on the same connection, allowing time for the motor to finish.
# Never retry the lock/unlock command itself.
STATE_CONFIRM_ATTEMPTS: Final = 3
STATE_CONFIRM_INTERVAL: Final = 1.0
STATE_CONFIRM_TIMEOUT: Final = 8.0

# Prefixes of the TTLockError messages raised when the safe refuses the key
# itself (wrong AES key, revoked or expired key, wrong admin password), as
# opposed to a single command failing. These start a reauth flow.
KEY_REJECTED_ERRORS: Final = (
    "Failed to validate virtual key",
    "Failed to authorize as admin",
    "Failed to check_random",
    "Failed to decrypt",
)

# The auto-lock range most firmware reports, shown until the safe is read.
DEFAULT_AUTO_LOCK_MAX_SECONDS: Final = 900

# Raise a repair below this battery level; clear it again from BATTERY_OK_LEVEL so a level
# that hovers around the threshold doesn't flap.
LOW_BATTERY_LEVEL: Final = 20
BATTERY_OK_LEVEL: Final = 25

# After startup Home Assistant connects once to read the state, device info and settings;
# if the safe can't be reached it tries again on an advertisement this much later.
REFRESH_RETRY_SECONDS: Final = 300.0
# How long a lock or unlock sent from Home Assistant waits for its log record, which then gets
# the name of the Home Assistant user who sent it.
ATTRIBUTION_WINDOW_SECONDS: Final = 600.0
# At most one connection per this interval to fetch log records the safe flags as new.
LOG_SYNC_MIN_INTERVAL_SECONDS: Final = 60.0

# Options. Admins can always operate the safe through Home Assistant; these users may too.
CONF_ALLOWED_USERS: Final = "allowed_users"
CONF_LOCATION: Final = "location"
# Legacy option, removed during upgrade.
CONF_SHOW_PASSCODES: Final = "show_passcodes"
# Fired when someone who may not operate the safe tries to.
EVENT_ACCESS_DENIED: Final = f"{DOMAIN}_access_denied"
