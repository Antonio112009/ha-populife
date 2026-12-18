import { describe, expect, it } from "vitest";

import { createMockHass } from "../dev/mock-hass";
import "../src/populife-panel";
import type { PopulifePanel } from "../src/populife-panel";
import type { PopulifeConnectivity } from "../src/connectivity-view";

const pause = () => new Promise((resolve) => setTimeout(resolve, 400));
const content = (element: ParentNode) => element.textContent?.replace(/\s+/g, " ") ?? "";

async function mount(hass = createMockHass({ multipleSafes: true, sameLocationSafe: true })) {
  const panel = document.createElement("populife-panel") as PopulifePanel;
  panel.hass = hass;
  document.body.replaceChildren(panel);
  await pause();
  return { panel, hass };
}

async function openConnectivity(panel: PopulifePanel) {
  (panel.shadowRoot?.querySelector("nav button:nth-child(2)") as HTMLButtonElement).click();
  await pause();
  const view = panel.shadowRoot?.querySelector("populife-connectivity") as PopulifeConnectivity;
  return view;
}

describe("Bluetooth connectivity", () => {
  it("shows every scanner and overlapping safe coverage without invoking operations", async () => {
    const { panel, hass } = await mount();
    const view = await openConnectivity(panel);
    const root = view.shadowRoot;
    if (!root) throw new Error("Missing connectivity view");
    expect(root.querySelectorAll(".adapter")).toHaveLength(3);
    expect(root.querySelectorAll(".safe-route")).toHaveLength(3);
    expect(root.querySelectorAll(".coverage")).toHaveLength(2);
    const cards = [...root.querySelectorAll(".adapter")];
    expect(content(cards[0])).toContain("Studio safe 2");
    expect(content(cards[1])).toContain("Studio safe 2");
    expect(content(cards[1])).toContain("Slot reported allocated");
    expect(content(cards[2])).toContain("Archive safe");
    expect(content(root)).toContain("HA's preferred advertisement");
    expect(content(root)).toContain("No reported allocated slot");
    expect(hass.calls).toHaveLength(0);
  });

  it("does not request topology for members or retain it after a privilege change", async () => {
    const { panel, hass } = await mount();
    await openConnectivity(panel);
    panel.hass = { ...hass, user: { id: "member", name: "Guest", is_admin: false } };
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector("populife-connectivity")).toBeNull();
    expect(panel.shadowRoot?.querySelector("nav")).toBeNull();
    const member = await mount(createMockHass({ isAdmin: false }));
    expect(member.hass.wsCalls).toHaveLength(0);
  });

  it("clears a stale snapshot on failure and permits a retry", async () => {
    const { panel, hass } = await mount();
    const view = await openConnectivity(panel);
    const oldCall = hass.callWS.bind(hass);
    hass.callWS = async (message) => {
      if (message.type === "populife/connectivity") throw Error("offline");
      return oldCall(message);
    };
    const root = view.shadowRoot;
    if (!root) throw new Error("Missing connectivity view");
    (root.querySelector(".heading button") as HTMLButtonElement).click();
    await pause();
    expect(root.querySelector(".adapter")).toBeNull();
    expect(content(root)).toContain("Could not load Bluetooth connectivity");
    hass.callWS = oldCall;
    (root.querySelector(".heading button") as HTMLButtonElement).click();
    await pause();
    expect(root.querySelectorAll(".adapter")).toHaveLength(3);
  });
});
