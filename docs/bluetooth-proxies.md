# Multiple rooms and Bluetooth proxies

Populife does not require its own gateway service. Home Assistant's Bluetooth
integration supplies local adapters and compatible remote BLE proxies to the same
locked-safe coordinator. Keep one config entry per physical safe, regardless of
the number of radios that receive its advertisements.

```mermaid
flowchart LR
    HA[Home Assistant] <-->|LAN / Wi-Fi| P1[Entrance ESPHome proxy]
    HA <-->|LAN / Wi-Fi| P2[Upstairs ESPHome proxy]
    HA <-->|LAN / Wi-Fi| P3[Downstairs ESPHome proxy]
    P1 <-->|BLE| S1[Entrance safe]
    P2 <-->|BLE| S2[Room 201 safe]
    P2 <-->|BLE| S3[Room 202 safe]
    P3 <-->|BLE| S4[Room 101 safe]
    P1 -. overlapping BLE coverage .-> S2
    U[Authorized HA user] <-->|HA remote access| HA
```

## Install a proxy

1. Choose an ESPHome-compatible board with Bluetooth Low Energy, such as an ESP32
   with BLE and Wi-Fi (or a supported Ethernet proxy). A Wi-Fi-only board is not
   enough. Use an appropriate safe, continuously powered enclosure and reliable
   power source. Keep it outside the safe and away from metal obstacles.
2. Follow the [ESPHome Bluetooth proxy instructions](https://esphome.io/components/bluetooth_proxy/)
   or the [ESPHome web installer for Bluetooth proxies](https://esphome.github.io/bluetooth-proxies/).
   Use a unique device name per room/floor, for example `entrance-ble` or
   `upstairs-ble`. Enable **active GATT connections**; passive advertisement-only
   forwarding cannot send lock commands.
3. If using ESPHome Device Builder instead of a ready-made configuration, merge
   these components into the board-specific ESPHome configuration (not into a
   Home Assistant YAML file):

   ```yaml
   # Board-specific esp32/ethernet/wifi settings belong in the full ESPHome config.
   # Use the encrypted native API with a unique generated key, stored in secrets.
   api:
     encryption:
       key: !secret entrance_ble_api_key

   esp32_ble_tracker:

   bluetooth_proxy:
     active: true
   ```

   The excerpt assumes an existing ESP32 device configuration with Wi-Fi or
   Ethernet. Use the installer/device's documented configuration for the actual
   hardware and secure OTA updates; do not copy firmware secrets between nodes.
4. Add the node to Home Assistant using the
   [ESPHome integration](https://www.home-assistant.io/integrations/esphome/).
   In HA 2026.12, open **Settings → Connectivity → Bluetooth → Adapters** and
   check the proxy appears. Older HA versions may expose adapters under the
   Bluetooth integration in **Settings → Devices & services**.
5. Place the module near the intended safes and confirm each safe can be
   discovered. Give each safe a unique name; assign its device to a Home Assistant
   Area and optionally set **Site / location** in the entry's Configure options.
   Assign allowed users separately for each entry. More than one safe in the same
   area is supported. An ESPHome device's own name/area is configured in HA, not
   by Populife.

## Populife → Connectivity (administrators only)

| Field | Meaning |
| --- | --- |
| Registered adapters | Local Bluetooth adapters and remote scanners currently registered with HA, not a list of every offline/previously paired proxy. |
| GATT capable | HA reports the scanner can make connections. Advertisement-only scanners cannot operate the safe. |
| Scanning / paused or quiet | Current scanner flag. Pausing may be normal during a BLE connection. This is not a network uptime monitor. |
| Cached sightings | Configured safes in each scanner's discovery cache, with their last cached RSSI. The same safe may appear on several adapters. Cached entries may remain for a while. |
| HA's preferred advertisement | HA's last connectable advertisement source, when also present in the current scanner inventory. This is NOT a permanent route or proof of an established connection. |
| Slot reported allocated | Adapter's optional connection-slot allocation report, filtered to configured Populife safes. A reservation can be transient; absence does not prove disconnection. |
| Slots free | Adapter's reported capacity across all BLE devices. Capacity varies by hardware and configuration; do not hard-code the number of safes. |
| Last successful BLE connection | Time Populife successfully opened a BLE connection since this HA session started. Not proof of actuation, and not historical attribution to a particular proxy. |

The snapshot refreshes every 15 seconds while the tab is open, or on demand.
Viewing topology does not scan separately, connect to a safe, send a BLE command,
or read unrelated Bluetooth addresses. Home Assistant chooses a connection path
dynamically; Populife does not pin a safe to a scanner or use RSSI alone to infer a
successful command. If the adapter offers no allocation data, the current transport
is unknown. Connections are short-lived and released after operations, so empty
slot allocations are normal at rest.

## Network and multiple sites

The phone or browser talks to Home Assistant through your established authenticated
HA remote-access method. Home Assistant communicates with ESPHome over the network,
then the proxy communicates locally with each safe by BLE. The safe does not need
Wi-Fi or an internet connection. A proxy also does not extend access rights:
Populife still checks the requesting HA user's per-safe authorization.

Within one building, use stable Wi-Fi or Ethernet with overlapping BLE coverage
where possible. If using a separate IoT VLAN, allow the HA instance to reach the
ESPHome native API (normally TCP 6053); follow ESPHome/HA documentation for discovery
or add the device by address. Keep the API encrypted and avoid exposing it to the
public Internet. For another building, the proxy must be reachable from the same
HA over a trusted, routed private network (for instance site-to-site VPN); BLE
still works only near the remote proxy. A location label alone does not establish
a network path. Independent HA servers need a separate aggregation design.

## Commissioning checklist (real hardware)

- Add one HA Bluetooth adapter and two ESPHome proxies. Confirm both modes,
  capacity (where reported), names and registrations in the Connectivity tab.
- Add at least three test safes, two in the same area. Confirm separate entries,
  signal coverage from multiple scanners, and the correct area/location grouping.
- Confirm a passive-only proxy can detect a safe but cannot be used to operate it.
- With a person at the safe and recovery access available, issue one unlock and
  one lock from HA per safe; physically verify the bolt, not just the UI. Check
  the readback and operation log. Perform this with only the remote proxy in range.
- Disable one proxy while idle. Check it disappears when HA unregisters it and
  the remaining adapter can operate the same safe if in range.
- Interrupt Wi-Fi during an operation. Verify an unconfirmed/error state when
  appropriate, no automatic replay of the motor command, and recovery after a
  fresh report. A BLE acknowledgement or allocation is never physical proof.
- Simultaneously request commands for different safes under controlled conditions.
  Verify no command is routed to a different safe and slot exhaustion is handled.
- As a regular HA user, test assigned and unassigned safes and verify topology
  and PIN management are denied (also through the WebSocket API).
- Verify an unreachable safe does not appear as confirmed unlocked or locked.
  A firmware position report is still not an independent physical sensor;
  where a safe requires stronger assurance, use a manufacturer-supported bolt
  sensor or an independent authorized position sensor.

Tested API targets for this candidate: HA 2026.10 and 2026.12. Real ESPHome
hardware, firmware variants, congestion, and physical bolt response must be
validated before a release. The application's local and remote paths use the
same existing verified-command workflow.
