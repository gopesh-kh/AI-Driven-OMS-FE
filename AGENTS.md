# Every new project chat

Before your first substantive reply or task action, read the following files in full, relative to the directory containing this AGENTS.md. Do this automatically, including for questions and planning. Files already loaded in full in this session count.

- HANDOFF.md
- .agents/skills/dotnet-react-clean-code/SKILL.md

Apply the skill throughout development. Use the handoff as context. Follow the current request and verify the working tree before resuming work. Do not start pending tasks or change files just because a chat opened. If a file is unavailable, identify the missing context. Keep HANDOFF.md current as work progresses.

Read PLAN.md in this directory at the start of every chat, including planning sessions. The confirmed scope is AI-driven multi-warehouse inventory. Only implement when requested. Work module by module on local dev. Push only when the user explicitly requests it. Use the GitHub connector exclusively for pushes. Preserve individual commits and verify the destination branch and remote result. If the connector cannot publish the requested history, stop and explain the limitation before using any alternative. Update HANDOFF.md in each affected repository after every increment.

- Keep output concise. Update HANDOFF.md before context runs low, at each module boundary and before switching agents. Include current branch, changes, commands and outcomes, blockers, push status and the next concrete action.
- Day 1 was started. Work only on the current request. Native push permission with connector verification applied to the requested Day 1 sequence only. Require explicit push authorization for new work.
- Separate backend Controllers, Services, Repositories, Dtos, Persistence and Helpers. Always use EF Core and generate migrations with the local EF tool. Never handwrite migrations. Separate React pages, components, hooks, services, helpers, theme and contracts.
- Each backend controller requires a matching bruno folder and one request per operation before completion. Match Swagger verbs, routes, DTO bodies, parameters and headers. Use reusable environments, folder defaults, local secrets, token and ID capture, scenario sequencing, assertions, failure cases and docs where applicable. Compare coverage to OpenAPI, run safe requests locally and record results. Never commit credentials or run destructive requests on shared systems.

## Required before implementation

Before scaffolding, editing code or building, read and apply the full dotnet-react-clean-code skill, including its mandatory engineering checks and Clean Code chapters 1–10. Read PLAN.md and the relevant handoff. Identify applicable contracts, existing shared code and tests first. Enforce these rules throughout implementation and review the diff before committing.
Keep each interface in its own file under the owning layer in Interfaces (interfaces in React). Keep implementations separate. Document public contracts and Swagger responses. Log only safe structured metadata, trace IDs, operation names, timings and failure types. Never log credentials, personal data, payloads, raw URLs, SQL or raw exception text.
Apply the Scalability and reuse section of the shared skill before implementation. Extract duplicate logic in both stacks.
Apply the mandatory inventory persistence rules in the skill. Filter in SQL, prevent N+1, never hard delete, and maintain non-sensitive append-only audit history.
Use modern stable C# syntax supported by .NET 10 and modern React with strict TypeScript. Prefer clear idioms and avoid preview features. Preserve save-driven development workflows.
Use shadcn/ui and shared theme tokens for both modes, centralized copy and operation constants, RTK Query and React Router DOM. Controllers call services only. Services use repositories only. Maintain horizontal and vertical formatting. Never stage .agents, .cursor or HANDOFF.md. Read local context files when available. Day 1 native git push explicitly authorized with connector verification.

## Confirmed project architecture and conventions

- Keep all colors and radius in the single `--palette-*` block inside `src/theme/theme.css` so changing one place updates both light and dark shadcn/ui themes (including `--success`, `--warning`, and `html[lang='hi']` contrast adjustments).
- Keep all strings, routes, HTTP methods, roles (`Admin`, `WarehouseAdmin`, `Buyer`, `Seller`, `User`), theme keys, toast defaults, and validation messages in feature-scoped files under `src/constants/`.
- Use `i18next` + `react-i18next` (`src/i18n/`, `src/hooks/useLanguage.ts`) for English and Hindi localization with `Mukta` / `Hind` Devanagari fonts.
- Use `username` (not `alias`) for standard Login, Sign Up (default `User` role), Forgot Password, and Reset Password (no invitations), with RTK Query (`orders`, `customers`, `transfers`, `counts` cache tags), `react-router-dom` route syncing (`/login`, `/signup`, `/forgot-password`, `/reset-password`), and explicit `credentials: 'same-origin'`.
- Keep all tables on `DataTable` (`showTools` enabled by default) with Table/Cards view toggle and unified `ExportMenu` dropdown (CSV, Excel `.xls`, direct PDF via `jspdf` + `jspdf-autotable`) exporting only filtered rows.
- Keep unified **`Ctrl+K` / `Cmd+K` / `Alt+K` Search & Ask AI** inside `CommandPalette.tsx` and use reusable `SearchableSelect` for all entity lookups (no raw ID text inputs).
- Enforce `curly: ['error', 'all']` in `eslint.config.js` (placed after `prettier`). Use `h-dvh` shell layout and `min-w-0` on flex/grid containers (`Card`, `DataTable`, `SearchableSelect`, `OperationForm`) to prevent overflow.
- Maintain HTTP security headers in `vite.config.ts` (`server` and `preview`) and referrer/`nosniff` meta tags in `index.html`.
- Use the themed `<Toaster />` (`success`, `warning`, `error`, `info`), extract `ProblemDetails.errors` field messages cleanly, and validate all auth and workspace forms with `noValidate`, `aria-invalid`, inline errors, warning toasts, and live error clearing on edit.
- Never stage or push `.agents`, `.cursor`, `HANDOFF.md`, or `.env.local`.

## PR review scope

When reviewing a pull request or code diff against a PR description:

- **Do not flag out-of-scope features as missing.** If the PR description mentions extra features that are not part of the implemented application in this repository, ignore those feature gaps completely during feature completeness checks.
- **Review only what is actually implemented** in this codebase.
- **Still report every other issue thoroughly** across all severity levels — **Critical**, **High**, **Medium**, **Low**, and **Informational** — including correctness bugs, security and privacy issues, React/RTK Query/router defects, responsiveness and overflow bugs, accessibility issues, missing edge-case tests, and Clean Code / refactoring improvements.

## Required verification for AI-Driven-OMS

At chat startup read AGENTS.md, PLAN.md, AUDIT.md and the local handoff alongside the project skill. At workspace level read both repository handoffs. Inspect git status before editing. If private startup files are absent, report the missing context. Do not infer authorization from a historical checklist.

- Map the affected plan row to the controller, service, repository, DTO, SQL query, Bruno request, client operation, form and tests where applicable. Inspect the actual code even when a handoff claims completion.
- Require executable positive, boundary, negative and regression cases. Reproduce defects before fixing them. For persistence changes test through HTTP and isolated SQL Server, including other-warehouse denial, replay, stale versions and invariant checks after rejected writes. Keep each shared test database isolated from application data.
- For UI changes exercise rendered controls and the RTK store, loading, validation, failure, retry, permission and theme states. Identify mocked HTTP explicitly. Check responsive behavior in a browser for visual work.
- Run dotnet test Inventory.slnx -c Release and npm run check in affected repositories. Verify Swagger against Bruno, including parameters, bodies, auth and responses. Inspect git diff --check and changed files for privacy and layer violations. Record actual commands, failures, skipped work and residual risks. Never replace a failed check with a claim based on inspection.
- Refresh the three plans and audit when status changes. Update local handoffs before switching agents. Only report acceptance when the full scenario passes end to end. Never stage .agents, .cursor or HANDOFF.md.

Use one local database, AiDrivenOmsDemoLocal, and one EF Core context, InventoryContext. Set ConnectionStrings:Inventory. All application tables, including ASP.NET Core Identity and both audit tables, belong in dbo. Apply migrations once using InventoryContext. Keep disposable test databases isolated from application data.
