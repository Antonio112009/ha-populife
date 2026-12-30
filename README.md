<p align="center">
  <img src="custom_components/populife/brand/icon@2x.png" alt="Populife for Home Assistant" width="128">
</p>

<h1 align="center">Populife for Home Assistant</h1>

<p align="center">
  Local, cloud-free Bluetooth control of <b>Populife smart safes</b> and other Sciener / TTLock-based locks.
</p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/marketplace/"><img src="https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg" alt="Home Assistant Marketplace custom repository"></a>
  <a href="https://github.com/Antonio112009/ha-populife/releases"><img src="https://img.shields.io/github/v/release/Antonio112009/ha-populife?sort=semver" alt="Release"></a>
  <a href="https://github.com/Antonio112009/ha-populife/actions/workflows/ci.yml"><img src="https://github.com/Antonio112009/ha-populife/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Antonio112009/ha-populife/actions/workflows/validate.yml"><img src="https://github.com/Antonio112009/ha-populife/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <img src="https://img.shields.io/badge/Home%20Assistant-2026.10%2B-18BCF2?logo=homeassistant&logoColor=white" alt="Home Assistant 2026.10+">
  <img src="https://img.shields.io/badge/python-3.14-3776AB?logo=python&logoColor=white" alt="Python 3.14">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Antonio112009/ha-populife" alt="MIT license"></a>
</p>

---

Populife safes only offer remote control through the vendor app and a paid Wi-Fi gateway.
This integration lets **Home Assistant act as the gateway**. It talks to the safe directly over
Bluetooth, through the Raspberry Pi's built-in radio, a USB dongle or an
[ESPHome Bluetooth proxy](https://esphome.io/components/bluetooth_proxy/) placed next to the
safe. Remote access then goes through your Home Assistant instance.

> [!NOTE]
> This is a young, niche project. It is built on a well-tested protocol library, but the list
> of confirmed models is still short. If you own a Populife or TTLock device, a report in the
> [issues](https://github.com/Antonio112009/ha-populife/issues) (working or not) helps a lot.

## Highlights

- **Automatic discovery.** Home Assistant notices the safe as soon as it advertises; there is
  nothing to scan for by hand.
- **Fully local.** Lock and unlock run over Bluetooth; there is no cloud polling and no vendor
  gateway.
- **Passive state and verified commands.** Bolt position and battery usually come from Bluetooth
  advertisements. After a lock/unlock acknowledgement, the integration reads the bolt state
  back from the safe before reporting success. An unconfirmed outcome is unknown; a mismatch
  is an error and does not automatically repeat the motor command. The state is the firmware's
  report, not a separate physical door sensor; keep a physical way to open the safe.
- **Proxy friendly.** A command connects through the adapter or ESPHome proxy with the best
  signal, then disconnects after 15 s of inactivity to free the proxy slot.
- **Secure by design.** Your cloud password is never stored, and the safe's key is redacted
  from diagnostics.
- **Modern stack.** Built for Home Assistant 2026.10 on Python 3.14, with strict typing, about
  99% test coverage, and hassfest, HACS and CodeQL checks on every commit.

## Safe administration and member portal

The integration adds an administrator-only **Safe administration** page to the sidebar: the safe's state with a big lock / unlock
button, its passcodes by name, a week of activity, and the enrolled fingerprints.

Existing screenshots (0.7 series; management header and spacing changed in 0.8):

| Light | Dark, in Russian | Phone |
| :---: | :---: | :---: |
| ![Safe panel](docs/screenshots/panel-light.png) | ![Safe panel, dark](docs/screenshots/panel-dark-ru.png) | ![Safe panel on a phone](docs/screenshots/panel-mobile.png) |

- **Hold to unlock**: press and hold the round button until its ring fills; a tap locks. The
  state follows the safe live, with the last opening: *38 minutes ago · Mama · Keypad*.
- **Status at a glance**: tiles for battery (with a level bar, coloured when low), signal bars,
  clock drift and the auto-lock delay. A drift of at least one minute is highlighted.
- **Sync clock** sets one safe to Home Assistant's local time. With multiple safes, use
  **Sync all clocks** above the safe list. Keep the panel open while it processes up to two
  safes at a time. Each safe shows its result. A safe needs an admin key and an enabled
  clock button. Use **Refresh** to read the clock again or **Sync clock** to retry one safe.
- **Passcodes**: by name with a colour avatar, masked until revealed, when each was last used, a
  bar showing how much of a temporary code's window is left. Tap a code to copy it; **Share**
  opens the phone's share sheet (Telegram, WhatsApp, Messages, …) with a ready message, or copies
  that message on a computer.
- **Add passcode**: a code is generated as the form opens, so it's name → how long → add. Temporary
  codes have one-tap windows (24 hours, today, this weekend, a week) or a custom one: starts right
  away or at a set time, stops at a date and time, with how long it works spelled out. A sentence
  says who can open it with which code and when, and the result screen offers copy and share.
- **Activity**: a timeline grouped by day (today, yesterday, …): who opened it and how, failed
  attempts and alarms. Counters for openings, failed attempts and alarms double as filters.
  Unlocks and locks sent from Home Assistant name the Home Assistant user who pressed the button
  (*Opened · App · via Home Assistant*, with Anton's avatar), or *Automation*; the safe itself
  only knows it was the app.
- Follows your Home Assistant theme, light or dark, and your language (English or Russian).

![Adding a temporary passcode](docs/screenshots/panel-add-passcode.png)

Only Home Assistant administrators can access the page or its management WebSocket API.
PIN changes from the panel go directly through that API, not HA service-call events. A
separate read-only dashboard card is available as a standalone project.

The **Safes** sidebar page is for individual members. It shows only the safes assigned to
that user in each entry’s Configure options, with lock/unlock controls and battery status.
Unlock requires explicit confirmation in the member page. Every native lock command
re-checks the per-entry assignment server-side, including after access is revoked. The
portal refreshes assignments every 30 seconds and on demand. It never loads PINs.

To manage multiple sites, set the optional **Site / location** for each integration entry
and assign each device to its existing Home Assistant Area. Both pages group by site and
area (the lock entity’s explicit area overrides the device’s area). Locations are labels,
not connectivity or permission boundaries. All safes must be reachable by this HA instance
through local Bluetooth or supported remote Bluetooth proxies. Separate HA servers are
not aggregated. The administrator’s **Connectivity** tab shows registered local and remote
Bluetooth adapters, cached coverage for each configured safe, optional slot allocation
reports and the last successful BLE connection. HA selects a path automatically;
this view does not pin safes to proxies or treat an advertisement as a connection.
See the [multi-room Bluetooth proxy setup guide](docs/bluetooth-proxies.md).
Native HA entity visibility is controlled by HA; the member portal filters
its own API, but does not make other HA entity states invisible.

### Diagnostics and command verification

**Populife → Diagnostics** (administrators only) shows per-safe connectivity failures,
typed BLE/protocol errors, denied access, attempts interrupted during the command,
and the outcome and latency of every completed Home Assistant lock/unlock attempt.
The history distinguishes connection, command, and bolt-state verification stages.
A successful response from the firmware is not independent physical evidence the bolt
has moved. The integration never retries an ambiguous motor command automatically.
A command attempted without matching firmware readback creates a warning in HA
**Repairs**, one per safe, which is cleared after a later firmware-confirmed command.
Inspect the physical safe before retrying. The warning clearing is not a physical
inspection.

The history is local and contains controlled error categories and protocol error
bytes, never PINs, keys, user identifiers or raw exception messages. It records
up to 100 motor outcomes and 100 other issue groups per safe, with a 30-day visible
history (expired rows are pruned on load, read and write). Repeated non-motor
failures within five minutes are grouped. Buffered records are saved after a short
delay and on orderly shutdown/unload; sudden loss of power may lose unsaved records.
The native downloadable HA diagnostics include this structured history. Existing
system logs and the safe's own activity log are separate; setup errors before a
safe is configured remain in the config flow, not the per-safe journal. No external
telemetry is transmitted and no additional radio scans or lock commands are triggered
by opening the diagnostic page.

## How it works

```mermaid
flowchart LR
    safe["🔐 Populife safe"]
    proxy["ESP32<br/>Bluetooth proxy"]
    pi["Home Assistant<br/>(e.g. Raspberry Pi 5)"]
    you["📱 You, anywhere"]

    safe -- "BLE advertisements<br/>(state, battery)" --> proxy
    proxy -- "AES-encrypted commands<br/>(TTLock BLE V3)" --> safe
    proxy <-- Wi-Fi --> pi
    pi <-- "HA app / remote access" --> you
```

Populife hardware runs Sciener/TTLock firmware. The integration speaks its **TTLock BLE V3**
protocol through the MIT-licensed [`ttlock-ble`](https://github.com/roquerodrigo/ttlock-ble)
library:

| Layer | What happens |
| --- | --- |
| Discovery | The safe advertises GATT service `0x1910`; Home Assistant matches it and offers setup. |
| State | Manufacturer data in every advertisement carries the bolt bit, battery level and MAC address. |
| Transport | Commands are written to characteristic `0xFFF2`; replies arrive as notifications on `0xFFF4`. |
| Security | Every frame is AES-128 encrypted with the safe's own key. Unlocking needs a one-time token from the safe (`CHECK_USER_TIME`) plus the unlock key. |

Anyone in range can *see* a safe, but only the holder of its key can open it.

## Entities

| Entity | Description |
| --- | --- |
| `lock.<safe>` | Lock / unlock. Shows `locking` / `unlocking` while a command runs. |
| `sensor.<safe>_battery` | Battery level (diagnostic). |
| `sensor.<safe>_signal_strength` | RSSI in dBm (diagnostic, disabled by default). |
| `sensor.<safe>_last_unlock` | When the safe was last opened, from its own operation log. |
| `sensor.<safe>_last_unlock_method` | How it was opened: app, keypad, fingerprint, card, mechanical key, gateway or remote. |
| `sensor.<safe>_clock_drift` | Seconds the safe's clock is ahead (or behind, negative) of Home Assistant (diagnostic). |
| `button.<safe>_refresh` | Read everything from the safe again: state, device info, clock, settings, counts, log. |
| `event.<safe>_operation` | Fires for every new operation-log record, typed by method (also `failed` and `alarm`). Shows in the device's **Activity**. |

The safe keeps its own operation log, and its advertisements say when there are new records.
Home Assistant then connects briefly and reads them, so openings that happened while Home
Assistant was offline still appear. Keypad codes are never put into events or attributes;
only fingerprint and card IDs are.

After a restart, Home Assistant connects once to read the bolt state, battery, admin settings
and new log records. Model, firmware, hardware revision and serial number are stored on the
device. A battery below 20% raises a **Repairs** issue that clears again from 25%.

**Download diagnostics** on the device page also includes what the safe reports about
itself over Bluetooth: the features its firmware supports, its model variant, manufacture
date and internal clock, and the fingerprint slots. Keys are redacted.

With an **admin key** (the owner's key, or a manual key that includes the Bluetooth admin
password) you also get:

| Entity | Description |
| --- | --- |
| `number.<safe>_auto_lock_delay` | Seconds before the safe re-locks itself; `0` turns auto-lock off. |
| `switch.<safe>_lock_sound` | Keypad and bolt beep. |
| `button.<safe>_sync_clock` | Set the safe's clock to Home Assistant's local time. |
| `select.<safe>_lock_volume` | Beep volume, low to high. Only appears on safes with a speaker. |
| `sensor.<safe>_fingerprints` | Number of enrolled fingerprints (diagnostic). |
| `sensor.<safe>_passcodes` | Number of keypad passcodes the safe reports (diagnostic). |

These settings are read right after startup, or on demand with `homeassistant.update_entity`.

### Who may operate the safe

Home Assistant administrators can open the management panel and manage credentials and
settings. Non-admin users selected in **Settings → Devices & services → Populife → Configure**
can use the native lock entity to lock and unlock, but cannot manage settings or PINs.
Each safe has its own operator list. Calls with no user context (trusted automations and HA internals) remain supported. A denied
entity action emits `populife_access_denied` with the entity and user ID.

### Credential privacy and upgrading to 0.8

The old device-page passcode console and **Show full passcodes** option have been removed.
Use the administrator-only sidebar panel instead. The passcode count sensor exposes only
a number; PINs are never deliberately published in HA entity states or notifications by
the new panel. Full codes are still stored locally in HA private storage (not encrypted);
protect backups and host access. Debug logging, the browser and clipboard can contain
credentials. Do not publish logs before redacting them.

On upgrade, obsolete form entities and the existing integration passcode notification are
removed. Replace dashboards/automations referencing the old form entities. Existing
Recorder history, logs, traces and backups are NOT automatically purged; if raw codes
were previously exposed, rotate those codes and review retained copies.

Names, permanent and temporary PINs, generation, deletion and sharing are now managed
from the administrator panel. A temporary code syncs the safe clock before writing.
The separate dashboard card displays only current user-visible status and optional
battery, signal and last-open time; it has no actuation or credential API.

### Keypad passcode actions (admin key; HA admin or trusted automation)

These compatibility actions remain for YAML automations. Service payloads and automation
traces may retain PINs; use the administrator panel for interactive changes.

| Action | What it does |
| --- | --- |
| `populife.add_passcode` | Add a 4–9 digit code: permanent, or valid between `start` and `end`; optional `name`. |
| `populife.delete_passcode` | Remove a code. |
| `populife.clear_passcodes` | Remove **every** code, including ones made in the app. There's no undo. |
| `populife.list_passcodes` | Return the codes the safe reports (response data). |
| `populife.list_fingerprints` | Return the enrolled fingerprints: slot and validity. |

```yaml
# A code for a guest that works only this weekend
action: populife.add_passcode
target:
  entity_id: lock.office_safe
data:
  code: "482916"
  name: "Guest, this weekend"
  start: "2026-11-07 09:00:00"
  end: "2026-11-08 20:00:00"
```

The safe only lists codes made in the app after they've been used once.

## Requirements

- Home Assistant **2026.10** or newer.
- A Bluetooth radio within range of the safe, usually a few metres through walls:
  - the built-in Bluetooth of a Raspberry Pi or other host,
  - a USB Bluetooth adapter, or
  - an [ESPHome Bluetooth proxy](https://esphome.io/components/bluetooth_proxy/). This is the
    best option when Home Assistant runs far from the safe; any ESP32 board works.
- The safe paired in the Populife (or TTLock) app, so that it has a key.

## Installation

### Home Assistant Marketplace (2026.11 and newer; recommended)

[![Open Populife in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Antonio112009&repository=ha-populife&category=integration)

Or open **Settings → Marketplace**, add
`https://github.com/Antonio112009/ha-populife` as an **Integration** custom repository and
install **Populife**. Restart if requested. Populife is not yet in the default catalog.

### HACS (2026.10)

[![Open Populife in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Antonio112009&repository=ha-populife&category=integration)

Or manually: **HACS → ⋮ → Custom repositories**, add the same repository as an
**Integration**, install **Populife**, then restart Home Assistant.

### Manual

Download `populife.zip` from the [latest release](https://github.com/Antonio112009/ha-populife/releases/latest),
extract it into `config/custom_components/populife/`, and restart Home Assistant.

## Setup

[![Open your Home Assistant instance and start setting up Populife.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=populife)

1. Touch the safe's keypad to wake it. Home Assistant shows **Discovered: S…_xxxxxx** under
   **Settings → Devices & services**. You can also click the button above to pick the safe
   from the list.
2. Choose how to provide the key:
   - **Import from account.** Sign in once. Home Assistant downloads this safe's key and
     discards your password. On first use the cloud emails a verification code. This works
     for accounts on the shared TTLock servers. Populife accounts live on Populife's own
     servers and are rejected here, so use one of the next two options.
   - **Paste lock data.** Paste the lock details JSON from the app's sync response, for
     example as a proxy app on your phone shows it. Home Assistant reads the AES key, unlock
     key, admin password, flag position and firmware ids (`groupId` / `orgId`) from it.
   - **Enter manually.** Fill in the AES key (16 hex bytes) and the unlock key, either as
     digits or as the encoded `lockKey`. Optionally add the admin password, flag position,
     group ID and org ID.

   Home Assistant connects to the safe once to check the key before saving. If the safe isn't
   in range yet, setup offers **Scan again**.

> [!IMPORTANT]
> The **Admin code** shown in the Populife app is the keypad passcode, not the Bluetooth admin
> password. Do not enter it in the manual form.

If the safe later rejects the key (revoked, or the safe was reset), Home Assistant asks you to
re-authenticate. To swap the key yourself, use **Reconfigure** on the integration entry.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Safe is not discovered | Touch the keypad, then move a Bluetooth proxy closer. Check **Settings → Connectivity → Bluetooth → Adapters** (HA 2026.12) to see whether any adapter hears it. |
| `No connectable Bluetooth adapter or proxy can reach …` | The safe was heard only by a passive scanner. Use a proxy with `active: true` within range. |
| Lock state is `unknown` | No advertisement has arrived since restart yet. Wake the safe once. |
| Login fails during import | Use **Enter manually**, or open an issue with the error text. |

For logs, add this to `configuration.yaml`:

```yaml
logger:
  logs:
    custom_components.populife: debug
    ttlock_ble: debug
```

## Roadmap

- [x] Bluetooth discovery, lock / unlock, battery and signal sensors
- [x] Cloud key import and manual key entry, reauth and reconfigure
- [x] Admin settings: auto-lock delay, lock sound, clock sync
- [x] Operation-log events
- [x] "Scan again" in setup when no safe is in range yet
- [x] Paste lock data copied from the app
- [x] Keypad passcode actions (add, delete, clear, list)
- [x] Operation log import with last-unlock sensors, even for openings while offline
- [x] State, device info and settings read after startup
- [x] Low-battery repair issue
- [x] Admin-only passcode management with names, temporary windows and "unlocked by"
- [x] Access control: admin-only management, allowed lock operators, no credential-bearing entities
- [x] Safe panel in the sidebar: state, passcodes, activity and fingerprints in one place
- [x] Metrics read from the safe: clock drift, fingerprint and passcode counts, features and
      properties, volume, refresh button
- [ ] Optional [Populife Open API](https://open.populife.co/doc/index_en.html) support:
      create one-time and time-limited PIN codes from automations, and import the unlock history
- [ ] Confirmed-models list and device-specific quirks
- [ ] Submission to the Home Assistant Marketplace / HACS default catalog

## Development

```bash
uv sync
uv run pre-commit install
uv run pytest
```

The panel lives in [`frontend/`](frontend) (TypeScript, Lit, Vite) and is built into
`custom_components/populife/frontend/populife-panel.js`, which is committed so HACS installs it
with the integration. CI fails if the committed build doesn't match the sources.

```bash
cd frontend
npm ci
npm run dev    # the panel against a mocked Home Assistant, at /dev/index.html
npm test
npm run build  # rebuild the panel, then commit the result
```

| Check | Tooling |
| --- | --- |
| Lint and format | [ruff](https://docs.astral.sh/ruff/) with every rule enabled |
| Types | mypy `--strict` |
| Tests | `pytest-homeassistant-custom-component`, 90% coverage floor |
| Home Assistant | [hassfest](https://developers.home-assistant.io/blog/2020/04/16/hassfest/) |
| HACS | [hacs/action](https://github.com/hacs/action) |
| Security | CodeQL |
| Version bump | PRs that change the integration must raise the manifest version |

### Trunk-based workflow

```mermaid
flowchart LR
    branch["feature branch<br/>feat/… · fix/…"] -- "pull request" --> checks{"CI · hassfest · HACS<br/>CodeQL · version bump"}
    checks -- "squash merge" --> main["main (protected)"]
    main -- "new version?" --> release["GitHub release<br/>+ populife.zip"]
    release --> hacs["HACS update<br/>in Home Assistant"]
```

1. Branch off `main`, make the change and open a pull request. Direct pushes to `main` are
   blocked.
2. If the PR changes `custom_components/` or `hacs.json`, bump the version (semver):

   ```bash
   uv run python scripts/bump_version.py patch   # or minor / major / X.Y.Z
   ```

   In VS Code: **Terminal → Run Task → Bump version**. In Claude Code: `/bump-version`.
3. Once every check is green, squash-merge. The release workflow publishes `vX.Y.Z` with
   `populife.zip`, and HACS offers it as an update. Merges that keep the version (docs, CI,
   dev dependencies) publish nothing.

## Credits

- [`ttlock-ble`](https://github.com/roquerodrigo/ttlock-ble): the async TTLock BLE V3 library
  this integration is built on.
- The Home Assistant community's TTLock reverse-engineering work.

## Disclaimer

This project is not affiliated with, endorsed by, or supported by Populife, Sciener or TTLock.
The protocol is reverse-engineered and could break with a firmware update. Use it at your own
risk, and keep a physical way into your safe.

## License

[MIT](LICENSE)
