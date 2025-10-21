import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const sessionsRoot = path.resolve('data', 'users', 'sessions');
const SESSION_TTL = 1000 * 60 * 60 * 24 * 7; // 7 days

async function ensureRoot() {
  await fs.mkdir(sessionsRoot, { recursive: true });
}

function buildFilePath(token) {
  return path.join(sessionsRoot, `${token}.json`);
}

export async function createSession(username) {
  await ensureRoot();
  const token = crypto.randomUUID();
  const payload = {
    token,
    username,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + SESSION_TTL).toISOString()
  };
  await fs.writeFile(buildFilePath(token), JSON.stringify(payload, null, 2), 'utf-8');
  return payload;
}

export async function readSession(token) {
  if (!token) {
    return null;
  }
  try {
    const contents = await fs.readFile(buildFilePath(token), 'utf-8');
    const data = JSON.parse(contents);
    if (new Date(data.expiresAt).getTime() < Date.now()) {
      await destroySession(token);
      return null;
    }
    return data;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

export async function touchSession(token) {
  const session = await readSession(token);
  if (!session) {
    return null;
  }
  session.expiresAt = new Date(Date.now() + SESSION_TTL).toISOString();
  await fs.writeFile(buildFilePath(token), JSON.stringify(session, null, 2), 'utf-8');
  return session;
}

export async function destroySession(token) {
  if (!token) {
    return;
  }
  try {
    await fs.unlink(buildFilePath(token));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}

export default {
  createSession,
  readSession,
  touchSession,
  destroySession
};
