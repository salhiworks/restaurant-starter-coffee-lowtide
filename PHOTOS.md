# Pictures in this starter

Every picture of drinks, food, the espresso machine and the room in this
starter is an **AI illustration**. They were generated for the fictional
Lowtide Coffee Bar on the Profit Studio owner's Higgsfield account (GPT Image
2.6) in December 2026. None of them is a photograph of a real café's drinks.
While the site runs as a demo or a preview, its footer says so. A live site
says so in one quiet footer line ("Illustrative food pictures made with AI.")
for as long as it still shows one of them; the line goes away by itself once
you have replaced them all.

**Replace them with photographs of your own drinks and room before you
open.** A menu picture tells a customer what they will get, so it has to be
yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section. (In the demo, the menu pictures are files in `public/photos/`,
  attached to the items by `src/demo/photos.json`.)
- **The cup, the picture at the machine and the room:** replace them in the
  dashboard's Website Editor. The cup is written on: see `CUSTOMIZE.md` ("The
  grid on the cup") if yours sits differently in its picture.
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `hero.jpg` | One plain white paper cup with a black lid, straight on, on pale grey | Home page, top, with the boxes written over it (Website Editor: "The cup") |
| `share.jpg` | The same cup, framed wide | Link previews (`index.html`) |
| `espresso-pull.jpg` | A double shot pouring from a bottomless portafilter into a glass | Home page band and Behind the bar (Website Editor: "At the machine") |
| `room.jpg` | The bar on a grey morning: a travertine counter, white tiles, slate-blue stools, a rainy window | Home page and the visit page (Website Editor: "The room") |
| `latte.jpg`, `espresso.jpg`, `cortado.jpg`, `cappuccino.jpg`, `lowtide.jpg`, `mocha.jpg`, `americano.jpg` | Each espresso drink in a white cup on its saucer | The menu: Espresso |
| `drip.jpg`, `pour-over.jpg`, `cold-brew.jpg`, `shaken.jpg` | Drip, a pour-over, cold brew and an iced shaken espresso | The menu: Brewed & cold |
| `chai.jpg`, `matcha.jpg`, `hot-chocolate.jpg`, `tea.jpg` | Chai, matcha, hot chocolate and a pot of tea | The menu: Tea & not coffee |
| `croissant.jpg` … `cookie.jpg` (6) | Each pastry on a square of white paper | The menu: Bakery case |
| `egg-sandwich.jpg`, `bagel.jpg`, `avocado-toast.jpg`, `oats.jpg` | The four breakfast dishes | The menu: Breakfast |
| `beans.jpg` | A plain kraft bag of beans with a few beans beside it | The menu: Beans (both bags) |

The full record for each picture is in `photos.provenance.json`: model,
prompt, job id, reference picture, date and the original's checksum. The menu
pictures were all made from one reference shot (`latte.jpg`), so they share
the same pale honed limestone counter, the same angle from about 30 degrees
above and the same soft morning light, and the menu reads as one set. Keep
that when you replace them: the same surface, the same angle and the same
light for every drink and dish.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real drinks or food or as made by a person. Where you are, the law may ask
  for more (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds each original's
  signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: Bricolage Grotesque, Hanken Grotesk, DM Mono and Permanent Marker, all
under the SIL Open Font License, self-hosted through Fontsource.
