import path from 'path';
import fs from 'fs/promises';
import { readJson, writeJson, listSeriesSlugs, readSeries, writeSeries } from './fileStore.js';

const MOVIES_PATH = path.join('catalog', 'movies.json');
const CATEGORIES_PATH = path.join('catalog', 'categories.json');

export async function getMovies() {
  const movies = await readJson(MOVIES_PATH, []);
  return movies;
}

export async function saveMovies(movies) {
  return writeJson(MOVIES_PATH, movies);
}

export async function getCategories() {
  return readJson(CATEGORIES_PATH, []);
}

export async function saveCategories(categories) {
  return writeJson(CATEGORIES_PATH, categories);
}

export async function getSeries(slug = null) {
  if (slug) {
    return readSeries(slug);
  }
  const slugs = await listSeriesSlugs();
  const series = await Promise.all(slugs.map((item) => readSeries(item)));
  return series;
}

export async function saveSeries(series) {
  return writeSeries(series.id, series);
}

export function findMovieById(movies, id) {
  return movies.find((movie) => movie.id === id);
}

export function upsertMovie(movies, payload) {
  const index = movies.findIndex((movie) => movie.id === payload.id);
  if (index >= 0) {
    movies[index] = { ...movies[index], ...payload };
  } else {
    movies.push(payload);
  }
  return movies;
}

export async function upsertSeries(payload) {
  const existing = await readSeries(payload.id).catch(() => null);
  const merged = existing ? { ...existing, ...payload } : payload;
  await saveSeries(merged);
  return merged;
}

export async function deleteMovie(id) {
  const movies = await getMovies();
  const next = movies.filter((movie) => movie.id !== id);
  await saveMovies(next);
  return next;
}

export async function deleteSeries(id) {
  const filePath = path.join('catalog', 'series', `${id}.json`);
  const dataPath = path.resolve('data', filePath);
  try {
    await fs.unlink(dataPath);
    await fs.unlink(`${dataPath}.lock`).catch(() => {});
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

export async function compileHomeLayout() {
  const [movies, series, categories] = await Promise.all([
    getMovies(),
    getSeries(),
    getCategories()
  ]);

  const catalogByKey = new Map();

  movies.forEach((movie) => {
    catalogByKey.set(`movie:${movie.id}`, { ...movie, kind: 'movie' });
  });

  series.forEach((serie) => {
    catalogByKey.set(`series:${serie.id}`, { ...serie, kind: 'series' });
  });

  const publishedCategories = categories.filter((category) => category.published !== false);

  const layout = publishedCategories.map((category) => {
    if (category.type === 'hero' && category.featured) {
      const featured = catalogByKey.get(`${category.featured.kind}:${category.featured.ref}`) || null;
      return { ...category, featured };
    }
    const items = (category.items || [])
      .map((ref) => catalogByKey.get(ref))
      .filter(Boolean)
      .filter((item) => item.published !== false);
    return { ...category, items };
  });

  return { layout, movies, series };
}

export async function searchCatalog({ query = '', genre, kind }) {
  const [movies, series] = await Promise.all([getMovies(), getSeries()]);
  const normalizedQuery = query.trim().toLowerCase();
  const matches = [];

  const filterByMeta = (item, itemKind) => {
    if (kind && kind !== itemKind) {
      return false;
    }
    if (genre && !(item.genres || []).map((g) => g.toLowerCase()).includes(genre.toLowerCase())) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      (item.synopsis || '').toLowerCase().includes(normalizedQuery) ||
      (item.tags || []).some((tag) => tag.toLowerCase().includes(normalizedQuery))
    );
  };

  movies.filter((movie) => movie.published !== false && filterByMeta(movie, 'movie')).forEach((movie) => {
    matches.push({ kind: 'movie', ...movie });
  });

  series.filter((serie) => serie.published !== false && filterByMeta(serie, 'series')).forEach((serie) => {
    matches.push({ kind: 'series', ...serie });
  });

  return matches;
}

