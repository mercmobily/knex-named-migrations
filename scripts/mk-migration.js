#!/usr/bin/env node
// Generate a migration with a custom filename: 0001_<name>.js, 0002_<name>.js, ...
// Works on StackBlitz thanks to pg-mem (no native drivers needed).

const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const { newDb } = require('pg-mem');

async function main() {
  const name = process.argv[2];
  if (!name) {
    console.error('Usage: npm run mk-migration -- <name>');
    process.exit(1);
  }

  const projectRoot = path.resolve(__dirname, '..');
  const migrationsDir = path.join(projectRoot, 'migrations');
  await fsp.mkdir(migrationsDir, { recursive: true });

  // Create a Knex instance from pg-mem adapter (pure JS)
  const db = newDb();
  const knex = db.adapters.createKnex();

  // Create the migration via Knex API
  const createdPath = await knex.migrate.make(name, { directory: migrationsDir });

  // Compute next sequential prefix from existing 000N_ files
  const files = await fsp.readdir(migrationsDir);
  const seqRe = /^(\d{4})_.*\.(js|ts|cjs|mjs)$/;
  let maxSeq = 0;
  for (const f of files) {
    const m = f.match(seqRe);
    if (m) maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
  }
  const next = String(maxSeq + 1).padStart(4, '0');

  const ext = path.extname(createdPath);
  const target = path.join(migrationsDir, `${next}_${name}${ext}`);
  await fsp.rename(createdPath, target);
  console.log(target);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

