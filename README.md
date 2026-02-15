# AutoMarket Seller Portal

React + TypeScript + Vite frontend for seller workflows.

## Environment and API URL standardization

This app reads API config from `src/config/api.ts`:

- `VITE_API_URL` (preferred): full API origin, e.g. `http://localhost:3001`
- `VITE_API_BASE_URL` (legacy fallback): accepted, and `/api` suffix is stripped if provided
- Default fallback: `http://localhost:3001`

Requests are built as `${API_BASE_URL}${path}` where route calls include `/api/...` in the path.

### Local `.env.local` example

```env
VITE_API_URL=http://localhost:3001
```

Use the exact same backend origin across buyer + seller apps.

## Dev

```bash
npm install
npm run dev
```

## Verification / test flow (runbook)

From this folder:

```bash
npm run lint
npm run build
```

Cross-project verification order for AutoMarket:

1. `AutoMarket-ccitg-Backend`: `npm test`
2. `AutoMarket-ccitg-`: `npm run lint && npm run build`
3. `seller-portal`: `npm run lint && npm run build`
4. Optional smoke: verify seller login, listings fetch, and create/edit listing API calls against backend.
