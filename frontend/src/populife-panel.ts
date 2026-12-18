/** The Populife sidebar panel: Home Assistant creates <populife-panel> and sets `hass` on it. */

import { LitElement, type PropertyValues, css, html, nothing } from "lit";

import { keyed } from "lit/directives/keyed.js";

import { translator } from "./i18n";
import "./safe-view";
import "./access-panel";
import "./connectivity-view";
import "./health-view";
import { healthText } from "./health-text";
import { groupSafes } from "./safe-groups";
import { shared } from "./styles";
import type { HomeAssistant, Safe } from "./types";

export class PopulifePanel extends LitElement {
  static override properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    _safes: { state: true },
    _selected: { state: true },
    _loadError: { state: true },
    _loading: { state: true },
    _tab: { state: true },
  };

  // Home Assistant sets this after creating the element.
  declare hass: HomeAssistant | undefined;
  declare narrow: boolean;
  declare _safes: Safe[] | null;
  declare _selected: string | null;
  declare _loadError: boolean;
  declare _loading: boolean;
  declare _tab: "safes" | "connectivity" | "health";
  private generation = 0;

  constructor() {
    super();
    this.narrow = false;
    this._safes = null;
    this._selected = null;
    this._loadError = false;
    this._loading = false;
    this._tab = "safes";
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("hass")) return;
    const previous = changed.get("hass");
    if (!this.hass?.user?.is_admin) {
      this.generation++;
      this._safes = null;
      this._selected = null;
      this._tab = "safes";
      this._loading = false;
      this._loadError = false;
      return;
    }
    if (previous?.user?.id !== this.hass.user.id || !previous.user.is_admin) {
      this._safes = null;
      this._selected = null;
      void this.loadSafes(this.hass);
    }
  }

  private async loadSafes(hass: HomeAssistant): Promise<void> {
    const generation = ++this.generation;
    this._loading = true;
    this._loadError = false;
    try {
      const { safes } = await hass.callWS<{ safes: Safe[] }>({ type: "populife/safes" });
      if (generation !== this.generation) return;
      this._safes = safes;
      this._selected = safes[0]?.entry_id ?? null;
    } catch {
      if (generation === this.generation) this._loadError = true;
    } finally {
      if (generation === this.generation) this._loading = false;
    }
  }

  override render() {
    if (!this.hass) return nothing;
    const t = translator(this.hass.locale?.language ?? this.hass.language);
    const safes = this._safes ?? [];
    const safe = safes.find((s) => s.entry_id === this._selected);
    return html`
      <header class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title"><ha-icon icon="mdi:safe-square-outline"></ha-icon> Populife</div>
        <span class="admin"
          ><ha-icon icon="mdi:shield-account-outline"></ha-icon>${t("management")}</span
        >
        ${
          this.hass.user?.is_admin && this._tab === "safes" && safes.length > 1
            ? html`<select
                aria-label=${t("title")}
                @change=${(e: Event) => (this._selected = (e.target as HTMLSelectElement).value)}
              >
                ${groupSafes(safes, t("unassigned")).map(
                  (group) =>
                    html`<optgroup label=${group.label}>
                      ${group.safes.map((s) => html`<option value=${s.entry_id} ?selected=${s.entry_id === this._selected}>${s.title}</option>`)}
                    </optgroup>`,
                )}
              </select>`
            : nothing
        }
      </header>
      ${
        this.hass.user?.is_admin
          ? html`<nav aria-label=${t("management")}>
              <button
                aria-pressed=${String(this._tab === "safes")}
                @click=${() => (this._tab = "safes")}
              >
                <ha-icon icon="mdi:safe-square-outline"></ha-icon>${t("safe_management")}
              </button>
              <button
                aria-pressed=${String(this._tab === "connectivity")}
                @click=${() => (this._tab = "connectivity")}
              >
                <ha-icon icon="mdi:bluetooth-connect"></ha-icon>${t("connectivity")}
              </button>
              <button
                aria-pressed=${String(this._tab === "health")}
                @click=${() => (this._tab = "health")}
              >
                <ha-icon icon="mdi:heart-pulse"></ha-icon
                >${healthText(this.hass.locale?.language ?? this.hass.language).title}
              </button>
            </nav>`
          : nothing
      }
      ${
        this.hass.user?.is_admin && this._tab === "connectivity"
          ? html`<populife-connectivity .hass=${this.hass}></populife-connectivity>`
          : this.hass.user?.is_admin && this._tab === "health"
            ? html`<populife-health .hass=${this.hass}></populife-health>`
            : html`<main>
                ${
                  this.hass.user?.is_admin && this._tab === "safes" && safes.length > 1
                    ? html`<div class="overview">
                        ${groupSafes(safes, t("unassigned")).map(
                          (group) =>
                            html`<section>
                              <h2>${group.label}</h2>
                              <div class="safe-grid">
                                ${group.safes.map(
                                  (s) =>
                                    html`<button
                                      class="safe-choice"
                                      aria-pressed=${String(s.entry_id === this._selected)}
                                      @click=${() => {
                                        this._selected = s.entry_id;
                                      }}
                                    >
                                      <ha-icon icon="mdi:safe-square-outline"></ha-icon
                                      ><span>${s.title}</span>
                                    </button>`,
                                )}
                              </div>
                            </section>`,
                        )}
                      </div>`
                    : nothing
                }
                ${
                  !this.hass.user?.is_admin
                    ? html`<p class="message muted" role="alert">${t("admin_required")}</p>`
                    : this._loadError
                      ? html`<div class="message" role="alert">
                          <p>${t("load_error")}</p>
                          <button
                            @click=${() => {
                              if (this.hass?.user?.is_admin) void this.loadSafes(this.hass);
                            }}
                          >
                            ${t("refresh")}
                          </button>
                        </div>`
                      : this._loading || this._safes === null
                        ? html`<p class="message muted" role="status">${t("loading")}</p>`
                        : safe === undefined
                          ? html`<p class="message muted">${t("no_safes")}</p>`
                          : keyed(
                              safe.entry_id,
                              html`<populife-safe
                                .hass=${this.hass}
                                .safe=${safe}
                                ?narrow=${this.narrow}
                              ></populife-safe>`,
                            )
                }
              </main>`
      }
    `;
  }

  static override styles = [
    shared,
    css`
      :host {
        background: var(--primary-background-color);
        display: block;
        min-height: 100vh;
      }
      .toolbar {
        align-items: center;
        background: var(--ha-card-background, var(--card-background-color, #fff));
        border-bottom: 1px solid var(--divider-color);
        color: var(--primary-text-color);
        display: flex;
        gap: 8px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        position: sticky;
        top: 0;
        z-index: 2;
      }
      .title {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 650;
        font-size: 1.2rem;
        margin-left: 8px;
      }
      .admin {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--secondary-text-color);
        font-size: 0.8rem;
      }
      @media (max-width: 480px) {
        .admin {
          display: none;
        }
      }
      .toolbar select {
        background: transparent;
        border-color: currentColor;
        color: inherit;
        max-width: 50%;
        width: auto;
      }
      nav {
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px 24px 0;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      nav button[aria-pressed="true"] {
        color: var(--primary-color);
        border-color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 10%, transparent);
      }
      .overview {
        max-width: 1200px;
        padding: 20px 24px 0;
        margin: auto;
        display: grid;
        gap: 16px;
      }
      .overview h2 {
        font-size: 0.88rem;
        color: var(--secondary-text-color);
        margin: 0 0 8px;
      }
      .safe-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
        gap: 8px;
      }
      .safe-choice {
        justify-content: flex-start;
        background: var(--card-background-color);
        min-height: 48px;
        text-align: left;
      }
      .safe-choice[aria-pressed="true"] {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .message {
        padding: 32px;
        text-align: center;
      }
    `,
  ];
}

if (!customElements.get("populife-panel")) customElements.define("populife-panel", PopulifePanel);
