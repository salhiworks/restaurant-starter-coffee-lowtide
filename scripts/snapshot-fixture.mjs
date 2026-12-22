#!/usr/bin/env node
// Builds Lowtide Coffee Bar's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional coffee bar through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview, never another starter's.
const DB = 'rte_lowtide_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-lowtide-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '54901';
process.env.RTE_HARNESS_POSTGREST_PORT = '54902';
process.env.RTE_HARNESS_AUTH_PORT = '54903';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@lowtide-coffee.example', password: 'lowtide-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5660', gatewayPort: 54901, postgrestPort: 54902, authPort: 54903 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Lowtide Coffee Bar', phone: '+12065550148', email: 'hello@lowtide-coffee.example',
      addressLine1: '3418 Tidewater Lane N', locality: 'Seattle', region: 'WA', postcode: '98103', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Los_Angeles',
      // A drink is quick; a delivery crosses a few neighbourhoods.
      pickupEnabled: true, pickupPrepMinutes: 6, deliveryEnabled: true, deliveryPrepMinutes: 30,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 5, laterTodayEnabled: true, scheduledDaysAhead: 2, slotMinutes: 10,
      // A fictional combined rate for prepared food and drink (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 103500, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Early mornings to late afternoon; a little later to open at the weekend.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(1, '06:30', '17:00'), P(2, '06:30', '17:00'), P(3, '06:30', '17:00'), P(4, '06:30', '17:00'), P(5, '06:30', '17:00'), P(6, '07:00', '17:00'), P(7, '07:30', '16:00')],
  });
  // Online orders stop fifteen minutes before the door closes, so the last one is ready in
  // time. Outside these hours the demo still takes orders for later (today or the next two days).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [P(1, '06:30', '16:45'), P(2, '06:30', '16:45'), P(3, '06:30', '16:45'), P(4, '06:30', '16:45'), P(5, '06:30', '16:45'), P(6, '07:00', '16:45'), P(7, '07:30', '15:45')] });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Fremont', fee: 199, minimum: 1200, freeOver: 3000, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Wallingford', fee: 299, minimum: 1500, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Ballard', fee: 399, minimum: 2000, active: true, postcodes: [{ postcode: '98107' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Queen Anne', fee: 499, minimum: 2500, active: false, postcodes: [{ postcode: '98109' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups: the boxes printed down the side of the cup ------------
  // What an option brings into a dish. Every dish that offers it says "may contain",
  // so a choice never adds an allergen the page did not mention.
  const BRINGS = {
    '2%': ['milk'],
    'Almond': ['nuts'],
    'Breve': ['milk'],
    'English muffin': ['gluten', 'milk'],
    'Everything': ['gluten', 'sesame'],
    'Extra egg': ['eggs'],
    'Nonfat': ['milk'],
    'Oat': ['gluten'],
    'Plain': ['gluten'],
    'Sesame': ['gluten', 'sesame'],
    'Soft egg': ['eggs'],
    'Sourdough': ['gluten'],
    'Splash of oat': ['gluten'],
    'Splash of whole': ['milk'],
    'Steamed oat milk': ['gluten'],
    'Sweet cream': ['milk'],
    'Toasted walnuts': ['nuts'],
    'Whipped cream': ['milk'],
    'Whole': ['milk'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const decaf = await group({ name: 'Decaf', min: 1, max: 1, options: [o('Regular', 0, true), o('Half-caf'), o('Decaf')] });
  const shots = await group({ name: 'Shots', description: 'Every espresso drink starts with two.', min: 1, max: 1, options: [o('Double', 0, true), o('Triple', 100), o('Quad', 200)] });
  const syrup = await group({ name: 'Syrup', description: 'Up to two, made here.', min: 0, max: 2, options: [o('Vanilla bean', 75), o('Caramel', 75), o('Honey lavender', 90), o('Brown sugar', 75), o('Sugar-free vanilla', 75)] });
  const milk = await group({ name: 'Milk', description: 'Oat and almond are steamed in their own pitchers.', min: 1, max: 1, options: [o('Whole', 0, true), o('2%'), o('Nonfat'), o('Oat', 80), o('Almond', 80), o('Breve', 60)] });
  // The house drinks are made with oat milk: the same choice, with oat as the drink's own.
  const oatFirst = await group({ name: 'Milk', description: 'Made with oat milk; change it if you like.', min: 1, max: 1, options: [o('Oat', 0, true), o('Whole'), o('2%'), o('Almond')] });
  const custom = await group({ name: 'Custom', description: 'Up to three.', min: 0, max: 3, options: [o('Extra hot'), o('Extra foam'), o('No foam'), o('Light ice'), o('Cinnamon on top'), o('Whipped cream', 50)] });
  const temp = await group({ name: 'Hot or iced', min: 1, max: 1, options: [o('Hot', 0, true), o('Iced')] });
  const roast = await group({ name: 'Roast', min: 1, max: 1, options: [o('House blend', 0, true), o('Decaf blend'), o('Single origin', 50)] });
  const room = await group({ name: 'Room', min: 1, max: 1, options: [o('No room', 0, true), o('Leave room for milk')] });
  const origin = await group({ name: 'Origin', min: 1, max: 1, options: [o('Ethiopia, Guji', 0, true), o('Colombia, Huila'), o('Guatemala, Huehuetenango', 50)] });
  const splash = await group({ name: 'Splash', min: 1, max: 1, options: [o('Black', 0, true), o('Splash of whole'), o('Splash of oat', 50), o('Sweet cream', 75)] });
  const tea = await group({ name: 'Tea', min: 1, max: 1, options: [o('Earl Grey', 0, true), o('Jasmine green'), o('Sencha'), o('Chamomile'), o('Peppermint')] });
  const warm = await group({ name: 'Warmed', min: 1, max: 1, options: [o('As it comes', 0, true), o('Warmed')] });
  const bread = await group({ name: 'Bread', min: 1, max: 1, options: [o('English muffin', 0, true), o('Sourdough'), o('Gluten-free bun', 150)] });
  const addOn = await group({ name: 'Add to it', description: 'Up to three.', min: 0, max: 3, options: [o('Bacon', 250), o('Avocado', 200), o('Extra egg', 150), o('Hot sauce')] });
  const bagel = await group({ name: 'Bagel', min: 1, max: 1, options: [o('Everything', 0, true), o('Plain'), o('Sesame')] });
  const toastAdd = await group({ name: 'Add to it', description: 'Up to two.', min: 0, max: 2, options: [o('Soft egg', 150), o('Bacon', 250)] });
  const oatTop = await group({ name: 'Toppings', description: 'Up to three.', min: 0, max: 3, options: [o('Brown sugar'), o('Toasted walnuts', 75), o('Blueberries', 100), o('Steamed oat milk', 50)] });
  const grind = await group({ name: 'Grind', min: 1, max: 1, options: [o('Whole bean', 0, true), o('Espresso'), o('Drip'), o('Pour-over'), o('French press')] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const espresso = await cat({ name: 'Espresso', description: 'Two shots in every drink unless you mark the cup for more. Ask for any of them iced.' });
  const brewed = await cat({ name: 'Brewed & cold', description: 'Drip is brewed in small batches all morning; pour-over is made to order and takes about four minutes.' });
  const teaCat = await cat({ name: 'Tea & not coffee', description: 'Loose-leaf tea, chai and matcha, steamed like everything else.' });
  const bakery = await cat({ name: 'Bakery case', description: 'Baked before dawn by a bakery two blocks up the hill and brought down still warm.' });
  const breakfast = await cat({ name: 'Breakfast', description: 'Made to order on the back counter. Sandwiches take about eight minutes.' });
  const beans = await cat({ name: 'Beans', description: 'Roasted every Tuesday. Ground to order for the way you brew at home.' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...withOptions(i) } })).id; return ids[i.name]; };
  const VG = ['vegan', 'gluten_free'];
  const MILK = [['milk'], ['nuts']]; // steamed milk; almond milk is steamed on the same wand

  await item({ categoryId: espresso, name: 'Espresso', description: 'A double shot, short and syrupy, with a glass of sparkling water.', price: 325, groupIds: [decaf, shots], ...A([]), dietaryTags: VG, maxQuantity: 8 });
  await item({ categoryId: espresso, name: 'Cortado', description: 'Two shots cut with the same amount of warm milk, in a small glass.', price: 450, groupIds: [decaf, milk], ...A(...MILK), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: espresso, name: 'Cappuccino', description: 'Equal parts espresso, steamed milk and deep foam.', variants: [v('8 oz', 450), v('12 oz', 500)], groupIds: [decaf, shots, milk, custom], ...A(...MILK), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: espresso, name: 'Latte', description: 'Two shots and silky steamed milk under a thin layer of foam.', variants: [v('8 oz', 475), v('12 oz', 525), v('16 oz', 575)], groupIds: [decaf, shots, syrup, milk, temp, custom], ...A(...MILK), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: espresso, name: 'The Lowtide', description: 'The house latte: honey-lavender syrup, oat milk and a pinch of sea salt on the foam.', variants: [v('12 oz', 600), v('16 oz', 650)], groupIds: [decaf, shots, oatFirst, temp, custom], ...A([], ['milk', 'nuts']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: espresso, name: 'Mocha', description: 'Dark chocolate melted into the shots, then steamed milk. Whipped cream only if you mark it.', variants: [v('12 oz', 575), v('16 oz', 625)], groupIds: [decaf, shots, milk, temp, custom], ...A(['milk'], ['nuts', 'soybeans']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: espresso, name: 'Americano', description: 'Two shots over hot water, or over ice.', variants: [v('8 oz', 350), v('12 oz', 400), v('16 oz', 450)], groupIds: [decaf, shots, temp], ...A([]), dietaryTags: VG, maxQuantity: 8 });

  await item({ categoryId: brewed, name: 'Drip coffee', description: 'The house blend, or the single origin of the week.', variants: [v('8 oz', 275), v('12 oz', 325), v('16 oz', 375)], groupIds: [roast, room], ...A([]), dietaryTags: VG, maxQuantity: 8 });
  await item({ categoryId: brewed, name: 'Pour-over', description: 'One cup by hand through a paper filter. Choose the coffee.', price: 550, groupIds: [origin], ...A([]), dietaryTags: VG, maxQuantity: 6 });
  await item({ categoryId: brewed, name: 'Cold brew', description: 'Steeped for eighteen hours, poured over ice.', variants: [v('12 oz', 450), v('16 oz', 500), v('20 oz', 550)], groupIds: [splash, syrup], ...A([], ['milk']), dietaryTags: VG, maxQuantity: 8 });
  await item({ categoryId: brewed, name: 'Iced shaken espresso', description: 'Three shots shaken hard with brown sugar and ice, topped with oat milk.', price: 575, groupIds: [decaf, oatFirst], ...A([], ['milk', 'nuts']), dietaryTags: ['vegetarian'], maxQuantity: 8 });

  await item({ categoryId: teaCat, name: 'Chai latte', description: 'Black tea simmered with ginger, cardamom and black pepper, steamed with milk.', variants: [v('12 oz', 525), v('16 oz', 575)], groupIds: [milk, temp, custom], ...A(...MILK), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: teaCat, name: 'Matcha latte', description: 'Ceremonial-grade matcha whisked to order with steamed milk.', variants: [v('12 oz', 575), v('16 oz', 625)], groupIds: [milk, syrup, temp], ...A(...MILK), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: teaCat, name: 'Hot chocolate', description: 'Dark chocolate and steamed milk.', variants: [v('8 oz', 400), v('12 oz', 450)], groupIds: [milk, custom], ...A(['milk'], ['nuts', 'soybeans']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: teaCat, name: 'Loose-leaf tea', description: 'A full pot for one, brewed at the right heat for the leaf.', price: 375, groupIds: [tea], ...A([]), dietaryTags: VG, maxQuantity: 8 });

  await item({ categoryId: bakery, name: 'Butter croissant', description: 'Laminated with cultured butter, shattering on the outside.', price: 425, groupIds: [warm], ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakery, name: 'Morning bun', description: 'Croissant dough rolled with orange zest and cinnamon sugar.', price: 475, groupIds: [warm], ...A(['gluten', 'milk', 'eggs'], ['nuts']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakery, name: 'Cardamom knot', description: 'A twisted bun of cardamom and brown butter, glazed with sugar syrup.', price: 475, groupIds: [warm], ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakery, name: 'Marionberry scone', description: 'Tender and crumbly, with whole berries and a lemon glaze.', price: 425, groupIds: [warm], ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakery, name: 'Banana-walnut bread', description: 'A thick slice, warmed on request.', price: 395, groupIds: [warm], ...A(['gluten', 'milk', 'eggs', 'nuts']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakery, name: 'Oat chocolate-chip cookie', description: 'Chewy, with dark chocolate and flaky salt.', price: 325, ...A(['gluten', 'milk', 'eggs'], ['nuts']), dietaryTags: ['vegetarian'], maxQuantity: 12 });

  await item({ categoryId: breakfast, name: 'Egg & cheddar sandwich', description: 'A folded egg, sharp cheddar and chive aioli on a toasted English muffin.', price: 750, groupIds: [bread, addOn], ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: breakfast, name: 'Smoked salmon bagel', description: 'Cold-smoked salmon, scallion cream cheese, capers, red onion and dill.', price: 1150, groupIds: [bagel], ...A(['gluten', 'milk', 'fish'], ['sesame']), maxQuantity: 6 });
  await item({ categoryId: breakfast, name: 'Avocado toast', description: 'Grilled sourdough, smashed avocado, chili crisp, lemon and flaky salt.', price: 950, groupIds: [toastAdd], ...A(['gluten', 'soybeans', 'sesame']), dietaryTags: ['vegan'], maxQuantity: 6 });
  await item({ categoryId: breakfast, name: 'Steel-cut oats', description: 'Slow-cooked with a pinch of salt. Add what you like on top.', price: 650, groupIds: [oatTop], ...A([], ['gluten', 'nuts']), dietaryTags: ['vegan', 'dairy_free'], maxQuantity: 6 });

  await item({ categoryId: beans, name: 'House blend, 12 oz bag', description: 'Chocolate, toasted almond and orange peel. The coffee in every espresso drink here.', price: 1700, groupIds: [grind], ...A([]), allowInstructions: false, maxQuantity: 6 });
  await item({ categoryId: beans, name: 'Single origin, 12 oz bag', description: 'Ethiopia, Guji: peach, jasmine and black tea. Changes with the season.', price: 2100, groupIds: [grind], ...A([]), allowInstructions: false, maxQuantity: 6 });

  // This morning the morning buns are gone and the big cold brew is out until the next batch
  // (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const coldBrew20 = all().find((i) => i.id === ids['Cold brew']).variants.find((x) => x.name === '20 oz');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real coffee bars choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: coldBrew20.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Morning bun'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the bar.
  const cookie = all().find((i) => i.id === ids['Oat chocolate-chip cookie']);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: cookie.id, quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+12065550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 43;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: '98107' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Morning bun'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
