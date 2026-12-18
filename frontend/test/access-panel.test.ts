import { describe, expect, it } from "vitest";
import { createMockHass } from "../dev/mock-hass";
import "../src/access-panel";
import type { PopulifeAccessPanel } from "../src/access-panel";
import { groupSafes } from "../src/safe-groups";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("member access", () => {
  it("groups by optional site and HA Area without merging duplicate names", () => {
    const groups = groupSafes(
      [
        { entry_id: "a", title: "Safe A", location: "Hague House", area: "Studio" },
        { entry_id: "b", title: "Safe B", location: "Office", area: "Studio" },
        { entry_id: "c", title: "Safe C" },
      ],
      "Other",
    );
    expect(groups.map((g) => g.label)).toContain("Hague House / Studio");
    expect(groups.map((g) => g.label)).toContain("Office / Studio");
    expect(groups.map((g) => g.label)).toContain("Other");
  });

  it("keeps multiple safes in exactly the same site and Area", () => {
    const group = groupSafes(
      [
        { entry_id: "one", title: "Safe 1", location: "Hague House", area: "Studio A" },
        { entry_id: "two", title: "Safe 2", location: "Hague House", area: "Studio A" },
        { entry_id: "three", title: "Safe 3", location: "Hague House", area: "Studio B" },
      ],
      "Other",
    );
    expect(group).toHaveLength(2);
    expect(group[0].safes.map((s) => s.entry_id)).toEqual(["one", "two"]);
  });

  it("shows only assigned safes and asks for confirmation before unlocking", async () => {
    const hass = createMockHass({ isAdmin: false, multipleSafes: true });
    const panel = document.createElement("populife-access-panel") as PopulifeAccessPanel;
    panel.hass = hass;
    document.body.replaceChildren(panel);
    await wait(400);
    const root = panel.shadowRoot;
    expect(root?.querySelectorAll(".safe")).toHaveLength(1);
    expect(root?.textContent).toContain("Hague House / Studio A");
    expect(root?.textContent).not.toContain("Archive safe");
    expect(root?.querySelector(".passcodes")).toBeNull();
    root?.querySelector<HTMLButtonElement>("button.action")?.click();
    await wait(60);
    expect(hass.calls).toHaveLength(0);
    const dialog = root?.querySelector("populife-confirm")?.shadowRoot;
    dialog?.querySelector<HTMLButtonElement>("button.danger")?.click();
    await wait(400);
    expect(hass.calls).toEqual([
      { domain: "lock", service: "unlock", data: { entity_id: "lock.s8534_549605" } },
    ]);
    expect(hass.wsCalls.map((c) => c.type)).toEqual(["populife/accessible_safes"]);
    document.body.replaceChildren();
  });

  it("does not offer a command for an unconfirmed bolt state", async () => {
    const hass = createMockHass({ isAdmin: false, lockState: "unknown" });
    const panel = document.createElement("populife-access-panel") as PopulifeAccessPanel;
    panel.hass = hass;
    document.body.replaceChildren(panel);
    await wait(400);
    expect(panel.shadowRoot?.querySelector(".status")?.textContent).toBe("Unknown");
    expect(panel.shadowRoot?.querySelector("button.action")).toBeNull();
    document.body.replaceChildren();
  });

  it("shows both safes to a member assigned both, grouped independently", async () => {
    const hass = createMockHass({
      isAdmin: false,
      multipleSafes: true,
      assignedEntries: ["01M5340C225ZASYKJ3NSEYHKPZ", "archive-entry"],
    });
    const panel = document.createElement("populife-access-panel") as PopulifeAccessPanel;
    panel.hass = hass;
    document.body.replaceChildren(panel);
    await wait(400);
    expect(panel.shadowRoot?.querySelectorAll(".safe")).toHaveLength(2);
    expect(panel.shadowRoot?.querySelectorAll(".group")).toHaveLength(2);
    document.body.replaceChildren();
  });
});
