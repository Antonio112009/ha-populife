import { describe, expect, it, vi } from "vitest";

import { createMockHass } from "../dev/mock-hass";
import type { PopulifeHoldButton } from "../src/hold-button";
import type { PopulifePasscodeDialog } from "../src/passcode-dialog";
import { PopulifePanel } from "../src/populife-panel";
import type { PopulifeSafeView } from "../src/safe-view";

async function mount(options: Parameters<typeof createMockHass>[0] = {}) {
  const hass = createMockHass(options);
  const panel = new PopulifePanel();
  panel.hass = hass;
  document.body.replaceChildren(panel);
  // Wait for the safes, then the passcodes and history the safe view loads.
  await new Promise((resolve) => setTimeout(resolve, 600));
  const safe = panel.shadowRoot?.querySelector("populife-safe") as PopulifeSafeView;
  await safe.updateComplete;
  return { hass, panel, safe, root: safe.shadowRoot as ShadowRoot };
}

const text = (root: ParentNode, selector: string) =>
  [...root.querySelectorAll(selector)].map((el) => el.textContent.replace(/\s+/g, " ").trim());

describe("panel", () => {
  it("registers under the tag name Home Assistant loads", () => {
    expect(customElements.get("populife-panel")).toBe(PopulifePanel);
  });

  it("syncs a single clock even below the warning threshold", async () => {
    const { hass, root, panel } = await mount();
    expect(panel.shadowRoot?.querySelector(".sync-all")).toBeNull();
    root.querySelector<HTMLButtonElement>(".sync-clock")?.click();
    expect(hass.calls).toEqual([
      { domain: "button", service: "press", data: { entity_id: "button.s8534_549605_sync_clock" } },
    ]);
    await vi.waitFor(() => {
      expect(root.textContent).toContain("Synced");
    });
  });

  it("syncs across locations, isolates failures and ignores duplicate presses", async () => {
    const { hass, panel, root } = await mount({ multipleSafes: true, sameLocationSafe: true });
    const service = vi.spyOn(hass, "callService").mockRejectedValueOnce(new Error("offline"));
    const overview = panel.shadowRoot as ShadowRoot;
    const all = overview.querySelector(".sync-all") as HTMLButtonElement;
    all.click();
    all.click();
    await panel.updateComplete;
    expect(all.disabled).toBe(true);
    expect(root.querySelector<HTMLButtonElement>(".sync-clock")?.disabled).toBe(true);
    await vi.waitFor(() => {
      expect(all.disabled).toBe(false);
    });
    expect(service.mock.calls).toEqual([
      ["button", "press", { entity_id: "button.s8534_549605_sync_clock" }],
      ["button", "press", { entity_id: "button.archive_sync_clock" }],
    ]);
    expect(text(overview, ".sync_failed")).toEqual(["Sync failed"]);
    expect(text(overview, ".sync_unavailable")).toEqual(["Clock sync unavailable"]);
    expect(text(overview, ".sync_done")).toEqual(["Synced"]);
    expect(overview.textContent).toContain("Clocks synced: 1 of 3");
  });

  it("skips unavailable buttons and reports the result in Russian", async () => {
    const { hass, panel } = await mount({ multipleSafes: true, language: "ru" });
    const archive = hass.states["button.archive_sync_clock"];
    if (!archive) throw new Error("Missing mock");
    archive.state = "unavailable";
    const overview = panel.shadowRoot as ShadowRoot;
    overview.querySelector<HTMLButtonElement>(".sync-all")?.click();
    await vi.waitFor(() => {
      expect(overview.textContent).toContain("Часы сверены: 1 из 2");
    });
    expect(hass.calls).toHaveLength(1);
  });

  it("limits simultaneous presses and stops queued work when admin access is lost", async () => {
    const { hass, panel } = await mount({ multipleSafes: true, sameLocationSafe: true });
    const third = panel._safes?.find((s) => s.entry_id === "studio-two-entry");
    if (!third || !hass.user) throw new Error("Missing mock");
    third.entities.sync_clock = "button.studio_clock";
    hass.states["button.studio_clock"] = hass.states["button.archive_sync_clock"];
    let release = () => {};
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const service = vi.spyOn(hass, "callService").mockReturnValue(pending);
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".sync-all")?.click();
    await panel.updateComplete;
    expect(service).toHaveBeenCalledTimes(2);
    expect(panel.shadowRoot?.textContent).toContain("Waiting");
    panel.hass = { ...hass, user: { ...hass.user, is_admin: false } };
    await panel.updateComplete;
    release();
    await pending;
    await panel.updateComplete;
    expect(service).toHaveBeenCalledTimes(2);
    expect(panel.shadowRoot?.querySelector(".sync-all")).toBeNull();
  });

  it("hides both actions without admin keys", async () => {
    const { panel, root } = await mount({ multipleSafes: true, adminKey: false });
    expect(panel.shadowRoot?.querySelector(".sync-all")).toBeNull();
    expect(root.querySelector(".sync-clock")).toBeNull();
  });

  it("shows the safe, its passcodes by name and the activity", async () => {
    const { root } = await mount();
    expect(text(root, ".state")).toEqual(["Locked"]);
    expect(text(root, ".passcodes .name")).toEqual([
      "Mama",
      "Guest this weekend",
      "Plumber",
      "Unnamed",
    ]);
    // Codes are masked until revealed.
    expect(text(root, ".passcodes .code")[0]).toBe("••••16");
    expect(root.querySelectorAll(".activity li").length).toBe(7);
    expect(text(root, ".passcodes .chip")).toContain("Expired");
  });

  it("unlocks from the hold button, and shows who opened it last", async () => {
    const { hass, safe, root } = await mount();
    const hold = root.querySelector("populife-hold-button") as PopulifeHoldButton;
    expect(hold.hold).toBe(true);
    hold.dispatchEvent(new CustomEvent("activate"));
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(hass.calls.at(-1)).toEqual({
      domain: "lock",
      service: "unlock",
      data: { entity_id: "lock.s8534_549605" },
    });
    await safe.updateComplete;
    // Unlocked now: a plain tap locks.
    expect(hold.hold).toBe(false);
    expect(text(root, ".stat")).toContain("Auto-lock 5 s");
  });

  it.each(["unknown", "unavailable", "unlocking", "locking"])(
    "does not depict %s as an unlocked safe or offer an actuation",
    async (state) => {
      const { hass, safe, root } = await mount();
      const entityId = "lock.s8534_549605";
      const previous = hass.states[entityId];
      if (!previous) throw new Error("Mock safe not found");
      safe.hass = {
        ...hass,
        states: { ...hass.states, [entityId]: { ...previous, state } },
      };
      await safe.updateComplete;
      expect(root.querySelector(".hero")?.classList.contains("tone-open")).toBe(false);
      expect(root.querySelector(".hero-badge ha-icon")?.getAttribute("icon")).toBe(
        "mdi:lock-question",
      );
      expect(root.querySelector("populife-hold-button")).toBeNull();
      expect(root.querySelector(".hero-text button")).not.toBeNull();
      expect(hass.calls.filter((call) => call.domain === "lock")).toHaveLength(0);
    },
  );

  it("names the Home Assistant user behind an app unlock", async () => {
    const { root } = await mount();
    const byAnton = [...root.querySelectorAll(".activity .op")].find(
      (op) => op.querySelector(".who span")?.textContent === "Anton",
    );
    expect(byAnton?.querySelector(".op-title")?.textContent).toBe("Opened");
    expect(text(byAnton as Element, ".small")[0]).toMatch(/^App · via Home Assistant · /);
    expect(text(root, ".passcodes .used")[0]).toMatch(/^used /);
  });

  it("reveals a code on request", async () => {
    const { safe, root } = await mount();
    (root.querySelector(".passcodes .row-actions button") as HTMLButtonElement).click();
    await safe.updateComplete;
    expect(text(root, ".passcodes .code")[0]).toBe("482916");
  });

  it("copies a code when it is tapped", async () => {
    // happy-dom isn't a secure context; Home Assistant over https is.
    Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });
    const { safe, root } = await mount();
    (root.querySelector(".passcodes button.code") as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    await safe.updateComplete;
    expect(await navigator.clipboard.readText()).toBe("482916");
    expect(root.querySelector(".passcodes button.code")?.classList.contains("copied")).toBe(true);
  });

  it("filters the activity", async () => {
    const { safe, root } = await mount();
    const failed = root.querySelector<HTMLButtonElement>(".filter.failed");
    expect(text(root, ".filter.failed")).toEqual(["1 Failed"]);
    failed?.click();
    await safe.updateComplete;
    expect(root.querySelectorAll(".activity li").length).toBe(1);
  });

  it("shows only an explanation to people who may not operate the safe", async () => {
    const { root } = await mount({ canOperate: false });
    expect(root.querySelector("populife-hold-button")).toBeNull();
    expect(root.querySelector(".passcodes")).toBeNull();
    expect(text(root, ".card.wide.empty")[0]).toMatch(/may not operate/);
  });

  it("does not mount the management view for a non-admin, even if allowed to operate", async () => {
    const panel = new PopulifePanel();
    panel.hass = createMockHass({ isAdmin: false, canOperate: true });
    document.body.replaceChildren(panel);
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector("populife-safe")).toBeNull();
    expect(panel.shadowRoot?.textContent).toContain("Only Home Assistant administrators");
  });

  it("groups the activity by day and shows the safe's vitals", async () => {
    const { root } = await mount();
    expect(text(root, ".day-label")[0]).toBe("Today");
    expect(text(root, ".stat .stat-label")).toEqual(["Battery", "Signal", "Clock", "Auto-lock"]);
    expect(root.querySelectorAll(".passcodes .avatar:not(.unnamed)").length).toBe(3);
  });

  it("shows multiple safe locations and switches the selected management view", async () => {
    const { panel } = await mount({ multipleSafes: true });
    expect(panel.shadowRoot?.querySelectorAll(".safe-choice")).toHaveLength(2);
    expect(panel.shadowRoot?.textContent).toContain("Hague House / Studio A");
    const archive = [
      ...(panel.shadowRoot?.querySelectorAll<HTMLButtonElement>(".safe-choice") ?? []),
    ].find((b) => b.textContent.includes("Archive safe"));
    archive?.click();
    await new Promise((resolve) => setTimeout(resolve, 400));
    const view = panel.shadowRoot?.querySelector("populife-safe") as PopulifeSafeView;
    expect(view.safe.entry_id).toBe("archive-entry");
  });

  it("speaks Russian to Russian users", async () => {
    const { root } = await mount({ language: "ru" });
    expect(text(root, ".state")).toEqual(["Заперт"]);
  });

  it("adds a passcode with a generated code and offers to share it", async () => {
    const { hass, safe, root } = await mount();
    const dialog = root.querySelector("populife-passcode-dialog") as PopulifePasscodeDialog;
    dialog.open();
    await new Promise((resolve) => setTimeout(resolve, 300));
    const dlg = dialog.shadowRoot as ShadowRoot;
    const code = (dlg.querySelector(".code") as HTMLInputElement).value;
    expect(code).toMatch(/^\d{6}$/);
    const name = dlg.querySelector("#name") as HTMLInputElement;
    name.value = "Guest";
    name.dispatchEvent(new Event("input"));
    await dialog.updateComplete;
    expect(text(dlg, ".summary")[0]).toBe(`Guest can open the safe with ${code} at any time.`);

    (dlg.querySelector("button[type=submit]") as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 500));
    await dialog.updateComplete;
    expect(hass.wsCalls.find((call) => call.type === "populife/add_passcode")).toEqual({
      type: "populife/add_passcode",
      entry_id: "01M5340C225ZASYKJ3NSEYHKPZ",
      code,
      name: "Guest",
    });
    expect(hass.calls.filter((call) => call.domain === "populife")).toEqual([]);
    expect(text(dlg, ".big-code")).toEqual([code]);
    await safe.updateComplete;
    expect(text(root, ".passcodes .name")).toContain("Guest");
  });

  it("offers presets for a temporary code", async () => {
    const { root } = await mount();
    const dialog = root.querySelector("populife-passcode-dialog") as PopulifePasscodeDialog;
    dialog.open();
    await new Promise((resolve) => setTimeout(resolve, 300));
    const dlg = dialog.shadowRoot as ShadowRoot;
    dlg.querySelectorAll<HTMLButtonElement>(".segmented button")[1].click();
    await dialog.updateComplete;
    expect(text(dlg, ".presets button")).toEqual([
      "24 hours",
      "Today",
      "This weekend",
      "A week",
      "Custom",
    ]);
    expect(dlg.querySelector("input[type=datetime-local]")).toBeNull();
    expect(text(dlg, ".duration")).toEqual(["Works for 1 day"]);
    [...dlg.querySelectorAll<HTMLButtonElement>(".presets button")].at(-1)?.click();
    await dialog.updateComplete;
    // Custom: starts right away, so only the end is asked for, as a date and a time.
    expect(text(dlg, ".mini-segmented button.selected")).toEqual(["Right away"]);
    expect(dlg.querySelector("#start-date")).toBeNull();
    expect(dlg.querySelector("#end-date")).not.toBeNull();
    expect(dlg.querySelector("#end-time")).not.toBeNull();
    dlg.querySelectorAll<HTMLButtonElement>(".mini-segmented button")[1].click();
    await dialog.updateComplete;
    expect(dlg.querySelector("#start-date")).not.toBeNull();
  });
});
