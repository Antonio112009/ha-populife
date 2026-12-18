import { describe, expect, it } from "vitest";

import { createMockHass } from "../dev/mock-hass";
import "../src/populife-panel";
import type { PopulifePanel } from "../src/populife-panel";
import type { PopulifeHealth } from "../src/health-view";

const wait = () => new Promise((resolve) => setTimeout(resolve, 400));
async function mount(admin = true) {
  const hass = createMockHass({ isAdmin: admin, multipleSafes: true });
  const panel = document.createElement("populife-panel") as PopulifePanel;
  panel.hass = hass;
  document.body.replaceChildren(panel);
  await wait();
  return { hass, panel };
}
async function open(panel: PopulifePanel) {
  (panel.shadowRoot?.querySelector("nav button:nth-child(3)") as HTMLButtonElement).click();
  await wait();
  const view = panel.shadowRoot?.querySelector("populife-health") as PopulifeHealth;
  const root = view.shadowRoot;
  if (!root) throw new Error("Missing diagnostics");
  return { view, root };
}

describe("Health diagnostics", () => {
  it("shows mismatch and grouped failures; confirmed records only appear in all records", async () => {
    const { hass, panel } = await mount();
    const { root } = await open(panel);
    expect(root.querySelectorAll(".record")).toHaveLength(2);
    expect(root.textContent).toContain("Reported bolt state differs from request");
    expect(root.textContent).toContain("Check the physical safe");
    expect(root.textContent).toContain("3 occurrences");
    (root.querySelector(".toggle button:nth-child(2)") as HTMLButtonElement).click();
    await wait();
    expect(root.querySelectorAll(".record")).toHaveLength(3);
    const select = root.querySelector("select") as HTMLSelectElement;
    select.value = "archive-entry";
    select.dispatchEvent(new Event("change"));
    await wait();
    expect(root.querySelectorAll(".record")).toHaveLength(1);
    expect(hass.calls).toHaveLength(0);
  });
  it("does not reveal records after admin permissions are lost", async () => {
    const { hass, panel } = await mount();
    await open(panel);
    panel.hass = { ...hass, user: { id: "guest", name: "Guest", is_admin: false } };
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector("populife-health")).toBeNull();
    const member = await mount(false);
    expect(member.hass.wsCalls).toHaveLength(0);
  });
  it("clears stale error data if the API fails", async () => {
    const { hass, panel } = await mount();
    const { root } = await open(panel);
    const oldCall = hass.callWS.bind(hass);
    hass.callWS = async (message) => {
      if (message.type === "populife/health") throw Error("offline");
      return oldCall(message);
    };
    (root.querySelector(".heading button") as HTMLButtonElement).click();
    await wait();
    expect(root.querySelectorAll(".record")).toHaveLength(0);
    expect(root.textContent).toContain("Could not load diagnostics");
  });
});
