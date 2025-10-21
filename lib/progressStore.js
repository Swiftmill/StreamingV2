import path from 'path';
import { readJson, writeJson } from './fileStore.js';

function buildProgressPath(username) {
  return path.join('users', 'progress', `${username}.json`);
}

export async function getProgress(username) {
  return readJson(buildProgressPath(username), { entries: [] });
}

export async function saveProgress(username, progress) {
  return writeJson(buildProgressPath(username), progress);
}

export async function updateProgress(username, entry) {
  const data = await getProgress(username);
  const entries = data.entries || [];
  const index = entries.findIndex((item) => item.id === entry.id);
  const now = new Date().toISOString();
  const normalized = { ...entry, updatedAt: now };
  if (index >= 0) {
    entries[index] = { ...entries[index], ...normalized };
  } else {
    entries.push({ ...normalized, createdAt: now });
  }
  const filtered = entries.filter((item) => item.progress < 1 || item.completedAt);
  const sorted = filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  await saveProgress(username, { entries: sorted.slice(0, 100) });
  return { entries: sorted };
}

export default {
  getProgress,
  saveProgress,
  updateProgress
};
