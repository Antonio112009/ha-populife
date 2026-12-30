/** A fake Home Assistant for developing and testing the panel without a real install. */

import type { HassEntity, HomeAssistant, Passcode, Safe } from "../src/types";

const ENTRY = "01M5340C225ZASYKJ3NSEYHKPZ";
const PREFIX = "s8534_549605";

export const SAFE: Safe = {
  entry_id: ENTRY,
  title: "S8534_549605",
  location: "Hague House",
  area: "Studio A",
  address: "78:58:44:05:96:54",
  admin_key: true,
  can_operate: true,
  entities: {
    lock: `lock.${PREFIX}`,
    battery: `sensor.${PREFIX}_battery`,
    signal: `sensor.${PREFIX}_signal_strength`,
    clock_drift: `sensor.${PREFIX}_clock_drift`,
    last_unlock: `sensor.${PREFIX}_last_unlock`,
    last_unlock_method: `sensor.${PREFIX}_last_unlock_method`,
    last_unlocked_by: `sensor.${PREFIX}_last_unlocked_by`,
    fingerprints: `sensor.${PREFIX}_fingerprints`,
    passcodes: `sensor.${PREFIX}_passcodes`,
    operation: `event.${PREFIX}_operation`,
    refresh: `button.${PREFIX}_refresh`,
    sync_clock: `button.${PREFIX}_sync_clock`,
    auto_lock: `number.${PREFIX}_auto_lock_delay`,
  },
};

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);
const iso = (date: Date) => date.toISOString();

function entity(
  entityId: string,
  state: string,
  attributes: Record<string, unknown> = {},
): HassEntity {
  const now = iso(new Date());
  return { entity_id: entityId, state, attributes, last_changed: now, last_updated: now };
}

export interface MockOptions {
  language?: string;
  canOperate?: boolean;
  isAdmin?: boolean;
  adminKey?: boolean;
  lockState?: string;
  clockDrift?: number;
  multipleSafes?: boolean;
  sameLocationSafe?: boolean;
  assignedEntries?: string[];
}

export function createMockHass(options: MockOptions = {}): HomeAssistant & {
  calls: { domain: string; service: string; data: Record<string, unknown> }[];
  wsCalls: Record<string, unknown>[];
} {
  const e = SAFE.entities as Required<Safe["entities"]>;
  const lastUnlock = minutesAgo(38);
  const passcodes: Passcode[] = [
    { name: "Mama", code: "482916", type: "permanent", start: null, end: null, on_safe: true },
    {
      name: "Guest this weekend",
      code: "7319",
      type: "timed",
      start: iso(minutesAgo(60 * 20)),
      end: iso(minutesAgo(-60 * 28)),
      on_safe: true,
    },
    {
      name: "Plumber",
      code: "550281",
      type: "timed",
      start: iso(minutesAgo(60 * 72)),
      end: iso(minutesAgo(60 * 48)),
      on_safe: true,
    },
    {
      name: null,
      code: "2580",
      type: "period",
      start: null,
      end: iso(minutesAgo(-60 * 24 * 30)),
      on_safe: true,
    },
  ];

  const states: Record<string, HassEntity> = {
    [e.lock]: entity(e.lock, options.lockState ?? "locked"),
    [e.battery]: entity(e.battery, "86"),
    [e.signal]: entity(e.signal, "-64"),
    [e.sync_clock]: entity(e.sync_clock, "unknown"),
    [e.clock_drift]: entity(e.clock_drift, String(options.clockDrift ?? 4.2)),
    [e.last_unlock]: entity(e.last_unlock, iso(lastUnlock)),
    [e.last_unlock_method]: entity(e.last_unlock_method, "keypad"),
    [e.last_unlocked_by]: entity(e.last_unlocked_by, "Mama"),
    [e.fingerprints]: entity(e.fingerprints, "2"),
    [e.passcodes]: entity(e.passcodes, String(passcodes.length)),
    [e.operation]: entity(e.operation, iso(lastUnlock)),
    [e.auto_lock]: entity(e.auto_lock, "5"),
  };

  const archive: Safe = {
    entry_id: "archive-entry",
    title: "Archive safe",
    address: "78:58:44:05:96:55",
    admin_key: true,
    can_operate: true,
    location: "Office",
    area: "Archive",
    entities: {
      sync_clock: "button.archive_sync_clock",
      lock: "lock.archive_safe",
      battery: "sensor.archive_safe_battery",
    },
  };
  if (options.multipleSafes) {
    states["button.archive_sync_clock"] = entity("button.archive_sync_clock", "unknown");
    states["lock.archive_safe"] = entity("lock.archive_safe", "locked");
    states["sensor.archive_safe_battery"] = entity("sensor.archive_safe_battery", "72");
  }
  const studioTwo: Safe = {
    ...SAFE,
    entry_id: "studio-two-entry",
    title: "Studio safe 2",
    address: "78:58:44:05:96:56",
    entities: { lock: "lock.studio_safe_2", battery: "sensor.studio_safe_2_battery" },
  };
  if (options.sameLocationSafe) {
    states["lock.studio_safe_2"] = entity("lock.studio_safe_2", "locked");
    states["sensor.studio_safe_2_battery"] = entity("sensor.studio_safe_2_battery", "94");
  }
  const portfolio = options.multipleSafes
    ? [SAFE, ...(options.sameLocationSafe ? [studioTwo] : []), archive]
    : [SAFE];
  const operations: [number, string, string, string | null, string | null, string | null][] = [
    [38, "keypad", "unlock", "Mama", null, null],
    [95, "fingerprint", "unlock", null, "2", null],
    [180, "failed", "other", null, null, null],
    [60 * 26, "app", "unlock", "Anton", null, "home_assistant"],
    [60 * 27, "app", "lock", "Anton", null, "home_assistant"],
    [60 * 49, "keypad", "unlock", "Guest this weekend", null, null],
    [60 * 75, "alarm", "other", null, null, null],
  ];

  const calls: { domain: string; service: string; data: Record<string, unknown> }[] = [];
  const wsCalls: Record<string, unknown>[] = [];
  const hass = {
    states,
    language: options.language ?? "en",
    locale: { language: options.language ?? "en" },
    user: { id: "u1", name: "Anton", is_admin: options.isAdmin ?? true },
    calls,
    wsCalls,
    async callWS<T>(message: Record<string, unknown>): Promise<T> {
      wsCalls.push(message);
      await new Promise((resolve) => setTimeout(resolve, 150));
      switch (message.type) {
        case "populife/safes":
          if (!hass.user.is_admin) throw new Error("Administrator access required");
          return {
            safes: portfolio.map((s) => ({
              ...s,
              can_operate: options.canOperate ?? true,
              admin_key: options.adminKey ?? true,
            })),
          } as T;
        case "populife/health": {
          if (!hass.user.is_admin) throw new Error("Administrator access required");
          return {
            safes: portfolio.map((s) => ({
              title: s.title,
              entry_id: s.entry_id,
              location: s.location,
              area: s.area,
              available: s.entry_id !== archive.entry_id,
              battery: s.entry_id === archive.entry_id ? 72 : 86,
              reported: s.entry_id === archive.entry_id ? null : "locked",
              last_ble_contact: iso(minutesAgo(8)),
              records:
                s.entry_id === ENTRY
                  ? [
                      {
                        time: iso(minutesAgo(3)),
                        operation: "unlock",
                        phase: "verify",
                        outcome: "failed",
                        reason: "state_mismatch",
                        cause: null,
                        code: null,
                        expected: "unlocked",
                        reported: "locked",
                        duration_ms: 2300,
                        count: 1,
                      },
                      {
                        time: iso(minutesAgo(14)),
                        operation: "lock",
                        phase: "verify",
                        outcome: "confirmed",
                        reason: null,
                        cause: null,
                        code: null,
                        expected: "locked",
                        reported: "locked",
                        duration_ms: 700,
                        count: 1,
                      },
                    ]
                  : s.entry_id === archive.entry_id
                    ? [
                        {
                          time: iso(minutesAgo(5)),
                          operation: "refresh",
                          phase: "connect",
                          outcome: "failed",
                          reason: "device_not_found",
                          cause: null,
                          code: null,
                          expected: null,
                          reported: null,
                          duration_ms: 45,
                          count: 3,
                        },
                      ]
                    : [],
            })),
          } as T;
        }
        case "populife/connectivity": {
          if (!hass.user.is_admin) throw new Error("Administrator access required");
          const adapters = [
            {
              source: "pi-bt",
              name: "Home Assistant Bluetooth",
              kind: "uart",
              connectable: true,
              scanning: true,
              slots: null,
            },
            {
              source: "floor-1",
              name: "Studio A proxy",
              kind: "remote",
              connectable: true,
              scanning: true,
              slots: { free: 2, total: 3 },
            },
            {
              source: "floor-2",
              name: "Archive proxy",
              kind: "remote",
              connectable: true,
              scanning: true,
              slots: { free: 3, total: 3 },
            },
          ];
          return {
            updated_at: iso(new Date()),
            adapters,
            safes: portfolio.map((safe) => ({
              entry_id: safe.entry_id,
              title: safe.title,
              address: safe.address,
              location: safe.location,
              area: safe.area,
              last_ble_contact: iso(minutesAgo(8)),
              reachable: true,
              sightings:
                safe.entry_id === archive.entry_id
                  ? [{ source: "floor-2", rssi: -53 }]
                  : [
                      { source: "floor-1", rssi: -49 },
                      { source: "pi-bt", rssi: -80 },
                    ],
              preferred_source: safe.entry_id === archive.entry_id ? "floor-2" : "floor-1",
              allocated_sources: safe.entry_id === ENTRY ? ["floor-1"] : [],
            })),
          } as T;
        }
        case "populife/accessible_safes":
          return {
            safes: portfolio
              .filter(
                (s) =>
                  hass.user.is_admin ||
                  (options.canOperate !== false &&
                    (options.assignedEntries?.includes(s.entry_id) ?? s.entry_id === ENTRY)),
              )
              .map((s) => ({
                entry_id: s.entry_id,
                title: s.title,
                location: s.location,
                area: s.area,
                can_operate: true,
                entities: {
                  lock: s.entities.lock,
                  battery: s.entities.battery,
                  signal: s.entities.signal,
                },
              })),
          } as T;
        case "populife/passcodes":
          return {
            passcodes: [...passcodes],
            fingerprints: [
              { slot: 1, start: null, end: null },
              { slot: 2, start: null, end: iso(minutesAgo(-60 * 24 * 90)) },
            ],
          } as T;
        case "populife/add_passcode":
          passcodes.push({
            name: (message.name as string | undefined) ?? null,
            code: message.code as string,
            type: message.end ? "timed" : "permanent",
            start: (message.start as string | undefined) ?? null,
            end: (message.end as string | undefined) ?? null,
            on_safe: true,
          });
          states[e.passcodes] = entity(e.passcodes, String(passcodes.length));
          return {} as T;
        case "populife/delete_passcode": {
          const index = passcodes.findIndex((p) => p.code === message.code);
          if (index >= 0) passcodes.splice(index, 1);
          states[e.passcodes] = entity(e.passcodes, String(passcodes.length));
          return {} as T;
        }
        case "populife/generate":
          return { code: String(100000 + Math.floor(Math.random() * 899999)) } as T;
        case "history/history_during_period":
          return {
            [e.operation]: operations.map(([minutes, method, action, user, credential, via]) => ({
              s: iso(minutesAgo(minutes)),
              lu: minutesAgo(minutes).getTime() / 1000,
              a: {
                event_type: method,
                action,
                user,
                credential,
                via,
                time: iso(minutesAgo(minutes)),
              },
            })),
          } as T;
        default:
          throw new Error(`Unexpected command ${String(message.type)}`);
      }
    },
    async callService(domain: string, service: string, data: Record<string, unknown> = {}) {
      calls.push({ domain, service, data });
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (domain === "lock") {
        const id = String(data.entity_id);
        states[id] = entity(id, service === "unlock" ? "unlocked" : "locked");
      }
      if (domain === "button" && data.entity_id === e.sync_clock) {
        states[e.clock_drift] = entity(e.clock_drift, "0");
      }
      states[e.passcodes] = entity(e.passcodes, String(passcodes.length));
      return {};
    },
  };
  return hass;
}
