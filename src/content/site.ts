// What the starter keeps fixed. The owner edits the rest from the dashboard's
// Website page (./schema.ts); the menu, prices, hours and ordering rules come
// from the engine. Fictional business.
export const site = {
  starterId: 'coffee-lowtide',
  locale: 'en-US',
  /**
   * The engine's menu categories set as a bar board: one row per drink, one column per size
   * (the columns are the sizes the engine lists in that category). The rest are photo tiles.
   */
  boardCategories: ['Espresso', 'Brewed & cold', 'Tea & not coffee'],
} as const;
