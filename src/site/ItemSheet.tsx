// Marking the cup: every choice for a drink is one printed row of the cup's grid (Size,
// Decaf, Shots, Syrup, Milk, Custom…), its options are the boxes, and the chosen box is
// circled in marker while the row's name box takes the barista's short mark. A drawer from
// the right on larger screens, a sheet from the bottom on phones (one <dialog>, styled by
// CSS). The engine's selection controller checks every rule; this only shows them.
import { useEffect, useRef, useState } from 'react';
import type { Menu as MenuData, MenuItem } from '@profitstudio/restaurant-engine';
import { useItemSelection } from '@profitstudio/restaurant-engine/react';
import { cupBoxes } from '../lib/cup';
import { money, price, sizeName } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { cart } from '../lib/store';
import { CloseButton } from './Cart';
import { Ring } from './Cup';
import { WithNumerals } from './Num';

export function ItemSheet({ item, menu: m, onClose }: { item: MenuItem; menu: MenuData; onClose(added: string | null): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const sel = useItemSelection(item);
  const [attempt, setAttempt] = useState(0);
  // Once the choices scroll, a quiet band holds the close button so it never sits on an option.
  const [scrolled, setScrolled] = useState(false);
  const added = useRef(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  // After a refused "Add", bring the first problem into view and give it focus.
  useEffect(() => {
    if (!attempt) return;
    const el = ref.current?.querySelector<HTMLElement>('.problem');
    el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  }, [attempt]);
  const add = () => {
    const line = sel.selection.confirm();
    if (!line) { setAttempt((n) => n + 1); return; }
    cart.add(line);
    added.current = true;
    ref.current?.close();
  };
  const tried = attempt > 0;
  // The engine refuses a sized item without a size; say so beside the sizes.
  const sizeMissing = tried && item.variants.length > 0 && !sel.variantId && !!sel.problem;
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  const total = sel.unitEstimate !== null ? sel.unitEstimate * sel.quantity : null;
  // What the cup says so far, box by box (drawing only: the choices themselves are the form).
  const boxes = cupBoxes(item, sel.variantId, sel.groups.flatMap((g) => g.selected));
  const markOf = (label: string, i: number) => boxes[i]?.label === label ? boxes[i]!.mark : '';
  const offset = item.variants.length > 0 ? 1 : 0;
  return (
    <dialog ref={ref} className={`drawer sheet ${pic ? 'has-photo' : 'no-photo'}${scrolled ? ' is-scrolled' : ''}`} aria-labelledby="sheet-title"
      onClose={() => onClose(added.current ? item.name : null)}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <form className="panel" method="dialog" onSubmit={(e) => { e.preventDefault(); add(); }} noValidate>
        <span className="sheet-band" aria-hidden="true" />
        <CloseButton className="sheet-close" onClick={() => ref.current?.close()} />
        <div className="panel-scroll" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}>
          {pic && (
            <div className="sheet-photo">
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1100px) 520px, (min-width: 720px) 560px, 100vw" alt="" width={960} height={960} />
            </div>
          )}
          <div className="sheet-body">
            <div className="sheet-intro">
              <h2 id="sheet-title" className="sheet-title">{item.name}</h2>
              {item.dietaryTags.length > 0 && <p className="marks">{item.dietaryTags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>}
              {item.description && <p className="sheet-desc">{item.description}</p>}
              {item.allergenInfo === 'provided'
                ? (item.allergens.length > 0
                  ? <p className="sheet-allergens"><strong>Allergens:</strong> {item.allergens.map((a) => `${a.label}${a.level === 'may_contain' ? ' (may contain)' : ''}`).join(', ')}</p>
                  : <p className="sheet-allergens">No listed allergens.</p>)
                : <p className="sheet-allergens">Allergen information not provided — ask us before you order.</p>}
            </div>

            {(item.variants.length > 0 || sel.groups.length > 0) && (
              <div className="cupform">
                {item.variants.length > 0 && (
                  <fieldset className="cupf" aria-invalid={sizeMissing ? true : undefined} aria-describedby={sizeMissing ? 'size-problem' : undefined}>
                    <legend className="cupf-label">
                      <span className="cupf-name">Size</span>
                      <span className="cupf-rule">Choose one</span>
                      <span className="cupf-mark" aria-hidden="true">{markOf('Size', 0)}</span>
                    </legend>
                    <div className="cupf-boxes">
                      {item.variants.map((v) => (
                        <label key={v.id} className="box">
                          <input type="radio" name="variant" checked={sel.variantId === v.id} disabled={!v.available} onChange={() => sel.selection.chooseVariant(v.id)} />
                          <Ring />
                          <span className="box-name"><WithNumerals text={sizeName(v.name)} /></span>
                          <span className="box-sub">{v.available ? price(v.price, m.currency) : 'sold out'}</span>
                        </label>
                      ))}
                    </div>
                    {sizeMissing && <p id="size-problem" className="problem opt-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
                  </fieldset>
                )}

                {sel.groups.map((g, gi) => (
                  <fieldset key={g.group.id} className="cupf" aria-describedby={g.problem ? g.ids.problem : undefined} aria-invalid={g.problem ? true : undefined}>
                    <legend id={g.ids.legend} className="cupf-label">
                      <span className="cupf-name">{g.group.name}</span>
                      <span id={g.ids.rule} className="cupf-rule">{g.rule}</span>
                      <span className="cupf-mark" aria-hidden="true">{markOf(g.group.name, gi + offset)}</span>
                    </legend>
                    <div className="cupf-boxes">
                      {g.group.options.map((o) => (
                        <label key={o.id} className="box">
                          <input type={g.control} name={`g-${g.group.id}`} checked={g.selected.includes(o.id)} disabled={!o.available} onChange={() => sel.selection.toggleOption(g.group.id, o.id)} />
                          <Ring />
                          <span className="box-name">{o.name}</span>
                          {!o.available ? <span className="box-sub">sold out</span> : o.priceDelta ? <span className="box-sub"><span className="sign">+</span>{price(o.priceDelta, m.currency)}</span> : null}
                        </label>
                      ))}
                    </div>
                    {g.group.description && <p className="cupf-help">{g.group.description}</p>}
                    {g.problem && <p id={g.ids.problem} className="problem opt-problem" tabIndex={-1}>{g.problem}</p>}
                  </fieldset>
                ))}
              </div>
            )}

            {item.allowInstructions && (
              <div className="field">
                <label htmlFor="sheet-note">Note for the bar <span className="field-opt">(optional)</span></label>
                <textarea id="sheet-note" maxLength={200} rows={2} value={sel.instructions} onChange={(e) => sel.selection.setInstructions(e.target.value)} placeholder="Half sweet, a little cinnamon…" />
              </div>
            )}
          </div>
        </div>
        {tried && sel.problem && !sizeMissing && !sel.groups.some((g) => g.problem) && <p className="problem sheet-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
        <div className="panel-foot">
          <div className="qty" role="group" aria-label="Quantity">
            <button type="button" className="icon-btn" aria-label="One fewer" disabled={sel.quantity <= 1} onClick={() => sel.selection.setQuantity(sel.quantity - 1)}>−</button>
            <output aria-live="polite">{sel.quantity}</output>
            <button type="button" className="icon-btn" aria-label="One more" disabled={sel.quantity >= item.maxQuantity} onClick={() => sel.selection.setQuantity(sel.quantity + 1)}>+</button>
          </div>
          <button type="submit" className="btn btn-primary sheet-add">
            <span>Add to order</span>
            {total !== null && <span className="num">{money(total, m.currency)}</span>}
          </button>
        </div>
      </form>
    </dialog>
  );
}
