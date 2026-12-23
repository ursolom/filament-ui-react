/**
 * Browser entry for the visual fixtures (tests/visual/fixtures.tsx).
 * Served by Vite from scripts/visual/pixel-diff.mjs so Playwright can
 * screenshot and axe-audit the exact same fixtures the Vitest suite
 * renders in jsdom. Select one with ?fixture=<id>; omit it to render
 * an index of fixture ids. ?theme=dark adds the library's .dark class.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import { FIXTURES } from '../../tests/visual/fixtures';

const params = new URLSearchParams(window.location.search);
if (params.get('theme') === 'dark') {
  document.documentElement.classList.add('dark');
}
const fixture = FIXTURES.find((f) => f.id === params.get('fixture'));

function App() {
  if (!fixture) {
    return (
      <main>
        <h1>Visual fixtures</h1>
        <ul>
          {FIXTURES.map((f) => (
            <li key={f.id}>
              <a href={`?fixture=${f.id}`}>{f.id}</a>
            </li>
          ))}
        </ul>
      </main>
    );
  }
  return (
    <main data-fixture={fixture.id} style={{ padding: 24, maxWidth: 1100 }}>
      <h1 style={{ fontSize: 16, marginBottom: 16 }}>{fixture.id}</h1>
      {fixture.element}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
