import path from 'path';
import { readJson, writeJson } from './fileStore.js';
import bcrypt from 'bcryptjs';

function userPath(username) {
  return path.join('users', `${username}.json`);
}

export async function getUser(username) {
  try {
    return await readJson(userPath(username));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

export async function verifyUser(username, password) {
  const user = await getUser(username);
  if (!user) {
    return null;
  }
  const matches = await bcrypt.compare(password, user.passHash);
  if (!matches) {
    return null;
  }
  return { username: user.username, role: user.role };
}

export async function createUser({ username, password, role = 'user' }) {
  const passHash = await bcrypt.hash(password, 10);
  const payload = {
    username,
    role,
    passHash,
    createdAt: new Date().toISOString()
  };
  await writeJson(userPath(username), payload);
  return { username, role };
}

export default {
  getUser,
  verifyUser,
  createUser
};
