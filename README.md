# Signal 404 — The Lost Route Switchboard

Signal 404 turns a missing page into a recovery point. Search for nearby routes,
follow the switchboard directory, or patch a signal through the offline cable puzzle.
## Live Demo

- **Live App:** https://hax-404.vercel.app
- **Test 404 Routes:**
  - https://hax-404.vercel.app/docz
  - https://hax-404.vercel.app/projcts
  - https://hax-404.vercel.app/this-does-not-exist

## Local setup

```bash
npm install
npm run dev
```

In another terminal, run the quality checks:

```bash
npm run lint
npm test
npm run build
```

## Try a real 404

Open any of these paths from the running app:

- `/docz`
- `/projcts`
- `/this-does-not-exist`

Each should return HTTP 404 and the configured security headers. Verify with:

```bash
curl -I https://hax-404.vercel.app/this-does-not-exist
curl -I https://hax-404.vercel.app/docz
```

Check for `HTTP/1.1 404`, `Content-Security-Policy`, `X-Frame-Options: DENY`,
and `X-Content-Type-Options: nosniff` in both responses.

## Architecture

- `app/` contains Server Components by default, including the route directory and
  the App Router not-found boundary.
- `components/RecoveryPanel.js` and `components/SignalPuzzle.js` are the only
  Client Component islands; they provide fuzzy search, keyboard recovery, and the
  interactive 4×4 cable puzzle.
- `lib/` holds the route catalog, sanitizers, fuzzy matcher, puzzle state engine,
  audio helper, and structured logger. The route and puzzle engines are pure,
  dependency-free modules.
- `next.config.mjs` disables the powered-by header and configures CSP, framing,
  content-type, referrer, permissions, and transport security headers.
- Accessibility includes a skip link, semantic landmarks, one page-level `h1`,
  keyboard-visible focus, live search/puzzle updates, high-contrast colors,
  reduced-motion support, and muted-by-default audio.

## AI Assistance Disclosure

AI tools assisted with project scaffolding, test generation, and implementation
review. The author directed the architecture, requirements, and verification,
then performed the final checks.
