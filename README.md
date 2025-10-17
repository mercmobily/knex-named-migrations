knex-named-migrations

[Edit in StackBlitz](https://stackblitz.com/~/github.com/mercmobily/knex-named-migrations)

Goal

- Use Knex CLI as-is (migrate:make) but generate custom names like `0001_create_users.js` instead of timestamped files.

Money patch (runtime shim)

- This repo includes `patch-knex-naming.js`, which overrides Knex’s internal migration filename generator at runtime.
- You still pass the migration `<name>` exactly like normal; the patch only changes the prefix logic.

Option A: Use NODE_OPTIONS with npx

- POSIX/macOS:
  - `NODE_OPTIONS="--require ./patch-knex-naming.js" npx knex migrate:make <name>`
- Windows PowerShell:
  - `$env:NODE_OPTIONS="--require ./patch-knex-naming.js"; npx knex migrate:make <name>`
- Windows cmd (via cross-env):
  - `npx cross-env NODE_OPTIONS="--require ./patch-knex-naming.js" knex migrate:make <name>`

Option B: npm script alias (no env var each time)

- Add to `package.json`:
  - `"scripts": { "knex": "NODE_OPTIONS='--require ./patch-knex-naming.js' knex" }`
- Then run:
  - `npm run knex -- migrate:make <name>`

What gets generated

- Files under `migrations/` with a 4-digit sequential prefix:
  - `0001_<name>.js`, `0002_<name>.js`, …
- Knex runs migrations in lexicographic order; numeric prefixes ensure deterministic ordering.

Alternative (no patch): programmatic generator

- This repo also contains a programmatic generator and in-memory runner that work in StackBlitz:
  - `npm run mk-migration -- <name>` — Creates `migrations/000N_<name>.js` by renaming after generation.
  - `npm run migrate:latest` — Runs migrations against an in-memory pg-mem database.

Notes

- The runtime patch touches Knex internals; keep it within your project tooling.
- If you prefer zero shims, consider a wrapper script or patch-package on your installed Knex.
