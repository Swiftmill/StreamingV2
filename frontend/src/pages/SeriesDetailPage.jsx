import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchSeries } from '../api/client.js';
import styles from './SeriesDetailPage.module.css';

export default function SeriesDetailPage() {
  const { seriesId } = useParams();
  const [series, setSeries] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await fetchSeries(seriesId);
        if (!cancelled) {
          setSeries(data);
          setSelectedSeason(0);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError('Série introuvable');
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [seriesId]);

  if (error) {
    return <div className={styles.wrapper}>{error}</div>;
  }

  if (!series) {
    return <div className={styles.wrapper}>Chargement...</div>;
  }

  const season = series.seasons?.[selectedSeason] || { episodes: [] };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <div className={styles.poster}>
          <img src={series.poster || series.backdrop} alt={series.title} />
        </div>
        <div className={styles.meta}>
          <h1>{series.title}</h1>
          <p>{series.synopsis}</p>
          <div className={styles.chips}>
            <span>{series.year}</span>
            <span>{series.rating}</span>
            {series.genres?.map((genre) => (
              <span key={genre}>{genre}</span>
            ))}
          </div>
        </div>
      </header>

      <div className={styles.seasons}>
        {(series.seasons || []).map((item, index) => (
          <button
            key={item.seasonNumber}
            className={index === selectedSeason ? styles.active : ''}
            onClick={() => setSelectedSeason(index)}
          >
            Saison {item.seasonNumber}
          </button>
        ))}
      </div>

      <div className={styles.episodes}>
        {season.episodes.map((episode) => (
          <Link key={episode.id} to={`/lecture/series/${series.id}::${episode.id}`} className={styles.episodeCard}>
            <div className={styles.episodeThumb}>
              <span>ÉP {episode.episodeNumber}</span>
            </div>
            <div className={styles.episodeInfo}>
              <h3>{episode.title}</h3>
              <p>{episode.synopsis}</p>
              <small>{episode.duration} min</small>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
