// Runtime patch: override Knex MigrationGenerator naming to use sequential prefixes
// Usage options:
// 1) NODE_OPTIONS="--require ./patch-knex-naming.js" npx knex migrate:make <name>
// 2) Add to package.json scripts: { "knex": "NODE_OPTIONS='--require ./patch-knex-naming.js' knex" }
//    Then run: npm run knex -- migrate:make <name>

const path = require('path');

try {
  // Resolve installed knex package root reliably
  const knexPkgPath = require.resolve('knex/package.json', {
    paths: [process.cwd()],
  });
  const knexRoot = path.dirname(knexPkgPath);
  const genPath = path.join(knexRoot, 'lib', 'migrations', 'migrate', 'MigrationGenerator.js');
  const MigrationGenerator = require(genPath);

  if (
    MigrationGenerator &&
    MigrationGenerator.prototype &&
    typeof MigrationGenerator.prototype._getNewMigrationName === 'function'
  ) {
    const orig = MigrationGenerator.prototype._getNewMigrationName;
    MigrationGenerator.prototype._getNewMigrationName = function (name) {
      const fs = require('fs');
      const p = require('path');

      const dirs = this._absoluteConfigDirs();
      const dir = dirs.slice(-1)[0]; // last configured directory

      try {
        const files = fs.readdirSync(dir);
        const seqRe = /^(\d{4})_.*\.(js|ts|cjs|mjs)$/;
        let max = 0;
        for (const f of files) {
          const m = f.match(seqRe);
          if (m) max = Math.max(max, parseInt(m[1], 10));
        }
        const next = String(max + 1).padStart(4, '0');
        if (name[0] === '-') name = name.slice(1);
        return `${next}_${name}.${this.config.extension.split('-')[0]}`;
      } catch (e) {
        // Fallback to original timestamped name on any error
        return orig.call(this, name);
      }
    };
    console.log('[knex patch] Custom migration naming active');
  }
} catch (e) {
  console.warn('[knex patch] Naming override not applied:', e && e.message);
}
