knex-named-migrations

[Edit in StackBlitz](https://stackblitz.com/~/github.com/mercmobily/knex-named-migrations)

What this shows

- Custom migration filenames (e.g., 0001_create_users.js) by wrapping `knex.migrate.make()` and renaming the file.
- Running migrations in-memory using pg-mem, so it works in StackBlitz without native DB drivers.

Scripts

- `npm run mk-migration -- <name>`
  - Generates `migrations/000N_<name>.js`.
- `npm run migrate:latest`
  - Runs migrations against an in-memory pg-mem database.

Notes

- If you want “no prefix”, adjust the renaming in `scripts/mk-migration.js` to omit `${next}_`.
- Knex sorts migration filenames lexicographically, so numeric prefixes keep order stable.
