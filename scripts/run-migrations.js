#!/usr/bin/env node
// Run migrations using pg-mem entirely in-memory (StackBlitz-compatible)

const path = require('path');
const { newDb } = require('pg-mem');

async function main() {
  const projectRoot = path.resolve(__dirname, '..');
  const migrationsDir = path.join(projectRoot, 'migrations');

  const db = newDb({ autoCreateForeignKeyIndices: true });
  const knex = db.adapters.createKnex();

  const before = await knex.migrate.list({ directory: migrationsDir });
  console.log('Before:', before);

  const [batchNo, log] = await knex.migrate.latest({ directory: migrationsDir });
  console.log('Batch', batchNo, 'ran:', log);

  const after = await knex.migrate.list({ directory: migrationsDir });
  console.log('After:', after);

  await knex.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

