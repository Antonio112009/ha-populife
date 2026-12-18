/** Admin-only diagnostics: bounded local records, with no actuation or credential access. */
import { LitElement, type PropertyValues, css, html, nothing } from "lit";
import { healthText } from "./health-text";
import { translator } from "./i18n";
import { shared } from "./styles";
import type { HealthSafe, HomeAssistant } from "./types";

export class PopulifeHealth extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _safes: { state: true },
    _loading: { state: true },
    _error: { state: true },
    _selected: { state: true },
    _issues: { state: true },
  };
  declare hass?: HomeAssistant;
  declare _safes: HealthSafe[] | null;
  declare _loading: boolean;
  declare _error: boolean;
  declare _selected: string;
  declare _issues: boolean;
  private generation = 0;
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    super();
    this._safes = null;
    this._loading = false;
    this._error = false;
    this._selected = "";
    this._issues = true;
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
    this._safes = null;
    this._loading = false;
  }

  override willUpdate(changed: PropertyValues<this>) {
    if (!changed.has("hass")) return;
    const old = changed.get("hass");
    if (!this.hass?.user?.is_admin || old?.user?.id !== this.hass.user.id || !old.user.is_admin) {
      this.generation++;
      this._safes = null;
      this._loading = false;
      this._error = false;
      this._selected = "";
      if (this.hass?.user?.is_admin) void this.refresh();
    }
  }

  private async refresh() {
    if (!this.isConnected || !this.hass?.user?.is_admin || this._loading) return;
    const generation = ++this.generation;
    this._loading = true;
    this._error = false;
    try {
      const { safes } = await this.hass.callWS<{ safes: HealthSafe[] }>({
        type: "populife/health",
      });
      if (generation !== this.generation) return;
      this._safes = safes;
      if (!safes.some((s) => s.entry_id === this._selected)) this._selected = "";
    } catch {
      if (generation === this.generation) {
        this._safes = null;
        this._error = true;
      }
    } finally {
      if (generation === this.generation) this._loading = false;
    }
  }

  override render() {
    if (!this.hass?.user?.is_admin) return nothing;
    const language = this.hass.locale?.language ?? this.hass.language;
    const t = translator(language),
      h = healthText(language);
    const safes = this._safes ?? [];
    const visible = safes.filter((s) => !this._selected || s.entry_id === this._selected);
    const records = visible
      .flatMap((s) => s.records.map((r) => ({ safe: s, record: r })))
      .sort((a, b) => b.record.time.localeCompare(a.record.time));
    const motor = records.filter(
      ({ record: r }) => r.operation === "lock" || r.operation === "unlock",
    );
    const issues = records.filter(({ record: r }) => r.outcome !== "confirmed");
    const state = (reported: string | null) =>
      reported === "locked" ? t("locked") : reported === "unlocked" ? t("unlocked") : t("unknown");
    const date = (value: string) => new Date(value).toLocaleString(language);
    const groups = this._issues ? issues : records;
    function description(reason: string | null) {
      return reason && reason in h.reasons
        ? h.reasons[reason as keyof typeof h.reasons]
        : h.reasons.unexpected_error;
    }
    return html`
      <div class="layout">
        <header class="heading">
          <div>
            <h1>${h.title}</h1>
            <p class="muted">${h.intro}</p>
          </div>
          <button ?disabled=${this._loading} @click=${() => void this.refresh()}>
            <ha-icon icon="mdi:refresh"></ha-icon>${t("refresh")}
          </button>
        </header>
        ${
          this._error
            ? html`<p class="card" role="alert">${h.no_data}</p>`
            : this._safes === null
              ? html`<p role="status">${t("loading")}</p>`
              : html`
                  <div class="filters">
                    <label
                      >${t("title")}
                      <select
                        aria-label=${t("title")}
                        .value=${this._selected}
                        @change=${(e: Event) => (this._selected = (e.target as HTMLSelectElement).value)}
                      >
                        <option value="">${h.all_safes}</option>
                        ${safes.map((s) => html`<option value=${s.entry_id} ?selected=${s.entry_id === this._selected}>${s.title} · ${[s.location, s.area].filter(Boolean).join(" / ") || t("unassigned")}</option>`)}
                      </select></label
                    >
                    <div class="toggle">
                      <button
                        aria-pressed=${String(this._issues)}
                        @click=${() => (this._issues = true)}
                      >
                        ${h.issues}
                      </button>
                      <button
                        aria-pressed=${String(!this._issues)}
                        @click=${() => (this._issues = false)}
                      >
                        ${h.all}
                      </button>
                    </div>
                  </div>
                  <div class="metrics">
                    <div class="card metric">
                      <span class="muted">${h.errors}</span
                      ><strong>${issues.reduce((n, { record: r }) => n + r.count, 0)}</strong>
                    </div>
                    <div class="card metric">
                      <span class="muted">${h.confirmed}</span
                      ><strong
                        >${motor.filter(({ record: r }) => r.outcome === "confirmed").length} /
                        ${motor.length}</strong
                      >
                    </div>
                    <div class="card metric">
                      <span class="muted">${h.unavailable_safes}</span
                      ><strong
                        >${visible.filter((s) => !s.available).length} / ${visible.length}</strong
                      >
                    </div>
                  </div>
                  <div class="safes">
                    ${visible.map(
                      (s) =>
                        html`<section class="card safe-health">
                          <div class="line">
                            <strong
                              ><ha-icon icon="mdi:safe-square-outline"></ha-icon> ${s.title}</strong
                            ><span class="tag ${s.available ? "ok" : "bad"}"
                              >${s.available ? state(s.reported) : t("unavailable")}</span
                            >
                          </div>
                          <p class="muted small">
                            ${[s.location, s.area].filter(Boolean).join(" / ") || t("unassigned")}
                          </p>
                          <dl>
                            <dt>${t("battery")}</dt>
                            <dd>${s.battery === null ? "—" : `${s.battery}%`}</dd>
                            <dt>${t("last_ble_contact")}</dt>
                            <dd>
                              ${s.last_ble_contact ? date(s.last_ble_contact) : t("not_connected_session")}
                            </dd>
                          </dl>
                        </section>`,
                    )}
                  </div>
                  <section class="card history">
                    <h2>${this._issues ? h.issues : h.all}</h2>
                    ${
                      groups.length
                        ? groups.map(({ safe, record: r }) => {
                            const desc = description(r.reason);
                            return html`<article class="record">
                              <div class="line">
                                <div class="record-name">
                                  <strong
                                    >${(h.operations as Record<string, string | undefined>)[r.operation] ?? r.operation}</strong
                                  ><span class="muted small">${safe.title} · ${date(r.time)}</span>
                                </div>
                                <span class="tag ${r.outcome === "confirmed" ? "ok" : "bad"}"
                                  >${h[r.outcome]}</span
                                >
                              </div>
                              ${
                                r.outcome !== "confirmed"
                                  ? html`<h3>${desc[0]}</h3>
                                      <p class="muted small">${desc[1]}</p>`
                                  : nothing
                              }
                              <div class="details">
                                <span
                                  >${(h.phases as Record<string, string | undefined>)[r.phase] ?? r.phase}</span
                                >
                                <span>${h.duration}: ${(r.duration_ms / 1000).toFixed(2)} s</span>
                                ${r.expected ? html`<span>${h.expected}: ${state(r.expected)}</span><span>${h.reported}: ${state(r.reported)}</span>` : nothing}
                                ${r.cause ? html`<span>${h.cause}: ${description(r.cause)[0]}</span>` : nothing}
                                ${r.code !== null ? html`<span>${h.protocol_code}: 0x${r.code.toString(16).padStart(2, "0")}</span>` : nothing}
                                ${r.count > 1 ? html`<span>${h.record_count.replace("{count}", String(r.count))}</span>` : nothing}
                              </div>
                            </article>`;
                          })
                        : html`<p class="muted" role="status">${h.empty}</p>`
                    }
                  </section>
                  <p class="muted small">${h.retention}</p>
                `
        }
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
      .line,
      .filters,
      .toggle {
        display: flex;
        gap: 12px;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
      }
      .heading h1 {
        margin: 0;
        font-size: 1.55rem;
      }
      .heading p {
        margin: 6px 0 0;
        max-width: 74ch;
      }
      .filters label {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .toggle button[aria-pressed="true"] {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .metrics,
      .safes {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));
        gap: 12px;
      }
      .metric {
        display: grid;
        gap: 8px;
      }
      .metric strong {
        font-size: 1.8rem;
        font-variant-numeric: tabular-nums;
      }
      .tag {
        padding: 4px 9px;
        border-radius: 20px;
        font-size: 0.75rem;
      }
      .ok {
        color: var(--success-color, #16794b);
        background: color-mix(in srgb, var(--success-color, #16794b) 14%, transparent);
      }
      .bad {
        color: var(--error-color, #b3261e);
        background: color-mix(in srgb, var(--error-color, #b3261e) 12%, transparent);
      }
      .safe-health p {
        margin: 6px 0;
      }
      ha-icon {
        vertical-align: middle;
      }
      dl {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px 12px;
        margin: 12px 0 0;
        font-size: 0.85rem;
      }
      dt {
        color: var(--secondary-text-color);
      }
      dd {
        margin: 0;
        overflow-wrap: anywhere;
      }
      .history h2 {
        margin-bottom: 12px;
      }
      .record {
        padding: 16px 0;
        border-top: 1px solid var(--divider-color);
      }
      .record:last-child {
        padding-bottom: 0;
      }
      .record-name {
        display: grid;
        gap: 4px;
      }
      h3 {
        font-size: 1rem;
        margin: 10px 0 4px;
      }
      .record p {
        margin: 0 0 9px;
      }
      .details {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .details span {
        font-size: 0.78rem;
        background: color-mix(in srgb, var(--secondary-text-color) 9%, transparent);
        border-radius: 6px;
        padding: 5px 8px;
      }
      @media (max-width: 550px) {
        .layout {
          padding: 16px;
        }
        .heading {
          align-items: flex-start;
        }
        .filters select {
          max-width: 100%;
        }
      }
    `,
  ];
}
if (!customElements.get("populife-health"))
  customElements.define("populife-health", PopulifeHealth);
