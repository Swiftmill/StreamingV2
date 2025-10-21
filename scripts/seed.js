import fs from 'fs/promises';
import path from 'path';
import { writeJson } from '../lib/fileStore.js';

const ROOT = path.resolve();
const SEED_ROOT = path.join(ROOT, 'seed');

async function loadJson(relativePath) {
  const filePath = path.join(SEED_ROOT, relativePath);
  const data = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(data);
}

async function seed() {
  await fs.mkdir(path.join(ROOT, 'data', 'catalog', 'series'), { recursive: true });
  await fs.mkdir(path.join(ROOT, 'data', 'users', 'progress'), { recursive: true });
  await fs.mkdir(path.join(ROOT, 'data', 'users', 'sessions'), { recursive: true });

  const movies = await loadJson(path.join('catalog', 'movies.json'));
  const categories = await loadJson(path.join('catalog', 'categories.json'));
  await writeJson(path.join('catalog', 'movies.json'), movies);
  await writeJson(path.join('catalog', 'categories.json'), categories);

  const seriesDir = path.join(SEED_ROOT, 'catalog', 'series');
  const seriesFiles = await fs.readdir(seriesDir);
  for (const file of seriesFiles) {
    if (!file.endsWith('.json')) continue;
    const payload = await loadJson(path.join('catalog', 'series', file));
    await writeJson(path.join('catalog', 'series', file), payload);
  }

  const adminSeed = await loadJson(path.join('users', 'admin.json'));
  await writeJson(path.join('users', 'admin.json'), adminSeed);

  console.log('Seed data restored from /seed directory.');
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
