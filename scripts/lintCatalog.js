import path from 'path';
import fs from 'fs/promises';

const errors = [];

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

async function validateMovies() {
  const filePath = path.resolve('data', 'catalog', 'movies.json');
  const content = await fs.readFile(filePath, 'utf-8');
  const movies = JSON.parse(content);
  assert(Array.isArray(movies), 'movies.json must be an array');
  movies.forEach((movie) => {
    assert(movie.id, `Movie missing id: ${movie.title}`);
    assert(movie.title, `Movie missing title: ${movie.id}`);
    assert(movie.streamUrl, `Movie missing streamUrl: ${movie.id}`);
  });
}

async function validateCategories() {
  const filePath = path.resolve('data', 'catalog', 'categories.json');
  const content = await fs.readFile(filePath, 'utf-8');
  const categories = JSON.parse(content);
  assert(Array.isArray(categories), 'categories.json must be an array');
  categories.forEach((category) => {
    assert(category.id, 'Category missing id');
    assert(category.title, `Category missing title: ${category.id}`);
  });
}

async function validateSeries() {
  const dir = path.resolve('data', 'catalog', 'series');
  const files = await fs.readdir(dir);
  await Promise.all(
    files
      .filter((file) => file.endsWith('.json'))
      .map(async (file) => {
        const content = await fs.readFile(path.join(dir, file), 'utf-8');
        const series = JSON.parse(content);
        assert(series.id, `Series missing id in ${file}`);
        (series.seasons || []).forEach((season) => {
          assert(Array.isArray(season.episodes), `Season missing episodes array in ${file}`);
          season.episodes.forEach((episode) => {
            assert(episode.streamUrl, `Episode missing streamUrl in ${file}`);
          });
        });
      })
  );
}

async function main() {
  await Promise.all([validateMovies(), validateCategories(), validateSeries()]);
  if (errors.length) {
    console.error('Catalog validation failed:');
    errors.forEach((error) => console.error(`- ${error}`));
    process.exit(1);
  }
  console.log('Catalog validation passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
