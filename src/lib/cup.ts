// The marks a barista writes on a cup, worked out from the customer's own choices.
// Every name comes from the engine (the menu's option groups and options); this only
// shortens them the way a busy bar does: numbers for shots, initials for two words,
// a few letters for one. Nothing here is business data, and a renamed option still
// gets a mark.
import type { Menu, MenuItem } from '@profitstudio/restaurant-engine';

/** Words a bar writes as a figure or a letter. */
const SHORT: Record<string, string> = { single: '1', double: '2', triple: '3', quad: '4', extra: 'X', no: 'N', light: 'LT', half: '½' };
/** Small words left out of initials. */
const SKIP = new Set(['of', 'on', 'the', 'a', 'and', 'with', 'for', 'in', 'as', 'it']);

/** One option name as a cup mark: "Oat" → OAT, "Honey lavender" → HL, "Triple" → 3, "16 oz" → 16. */
export function markFor(name: string): string {
  const n = name.trim();
  const lead = /^(\d[\d.,/%]*)/.exec(n);
  if (lead) return lead[1]!;
  const words = n.toLowerCase().split(/[\s-]+/).filter((w) => w && !SKIP.has(w));
  if (words.length === 0) return '';
  if (words.length === 1) {
    const w = words[0]!;
    if (SHORT[w]) return SHORT[w]!;
    if (w.length <= 4) return w.toUpperCase();
    // First letter, then the consonants that follow: Whole → WHL, Almond → ALM.
    const rest = w.slice(1).replace(/[aeiou]/g, '');
    return (w[0]! + rest).slice(0, 3).toUpperCase();
  }
  return words.map((w) => SHORT[w] ?? w[0]!.toUpperCase()).join('').slice(0, 4);
}

export type CupBox = { label: string; mark: string; chosen: string[] };

/**
 * The boxes for one item: its size (when it has sizes) and then each option group in the
 * engine's order, with what is marked in it. A box left at the drink's own default stays
 * unmarked, as on a real cup: only what the customer changed is written.
 */
export function cupBoxes(item: MenuItem, variantId: string | null, optionIds: readonly string[]): CupBox[] {
  const boxes: CupBox[] = [];
  if (item.variants.length) {
    const v = item.variants.find((x) => x.id === variantId);
    boxes.push({ label: 'Size', mark: v ? markFor(v.name) : '', chosen: v ? [v.name] : [] });
  }
  for (const g of item.modifierGroups) {
    const picked = g.options.filter((o) => optionIds.includes(o.id));
    const marked = picked.filter((o) => !o.isDefault);
    boxes.push({ label: g.name, mark: marked.map((o) => markFor(o.name)).join('/'), chosen: picked.map((o) => o.name) });
  }
  return boxes;
}

/** A line's cup code for the order list: its size, then every box that carries a mark. "16 · OAT · HL" */
export function cupCode(m: Menu | null | undefined, line: { itemId: string; variantId: string | null; options: string[] }): string {
  const item = m?.categories.flatMap((c) => c.items).find((i) => i.id === line.itemId);
  if (!item) return '';
  return cupBoxes(item, line.variantId, line.options).map((b) => b.mark).filter(Boolean).join(' · ');
}
