/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Four self-hosted OFL families, each with one job. Bricolage Grotesque (with an optical-size
// axis) sets headings, item names and prices; Hanken Grotesk sets everything people read at
// length; DM Mono sets what is printed on the cup (DECAF, SHOTS, 12 OZ) and order codes; and
// Permanent Marker writes only the customer's own choices on the cup, a few letters at a time.
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource-variable/hanken-grotesk/wght-italic.css';
import '@fontsource/dm-mono/latin-400.css';
import '@fontsource/dm-mono/latin-500.css';
import '@fontsource/permanent-marker/latin-400.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
