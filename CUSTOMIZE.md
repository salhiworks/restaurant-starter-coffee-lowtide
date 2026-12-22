# Making Lowtide Coffee Bar yours

Most of the site is changed in the bar's dashboard, without touching code. A
few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices (decaf, shots, syrups, milks,
  temperature, extras), what is sold out, opening and ordering hours,
  closures, delivery areas, payment methods, tax, pausing orders.** The
  website shows them as the dashboard sets them. The marks on a customer's
  cup are made from these names: a size's number (`12 oz` → `12`), a short
  word as it is (`Oat` → `OAT`), a longer one shortened (`Almond` → `ALM`,
  `Extra hot` → `XH`). Name choices as a barista would say them.
- **Allergens** are set per item. An item should list everything its choices can
  bring too (a milk, a dip, an extra, a bread), as "may contain" when it depends
  on the choice. The demo's menu is fictional: enter what your own recipes hold.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. Until an item has one, its frame shows the item's mark written in
  marker (`Cardamom knot` → `CK`), so a new menu never shows empty boxes.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the bar's name, its neighbourhood line, and the marker
    colour (four choices, each checked against white text). It colours the
    marks on the cup and everything a customer presses.
  - *Top of the home page:* the headline, the welcome text, "The cup" (an
    upright 4:5 picture of one plain paper cup, straight on, on a plain
    background), the boxes printed on it with the mark in each (top to
    bottom, up to six), and the drink's name under the picture. Switch
    "Write on the cup" off to show the picture alone.
  - *Notice over the menu:* one line for news (this week's pour-over);
    switch it off when there is nothing to say.
  - *Behind the bar:* heading, introduction, the steps, and the picture at
    the machine (also on the home page).
  - *The visit page:* heading, text, getting here, and the room.
  - *Footer:* links (email, social) and the small print (allergens, the
    shared steam wand).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `CafeOrCoffeeShop` structured data. Search engines and link
  previews read this file as it is, before any published words arrive, so
  write your own name, street, city, phone and email here (the words should
  match what you publish on the Website page).
- **The grid on the cup:** the printed boxes are drawn over the picture at
  fixed places on the default cup (`X0`, `X1`, `X2`, `TOP` and `ROW` at the top
  of `src/site/Cup.tsx`, in the picture's own 1000 × 1250 units). If your own
  cup sits elsewhere in its picture, move those numbers, or switch the
  writing off on the Website page.
- **The hero's grey:** the top of the home page is `--hero` in
  `src/styles.css`, sampled from the cup picture's backdrop so the two meet
  without a seam (the picture's edges also fade out). If your own picture has
  another background, set `--hero` to its colour.
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every drink, food and room picture in this
  starter is an AI illustration made for the demo. Replace them with
  photographs of your own before you open (`PHOTOS.md` lists each one, where
  it appears and its terms). Until the last one is replaced, the footer of
  your live site carries one small line saying the food pictures were made
  with AI.
- **The favicon:** `public/favicon.svg` is the Lowtide cup on cobalt.
- **The bar board:** `src/content/site.ts` names the menu categories set as
  the board (`Espresso`, `Brewed & cold`, `Tea & not coffee`): one row per
  drink, one column per size. Every other category is shown as picture
  tiles. If you rename those categories in the dashboard, rename them here
  too.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  marker colour comes from the dashboard; the rest is set there. Headings and
  names are Bricolage Grotesque, everything read at length is Hanken Grotesk,
  sizes and small labels are DM Mono, and only the marks on the cup are
  Permanent Marker. All four are self-hosted from Fontsource.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo coffee bar

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
