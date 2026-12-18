/** A site is optional; Home Assistant Areas supply the local physical grouping. */
export interface LocatedSafe {
  entry_id: string;
  title: string;
  location?: string | null;
  area?: string | null;
}

export function groupSafes<T extends LocatedSafe>(
  safes: T[],
  unassigned: string,
): {
  label: string;
  safes: T[];
}[] {
  const groups = new Map<string, { label: string; safes: T[] }>();
  for (const safe of safes) {
    const site = safe.location?.trim() || "";
    const area = safe.area?.trim() || "";
    const key = JSON.stringify([site, area]);
    const label = [site, area].filter(Boolean).join(" / ") || unassigned;
    let group = groups.get(key);
    if (!group) {
      group = { label, safes: [] };
      groups.set(key, group);
    }
    group.safes.push(safe);
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      safes: [...group.safes].sort((a, b) => a.title.localeCompare(b.title)),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
