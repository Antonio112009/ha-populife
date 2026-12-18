/** Read-only administrator view of HA's Bluetooth coverage. */
import { LitElement, type PropertyValues, css, html, nothing } from "lit";

import { translator } from "./i18n";
import { groupSafes } from "./safe-groups";
import { shared } from "./styles";
import type { BluetoothAdapter, Connectivity, HomeAssistant } from "./types";

export class PopulifeConnectivity extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _snapshot: { state: true },
    _loading: { state: true },
    _error: { state: true },
  };
  declare hass?: HomeAssistant;
  declare _snapshot: Connectivity | null;
  declare _loading: boolean;
  declare _error: boolean;
  private generation = 0;
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    super();
    this._snapshot = null;
    this._loading = false;
    this._error = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.timer = setInterval(() => void this.refresh(), 15_000);
    if (this.hasUpdated && this.hass?.user?.is_admin) void this.refresh();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.timer);
    this.generation++;
    this._snapshot = null;
    this._loading = false;
  }

  override willUpdate(changed: PropertyValues<this>) {
    if (!changed.has("hass")) return;
    const old = changed.get("hass");
    if (!this.hass?.user?.is_admin || old?.user?.id !== this.hass.user.id || !old.user.is_admin) {
      this.generation++;
      this._snapshot = null;
      this._loading = false;
      this._error = false;
      if (this.hass?.user?.is_admin) void this.refresh();
    }
  }

  private async refresh() {
    if (!this.isConnected || !this.hass?.user?.is_admin || this._loading) return;
    const generation = ++this.generation;
    this._loading = true;
    this._error = false;
    try {
      const snapshot = await this.hass.callWS<Connectivity>({ type: "populife/connectivity" });
      if (generation === this.generation) this._snapshot = snapshot;
    } catch {
      if (generation === this.generation) {
        this._snapshot = null;
        this._error = true;
      }
    } finally {
      if (generation === this.generation) this._loading = false;
    }
  }

  override render() {
    if (!this.hass?.user?.is_admin) return nothing;
    const language = this.hass.locale?.language ?? this.hass.language;
    const t = translator(language);
    const snap = this._snapshot;
    const when = (value: string) => new Date(value).toLocaleString(language);
    const adapterName = (source: string) =>
      snap?.adapters.find((adapter) => adapter.source === source)?.name ?? source;
    const kind = (adapter: BluetoothAdapter) =>
      t(adapter.kind === "remote" ? "proxy" : `adapter_${adapter.kind}`);

    return html`
      <div class="layout">
        <header class="heading">
          <div>
            <h1>${t("connectivity")}</h1>
            <p class="muted">${t("connectivity_intro")}</p>
          </div>
          <button ?disabled=${this._loading} @click=${() => void this.refresh()}>
            <ha-icon icon="mdi:refresh"></ha-icon>${t("refresh")}
          </button>
        </header>
        ${
          this._error
            ? html`<p class="card" role="alert">${t("connectivity_failed")}</p>`
            : !snap
              ? html`<p role="status">${t("loading")}</p>`
              : html` <div class="metrics">
                    <div class="card metric">
                      <span class="muted">${t("registered_adapters")}</span>
                      <strong>${snap.adapters.length}</strong>
                    </div>
                    <div class="card metric">
                      <span class="muted">${t("active_adapters")}</span>
                      <strong
                        >${snap.adapters.filter((adapter) => adapter.connectable).length}</strong
                      >
                    </div>
                    <div class="card metric">
                      <span class="muted">${t("reachable_safes")}</span>
                      <strong
                        >${snap.safes.filter((safe) => safe.reachable).length} /
                        ${snap.safes.length}</strong
                      >
                    </div>
                  </div>
                  <h2>${t("adapters")}</h2>
                  ${
                    snap.adapters.length === 0
                      ? html`<p class="card">${t("no_adapters")}</p>`
                      : html`<div class="adapters">
                          ${snap.adapters.map(
                            (adapter) =>
                              html` <section class="card adapter">
                                <div class="adapter-heading">
                                  <ha-icon
                                    icon=${adapter.kind === "remote" ? "mdi:access-point" : "mdi:bluetooth"}
                                  ></ha-icon>
                                  <div>
                                    <h3>${adapter.name}</h3>
                                    <span class="muted small"
                                      >${kind(adapter)} · ${adapter.source}</span
                                    >
                                  </div>
                                </div>
                                <div class="tags">
                                  <span class="tag ${adapter.connectable ? "positive" : ""}"
                                    >${t(adapter.connectable ? "connectable" : "passive_only")}</span
                                  >
                                  <span class="tag"
                                    >${t(adapter.scanning ? "scanning" : "not_scanning")}</span
                                  >
                                </div>
                                <p class="muted small">
                                  ${adapter.slots ? t("free_slots", { free: adapter.slots.free, total: adapter.slots.total }) : t("slots_unknown")}
                                </p>
                                <div class="adapter-safes">
                                  ${snap.safes
                                    .filter(
                                      (safe) =>
                                        safe.sightings.some(
                                          (row) => row.source === adapter.source,
                                        ) || safe.allocated_sources.includes(adapter.source),
                                    )
                                    .map(
                                      (safe) =>
                                        html` <div class="detected">
                                          <div>
                                            <strong>${safe.title}</strong
                                            ><span class="muted small location"
                                              >${[safe.location, safe.area].filter(Boolean).join(" / ") || t("unassigned")}</span
                                            >
                                          </div>
                                          <div class="route">
                                            ${
                                              safe.sightings
                                                .filter((row) => row.source === adapter.source)
                                                .map((row) => `${row.rssi} dBm`)
                                                .join("") || "—"
                                            }
                                            ${safe.allocated_sources.includes(adapter.source) ? html`<span class="tag positive">${t("slot_allocated")}</span>` : nothing}
                                          </div>
                                        </div>`,
                                    )}
                                  ${!snap.safes.some((safe) => safe.sightings.some((row) => row.source === adapter.source) || safe.allocated_sources.includes(adapter.source)) ? html`<p class="muted small">${t("no_sightings")}</p>` : nothing}
                                </div>
                              </section>`,
                          )}
                        </div>`
                  }
                  <h2>${t("safe_routes")}</h2>
                  ${snap.safes.length === 0 ? html`<p class="card">${t("no_safes")}</p>` : nothing}
                  ${groupSafes(snap.safes, t("unassigned")).map(
                    (group) =>
                      html` <section class="card coverage">
                        <h3 class="muted">${group.label}</h3>
                        ${group.safes.map(
                          (safe) =>
                            html` <div class="safe-route">
                              <div class="safe-heading">
                                <strong
                                  ><ha-icon icon="mdi:safe-square-outline"></ha-icon>
                                  ${safe.title}</strong
                                >
                                <span class="tag ${safe.reachable ? "positive" : "caution"}"
                                  >${t(safe.reachable ? "reachable" : "no_route")}</span
                                >
                              </div>
                              <dl>
                                <dt>${t("cached_sightings")}</dt>
                                <dd>
                                  ${safe.sightings.length ? safe.sightings.map((row) => `${adapterName(row.source)} (${row.rssi} dBm)`).join(" · ") : t("no_detected")}
                                </dd>
                                <dt>${t("preferred_advertisement")}</dt>
                                <dd>
                                  ${safe.preferred_source ? adapterName(safe.preferred_source) : "—"}
                                </dd>
                                <dt>${t("slot_allocated")}</dt>
                                <dd>
                                  ${safe.allocated_sources.length ? safe.allocated_sources.map(adapterName).join(", ") : t("path_unknown")}
                                </dd>
                                <dt>${t("last_ble_contact")}</dt>
                                <dd>
                                  ${safe.last_ble_contact ? when(safe.last_ble_contact) : t("not_connected_session")}
                                </dd>
                              </dl>
                            </div>`,
                        )}
                      </section>`,
                  )}
                  <footer class="muted small">
                    <p>${t("connectivity_hint")}</p>
                    <p>${t("updated", { when: when(snap.updated_at) })}</p>
                  </footer>`
        }
        <div class="links">
          <a
            href="https://esphome.io/components/bluetooth_proxy/"
            target="_blank"
            rel="noopener noreferrer"
            >${t("setup_proxy")} ↗</a
          >
          <a
            href="https://www.home-assistant.io/integrations/bluetooth/#configuration-options"
            target="_blank"
            rel="noopener noreferrer"
            >${t("manage_adapters")} ↗</a
          >
        </div>
      </div>
    `;
  }

  static override styles = [
    shared,
    css`
      .layout {
        max-width: 1200px;
        margin: 0 auto;
        padding: 24px;
        display: grid;
        gap: 16px;
      }
      .heading,
      .adapter-heading,
      .safe-heading,
      .detected {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .heading h1 {
        font-size: 1.55rem;
        margin: 0;
      }
      .heading p {
        max-width: 72ch;
        margin: 6px 0 0;
      }
      .metrics,
      .adapters {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));
        gap: 12px;
      }
      .metric {
        display: grid;
        gap: 8px;
      }
      .metric strong {
        font-size: 1.85rem;
        font-variant-numeric: tabular-nums;
      }
      .adapter {
        min-width: 0;
      }
      .adapter-heading {
        justify-content: flex-start;
        overflow-wrap: anywhere;
      }
      .adapter-heading ha-icon {
        color: var(--primary-color);
        --mdc-icon-size: 30px;
      }
      h3 {
        font-size: 1rem;
        margin: 0 0 3px;
      }
      .tags,
      .links {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 12px;
      }
      .tag {
        font-size: 0.75rem;
        border-radius: 20px;
        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        padding: 4px 9px;
        display: inline-block;
      }
      .positive {
        color: var(--success-color, #16794b);
        background: color-mix(in srgb, var(--success-color, #16794b) 14%, transparent);
      }
      .caution {
        color: var(--warning-color, #a45b00);
        background: color-mix(in srgb, var(--warning-color, #a45b00) 14%, transparent);
      }
      .detected,
      .safe-route {
        border-top: 1px solid var(--divider-color);
        padding: 12px 0;
      }
      .detected:last-child,
      .safe-route:last-child {
        padding-bottom: 0;
      }
      .location,
      .route .tag {
        display: block;
        margin-top: 3px;
      }
      .route {
        text-align: right;
        font-variant-numeric: tabular-nums;
        font-size: 0.85rem;
      }
      .coverage h3 {
        margin-bottom: 12px;
      }
      .safe-heading {
        flex-wrap: wrap;
      }
      .safe-heading ha-icon {
        vertical-align: middle;
      }
      dl {
        margin: 12px 0 0;
        display: grid;
        grid-template-columns: minmax(120px, 1fr) 2fr;
        gap: 7px 16px;
        font-size: 0.86rem;
        overflow-wrap: anywhere;
      }
      dt {
        color: var(--secondary-text-color);
      }
      dd {
        margin: 0;
      }
      footer p {
        margin: 4px 0;
      }
      .links {
        gap: 16px;
        margin-top: 0;
      }
      a {
        color: var(--primary-color);
      }
      @media (max-width: 550px) {
        .layout {
          padding: 16px;
        }
        .heading {
          align-items: flex-start;
        }
        dl {
          grid-template-columns: 1fr;
          gap: 3px;
        }
        dd {
          margin-bottom: 6px;
        }
      }
    `,
  ];
}
if (!customElements.get("populife-connectivity"))
  customElements.define("populife-connectivity", PopulifeConnectivity);
