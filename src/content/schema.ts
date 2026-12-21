// What the coffee bar's owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const LOWTIDE_CONTENT = defineSiteContent({
  starterId: 'coffee-lowtide',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the coffee bar appears in the header, the footer and the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Business name', help: 'Shown in the header, the footer and the browser tab.', default: 'Lowtide Coffee Bar', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words beside the name, like a street or a district.', default: 'Fremont · Seattle', maxLength: 40 },
        {
          id: 'brand.accent', kind: 'color', label: 'Marker colour', help: 'The colour of the marks on the cup and of what a customer can press: order buttons, chosen options. White text must stay readable on it.',
          default: '#2340bf', contrastWith: '#ffffff', minContrast: 4.5,
          options: ['#2340bf', '#1f5c4a', '#9a2b2b', '#23160e'],
        },
      ],
    },
    {
      id: 'top',
      label: 'Top of the home page',
      description: 'The home page opens with this: a cup marked with one drink, then the menu.',
      fields: [
        { id: 'top.headline', kind: 'text', label: 'Headline', default: 'Marked on the cup, pulled to order.', maxLength: 48, required: true, help: 'One short sentence, set large.' },
        {
          id: 'top.intro', kind: 'longText', label: 'Welcome text', help: 'Two sentences under the headline: what you make and how people get it.', maxLength: 240,
          default: 'Order ahead and mark your cup the way you take it: decaf or not, how many shots, the syrup, the milk. It waits at the end of the bar when you walk in.',
        },
        {
          id: 'top.cup', kind: 'image', label: 'The cup',
          help: 'Upright (4:5): one plain paper cup, straight on, on a plain background. The boxes below are written on its side; switch them off if your picture is laid out differently.',
          minWidth: 1000, aspectRatio: 4 / 5, altRequired: true, required: true,
          default: photo('photos/hero.jpg', 'A plain white paper coffee cup with a black lid, photographed straight on against pale grey', 1600, 2000),
        },
        { id: 'top.marks', kind: 'toggle', label: 'Write on the cup', help: 'The boxes printed down the side of the cup, marked for one drink.', default: true },
        { id: 'top.drink', kind: 'text', label: 'The drink on the cup', help: 'Its name, written under the picture.', default: 'The Lowtide, oat milk, two shots', maxLength: 44 },
        {
          id: 'top.boxes', kind: 'list', label: 'The boxes on the cup', help: 'Top to bottom: the box’s printed name and the mark written in it (a few letters; leave it empty for an unmarked box). Up to six.', itemLabel: 'Box', min: 1, max: 6,
          fields: [
            { id: 'label', kind: 'text', label: 'Printed name', default: '', maxLength: 8, required: true },
            { id: 'mark', kind: 'text', label: 'Mark', default: '', maxLength: 5 },
          ],
          default: [
            { label: 'Decaf', mark: '' },
            { label: 'Shots', mark: '2' },
            { label: 'Syrup', mark: 'HL' },
            { label: 'Milk', mark: 'Oat' },
            { label: 'Custom', mark: 'Salt' },
            { label: 'Drink', mark: 'LT' },
          ],
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note over the menu',
      description: 'One line for a seasonal drink, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note above the menu without losing its words.', default: true },
        { id: 'notice.label', kind: 'text', label: 'Tag', help: 'One or two words in the note’s badge, like “This week” or “New”.', default: 'This week', maxLength: 16 },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'On the pour-over bar: a washed Ethiopian from Guji that tastes of peach, jasmine and black tea.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'bar',
      label: 'The “Behind the bar” page',
      description: 'The story page, also previewed on the home page. Four or five steps read best.',
      fields: [
        { id: 'bar.title', kind: 'text', label: 'Heading', default: 'Every cup is written before it is made.', maxLength: 48, required: true },
        {
          id: 'bar.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences above the steps: what makes your coffee yours.', maxLength: 360,
          default: 'Your order arrives at the bar as marks on a cup, the way it always has at a busy counter. Whoever is on the machine reads the boxes top to bottom and makes exactly that.',
        },
        {
          id: 'bar.steps', kind: 'list', label: 'Steps', help: 'In the order they happen. Up to six.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 36, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 220 },
          ],
          default: [
            { title: 'Marked', text: 'Your choices go on the side of a cup in marker: decaf or not, the shots, the syrup, the milk, anything custom.' },
            { title: 'Ground', text: 'Beans roasted on Tuesday, ground for your shots alone the moment the cup reaches the machine.' },
            { title: 'Pulled', text: 'Two shots unless the cup says more, pulled straight into the cup or over ice.' },
            { title: 'Steamed', text: 'Every milk has its own pitcher, so oat stays oat and almond stays almond.' },
            { title: 'Called', text: 'Your name and the drink, called at the end of the bar, or bagged for the courier with the lid taped down.' },
          ],
        },
        {
          id: 'bar.pull', kind: 'image', label: 'At the machine', help: 'Wide (3:2): a shot being pulled, or the bar at work. Also shown on the home page.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/espresso-pull.jpg', 'Espresso pouring from a bottomless portafilter into a small glass, crema forming', 2000, 1333),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your business settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'A long stone bar and a pickup shelf.', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the room. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'Orders placed ahead wait on the shelf at the end of the bar, each cup marked with a name.\n\nStaying? There are stools along the bar and a long counter at the window.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Bike rack at the door. Street parking on Tidewater Lane; the bus stops at the corner.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The room', help: 'Wide (3:2): the room, the bar or the front door.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/room.jpg', 'A long travertine espresso bar with white tile, slate-blue stools and rain on the big window', 2000, 1333),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@lowtide-coffee.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Allergens are listed on every item. Almond and dairy milk share a steam wand: ask us if that matters to you.', maxLength: 140 },
      ],
    },
  ],
});
