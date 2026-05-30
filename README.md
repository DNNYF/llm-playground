# LLM Playground

Chat interface untuk berinteraksi dengan LLM via OpenAI-compatible API.

## Tech Stack

- React 19 + TypeScript + Vite 7
- Tailwind CSS 3.4 + shadcn/ui
- Zustand (state management)
- Express 5 (production server + API proxy)
- Deploy: Heroku

## Important Notes (for LLM editors)

- **Express 5** is used. Wildcard routes are problematic — use `app.use('/prefix', handler)` middleware pattern instead of `app.all('/path/:param(*)')`. The `path-to-regexp` in Express 5 does NOT support `:param(*)` syntax.
- **server.js** uses ES modules (`"type": "module"` in package.json). Use `import` not `require`.
- **server.js** includes a proxy middleware (`app.use('/api/proxy', ...)`) to bypass CORS for external API calls. Do not remove it.
- **Node >= 18** is required (uses native `fetch`).
- **Vite config** has a custom plugin that handles the same proxy during development. Keep it in sync with server.js logic.
- **Frontend store** (`src/store/index.ts`) routes all API calls through `/api/proxy/{path}?target={baseUrl}`. Never call external APIs directly from the browser.

## Scripts

```bash
npm run dev      # Development (Vite dev server, port 3000)
npm run build    # TypeScript check + Vite build
npm start        # Production (Express serves dist/)
```

## Deploy to Heroku

```bash
git push heroku main
```

Heroku runs `heroku-postbuild` (npm run build) then `npm start` via Procfile.
