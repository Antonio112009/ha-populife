/** Member portal: assigned safes only. Native lock services re-check permissions. */
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import type { PopulifeConfirm } from "./confirm-dialog";
import "./confirm-dialog";
import { translator } from "./i18n";
import { groupSafes } from "./safe-groups";
import { shared } from "./styles";
import type { AccessSafe, HomeAssistant } from "./types";

export class PopulifeAccessPanel extends LitElement {
  static override properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    _safes: { state: true },
    _loading: { state: true },
    _error: { state: true },
    _busy: { state: true },
    _failures: { state: true },
    _confirm: { state: true },
  };
  declare hass: HomeAssistant | undefined;
  declare narrow: boolean;
  declare _safes: AccessSafe[] | null;
  declare _loading: boolean;
  declare _error: boolean;
  declare _busy: Set<string>;
  declare _failures: Record<string, string>;
  declare _confirm: string | null;
  private generation = 0;
  private refreshTimer?: ReturnType<typeof setInterval>;

  constructor() {
    super();
    this.narrow = false;
    this._safes = null;
    this._loading = false;
    this._error = false;
    this._busy = new Set();
    this._failures = {};
    this._confirm = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.refreshTimer = setInterval(() => {
      if (this.hass && !this._loading) void this.load(this.hass);
    }, 30_000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.refreshTimer);
    this.generation++;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("hass")) return;
    const previous = changed.get("hass");
    if (this.hass?.user && (!previous || previous.user?.id !== this.hass.user.id)) {
      this._safes = null;
      this._failures = {};
      this._busy = new Set();
      this._confirm = null;
      void this.load(this.hass);
    } else if (!this.hass?.user) {
      this.generation++;
      this._safes = null;
      this._loading = false;
    }
  }

  private async load(hass: HomeAssistant): Promise<void> {
    const generation = ++this.generation;
    this._loading = true;
    this._error = false;
    try {
      const { safes } = await hass.callWS<{ safes: AccessSafe[] }>({
        type: "populife/accessible_safes",
      });
      if (generation === this.generation && this.isConnected) this._safes = safes;
    } catch {
      if (generation === this.generation) {
        this._safes = null;
        this._error = true;
      }
    } finally {
      if (generation === this.generation) this._loading = false;
    }
  }

  private get t() {
    return translator(this.hass?.locale?.language ?? this.hass?.language ?? "en");
  }

  private state(safe: AccessSafe): string {
    return safe.entities.lock
      ? (this.hass?.states[safe.entities.lock]?.state ?? "unavailable")
      : "unavailable";
  }

  private async operate(entryId: string, target: "lock" | "unlock"): Promise<void> {
    const hass = this.hass;
    const safe = this._safes?.find((s) => s.entry_id === entryId);
    const expected = target === "unlock" ? "locked" : "unlocked";
    if (
      !hass ||
      !safe?.can_operate ||
      !safe.entities.lock ||
      this._busy.has(entryId) ||
      this.state(safe) !== expected ||
      this._confirm !== null
    )
      return;
    const userId = hass.user?.id;
    if (target === "unlock") {
      this._confirm = entryId;
      await this.updateComplete;
      const confirmed = await this.shadowRoot
        ?.querySelector<PopulifeConfirm>("populife-confirm")
        ?.ask();
      this._confirm = null;
      if (!confirmed) return;
    }
    // Recheck current UI context after confirmation. The HA lock entity independently
    // checks the assigned user and verifies the safe's reported bolt state.
    const current = this._safes?.find((s) => s.entry_id === entryId);
    if (
      !current?.can_operate ||
      !current.entities.lock ||
      this.hass?.user?.id !== userId ||
      this.state(current) !== expected ||
      this._busy.has(entryId)
    )
      return;
    this._busy = new Set([...this._busy, entryId]);
    this._failures = { ...this._failures, [entryId]: "" };
    try {
      await hass.callService("lock", target, { entity_id: current.entities.lock });
    } catch (error) {
      const detail =
        typeof error === "object" && error !== null && "message" in error
          ? String(error.message)
          : String(error);
      this._failures = { ...this._failures, [entryId]: this.t("failed", { error: detail }) };
      if (this.hass) void this.load(this.hass);
    } finally {
      const busy = new Set(this._busy);
      busy.delete(entryId);
      this._busy = busy;
    }
  }

  private renderSafe(safe: AccessSafe) {
    const state = this.state(safe);
    const stable = state === "locked" || state === "unlocked";
    const label =
      stable || state === "locking" || state === "unlocking" || state === "unavailable"
        ? this.t(state)
        : this.t("unknown");
    const tone = state === "locked" ? "secure" : state === "unlocked" ? "attention" : "neutral";
    const busy = this._busy.has(safe.entry_id);
    const battery = safe.entities.battery
      ? this.hass?.states[safe.entities.battery]?.state
      : undefined;
    return html`<section class="card safe" data-tone=${tone} data-entry=${safe.entry_id}>
      <div class="safe-head">
        <div class="safe-icon">
          <ha-icon
            icon=${state === "locked" ? "mdi:lock-outline" : state === "unlocked" ? "mdi:lock-open-variant-outline" : "mdi:lock-question"}
          ></ha-icon>
        </div>
        <div class="identity">
          <h2>${safe.title}</h2>
          <div class="status" role="status">${label}</div>
          <div class="small muted">${this.t("reported_state")}</div>
        </div>
      </div>
      ${battery !== undefined && battery !== "unknown" && battery !== "unavailable" ? html`<div class="battery muted"><ha-icon icon="mdi:battery-high"></ha-icon> ${this.t("battery")} <b>${battery}%</b></div>` : nothing}
      ${
        safe.can_operate && stable
          ? html`<button
              class="primary action"
              ?disabled=${busy || this._confirm !== null}
              @click=${() => void this.operate(safe.entry_id, state === "locked" ? "unlock" : "lock")}
            >
              <ha-icon
                icon=${state === "locked" ? "mdi:lock-open-variant-outline" : "mdi:lock-outline"}
              ></ha-icon>
              ${busy ? this.t("loading") : this.t(state === "locked" ? "unlock" : "lock")}
            </button>`
          : html`<p class="small muted unavailable">
              ${stable ? this.t("read_only") : this.t("state_unconfirmed_hint")}
            </p>`
      }
      ${this._failures[safe.entry_id] ? html`<p class="error" role="alert">${this._failures[safe.entry_id]}</p>` : nothing}
    </section>`;
  }

  override render() {
    if (!this.hass?.user) return nothing;
    const t = this.t;
    const safes = this._safes ?? [];
    const selected = safes.find((safe) => safe.entry_id === this._confirm);
    return html`
      <header class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title"><ha-icon icon="mdi:safe-square-outline"></ha-icon> ${t("my_safes")}</div>
        <button
          class="icon"
          title=${t("refresh")}
          aria-label=${t("refresh")}
          ?disabled=${this._loading}
          @click=${() => {
            if (this.hass) void this.load(this.hass);
          }}
        >
          <ha-icon icon="mdi:refresh"></ha-icon>
        </button>
      </header>
      <main>
        ${
          this._error
            ? html`<p role="alert">${t("load_error")}</p>`
            : this._safes === null
              ? html`<p role="status">${t("loading")}</p>`
              : safes.length === 0
                ? html`<div class="card empty">
                    <ha-icon icon="mdi:safe-square-outline"></ha-icon>
                    <p>${t("no_assigned_safes")}</p>
                  </div>`
                : groupSafes(safes, t("unassigned")).map(
                    (group) =>
                      html` <section class="group">
                        <h2 class="group-title">${group.label}</h2>
                        <div class="grid">${group.safes.map((safe) => this.renderSafe(safe))}</div>
                      </section>`,
                  )
        }
      </main>
      <populife-confirm
        .heading=${t("confirm_unlock", { name: selected?.title ?? "" })}
        .text=${t("confirm_unlock_text")}
        .confirmLabel=${t("unlock")}
        .cancelLabel=${t("cancel")}
        ?danger=${true}
      ></populife-confirm>
    `;
  }

  static override styles = [
    shared,
    css`
      :host {
        display: block;
        min-height: 100vh;
        background: var(--primary-background-color);
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 0 16px;
        height: var(--header-height, 56px);
        border-bottom: 1px solid var(--divider-color);
        background: var(--card-background-color);
      }
      .title {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.25rem;
        font-weight: 650;
      }
      main {
        max-width: 1180px;
        margin: auto;
        padding: 24px;
      }
      .group + .group {
        margin-top: 28px;
      }
      .group-title {
        font-size: 1rem;
        margin: 0 0 12px;
        color: var(--secondary-text-color);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr));
        gap: 14px;
      }
      .safe {
        min-width: 0;
        display: grid;
        gap: 16px;
      }
      .safe-head {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .safe-icon {
        width: 62px;
        height: 62px;
        flex: none;
        border-radius: 19px;
        display: grid;
        place-items: center;
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
      }
      .safe-icon ha-icon {
        --mdc-icon-size: 32px;
      }
      [data-tone="secure"] .safe-icon {
        color: var(--success-color, #1b865c);
        background: color-mix(in srgb, var(--success-color, #1b865c) 15%, transparent);
      }
      [data-tone="attention"] .safe-icon {
        color: var(--warning-color, #a96300);
        background: color-mix(in srgb, var(--warning-color, #a96300) 15%, transparent);
      }
      .identity {
        min-width: 0;
      }
      .identity h2 {
        font-size: 0.88rem;
        overflow-wrap: anywhere;
        color: var(--secondary-text-color);
      }
      .status {
        font-size: 1.6rem;
        font-weight: 650;
        letter-spacing: -0.025em;
      }
      .battery {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.9rem;
      }
      .battery b {
        margin-left: auto;
        color: var(--primary-text-color);
      }
      .action {
        justify-content: center;
        min-height: 44px;
        width: 100%;
      }
      .empty {
        text-align: center;
        padding: 40px;
        color: var(--secondary-text-color);
      }
      .unavailable,
      .error {
        margin: 0;
      }
      @media (max-width: 600px) {
        main {
          padding: 14px;
        }
      }
    `,
  ];
}
if (!customElements.get("populife-access-panel"))
  customElements.define("populife-access-panel", PopulifeAccessPanel);
