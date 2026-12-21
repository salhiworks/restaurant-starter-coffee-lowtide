// The home page is the order page: the marked cup, then the menu (drinks on a size board,
// the bakery case and breakfast as photographs), then the bar at work and the room.
// Every name, price, size, option, allergen and "sold out" comes from the engine.
import { useEffect, useRef, useState } from 'react';
import type { Menu as MenuData, MenuCategory, MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { useContent } from '../lib/content';
import { markFor } from '../lib/cup';
import { phone, price, sizeName } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { HeroCup } from './Cup';
import { ItemSheet } from './ItemSheet';
import { WithNumerals } from './Num';
import { StatusLine } from './StatusLine';
import { goTo, MenuLink, useUi } from './ui';

const isBoard = (c: MenuCategory) => (site.boardCategories as readonly string[]).includes(c.name);

export function Home() {
  const { menu: m, ordering, status, error } = useReadable(menu);
  const c = useContent();
  const ui = useUi();
  const [open, setOpen] = useState<MenuItem | null>(null);
  const ready = !!(m && ordering);

  // Arriving from another page's "Menu" link (/#menu): scroll once the menu is there.
  useEffect(() => {
    if (ready && location.hash === '#menu') requestAnimationFrame(() => goTo('menu', 'menu-h'));
  }, [ready]);

  return (
    <>
      <Hero />

      <section id="menu" className="menu" aria-labelledby="menu-h">
        <div className="wrap menu-top">
          <h2 id="menu-h" className="h2" tabIndex={-1}>The menu</h2>
          <p className="menu-hint">Choose a drink to mark its cup: the size, decaf or not, the shots, the syrup, the milk. Everything is made when you order.</p>
        </div>
        {c.on('notice.show') && c.text('notice.text') && (
          <aside className="wrap notice" aria-label={c.text('notice.label') || 'News'}>
            {c.text('notice.label') && <span className="notice-tag">{c.text('notice.label')}</span>}
            <p><WithNumerals text={c.text('notice.text')} /></p>
          </aside>
        )}
        {status === 'loading' && !m && <p role="status" className="wrap menu-state">Loading the menu…</p>}
        {!ready && status !== 'loading' && (
          <div role="alert" className="wrap menu-state">
            <p className="problem">The menu could not be loaded{error ? ` (${error.code})` : ''}.</p>
            <button type="button" className="btn" onClick={() => void menu.load()}>Try again</button>
          </div>
        )}
        {m && ordering && (
          <>
            <Tabs categories={m.categories} />
            <div className="wrap menu-main">
              {m.categories.map((cat) => <Category key={cat.id} cat={cat} menu={m} onChoose={setOpen} />)}
            </div>
          </>
        )}
      </section>

      <BarBand />
      <VisitStrip />
      {open && m && <ItemSheet item={open} menu={m} onClose={(name) => { setOpen(null); if (name) ui.notifyAdded(name); }} />}
    </>
  );
}

function Hero() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const cup = c.image('top.cup');
  const boxes = c.list('top.boxes').map((b) => ({ label: String(b.label ?? ''), mark: String(b.mark ?? '') })).filter((b) => b.label);
  const marks = c.on('top.marks') && boxes.length > 0;
  const drink = c.text('top.drink');
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          {ordering && <StatusLine status={ordering} />}
          <h1 id="hero-h" className="display"><WithNumerals text={c.text('top.headline')} /></h1>
          {c.text('top.intro') && <p className="hero-intro">{c.text('top.intro')}</p>}
          <div className="hero-actions">
            <MenuLink className="btn btn-primary btn-lg">Start your order</MenuLink>
            <Link to="/behind-the-bar" className="text-link">Behind the bar</Link>
          </div>
        </div>
        {cup && (
          <figure className="hero-cup">
            <HeroCup image={cup} boxes={boxes} marks={marks} />
            {(drink || marks) && (
              <figcaption className="cup-caption">
                {drink && <><span className="cup-caption-k">On the cup</span> <WithNumerals text={drink} /></>}
                {marks && <span className="sr-only"> Marked: {boxes.map((b) => `${b.label}, ${b.mark || 'left empty'}`).join('; ')}.</span>}
              </figcaption>
            )}
          </figure>
        )}
      </div>
    </section>
  );
}

/** The sticky row of menu sections. It follows the reader down the page. */
function Tabs({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? '');
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = (document.querySelector('.tabs')?.getBoundingClientRect().bottom ?? 0) + 48;
      let current = categories[0]?.id ?? '';
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      setActive(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [categories]);
  // Keep the current section's name in view on a phone, where the row scrolls sideways.
  useEffect(() => {
    const r = row.current;
    const link = r?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!r || !link) return;
    const left = link.offsetLeft - r.offsetLeft;
    if (left < r.scrollLeft || left + link.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className="tabs" aria-label="Menu sections">
      <div className="wrap tabs-row" ref={row}>
        {categories.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} data-cat={cat.id} aria-current={active === cat.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(`cat-${cat.id}`, `h-${cat.id}`); }}>
            {cat.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function servedWhen(c: MenuCategory): string | null {
  if (!c.windows.length) return null;
  const days = [...new Set(c.windows.map((w) => w.weekday))];
  return `Served ${days.length === 7 ? 'daily' : days.map((d) => DAYS[d]).join(', ')}`;
}

/** The sizes a board shows as columns: every size its drinks come in, smallest first, as the engine names them. */
function boardSizes(cat: MenuCategory): string[] {
  const names = [...new Set(cat.items.flatMap((i) => i.variants.map((v) => v.name)))];
  const n = (s: string) => parseFloat(s) || 0;
  return names.sort((a, b) => n(a) - n(b));
}

function Category({ cat, menu: m, onChoose }: { cat: MenuCategory; menu: MenuData; onChoose(i: MenuItem): void }) {
  const board = isBoard(cat);
  const sizes = board ? boardSizes(cat) : [];
  return (
    <section id={`cat-${cat.id}`} className={`cat${board ? ' cat--board' : ''}`} aria-labelledby={`h-${cat.id}`}>
      <header className="cat-head">
        <h3 id={`h-${cat.id}`} className="cat-name" tabIndex={-1}>{cat.name}</h3>
        {cat.description && <p className="cat-desc"><WithNumerals text={cat.description} /></p>}
        {servedWhen(cat) && <p className="cat-when">{servedWhen(cat)}</p>}
      </header>
      {board
        ? (
          <div className="board" style={{ ['--sizes' as string]: Math.max(sizes.length, 1) }}>
            {sizes.length > 0 && (
              <div className="board-head" aria-hidden="true">
                <span />
                <span />
                <span className="board-sizes">{sizes.map((s) => <span key={s} className="board-size">{sizeName(s)}</span>)}</span>
                <span />
              </div>
            )}
            <ul className="board-rows">{cat.items.map((i) => <BoardRow key={i.id} item={i} sizes={sizes} menu={m} onChoose={() => onChoose(i)} />)}</ul>
          </div>
        )
        : <ul className="tiles">{cat.items.map((i) => <Tile key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>}
    </section>
  );
}

function Marks({ item }: { item: MenuItem }) {
  const tags = item.dietaryTags.slice(0, 3);
  if (!tags.length) return null;
  return <p className="marks">{tags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>;
}

function Pick({ item, onChoose, hint }: { item: MenuItem; onChoose(): void; hint: string }) {
  return (
    <button type="button" className="pick" disabled={!item.available} onClick={onChoose}>
      {item.name}<span className="sr-only">{item.available ? `, ${hint}` : ', sold out'}</span>
    </button>
  );
}

function Photo({ item, sizes, className }: { item: MenuItem; sizes: string; className: string }) {
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  // No picture yet (a new menu item, a live menu before its photographs): the frame shows the
  // item's mark, as a barista would write it, rather than an empty box.
  if (!pic) return <div className={`${className} is-blank`} aria-hidden="true"><span className="blank-mark">{markFor(item.name)}</span></div>;
  return (
    <div className={className}>
      <picture>
        {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
        <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt="" loading="lazy" decoding="async" width={960} height={960} />
      </picture>
    </div>
  );
}

function Add({ item }: { item: MenuItem }) {
  return item.available
    ? <span className="add" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></span>
    : <span className="sold">Sold out</span>;
}

/**
 * One drink on the board: its name, then its price under every size it comes in. A size the
 * drink does not come in stays empty; a sold-out size says so. On a phone the sizes sit under
 * the name with their own labels.
 */
function BoardRow({ item, sizes, menu: m, onChoose }: { item: MenuItem; sizes: string[]; menu: MenuData; onChoose(): void }) {
  const sized = item.variants.length > 0;
  return (
    <li className={item.available ? 'brow' : 'brow is-out'}>
      <Photo item={item} className="brow-photo" sizes="(min-width: 720px) 96px, 72px" />
      <div className="brow-body">
        <h4 className="brow-name"><Pick item={item} onChoose={onChoose} hint={sized ? 'choose a size and mark the cup' : 'mark the cup and add it to your order'} /></h4>
        <Marks item={item} />
        {item.description && <p className="brow-desc">{item.description}</p>}
      </div>
      <p className={sized ? 'brow-prices' : 'brow-prices brow-prices--one'}>
        {sized
          ? sizes.map((s) => {
            const v = item.variants.find((x) => x.name === s);
            if (!v) return <span key={s} className="bp bp--none" aria-hidden="true" />;
            return (
              <span key={s} className={v.available ? 'bp' : 'bp is-gone'}>
                <span className="bp-size">{sizeName(s)}</span>
                <span className="bp-price">{v.available ? price(v.price, m.currency) : 'sold out'}</span>
              </span>
            );
          })
          : item.price !== null && (
            <span className="bp bp--one">
              <span className="bp-size">One size</span>
              <span className="bp-price">{price(item.price, m.currency)}</span>
            </span>
          )}
      </p>
      <Add item={item} />
    </li>
  );
}

function Tile({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const from = item.price ?? (item.variants.length ? Math.min(...item.variants.map((v) => v.price)) : null);
  return (
    <li className={item.available ? 'tile' : 'tile is-out'}>
      <Photo item={item} className="tile-photo" sizes="(min-width: 1200px) 210px, (min-width: 560px) 30vw, 46vw" />
      <div className="tile-body">
        <h4 className="tile-name"><Pick item={item} onChoose={onChoose} hint="add to your order" /></h4>
        <Marks item={item} />
        <p className="tile-foot">
          {from !== null && <span className="tile-price">{item.price === null && 'from '}{price(from, m.currency)}</span>}
          <Add item={item} />
        </p>
      </div>
    </li>
  );
}

function BarBand() {
  const c = useContent();
  const pull = c.image('bar.pull');
  const pic = picture(pull);
  return (
    <section className="band" aria-labelledby="band-h">
      <div className="wrap band-grid">
        {pull && pic && (
          <figure className="band-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 960px) 54vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 960px) 54vw, 100vw" alt={pull.alt} width={pull.w} height={pull.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
        <div className="band-text">
          <p className="eyebrow">Behind the bar</p>
          <h2 id="band-h" className="h2"><WithNumerals text={c.text('bar.title')} /></h2>
          {c.text('bar.intro') && <p><WithNumerals text={c.text('bar.intro')} /></p>}
          <Link to="/behind-the-bar" className="text-link">From the mark to your name</Link>
        </div>
      </div>
    </section>
  );
}

function VisitStrip() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const room = c.image('visit.image');
  const pic = picture(room);
  const a = s?.business.address;
  return (
    <section className="wrap visit-strip" aria-labelledby="vs-h">
      {room && pic && (
        <figure className="vs-photo">
          <picture>
            {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 960px) 58vw, 100vw" />}
            <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 960px) 58vw, 100vw" alt={room.alt} width={room.w} height={room.h} loading="lazy" decoding="async" />
          </picture>
        </figure>
      )}
      <div className="vs-text">
        <p className="eyebrow">Visit</p>
        <h2 id="vs-h" className="h2">{c.text('visit.title')}</h2>
        {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 ? <>, {a.line2}</> : null}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
        {s?.business.phone && <a className="num big-phone" href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
        <Link to="/visit" className="text-link">Hours, pickup and delivery areas</Link>
      </div>
    </section>
  );
}
