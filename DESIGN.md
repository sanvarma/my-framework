# Playwright + TypeScript Framework — Design Document

This document is the source of truth for the framework's architecture. Implement against this spec. When something here is ambiguous, ask before guessing.

---

## 1. Goals

Build a Playwright + TypeScript end-to-end test framework that supports:

1. **Page Object Model** — elements and actions encapsulated per page; common base class.
2. **Multi-environment** — `dev`, `qa`, `staging`, `prod`. Env vars and base URLs differ per env.
3. **Per-environment, per-locale test data** — JSON files keyed by env and locale.
4. **Multi-locale modularity** — the app ships in ~100 locales. Tests split into:
   - **Generic** — run for every locale.
   - **Locale-specific** — run only for that locale.
   Page objects and API services follow the same pattern: a `common` default, with per-locale overrides for only what differs.
5. **API testing** — headless HTTP tests via Playwright's `request` fixture. API services mirror the POM structure: `src/api/common/` default, `src/api/locales/<locale>/` overrides. Separate `<locale>-api` and `<locale>-api-specific` projects in config.
5. **Selective execution** — pick any subset of locales from the CLI without editing code. No `forEach` over describes.
6. **Parallelism**:
   - Multi-locale runs: full parallelism across workers.
   - Single-locale runs: files (describes) run **in parallel** across workers, tests inside a file run **sequentially**.
7. **Test data isolation** — no two parallel workers ever consume the same data row. A locale can have many data rows; helpers hand each worker an unused row.
8. **Modern Playwright idioms** — fixtures, projects, `test.step`, sharding, tags via grep.

---

## 2. Folder Structure

```
my-framework/
├── src/
│   ├── pages/
│   │   ├── base/
│   │   │   └── BasePage.ts
│   │   ├── common/                       # Default page objects (used by all locales)
│   │   │   ├── LoginPage.ts
│   │   │   └── CheckoutPage.ts
│   │   └── locales/
│   │       └── es-pr/
│   │           └── CheckoutPage.ts       # Override: only files that differ from common
│   ├── api/
│   │   ├── base/
│   │   │   └── BaseApiService.ts         # Protected request: APIRequestContext
│   │   ├── common/                       # Default API services (used by all locales)
│   │   │   └── OrdersService.ts
│   │   └── locales/
│   │       └── es-pr/
│   │           └── OrdersService.ts      # Override: locale-specific paths / data shapes
│   ├── fixtures/
│   │   ├── base.fixture.ts               # appLocale, dataCursor, testData
│   │   ├── pages.fixture.ts              # page object fixtures with locale overrides
│   │   └── api.fixture.ts                # API service fixtures with locale overrides
│   ├── config/
│   │   ├── env/
│   │   │   ├── .env                      # Root defaults — always loaded, committed
│   │   │   ├── qa.env                    # QA overrides
│   │   │   ├── staging.env               # Staging overrides
│   │   │   └── prod.env                  # Prod overrides
│   │   ├── ConfigManager.ts
│   │   └── globalSetup.ts                # Pre-run validation (data rows, env vars)
│   ├── data/
│   │   ├── qa/
│   │   │   ├── en-gb.json
│   │   │   └── es-pr.json
│   │   ├── staging/
│   │   └── prod/
│   └── utils/
│       ├── DataPool.ts
│       └── Logger.ts
├── tests/
│   ├── generic/                          # UI — runs for every locale
│   │   ├── login.spec.ts
│   │   └── checkout.spec.ts
│   ├── locales/
│   │   └── es-pr/                        # UI — es-pr-only tests
│   │       └── checkout.spec.ts
│   └── api/
│       ├── generic/                      # API — runs for every locale
│       │   └── orders.spec.ts
│       └── locales/
│           └── es-pr/                    # API — es-pr-only API tests
│               └── orders.spec.ts
├── scripts/
│   └── runner.ts                         # CLI orchestrator (Phase 4)
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── qa-agent.config.json                  # Config for qa-agent test generation
└── DESIGN.md
```

**Rules:**
- A page object lives in `pages/common/` by default. A locale folder under `pages/locales/<locale>/` only holds files that differ. Locale files `extends` the common class and override what is necessary — never copy-paste.
- The same rule applies to API services: `api/common/` is the default, `api/locales/<locale>/` holds only locale-specific overrides (different URL paths, different response shapes). Locale services `extends` the common service.
- Every locale has the same data file shape, but values differ.
- `tests/generic/**` is locale-agnostic; tests pull locale and data through fixtures.
- `tests/api/generic/**` is locale-agnostic API tests; they use `api.fixture.ts` which automatically selects the correct service subclass for the running locale.
- Test cards and shared credentials are env-specific (same across locales) — put them in `src/config/env/<env>.env`, not in JSON data files.
- JSON data files hold only data that needs worker isolation (users and any other locale-specific rows that must not be shared between parallel workers).

---

## 3. Locale-as-Project (the test-runner answer)

Do **not** loop over locales inside test code. Use Playwright **projects**. For each locale, generate two projects:

- `<locale>-generic` — points at `tests/generic` (UI, browser).
- `<locale>-specific` — points at `tests/locales/<locale>` (UI, browser; only created if that directory exists).
- `<locale>-api` — points at `tests/api/generic` (headless HTTP; `baseURL` set to the API origin).
- `<locale>-api-specific` — points at `tests/api/locales/<locale>` (headless HTTP; only created if that directory exists).

This gives:
- CLI selection: `--project=en-gb-generic --project=es-pr-api`
- Free parallelism across workers.
- Per-locale reports out of the box.
- CI sharding via `--shard=1/N`.

The `playwright.config.ts` reads `LOCALES` and `TEST_ENV` env vars and generates projects dynamically. It also reads `BASE_URL_<LOCALE>` from the loaded env file and assigns it to each project's `use.baseURL`.

**Locale key format:** `en-gb` → `BASE_URL_EN_GB` (uppercase, hyphens become underscores).

**Parallelism rules in config:**
- If multiple locales selected → `fullyParallel: true`.
- If one locale selected → `fullyParallel: false` so describe-level `mode: 'serial'` works as expected (files run in parallel across workers, tests inside a file run sequentially).
- Workers default: `min(locales * 2, 8)` for multi-locale, `4` for single-locale. Overridable via `WORKERS` env var.

**Skipping generic tests for specific locales:**
Tag the test title with `@skip-<locale>`. Each project has `grepInvert: new RegExp('@skip-<locale>')` so tagged tests are excluded before any worker starts — no test-body changes needed.

```ts
// Runs for all locales except es-pr
test('@smoke @skip-es-pr some feature', async ({ ... }) => { ... });

// Skip for multiple locales
test('@regression @skip-es-pr @skip-en-gb some feature', async ({ ... }) => { ... });
```

---

## 4. Environment Management

### Env file load order

`ConfigManager.load(env)` always loads both files. Later entries win; CLI env vars (already in `process.env`) win over everything:

```
src/config/env/.env          ← root defaults, always loaded first
src/config/env/<env>.env     ← environment-specific overrides
CLI env vars                 ← win over both files
```

`src/config/env/.env` is committed to source control with sensible QA defaults so a developer can clone and run immediately. For personal overrides create `src/config/env/.env.local` (gitignored).

### `ConfigManager` API

- `ConfigManager.load(env)` — called once in `playwright.config.ts` before projects are built.
- `ConfigManager.getEnv()` — current env name.
- `ConfigManager.getBaseUrl(locale)` — reads `BASE_URL_<LOCALE>` from `process.env`. Throws if missing.
- `ConfigManager.getApiBaseUrl(locale)` — reads `BASE_API_URL_<LOCALE>` from `process.env`. Throws if missing. Used by `<locale>-api` projects.
- `ConfigManager.get(key, fallback?)` — generic getter.

### Env file shapes

`src/config/env/.env` (defaults):
```
LOCALES=en-gb
TEST_ENV=qa
WORKERS=2
BASE_URL_EN_GB=https://qa.en-gb.example.com
BASE_URL_ES_PR=https://qa.es-pr.example.com
BASE_API_URL_EN_GB=https://api.qa.en-gb.example.com
BASE_API_URL_ES_PR=https://api.qa.es-pr.example.com
```

`src/config/env/staging.env` (staging overrides):
```
BASE_URL_EN_GB=https://staging.en-gb.example.com
BASE_URL_ES_PR=https://staging.es-pr.example.com
BASE_API_URL_EN_GB=https://api.staging.en-gb.example.com
BASE_API_URL_ES_PR=https://api.staging.es-pr.example.com
TEST_CARD_NUMBER=4111111111111111
TEST_CARD_CVV=123
TEST_CARD_EXPIRY=12/26
```

Secrets (real API keys) come from CI env vars, never committed files.

---

## 5. Test Data Strategy

### What goes where

| Data | Location | Reason |
|------|----------|--------|
| Test users | `src/data/<env>/<locale>.json` | Locale-specific, needs worker isolation |
| Test cards | `src/config/env/<env>.env` | Env-specific, same across all locales |
| API keys / secrets | CI env vars | Never committed |

### Data file shape

`src/data/<env>/<locale>.json`:
```json
{
  "users": [
    { "locale": "en-gb", "username": "alice@en-gb.example.com", "password": "..." },
    { "locale": "en-gb", "username": "bob@en-gb.example.com",   "password": "..." }
  ]
}
```

Same keys across all locales (so generic tests work). Values differ per locale and per env. Add more keys (e.g. `addresses`) only when they need per-worker isolation — otherwise use env files or `ConfigManager.get()`.

### Worker isolation — deterministic partitioning

Workers are separate Node processes. Use **deterministic partitioning** instead of locks:

```
slice = all.filter((_, i) => i % totalWorkers === workerIndex)
```

Each worker computes its own non-overlapping slice. No shared state needed.

### `DataPool` and `WorkerDataCursor`

- `DataPool(locale, env)` — loads the JSON file, exposes `sliceFor(key, workerIndex, totalWorkers)` and `keys()`.
- `WorkerDataCursor(slices)` — exposes `next<T>(key)`. Returns next unused row, throws loudly if exhausted.

### Exhaustion

If a worker runs out of data for a key, fail loudly with a message naming the key and suggesting a fix. Do not silently reuse rows.

### Future upgrade path

Static JSON handles preset users. For transient data (carts, orders minted mid-test), add an API-backed `DataFactory` that creates data per test and tears it down in `afterEach`. Out of scope for v1.

---

## 6. Pre-run Validation

`src/config/globalSetup.ts` runs **once before any worker starts**. It checks:

1. `BASE_URL_<LOCALE>` is set for every requested locale.
2. `BASE_API_URL_<LOCALE>` is set for every requested locale — only if `tests/api/` folder exists (skipped if no API tests are present).
3. `src/data/<env>/<locale>.json` exists for every requested locale.
4. Every key in the data file has at least as many rows as there are configured workers.

If any check fails, all errors are printed together and the run is aborted before a single test starts. This gives a fast, clear signal rather than mid-run worker failures.

---

## 7. Fixtures

Three fixture files. UI tests import from `pages.fixture.ts`; API tests import from `api.fixture.ts`. Both extend `base.fixture.ts`.

### `base.fixture.ts` — worker-scoped data

Provides:
- `appLocale` (worker-scoped) — read from `workerInfo.project.metadata.appLocale`.
  Named `appLocale` (not `locale`) because Playwright has a built-in `locale` option for browser emulation — using the same name causes a type conflict.
- `dataCursor` (worker-scoped) — built once per worker. Slices all keys from the data file using `workerInfo.workerIndex` and `workerInfo.config.workers`.
- `testData` (test-scoped) — `<T>(key: string) => T`, calls `dataCursor.next(key)`.

Worker-scoped fixtures are critical: the cursor must persist across all tests a worker runs, otherwise each test would start at index 0.

### `pages.fixture.ts` — page objects with locale overrides

For every page object, build a fixture that picks the locale-specific subclass if it exists, else the common one. Resolution is via a static per-page-object map:

```ts
const checkoutByLocale: Partial<Record<string, new (p: Page) => CheckoutPage>> = {
  'es-pr': ESPRCheckoutPage,
};
```

If `appLocale` is not in the map, fall back to the common class. Re-export `expect` from this file so tests have one import.

### `api.fixture.ts` — API services with locale overrides

Same pattern as `pages.fixture.ts` but for API services. Uses Playwright's `request` fixture (`APIRequestContext`) — no browser is launched. Each service fixture picks the locale-specific subclass if registered, else the common service:

```ts
const ordersByLocale: Partial<Record<string, new (r: APIRequestContext) => OrdersService>> = {
  'es-pr': ESPROrdersService,
};

ordersService: async ({ request, appLocale }, use) => {
  const Cls = ordersByLocale[appLocale] ?? OrdersService;
  await use(new Cls(request));
},
```

The `baseURL` for API projects is set to the API origin (`BASE_API_URL_<LOCALE>`), so service calls resolve correctly without specifying a host in the service class.

---

## 8. Page Object Conventions

- All page objects extend `BasePage`, which holds `protected readonly page: Page` and helpers (`goto`, `loc`, `waitForReady`).
- Locators are `readonly` class fields defined at the top of the class.
- Public methods are user-facing actions/queries (`login(user, pass)`, `placeOrder()`). Wrap each with `test.step` for readable reports.
- No assertions inside page objects. Assertions live in tests.
- Locale overrides only override what differs. They `extends` the common class.

Selector standard: `data-test="..."` attributes only. No CSS classes, no XPath, no text-based selectors except where unavoidable (in which case use Playwright's `getByRole` / `getByLabel`).

---

## 9. API Service Conventions

- All API services extend `BaseApiService`, which holds `protected readonly request: APIRequestContext`.
- Services use `this.request.get/post/delete/patch` — paths are relative; `baseURL` is set per project in config.
- A service lives in `api/common/` by default. A locale folder under `api/locales/<locale>/` only holds files that differ. Locale services `extends` the common service and override only the changed methods.
- No assertions inside services. Assertions live in tests (`expect(response.status()).toBe(200)`).
- Why locale override services instead of locale-specific test files only: locale API paths and response shapes differ at the service layer. Keeping the override in the service class means generic tests exercise the correct paths for every locale automatically — no locale `if` branches in test code.

```ts
// api/locales/es-pr/OrdersService.ts
export class OrdersService extends OrdersService {
  override async getOrder(orderId: string) {
    return this.request.get(`/es-pr/orders/${orderId}`);
  }
}
```

---

## 11. Single-Locale Mode: File-Parallel, Test-Sequential

Per-file directive:
```ts
test.describe.configure({ mode: 'serial' });
```

With `fullyParallel: false` (auto-applied when one locale is selected), Playwright runs different files across workers in parallel, but tests inside a `serial` describe run in order in one worker.

Combined with worker-scoped data slicing:
- Multiple spec files from one locale run in parallel across workers.
- Within a spec file, tests run sequentially.
- Each worker holds an independent data slice so no two workers consume the same user row.

---

## 12. CLI Runner

`scripts/runner.ts` wraps `npx playwright test`. Options:

- `-l, --locales` — comma list or `all`.
- `-e, --env` — `dev|qa|staging|prod`.
- `-s, --scope` — `generic|specific|both`.
- `-t, --tags` — grep string (e.g. `@smoke`).
- `-w, --workers` — override worker count.
- `--shard` — passthrough for CI sharding (`1/4`).

It expands `locales` × `scope` into `--project=<locale>-<scope>` flags, sets `TEST_ENV` and `LOCALES` env vars, and execs Playwright.

`package.json` scripts:
```
"test": "playwright test",
"test:smoke": "playwright test --grep @smoke"
```

---

## 13. Tagging

Tags live in test titles: `test('@smoke logs in', ...)`. Filter via `--grep`. Standard tags:
- `@smoke` — fast, must-pass-before-merge.
- `@regression` — full coverage.
- `@flaky` — quarantined; not run in main pipeline.
- `@skip-<locale>` — exclude a generic test from a specific locale's project. Enforced via `grepInvert` in config — no test-body changes needed.

---

## 14. Reporting

- `list` — terminal.
- `html` — `playwright-report/`, not auto-opened.
- `json` — `results.json` for CI consumption.

Consider Allure or Currents.dev later if HTML report doesn't scale.

---

## 15. QA Agent Integration

`qa-agent.config.json` at the project root configures the qa-agent (from `qa-agent/`) to generate and validate tests against this framework:

```json
{
  "model": "qwen3.6:35b-a3b",
  "maxSteps": 8,
  "maxTokens": 8192,
  "validation": {
    "command": "npx playwright test --reporter=json"
  },
  "paths": {
    "pages": "src/pages",
    "tests": "src/tests"
  },
  "browse": {
    "appUrl": "https://playwright.dev",
    "selectorPreference": ["data-testid", "role", "label", "id", "text", "xpath"],
    "headed": true
  }
}
```

---

## 16. Other Standards

- **Auth**: cache login via `storageState` per worker in `globalSetup` once core flows are stable.
- **Tracing**: `trace: 'retain-on-failure'`, screenshots and video on failure.
- **`test.step`**: wrap every meaningful page-object action.
- **Soft assertions**: use `expect.soft` where multi-failure visibility helps.
- **TypeScript strict mode**: `"strict": true` in `tsconfig.json`. No `any` outside narrow utility code.
- **ESLint + Prettier**: standard config; lint runs in CI.
- **Path aliases**: `@pages/*`, `@fixtures/*`, `@utils/*`, `@config/*` via `tsconfig` paths and `baseUrl: "."`.

---

## 17. Build Phases

Build in this order. Do not proceed to the next phase until the current one runs green.

**Phase 1 — Scaffold** ✓
- `package.json`, `tsconfig.json`, `.gitignore`.
- `playwright.config.ts` reading `TEST_ENV` and `LOCALES` from env.
- `ConfigManager` + `src/config/env/.env` and `qa.env` with one locale (`en-gb`).
- `BasePage` + `LoginPage` in `pages/common/`.
- One sample test in `tests/generic/login.spec.ts`.
- Run: `npx playwright test`. Must pass.

**Phase 2 — Data + fixtures** ✓
- `DataPool`, `WorkerDataCursor`.
- `base.fixture.ts` with `appLocale`, `dataCursor`, `testData`.
- `globalSetup.ts` for pre-run validation.
- `data/qa/en-gb.json` with 4+ users.
- Two tests in `login.spec.ts` consuming `testData('users')`.
- Run with `WORKERS=2`. Verify two tests get different users.

**Phase 3 — Locale override** ✓
- Second locale `es-pr`: `data/qa/es-pr.json`, `BASE_URL_ES_PR` in env files.
- `pages/common/CheckoutPage.ts` + `pages/locales/es-pr/CheckoutPage.ts` override.
- `pages.fixture.ts` with static locale override map.
- `tests/locales/es-pr/checkout.spec.ts` with `mode: 'serial'`.
- Run for `LOCALES=en-gb,es-pr`. Verify both projects execute and es-pr uses the override class.

**Phase 3.5 — API testing** ✓
- `BASE_API_URL_<LOCALE>` vars in `.env` and `qa.env`.
- `ConfigManager.getApiBaseUrl(locale)` + validation in `globalSetup.ts`.
- `<locale>-api` and `<locale>-api-specific` projects in `playwright.config.ts`.
- `src/api/base/BaseApiService.ts` + `src/api/common/OrdersService.ts`.
- `src/api/locales/es-pr/OrdersService.ts` override.
- `src/fixtures/api.fixture.ts` with locale override map.
- `tests/api/generic/orders.spec.ts` + `tests/api/locales/es-pr/orders.spec.ts`.
- Run `--project=en-gb-api --project=es-pr-api`. Verify each locale hits the correct API origin and es-pr uses locale paths.

**Phase 4 — CLI runner + CI**
- `scripts/runner.ts` (commander-based). Add `api` as a valid `--scope` option alongside `generic`, `specific`, `both`.
- GitHub Actions YAML running `runner.ts` with sharding.

**Phase 5 — Polish**
- ESLint, Prettier, path alias resolution for ts-node (tsconfig-paths).
- Storage-state auth caching.
- Allure (optional).
- API-backed `DataFactory` (deferred; design only).

---

## 18. Out of Scope (v1)

- Mobile (Playwright supports it; add later as a project).
- Visual regression (`toHaveScreenshot`) — add per-locale once UI stabilizes.
- Performance / load testing.
