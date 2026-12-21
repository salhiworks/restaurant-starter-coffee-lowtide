# Lowtide Coffee Bar — "Marked on the cup"

Design plan for the starter (Batch 01, row 1). Written before the build;
kept as the reference for later changes.

## Subject, audience, the page's one job

Lowtide is a fictional espresso bar on Tidewater Lane in Fremont, Seattle:
espresso, drip and pour-over, a small bakery case, breakfast sandwiches and
bags of beans. Its customers are commuters and neighbours who order ahead on
a phone between the bus and the door, and people at a laptop ordering for an
office. The site's one job: get a drink ordered exactly as the customer takes
it, and waiting on the bar when they walk in.

## Signature: the cup-side marking grid

Every coffee bar writes the order on the cup, in the boxes printed down its
side: **Decaf · Shots · Syrup · Milk · Custom · Drink**. That grid is the
site.

- **Home:** a plain white paper cup, photographed straight on, with the grid
  set on its side as live type and today's drink marked in cobalt marker
  (owner-editable content: the drink's name and the mark in each box; the
  marks can be switched off when the owner's picture is another cup).
- **Item sheet:** choosing a drink fills the grid. Each option group is one
  printed row (its name in small mono capitals in the label box), the options
  are boxes, and the chosen one is circled in marker; the label box then shows
  the barista's abbreviation of the choice (OAT, VAN, 3, DEC).
- **The order:** every line carries its "cup code" in marker (16 · OAT · VAN).
- **Tracking:** the cup again, with the order's steps as its boxes, ticked in
  marker as the bar moves the order along.

The marker only ever writes the customer's choices. Everything else is
quiet.

## Palette

| Name | Hex | Use |
|---|---|---|
| Cup white | `#FBFBF8` | the page (a cool paper white, not cream) |
| Steamed milk | `#ECE9E3` | photo frames, panels and the tracking cup |
| Cup backdrop | `#D4CFCB` | the top of the home page, sampled from the cup photograph so the two meet without a seam (the photograph's edges fade out in an oval) |
| Espresso | `#23160E` | text and the printed grid lines |
| Espresso 2 | `#5B4A3F` | secondary text (≥ 7:1 on cup white) |
| Cobalt marker | `#2340BF` | the marks, and what a customer presses (white on it ≥ 8:1) |
| Tideline slate | `#2E3B40` | the one dark band and the footer: wet Puget Sound slate |

No terracotta, no acid accent. Cobalt is the only colour; everything else is
paper, coffee and slate.

## Type

- **Display:** Bricolage Grotesque (variable, optical sizes): headlines, item
  names and prices, set in sentence case, heavy and tight at large sizes. Used
  with restraint: headings and prices only.
- **Body:** Hanken Grotesk (variable): everything read at length, forms and
  controls.
- **Utility:** DM Mono, capitals, small and tracked: the cup's printed labels
  (DECAF, SHOTS…), size columns (8 OZ / 12 OZ / 16 OZ), order codes.
- **Marker:** Permanent Marker, cobalt, only for marks on the cup (a word or
  two at a time, never a sentence, never a heading).

Distinct from the published four (Archivo/Bodoni Moda, Azeret
Mono/Commissioner, Marcellus/Instrument Sans, Big Shoulders/Public Sans) and
from the batch neighbours' planned directions (sign-painter, Japanese
display, heavy condensed, rounded geometric, wood type, Italian display,
compressed grotesque, round display).

## Layout

```
HOME, desktop
┌──────────────────────────────────────────────────────────────────┐
│ lowtide◡  Fremont · Seattle    Menu  The bar  Visit  Track  [Order]│
├──────────────────────────────┬───────────────────────────────────┤
│ ● Taking orders · ready ~6 min│        ┌───────┐                  │
│                              │        │  lid  │                  │
│ Marked on the cup,           │       ┌┴───────┴┐  DECAF   ·       │
│ pulled to order.             │       │ DECAF □ │  SHOTS   2       │
│                              │       │ SHOTS 2 │  (live type on   │
│ intro…                       │       │ SYRUP HL│   the photograph)│
│ [Start your order] The bar → │       │ MILK OAT│                  │
│                              │       └─────────┘                  │
│                              │  On the cup today: The Lowtide      │
├──────────────────────────────┴───────────────────────────────────┤
│ notice                                                            │
│ The menu                                                          │
│ [Espresso | Brewed & cold | Tea | Bakery case | Breakfast | Beans]│
│ Espresso            8 OZ    12 OZ   16 OZ                          │
│ [▢] Latte  …        4.75    5.25    5.75     (+)                   │
│ [▢] Cappuccino …    4.50    5.00     —       (+)                   │
│ Bakery case:  [tile][tile][tile][tile]                             │
│ Breakfast: rows with a thumbnail                                   │
│ Beans: one wide card                                               │
├──────────────────────────────────────────────────────────────────┤
│ slate band: espresso pulling │ How a cup gets marked → The bar     │
│ visit strip: the room photo, address, phone                        │
│ slate footer                                                       │
└──────────────────────────────────────────────────────────────────┘
```

- **Menu as a bar board:** drink categories are a price board with one
  column per size, read across like the board over a counter; the column
  heads come from the engine's sizes in that category. On a phone each row
  keeps its sizes as small boxes under the name.
- **The order** is a drawer from the right (a sheet from the bottom on a
  phone) and a "View order" bar along the bottom under 1200 px; the header
  button opens it everywhere. (Assembly keeps a column beside the menu;
  Lowtide does not.)
- **Pages:** home, menu (on the home page), the item sheet, the order,
  checkout, order placed and tracking, "The bar" (the story: how a cup is
  marked and pulled), Visit (weekly hours from the dashboard, delivery
  areas), the dashboard at `/admin`.

## Photography direction

- Hero: a plain white paper hot cup with a black lid, no print and no logo,
  photographed straight on at the cup's mid-height (so the printed grid can
  sit flat on its side), on seamless steamed-milk grey, soft window light
  from the left.
- Menu: one reference drink first, every other picture made from it: seen
  from about 30° above, on the same pale warm-grey stone counter, soft
  morning window light from the left, a long soft shadow to the right; hot
  drinks in plain white ceramic, iced ones in clear glass, bakes and
  sandwiches straight on the stone or on a square of white paper.
- The bar, the espresso pull and the room: cool Seattle morning light,
  slate and white tile, no people's faces, no signage.

## Self-critique against the brief and the neighbours

- *Could this be any coffee site?* The usual coffee template is a latte-art
  photo, a warm cream ground and a serif. Changed: no latte art in the hero,
  cool white instead of cream, a grotesque instead of a serif, and the one
  idea that belongs to coffee bars only (the marked cup) carries the hero,
  the item sheet, the order and tracking.
- *Marker kitsch risk:* a handwriting face used widely looks cheap. Kept to
  marks only, a few characters each, always cobalt, always on a printed box.
- *vs Assembly:* Assembly labels a picture with callouts beside it; Lowtide
  writes on the object itself. Assembly is yellow, condensed and in capitals;
  Lowtide is white and cobalt, in sentence case. Assembly's menu is spec rows
  with a column; Lowtide's is a size board with a drawer.
- *vs Yoru (also Seattle):* Yoru is dark, warm and mono-numbered; Lowtide is
  light, cool and sets its prices in the display face.
- *One accessory removed:* a wave motif on the tideline band was planned and
  dropped; the name carries the tide, the band is plain slate.

## As built (notes after review)

- Online ordering runs to fifteen minutes before the door closes
  (06:30–16:45 weekdays); outside those hours the site says when orders open
  and takes orders for later.
- A menu item without a photograph shows its mark written in marker in the
  frame (`Cardamom knot` → `CK`) instead of an empty box.
- On a phone the drinks board's sizes become labelled chips under each name;
  the item sheet's boxes stack, each under its printed label.
