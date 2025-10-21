import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchMovie } from '../api/client.js';
import styles from './MovieDetailPage.module.css';

export default function MovieDetailPage() {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await fetchMovie(movieId);
        if (!cancelled) {
          setMovie(data);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError('Film introuvable');
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [movieId]);

  if (error) {
    return <div className={styles.wrapper}>{error}</div>;
  }

  if (!movie) {
    return <div className={styles.wrapper}>Chargement...</div>;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.poster}>
        <img src={movie.poster || movie.backdrop} alt={movie.title} />
      </div>
      <div className={styles.content}>
        <h1>{movie.title}</h1>
        <p className={styles.synopsis}>{movie.synopsis}</p>
        <div className={styles.meta}>
          <span>{movie.year}</span>
          <span>{movie.duration} min</span>
          <span>{movie.rating}</span>
        </div>
        <div className={styles.tags}>
          {movie.genres?.map((genre) => (
            <span key={genre}>{genre}</span>
          ))}
          {movie.tags?.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>
        <div className={styles.actions}>
          <Link to={`/lecture/movie/${movie.id}`} className={styles.watch}>
            ▶ Regarder maintenant
          </Link>
          {movie.trailerUrl && (
            <a href={movie.trailerUrl} target="_blank" rel="noreferrer" className={styles.trailer}>
              Bande-annonce
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
