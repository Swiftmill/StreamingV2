import fs from 'fs/promises';
import path from 'path';

const dataRoot = path.resolve('data');

async function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
}

async function withFileLock(targetPath, fn) {
  const lockPath = `${targetPath}.lock`;
  const start = Date.now();
  const timeout = 5000;
  const retryDelay = 50;

  while (true) {
    try {
      const handle = await fs.open(lockPath, 'wx');
      try {
        return await fn();
      } finally {
        await handle.close();
        await fs.unlink(lockPath).catch(() => {});
      }
    } catch (error) {
      if (error.code !== 'EEXIST') {
        throw error;
      }
      if (Date.now() - start > timeout) {
        throw new Error(`Timeout while waiting for lock on ${targetPath}`);
      }
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
  }
}

export async function readJson(relativePath, fallback = null) {
  const filePath = path.join(dataRoot, relativePath);
  try {
    const contents = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(contents);
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== null) {
      return fallback;
    }
    throw error;
  }
}

export async function writeJson(relativePath, data) {
  const filePath = path.join(dataRoot, relativePath);
  await ensureDir(filePath);
  await withFileLock(filePath, async () => {
    const tmpPath = `${filePath}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.rename(tmpPath, filePath);
  });
  return data;
}

export async function listSeriesSlugs() {
  const seriesDir = path.join(dataRoot, 'catalog', 'series');
  try {
    const files = await fs.readdir(seriesDir);
    return files.filter((file) => file.endsWith('.json')).map((file) => file.replace(/\.json$/, ''));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

export async function readSeries(slug) {
  return readJson(path.join('catalog', 'series', `${slug}.json`));
}

export async function writeSeries(slug, data) {
  return writeJson(path.join('catalog', 'series', `${slug}.json`), data);
}

export default {
  readJson,
  writeJson,
  listSeriesSlugs,
  readSeries,
  writeSeries
};
