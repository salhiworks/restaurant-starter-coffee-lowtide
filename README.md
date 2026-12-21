# Lowtide Coffee Bar — Marked on the cup

**Live demo:** https://restaurant-demo-coffee-lowtide.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for an espresso bar, built on the Profit Studio
Restaurant & Ordering Engine. At a busy bar an order travels as marks on the
side of a paper cup, so the site is written the same way: the home page opens
on a plain white cup with its printed boxes (Decaf, Shots, Syrup, Milk,
Custom, Drink) marked in cobalt for one drink (the owner edits the boxes and
the marks); the drinks read as a bar board with a column per size; choosing a
drink fills in the cup's boxes, each choice ringed in marker; the order shows
each cup's code (`16 · 3 · XH`); tracking ticks the boxes Sent, Taken, Making,
Ready. Menu, pickup and delivery, scheduled orders, checkout, live order
tracking and the bar's dashboard are included.

Lowtide Coffee Bar is a fictional business; its pictures are AI illustrations
(`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5660 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the bar's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, and `RESTAURANT_ENGINE.md` for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
