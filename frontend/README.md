# Insurance Frontend

React + TypeScript frontend built with Vite. The plan picker is composed in
`src/pages/PlanSelectionPage.tsx` from search, filter dialog, results table,
and selected-plans summary components.

## Run locally

1. Install frontend packages:

   ```sh
   npm install
   ```

2. Start the backend in `../backend` (`npm run dev`, default port `3000`).
3. Start the frontend:

   ```sh
   npm run dev
   ```

Vite serves the frontend on port `5173` and proxies `/api` requests to
`http://localhost:3000`. To use another backend address, set
`VITE_API_PROXY_TARGET` in `.env`.

## Services and API configuration

The page calls `/api/plans/details` once for its plan list, plus
`/api/insurers` and `/api/categories` to populate the company and category
filters. `getPlans` maps each response item and its nested coverage list into
the UI model. Plans without a price or age range show those values as
unspecified, and the details dialog shows each coverage name, insured amount,
and limit term.

Copy `.env.example` to `.env` to customize local settings.

- `VITE_API_BASE_URL` is an optional browser-visible API origin, for example
  `https://api.example.com`. Leave it blank during local development to use the
  Vite proxy.
- `VITE_API_PROXY_TARGET` is the backend origin used by the development proxy.

When deploying a built frontend that calls a separate API origin directly, set
`VITE_API_BASE_URL` at build time and configure the backend to allow that
frontend origin with CORS.

## Plan selector data

`PlanSelector` accepts a typed `plans` prop. Provide data from a parent or map
backend responses into `InsurancePlan` (`id`, `name`, `company`, `type`,
`cover`, `coverages`, `price`, `minAge`, and `maxAge`) before passing it in:

```tsx
import PlanSelector from './components/PlanSelector'
import type { InsurancePlan } from './types/plan'

const plansFromApi: InsurancePlan[] = await loadPlans()

<PlanSelector plans={plansFromApi} onContinue={(selected) => handleContinue(selected)} />
```

The selector does not fetch data itself, so it can also be reused with another
data source by passing typed `InsurancePlan` records. Backend `limit_type`
values map to `ต่อครั้ง`, `ต่อวัน`, or `ไม่ระบุ`; `PER_YEAR` maps to `ต่อปี`
if the backend returns it. The current backend may not yet accept `PER_YEAR`.
API requests are centralized in `src/services/api.ts`.

## Build

```sh
npm run build
npm run preview
```
