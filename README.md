# Inventory UI

Use Node 24.24.0 and npm 11.21.3. Start the backend on port 5180. In PowerShell from the frontend root run

```powershell
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm ci
npm run check
npm run dev
```

Open [the setup screen](http://localhost:5173). Check that the API and SQL Server show Connected. Toggle dark mode and reload. If disconnected, verify API_TARGET in .env.local and restart Vite. Production expects the API on the same origin under /api. Keep secrets out of frontend settings.

Use npm run format to apply Prettier. npm run check validates formatting, ESLint, Vitest, strict TypeScript and the Vite build. Scripts invoke Node directly to support Windows folders containing an ampersand. TypeScript 6.0 matches the installed ESLint parser.

## Before committing

Run npm ci after cloning. The prepare script sets this repository’s Git hooks path to .githooks. Run npm run prepare to reactivate it. Node must be on the Git client's PATH.

The hook formats staged files with Prettier and stages fixes. It runs npm run check against the staged snapshot, including ESLint, Vitest, TypeScript and the Vite production build. Failures block the commit. Deletion-only commits run the checks on the working tree. Run git hook run pre-commit to test manually.
TypeScript 7.1.2 runs via the typescript-compiler alias for build, typecheck and commit validation. The typescript package remains at 6.0 for the ESLint parser. Use npm run typecheck instead of npx tsc.
Run npm run dev once. Save React components for Fast Refresh. Vite reloads the page for incompatible module changes and restarts the server for bootstrap or configuration changes. Fix syntax errors and save again.
Sign in with the admin initialized in the backend README. For invited users select Use an invitation and enter the single-use code.
Theme tokens for light and dark modes are in src/theme/theme.css. Update --brand-hue once for both modes. UI components use shadcn/ui. Router task routes share the RTK Query inventory API. Local agent context is ignored by Git.
