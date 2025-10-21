import { useEffect, useState } from 'react';
import { createCategory, createMovie, createSeries, fetchSession, login, logout } from '../api/client.js';
import styles from './AdminDashboard.module.css';

const initialMovie = {
  title: '',
  synopsis: '',
  year: 2024,
  duration: 90,
  genres: 'Action,Drame',
  poster: '',
  backdrop: '',
  streamUrl: '',
  streamType: 'mp4'
};

const initialSeries = {
  title: '',
  synopsis: '',
  year: 2024,
  poster: '',
  backdrop: '',
  seasonNumber: 1,
  episodeTitle: '',
  episodeStreamUrl: '',
  episodeStreamType: 'mp4'
};

const initialCategory = {
  title: '',
  type: 'carousel',
  items: ''
};

export default function AdminDashboard() {
  const [session, setSession] = useState(null);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [movie, setMovie] = useState(initialMovie);
  const [series, setSeriesForm] = useState(initialSeries);
  const [category, setCategory] = useState(initialCategory);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await fetchSession();
        if (!cancelled) {
          setSession(data.user);
        }
      } catch (error) {
        console.error(error);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    try {
      const data = await login(credentials.username, credentials.password);
      setSession(data.user);
      setMessage('Connecté.');
    } catch (error) {
      setMessage('Échec de la connexion.');
    }
  }

  async function handleLogout() {
    await logout();
    setSession(null);
    setMessage('Déconnecté.');
  }

  async function submitMovie(event) {
    event.preventDefault();
    try {
      await createMovie({
        ...movie,
        genres: movie.genres.split(',').map((item) => item.trim()),
        tags: []
      });
      setMovie(initialMovie);
      setMessage('Film créé !');
    } catch (error) {
      setMessage('Erreur lors de la création du film.');
    }
  }

  async function submitSeries(event) {
    event.preventDefault();
    try {
      await createSeries({
        title: series.title,
        synopsis: series.synopsis,
        year: Number(series.year),
        poster: series.poster,
        backdrop: series.backdrop,
        genres: [],
        tags: [],
        seasons: [
          {
            seasonNumber: Number(series.seasonNumber || 1),
            episodes: [
              {
                title: series.episodeTitle || 'Épisode 1',
                episodeNumber: 1,
                streamUrl: series.episodeStreamUrl,
                streamType: series.episodeStreamType,
                subtitles: []
              }
            ]
          }
        ]
      });
      setSeriesForm(initialSeries);
      setMessage('Série créée !');
    } catch (error) {
      setMessage('Erreur lors de la création de la série.');
    }
  }

  async function submitCategory(event) {
    event.preventDefault();
    try {
      await createCategory({
        title: category.title,
        type: category.type,
        items: category.items.split(',').map((item) => item.trim()).filter(Boolean)
      });
      setCategory(initialCategory);
      setMessage('Catégorie créée !');
    } catch (error) {
      setMessage('Erreur lors de la création de la catégorie.');
    }
  }

  if (!session) {
    return (
      <div className={styles.wrapper}>
        <h1>Espace Admin</h1>
        <form className={styles.card} onSubmit={handleLogin}>
          <label>
            Identifiant
            <input
              value={credentials.username}
              onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              value={credentials.password}
              onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
            />
          </label>
          <button type="submit">Se connecter</button>
        </form>
        {message && <p>{message}</p>}
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <h1>Panneau d'administration</h1>
        <button onClick={handleLogout}>Se déconnecter</button>
      </header>
      {message && <p>{message}</p>}

      <section className={styles.grid}>
        <form className={styles.card} onSubmit={submitMovie}>
          <h2>Créer un film</h2>
          <label>
            Titre
            <input value={movie.title} onChange={(event) => setMovie({ ...movie, title: event.target.value })} />
          </label>
          <label>
            Synopsis
            <textarea value={movie.synopsis} onChange={(event) => setMovie({ ...movie, synopsis: event.target.value })} />
          </label>
          <label>
            URL flux (HLS/mp4)
            <input value={movie.streamUrl} onChange={(event) => setMovie({ ...movie, streamUrl: event.target.value })} />
          </label>
          <label>
            Genres (séparés par des virgules)
            <input value={movie.genres} onChange={(event) => setMovie({ ...movie, genres: event.target.value })} />
          </label>
          <label>
            Poster
            <input value={movie.poster} onChange={(event) => setMovie({ ...movie, poster: event.target.value })} />
          </label>
          <label>
            Backdrop
            <input value={movie.backdrop} onChange={(event) => setMovie({ ...movie, backdrop: event.target.value })} />
          </label>
          <button type="submit">Ajouter le film</button>
        </form>

        <form className={styles.card} onSubmit={submitSeries}>
          <h2>Créer une série</h2>
          <label>
            Titre
            <input value={series.title} onChange={(event) => setSeriesForm({ ...series, title: event.target.value })} />
          </label>
          <label>
            Synopsis
            <textarea value={series.synopsis} onChange={(event) => setSeriesForm({ ...series, synopsis: event.target.value })} />
          </label>
          <label>
            Saison n°
            <input
              type="number"
              value={series.seasonNumber}
              onChange={(event) => setSeriesForm({ ...series, seasonNumber: event.target.value })}
            />
          </label>
          <label>
            Titre épisode 1
            <input
              value={series.episodeTitle}
              onChange={(event) => setSeriesForm({ ...series, episodeTitle: event.target.value })}
            />
          </label>
          <label>
            URL flux épisode
            <input
              value={series.episodeStreamUrl}
              onChange={(event) => setSeriesForm({ ...series, episodeStreamUrl: event.target.value })}
            />
          </label>
          <label>
            Type flux
            <select
              value={series.episodeStreamType}
              onChange={(event) => setSeriesForm({ ...series, episodeStreamType: event.target.value })}
            >
              <option value="mp4">MP4</option>
              <option value="hls">HLS</option>
            </select>
          </label>
          <button type="submit">Ajouter la série</button>
        </form>

        <form className={styles.card} onSubmit={submitCategory}>
          <h2>Créer une catégorie</h2>
          <label>
            Titre
            <input value={category.title} onChange={(event) => setCategory({ ...category, title: event.target.value })} />
          </label>
          <label>
            Type
            <select value={category.type} onChange={(event) => setCategory({ ...category, type: event.target.value })}>
              <option value="carousel">Carousel</option>
              <option value="hero">Hero</option>
            </select>
          </label>
          <label>
            Références (ex: movie:midnight-sky)
            <input value={category.items} onChange={(event) => setCategory({ ...category, items: event.target.value })} />
          </label>
          <button type="submit">Ajouter la catégorie</button>
        </form>
      </section>
    </div>
  );
}
