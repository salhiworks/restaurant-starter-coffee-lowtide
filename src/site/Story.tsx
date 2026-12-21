// "Behind the bar": the steps from a mark on the cup to a name called at the end of the bar,
// in the order they happen, set as the boxes printed down a cup.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { picture } from '../lib/images';
import { menu } from '../lib/store';
import { WithNumerals } from './Num';
import { MenuLink } from './ui';

export function Story() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const steps = c.list('bar.steps');
  const prep = ordering?.methods.pickup.enabled ? ordering.methods.pickup.prepMinutes : null;
  const pull = c.image('bar.pull');
  const pic = picture(pull);
  return (
    <div className="story">
      <section className="wrap story-head" aria-labelledby="story-h">
        <p className="eyebrow">Behind the bar</p>
        <h1 id="story-h" className="display"><WithNumerals text={c.text('bar.title')} /></h1>
        {c.text('bar.intro') && <p className="lede"><WithNumerals text={c.text('bar.intro')} /></p>}
      </section>

      <div className="wrap story-grid">
        {pull && pic && (
          <figure className="story-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 960px) 50vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 960px) 50vw, 100vw" alt={pull.alt} width={pull.w} height={pull.h} decoding="async" />
            </picture>
          </figure>
        )}
        <section aria-label="How a drink is made" className="story-cup">
          <ol className="story-steps">
            {steps.map((s, i) => (
              <li key={i} className="story-step">
                <h2 className="story-step-name">{String(s.title ?? '')}</h2>
                {s.text ? <p><WithNumerals text={String(s.text)} /></p> : null}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="wrap story-close" aria-labelledby="close-h">
        <h2 id="close-h" className="h2">Mark your own cup.</h2>
        {prep !== null && <p className="lede"><WithNumerals text={`Order ahead and it is on the shelf in about ${prep} minutes.`} /></p>}
        <MenuLink className="btn btn-primary btn-lg">Start your order</MenuLink>
      </section>
    </div>
  );
}
