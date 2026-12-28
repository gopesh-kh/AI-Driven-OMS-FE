# Inventory UI (`AI-Driven-OMS-FE`)

Frontend web app for AI-driven multi-warehouse inventory management, built with **React 19**, **Vite 8**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, **RTK Query**, **React Router DOM**, and **TanStack** (`Table v9`, `Charts`, `Form`, `AI`).

---

## Frontend architecture

- `src/pages` and `src/components` contain the React workspace and reusable controls.
- `src/services` and `src/redux` handle typed API calls, cached data and session state.
- `src/i18n`, `src/constants` and `src/theme` contain translations, UI labels and shared theme tokens.

See the [workspace README](../README.md) for demo credentials and the full-stack walkthrough. Backend setup belongs in the [API README](../AI-Driven-OMS-BE/README.md).

## 1. Prerequisites

- **Node.js `24.24.0`** (or compatible) and **npm `11.21.3`**
- Running backend API (`AI-Driven-OMS-BE`) on **http://localhost:5180**

Verify your versions:

```powershell
node -v
npm -v
```

---

## 2. Quick Local Setup

Open PowerShell in the `AI-Driven-OMS-FE` folder and run:

```powershell
# 1. Create your local environment file (points Vite proxy to port 5180)
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }

# 2. Install dependencies and activate Git pre-commit hooks
npm ci

# 3. Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

> Keep secrets out of frontend environment files. Production expects the API on the same origin under `/api`.

---

## 3. Signing In

1. Open http://localhost:5173.
2. **Existing account:** Enter your `username` and `password`.
3. **New user:** Click **Need an account? Sign up** to create an account (default read-focused **`User`** role). An **Administrator** can upgrade your role from **Administration → Role management**.
4. **Forgot password:** Click **Forgot your password?**, enter your email, and enter the four-digit recovery code and choose a new password.

---

## 4. What Is Included

- **Dashboard** with server-calculated stock, availability, low-stock counts, stock value, open purchases and in-transit transfers.
- **Data tables** (`DataTable`) with client/server paging, live search filtering, sorting, **`Table` / `Cards` view toggle**, and a unified **`Export ▾`** dropdown on every table exporting **only filtered rows** as **CSV**, **Excel (`.xls`)**, or **direct PDF download** (`jspdf` + `jspdf-autotable`).
- **Searchable dropdowns (`SearchableSelect`)** across every form — all lookups (sites, warehouses, products, suppliers, users, approvals, purchase orders, sales orders, customers, transfers, and stock counts) load from the API and filter inside the dropdown with zero raw ID inputs.
- **Unified Search & Ask AI** opens with **`Ctrl+K` / `Cmd+K` / `Alt+K`** (or the header button) and displays the backend answer, optional model summary, suggestion chips, scope filters, structured data table, and `Export ▾` dropdown.
- **Auth route syncing**: logged-out sessions redirect cleanly to `/login` (with `/signup`, `/forgot-password`, and `/reset-password` mode routes); signing in redirects to `/`.
- **Localization (`i18next` + `react-i18next`)**: full English & Hindi support with **`Mukta` / `Hind`** Devanagari fonts and darkened light-mode Hindi contrast tokens (`html[lang='hi']`).
- **Responsive layout**: `h-dvh` workspace shell, pinned header/branding with scrollable center content, root `min-w-0` on `Card` / `DataTable` / `SearchableSelect`, and mobile-safe dropdown positioning.
- **Theme Switch (Light / Dark):** All colors are driven from a single `--palette-*` / `--palette-brand-hue` block in `src/theme/theme.css`.
- **Shared UI Components & Constants:** Common `StatusBadge`, `EmptyState`, `FieldError`, `BrandLogo`, `RefreshButton`, `RequiredMark`, `ExportMenu`, `SearchableSelect`, and feature-scoped constants under `src/constants/`.

---

## 5. Common Developer Commands

| Task | Command |
| --- | --- |
| Start dev server | `npm run dev` |
| Format with Prettier | `npm run format` |
| Full validation (Prettier + ESLint + Vitest + TypeScript + Build) | `npm run check` |
| Run tests only | `npm test` |
| Typecheck only | `npm run typecheck` |
| Lint only (zero warnings allowed) | `npm run lint` |
| Production build | `npm run build` |
| Re-enable Git pre-commit hooks | `npm run prepare` |

> **Why scripts call `node` directly:** This ensures commands work cleanly on Windows paths containing `&` (like `L&C`). Use `npm run typecheck` instead of `npx tsc`.

---

## 6. Before Committing

The `.githooks/pre-commit` hook runs automatically on every commit:
1. Formats staged files with **Prettier**
2. Runs **`npm run check`** (Prettier check, ESLint `--max-warnings 0`, Vitest, TypeScript, and Vite production build)

If any check fails, the commit is blocked until fixed. To run the hook manually:

```powershell
git hook run pre-commit
```

---

## 7. Quick Troubleshooting

| Problem | Fix |
| --- | --- |
| API / SQL shows disconnected | Make sure `AI-Driven-OMS-BE` is running on port `5180` and verify `API_TARGET` in `.env.local`, then restart `npm run dev` |
| `git commit` hook fails with Node not found | Ensure Node.js is on your Git client's `PATH` and run `npm run prepare` |
| Want to change the entire app's theme color | Edit `--palette-brand-hue` once in `src/theme/theme.css` (updates both light and dark modes) |
| Need a clean install | Delete `node_modules` and run `npm ci` |

## Tests and verification

Run `node --run check` for formatting, lint, Vitest, TypeScript and the production build. See the [audit](AUDIT.md) for known issues and verification details.

## Browser verification

For `node --run test:browser`, install Chrome and `sqlcmd`, restore the backend EF tool, and build the sibling `Inventory.slnx` in Release. The check starts a temporary API on port 5287 and Vite on port 5288, then checks sign-in, themes and mobile layout using Playwright and axe. The browser check uses and removes only its own isolated LocalDB database.

Open the valuation report for CSV, XLSX or Print / Save PDF. Choose Save as PDF in the browser dialog. The spreadsheet uses the loaded report snapshot. The CSV button requests a fresh export.

### Reports and exports

Use the warehouse selector before asking the assistant. Forecasts use shipped units and show the last 28-day absolute error when enough history exists. Pins last for the current workspace session. Every table and AI answer uses the unified **`Export ▾`** dropdown (`Download CSV`, `Download Excel`, `Download PDF`) to export the **currently filtered rows** directly without pop-up blockers.

### Demo answers with source data

Use **Search & Ask AI** (`Ctrl+K` / `Alt+K`), select a warehouse if needed and enter an inventory question (e.g. *"how many warehouse do i have?"*, *"Show draft purchase orders"*, *"List top 5 most expensive products"*). The assistant displays the API answer, optional model summary, and actual data table with CSV, Excel, and direct PDF downloads.
