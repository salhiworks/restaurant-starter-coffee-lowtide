// The cup-side marking grid: the boxes printed down a paper cup (Decaf, Shots, Syrup, Milk…)
// and the marks a barista writes in them. Drawn over the home page's cup photograph, and as
// a card on the tracking page. The words in the boxes come from the owner's content or from
// the engine; the marks are drawing, so every one of them is also said in plain words.
import type { ReactNode } from 'react';
import type { ImageValue } from '@profitstudio/restaurant-engine';
import { picture } from '../lib/images';

/** How wide the cup is drawn; index.html's preload repeats it. */
export const CUP_SIZES = '(min-width: 1440px) 600px, (min-width: 960px) 42vw, (min-width: 640px) 80vw, 130vw';

// The printed grid, in the photograph's own units (a 4:5 picture drawn 1000 × 1250). It sits on the
// face of the default cup: the cup's sides run from x 277–711 at the top box to 318–669 at the bottom.
const X0 = 372, X1 = 492, X2 = 616, TOP = 505, ROW = 64;
/** The camera is level with the cup's middle: boxes above it bow up a little, boxes below bow down. */
const EYE = 690;
const bow = (y: number) => (y - EYE) * 0.03;

export function HeroCup({ image, boxes, marks }: { image: ImageValue; boxes: { label: string; mark: string }[]; marks: boolean }) {
  const pic = picture(image);
  if (!pic) return null;
  const rows = marks ? boxes.slice(0, 6) : [];
  const bottom = TOP + rows.length * ROW;
  const mid = (X0 + X2) / 2;
  return (
    <div className="cup-stage">
      <picture>
        {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={CUP_SIZES} />}
        <img src={pic.src} srcSet={pic.srcSet} sizes={CUP_SIZES} alt={image.alt} width={image.w} height={image.h} fetchPriority="high" />
      </picture>
      {rows.length > 0 && (
        <svg className="cup-print" viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <g className="cup-lines" fill="none">
            <path d={`M${X0} ${TOP}Q${mid} ${TOP + bow(TOP) * 2} ${X2} ${TOP}L${X2} ${bottom}Q${mid} ${bottom + bow(bottom) * 2} ${X0} ${bottom}Z`} />
            {rows.slice(1).map((_, i) => {
              const y = TOP + (i + 1) * ROW;
              return <path key={i} d={`M${X0} ${y}Q${mid} ${y + bow(y) * 2} ${X2} ${y}`} />;
            })}
            <path d={`M${X1} ${TOP + bow(TOP)}L${X1} ${bottom + bow(bottom)}`} />
          </g>
          {rows.map((r, i) => {
            const y = TOP + i * ROW + ROW / 2 + bow(TOP + i * ROW + ROW / 2);
            const size = Math.min(40, 150 / Math.max(r.mark.length, 1));
            return (
              <g key={i}>
                <text className="cup-label" x={X0 + 13} y={y + 7}>{r.label.toUpperCase()}</text>
                {r.mark && (
                  <text className="cup-mark" style={{ ['--i' as string]: i }} x={(X1 + X2) / 2} y={y + size * 0.36} fontSize={size}
                    textAnchor="middle" transform={`rotate(-5 ${(X1 + X2) / 2} ${y})`}>{r.mark}</text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

/** A hand-drawn tick, as a barista checks a box. */
export function Tick({ className = 'tick' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M5.5 17.5c2.2 1.4 4.3 3.4 6.1 6.6C15 16 20.2 9.8 27 5.2" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A hand-drawn ring around what is chosen. */
export function Ring() {
  return (
    <svg className="ring" viewBox="0 0 120 48" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M62 5.5C35 3.8 7.6 9.8 4.6 23.6 2.2 35 25 43.6 58.4 43c32.4-.6 58.2-8.2 57-21C114.2 9.6 88 3.4 56.8 6.2 44 7.4 32.4 10 24.6 13.4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** The grid as a printed card: one row per box, its printed name on the left, the mark on the right. */
export function CupCard({ title, children, className = '' }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`cup-card ${className}`.trim()}>
      {title && <div className="cup-card-title">{title}</div>}
      <div className="cup-rows">{children}</div>
    </div>
  );
}
