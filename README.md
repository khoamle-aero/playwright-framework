[![Playwright Tests](https://github.com/khoamle-aero/playwright-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/khoamle-aero/playwright-framework/actions/workflows/playwright.yml)
[![SQL DB Validation Tests](https://github.com/khoamle-aero/playwright-framework/actions/workflows/sql-db-validation.yml/badge.svg)](https://github.com/khoamle-aero/playwright-framework/actions/workflows/sql-db-validation.yml)

# Playwright Automation Framework

A TypeScript test automation framework covering UI, API, hybrid, and database-layer testing across five public practice applications, with GitHub Actions CI/CD running the suites in parallel on every push.

Built to showcase practical QA automation skills: Page Object Model design, custom Playwright fixtures, end-to-end e-commerce flows (login → cart → checkout with tax and total verification), API client architecture, visual regression, accessibility testing, SQL/DB validation, and Postman/Newman API testing, including the debugging that comes up in day-to-day automation work (environment config, CI-specific failures, flaky test isolation, dependency lockfile drift).

## What's demonstrated here

| Area | Where |
|---|---|
| UI automation with Page Object Model | `src/pages/`, `src/tests/saucedemo/`, `src/tests/parabank/`, `src/tests/demoQA/` |
| Custom fixtures that inject ready-to-use page objects | `src/fixtures/base.fixture.ts` |
| E-commerce flow: login, sorting, cart, checkout | `src/tests/saucedemo/` |
| Data-driven tests across user personas (JSON) | `test-data/personas.json`, `src/tests/saucedemo/login.spec.ts`, `checkout.spec.ts` |
| Known-defect tracking with `test.fail()` | `src/tests/saucedemo/checkout.spec.ts` |
| Price, tax, and total calculation checks (cent-based math) | `src/tests/saucedemo/checkout.spec.ts` |
| Registration, login, logout, and session tests | `src/tests/parabank/auth/` |
| Visual regression testing | `src/tests/saucedemo/accessibility.spec.ts` (`toHaveScreenshot`) |
| Accessibility testing (WCAG 2.0 A) | `src/tests/saucedemo/accessibility.spec.ts` (axe-core) |
| API test automation (auth, full CRUD, negative cases) | `src/api/`, `src/tests/api/` |
| Hybrid testing (API for setup, UI for verification) | `src/tests/api/hybrid-ui-api.spec.ts` |
| Third-party API testing (status codes, schema, params) | `src/tests/api/openWeather/` |
| SQL/database-layer validation | `sql-db-validation/` |
| Manual/exploratory API testing (Postman + Newman) | `postman/` |
| CI/CD pipelines with report artifacts | `.github/workflows/` |

## Applications under test

| App | Type | What's covered |
|---|---|---|
| [SauceDemo](https://www.saucedemo.com) | UI (e-commerce) | Login and checkout across 5 user personas, price sorting, cart contents, checkout totals, visual regression, accessibility |
| [ParaBank](https://parabank.parasoft.com/parabank/) | UI (banking) | Registration with generated data, login/logout, session handling, protected-page redirects |
| [DemoQA](https://demoqa.com) | UI (widgets) | Accordion expand/collapse behavior, with tests generated from a list of sections |
| [Restful-Booker](https://restful-booker.herokuapp.com) | API | Token auth, booking CRUD, unauthorized updates, hybrid UI + API |
| [OpenWeather](https://openweathermap.org/api) | API | 200/401/404 responses, response structure, unit parameters |

## Project Structure

```text
playwright-framework/
├── src/
│   ├── api/
│   │   ├── clients/              # API client classes (one per resource, mirrors POM)
│   │   └── types/                # TypeScript interfaces for API payloads
│   ├── fixtures/
│   │   ├── base.fixture.ts       # SauceDemo page objects (loginPage, inventoryPage, cartPage, checkout pages)
│   │   ├── test-fixtures.ts      # ParaBank fixtures (registeredUser, loggedInPage)
│   │   └── api.fixture.ts        # Injects API clients into tests
│   ├── types/                    # Shared TypeScript types (persona data)
│   ├── pages/
│   │   ├── sauceDemo/            # LoginPage, InventoryPage, CartPage, CheckoutPage, CheckoutOverviewPage
│   │   ├── parabank/             # LoginPage, RegistrationPage, AccountsOverviewPage
│   │   └── demoQA/               # AccordionPage
│   └── tests/
│       ├── saucedemo/            # login, inventory, cart, checkout, accessibility + visual
│       ├── parabank/auth/        # login and registration
│       ├── demoQA/               # widgets
│       └── api/                  # Restful-Booker auth/CRUD/hybrid + OpenWeather
├── sql-db-validation/            # Standalone SQL/DB validation example (own README + workflow)
├── postman/                      # Postman collection for manual/exploratory API testing
├── test-data/                    # JSON test data (login credentials, user personas)
├── config/                       # Environment configuration
├── constants/                    # Shared URLs and selectors
├── utilities/                    # Reusable helpers (data generation, waits, screenshots)
├── .github/workflows/            # CI pipelines
├── playwright.config.ts
└── .env.example                  # Template for local environment variables
```

## Architecture notes

**Fixtures replace repeated setup.** Instead of a `beforeEach` in every spec, `base.fixture.ts` defines page objects as Playwright fixtures. A test asks only for the state it needs: `{ loginPage }` gives an opened login page, and `{ inventoryPage }` gives a user already logged in on the inventory page. Fixtures build on each other (`inventoryPage` uses `loginPage`), so login steps are written once.

**Locators are scoped to the right element.** Product actions first find the one product card whose name matches exactly, then search inside it (`productCard(name).getByRole('button', { name: 'Add to cart' })`). That avoids strict-mode errors from six identical buttons and stops one product's price from being mistaken for another's.

**Checkout math is checked, not hardcoded.** `expectTotalsCalculatedCorrectly()` reads every item price on the overview page, converts to whole cents to avoid floating-point errors (`0.1 + 0.2 !== 0.3`), recalculates the item total, 8% tax, and grand total, and compares them to the page. It uses `expect.soft`, so one run reports every wrong value instead of stopping at the first.

**Tests are data-driven across user personas.** `test-data/personas.json` lists SauceDemo's built-in users (standard, performance-glitch, problem, locked-out) plus an invalid login, each with its expected outcome. The specs loop over that file and register one named test per persona, such as "locked user sees lockout error". Tests are grouped by expected outcome so each has one clear assertion path, `test.slow()` gives the deliberately slow user a longer timeout, and adding a persona means adding one JSON row with no new test code.

**Known defects stay visible without breaking CI.** When a test exposes an application bug, it's marked with `test.fail()` and a description of the bug rather than weakened or deleted. The checkout total check, for example, found that SauceDemo displays `Item total: $59.980000000000004` for a Bike Light + Fleece Jacket order, a floating-point sum the app never rounds. That case is recorded in a dedicated known-defects test; the suite stays green, the report shows the bug, and Playwright flags the test as "unexpectedly passed" if the app is ever fixed.

**Each app has its own project.** `playwright.config.ts` defines one project per application, each with its own `baseURL` and `testDir`, so suites never pick up each other's tests. API-only specs run in a browserless project; the hybrid spec has a separate Chromium project because it needs a real `page`.

**API layer mirrors the UI layer's design.** `BaseApiClient` plays the same role for API tests that page objects play for UI tests: shared request/response handling that `AuthApiClient` and `BookingApiClient` extend, injected into tests through `api.fixture.ts`.

**The CRUD suite runs in serial, deliberately.** `booking-crud.spec.ts` uses `test.describe.configure({ mode: 'serial' })` because create → read → update → delete is a real dependency chain where each step needs the previous step's booking ID. Everything else runs fully parallel.

**Database checks catch what responses hide.** The `sql-db-validation/` example queries the database directly after API calls, catching dropped fields or bad writes that a `201 Created` response wouldn't reveal. See its own [README](sql-db-validation/README.md).

**Postman complements, not duplicates, the automated suite.** The `postman/` collection covers the Restful-Booker CRUD flow with Postman test scripts and collection variables chaining `token`/`bookingId` across requests, runnable in the Postman app or headlessly via Newman.

## Installation

```bash
git clone https://github.com/khoamle-aero/playwright-framework.git
cd playwright-framework
npm install
npx playwright install
```

Copy `.env.example` to `.env` to override any default URL:

```bash
cp .env.example .env
```

## Running Tests

Run everything:

```bash
npx playwright test
```

Run one application's suite:

```bash
npx playwright test --project=saucedemo-chromium
npx playwright test --project=parabank-chromium
npx playwright test --project=demoQA-chromium
```

Run the API suites:

```bash
npx playwright test --project=restful-booker-api
npx playwright test --project=restful-booker-hybrid-chromium
npx playwright test --project=openweather-chromium
```

Run a single file or test:

```bash
npx playwright test src/tests/saucedemo/checkout.spec.ts
npx playwright test -g "locked account"
```

Run the Postman collection via Newman:

```bash
npm run test:postman
```

Run the SQL/DB validation example:

```bash
cd sql-db-validation
npm install
npm test
```

Open the HTML report:

```bash
npx playwright show-report
```

## Reporting

- HTML report, plus a list reporter in the console
- Screenshots on failure; traces and videos kept for failed tests
- One automatic retry in CI to separate real failures from flaky ones
- CI uploads each job's report as a downloadable artifact

## Environment Configuration

| Variable | Purpose | Default |
|---|---|---|
| `SAUCEDEMO_URL` | SauceDemo UI tests | `https://www.saucedemo.com/` |
| `PARABANK_URL` | ParaBank UI tests | `https://parabank.parasoft.com/parabank/` |
| `DEMOQA_URL` | DemoQA UI tests | `https://demoqa.com` |
| `RESTFUL_BOOKER_URL` | Restful-Booker API tests | `https://restful-booker.herokuapp.com` |
| `OPENWEATHER_URL` | OpenWeather API tests | `https://api.openweathermap.org` |
| `OPENWEATHER_API_KEY` | OpenWeather API key (OpenWeather tests skip when unset) | none, set in `.env` |

`playwright.config.ts` loads `.env` automatically through `dotenv`. Keep real keys only in `.env`, which is git-ignored; `.env.example` lists the variable names with placeholder values.

Override at runtime:

```bash
SAUCEDEMO_URL=https://staging.example.com npx playwright test --project=saucedemo-chromium
```

## CI/CD

**`playwright.yml`** runs three jobs in parallel on every push and pull request to `main`:

- **`ui-tests`**: SauceDemo, ParaBank, DemoQA, and the hybrid UI + API suite in Chromium, with the HTML report uploaded as an artifact
- **`api-tests`**: Restful-Booker auth and CRUD suites
- **`postman-tests`**: the Postman collection, run headlessly via Newman

**Visual baselines are compared, never overwritten, in CI.** The pipeline checks screenshots against the committed Linux baselines, so an unexpected visual change fails the run, and the uploaded artifact includes the expected, actual, and diff images. Baselines are updated only on purpose.

**`sql-db-validation.yml`** runs the database validation suite whenever files in `sql-db-validation/` change, and can also be started manually.

## Best Practices Followed

- Selectors and API calls live in page objects and API clients, never inline in test files
- Shared setup goes through fixtures, not repeated `beforeEach` blocks
- Locators prefer `data-test` attributes and roles, scoped to the element under test
- Assertions use Playwright's auto-retrying `expect`, with no fixed sleeps
- Money is compared in whole cents to avoid floating-point errors
- Application bugs are documented with `test.fail()` instead of weakening assertions
- Test data lives in JSON files or is generated (`generateCustomer()`, `buildBooking()`), not hardcoded inline
- Secrets and environment-specific values live in `.env` (git-ignored), loaded through `dotenv`, with `.env.example` documenting what's needed and tests skipping cleanly when a key is missing
- Serial execution is used only where a real data dependency requires it, with a comment explaining why
- `package-lock.json` is committed and kept in sync so `npm ci` behaves the same in CI and locally
