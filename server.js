import express from 'express';
import cors from 'cors';
import path from 'path';
import {
  compileHomeLayout,
  getMovies,
  getSeries,
  getCategories,
  saveCategories,
  saveMovies,
  upsertMovie,
  upsertSeries,
  deleteMovie,
  searchCatalog
} from './lib/catalogService.js';
import { validateMoviePayload, validateSeriesPayload, validateCategoryPayload } from './lib/validators.js';
import { verifyUser, getUser } from './lib/userStore.js';
import { createSession, readSession, destroySession, touchSession } from './lib/sessionStore.js';
import { getProgress, updateProgress } from './lib/progressStore.js';

const app = express();
const PORT = process.env.PORT || 3001;
const COOKIE_NAME = 'streaming_session';

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/images', express.static(path.resolve('data', 'images')));
app.use(express.static(path.resolve('public')));

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) {
    return {};
  }
  return header.split(';').reduce((acc, part) => {
    const [rawKey, ...rest] = part.split('=');
    const key = rawKey.trim();
    acc[key] = decodeURIComponent(rest.join('=') || '');
    return acc;
  }, {});
}

function buildCookieHeader(value, options = {}) {
  const segments = [`${COOKIE_NAME}=${value}`];
  const settings = {
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
    ...options
  };
  segments.push(`Path=${settings.path}`);
  if (settings.httpOnly) {
    segments.push('HttpOnly');
  }
  if (settings.maxAge !== undefined) {
    segments.push(`Max-Age=${settings.maxAge}`);
  }
  if (settings.sameSite) {
    segments.push(`SameSite=${settings.sameSite}`);
  }
  if (settings.secure) {
    segments.push('Secure');
  }
  return segments.join('; ');
}

function setSessionCookie(res, token) {
  const maxAge = 60 * 60 * 24 * 7;
  const secure = process.env.NODE_ENV === 'production';
  res.append('Set-Cookie', buildCookieHeader(token, { maxAge, secure }));
}

function clearSessionCookie(res) {
  res.append('Set-Cookie', buildCookieHeader('', { maxAge: 0 }));
}

async function attachUser(req, res, next) {
  try {
    const cookies = parseCookies(req);
    const token = cookies[COOKIE_NAME];
    if (!token) {
      return next();
    }
    const session = await readSession(token);
    if (!session) {
      return next();
    }
    const user = await getUser(session.username);
    if (!user) {
      await destroySession(token);
      return next();
    }
    req.sessionToken = token;
    req.user = { username: user.username, role: user.role };
    await touchSession(token);
    return next();
  } catch (error) {
    return next(error);
  }
}

app.use(attachUser);

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  return next();
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/catalog/home', async (req, res, next) => {
  try {
    const payload = await compileHomeLayout();
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

app.get('/api/catalog/movies/:id', async (req, res, next) => {
  try {
    const movies = await getMovies();
    const movie = movies.find((item) => item.id === req.params.id && item.published !== false);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json(movie);
  } catch (error) {
    next(error);
  }
});

app.get('/api/catalog/series/:slug', async (req, res, next) => {
  try {
    const series = await getSeries(req.params.slug);
    if (!series || series.published === false) {
      return res.status(404).json({ error: 'Series not found' });
    }
    res.json(series);
  } catch (error) {
    next(error);
  }
});

app.get('/api/catalog/search', async (req, res, next) => {
  try {
    const results = await searchCatalog({
      query: req.query.q || '',
      genre: req.query.genre,
      kind: req.query.kind
    });
    res.json({ results });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/session', (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  res.json({ user: req.user });
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await verifyUser(username, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const session = await createSession(user.username);
    setSessionCookie(res, session.token);
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', async (req, res, next) => {
  try {
    if (req.sessionToken) {
      await destroySession(req.sessionToken);
    }
    clearSessionCookie(res);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

app.get('/api/user/progress', requireAuth, async (req, res, next) => {
  try {
    const progress = await getProgress(req.user.username);
    res.json(progress);
  } catch (error) {
    next(error);
  }
});

app.post('/api/user/progress', requireAuth, async (req, res, next) => {
  try {
    const result = await updateProgress(req.user.username, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/movies', requireAdmin, async (req, res, next) => {
  try {
    const payload = validateMoviePayload(req.body);
    const movies = await getMovies();
    upsertMovie(movies, payload);
    await saveMovies(movies);
    res.status(201).json(payload);
  } catch (error) {
    next(error);
  }
});

app.put('/api/admin/movies/:id', requireAdmin, async (req, res, next) => {
  try {
    const payload = validateMoviePayload({ ...req.body, id: req.params.id });
    const movies = await getMovies();
    const existing = movies.find((item) => item.id === req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    upsertMovie(movies, payload);
    await saveMovies(movies);
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/admin/movies/:id', requireAdmin, async (req, res, next) => {
  try {
    const remaining = await deleteMovie(req.params.id);
    res.json({ success: true, movies: remaining });
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/series', requireAdmin, async (req, res, next) => {
  try {
    const payload = validateSeriesPayload(req.body);
    const result = await upsertSeries(payload);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

app.put('/api/admin/series/:id', requireAdmin, async (req, res, next) => {
  try {
    const payload = validateSeriesPayload({ ...req.body, id: req.params.id });
    const result = await upsertSeries(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/categories', requireAdmin, async (req, res, next) => {
  try {
    const payload = validateCategoryPayload(req.body);
    const categories = await getCategories();
    const index = categories.findIndex((item) => item.id === payload.id);
    if (index >= 0) {
      categories[index] = payload;
    } else {
      categories.push(payload);
    }
    await saveCategories(categories);
    res.status(201).json(payload);
  } catch (error) {
    next(error);
  }
});

app.put('/api/admin/categories/:id', requireAdmin, async (req, res, next) => {
  try {
    const payload = validateCategoryPayload({ ...req.body, id: req.params.id });
    const categories = await getCategories();
    const index = categories.findIndex((item) => item.id === payload.id);
    if (index < 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    categories[index] = { ...categories[index], ...payload };
    await saveCategories(categories);
    res.json(categories[index]);
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/categories/reorder', requireAdmin, async (req, res, next) => {
  try {
    const { order = [] } = req.body;
    const categories = await getCategories();
    const ordered = order
      .map((id) => categories.find((item) => item.id === id))
      .filter(Boolean);
    const remaining = categories.filter((item) => !order.includes(item.id));
    const nextCategories = [...ordered, ...remaining];
    await saveCategories(nextCategories);
    res.json(nextCategories);
  } catch (error) {
    next(error);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Streaming API listening on http://localhost:${PORT}`);
});
