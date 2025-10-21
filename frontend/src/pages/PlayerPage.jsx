import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import VideoPlayer from '../components/VideoPlayer.jsx';
import { fetchMovie, fetchSeries } from '../api/client.js';
import useProgress from '../hooks/useProgress.js';
import styles from './PlayerPage.module.css';

export default function PlayerPage() {
  const { kind, id: referenceId } = useParams();
  const navigate = useNavigate();
  const { updateEntry } = useProgress({ autoload: false });
  const [movie, setMovie] = useState(null);
  const [series, setSeries] = useState(null);
  const [episode, setEpisode] = useState(null);
  const [error, setError] = useState(null);
  const lastUpdateRef = useRef(0);
  const lastDurationRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (kind === 'movie') {
          const data = await fetchMovie(referenceId);
          if (!cancelled) {
            setMovie(data);
          }
        } else if (kind === 'series') {
          const [seriesId, episodeId] = referenceId.split('::');
          const data = await fetchSeries(seriesId);
          if (!cancelled) {
            setSeries(data);
            const foundEpisode = data.seasons.flatMap((season) => season.episodes.map((ep) => ({ ...ep, seasonNumber: season.seasonNumber })) ).find((ep) => ep.id === episodeId);
            if (!foundEpisode) {
              setError('Épisode introuvable');
            } else {
              setEpisode(foundEpisode);
            }
          }
        } else {
          setError('Type de lecture inconnu');
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError('Contenu introuvable');
        }
      }
    }
    setMovie(null);
    setSeries(null);
    setEpisode(null);
    setError(null);
    load();
    return () => {
      cancelled = true;
    };
  }, [kind, referenceId]);

  const playbackData = useMemo(() => {
    if (kind === 'movie' && movie) {
      return {
        title: movie.title,
        poster: movie.backdrop,
        streamUrl: movie.streamUrl,
        streamType: movie.streamType,
        subtitles: movie.subtitles || [],
        progressId: movie.id
      };
    }
    if (kind === 'series' && series && episode) {
      return {
        title: `${series.title} · Ép ${episode.episodeNumber}`,
        poster: series.backdrop,
        streamUrl: episode.streamUrl,
        streamType: episode.streamType,
        subtitles: episode.subtitles || [],
        progressId: `${series.id}::${episode.id}`
      };
    }
    return null;
  }, [kind, movie, series, episode]);

  const nextEpisode = useMemo(() => {
    if (!series || !episode) return null;
    const flatEpisodes = series.seasons.flatMap((season) =>
      season.episodes.map((ep, index) => ({
        ...ep,
        seasonNumber: season.seasonNumber,
        globalIndex: `${season.seasonNumber}-${index}`
      }))
    );
    const currentIndex = flatEpisodes.findIndex((ep) => ep.id === episode.id);
    return flatEpisodes[currentIndex + 1] || null;
  }, [series, episode]);

  function handleProgress({ currentTime, duration }) {
    if (!playbackData || !duration || Number.isNaN(duration)) {
      return;
    }
    const ratio = Math.min(1, currentTime / duration);
    const now = Date.now();
    lastDurationRef.current = duration;
    if (ratio < 0.05 && now - lastUpdateRef.current < 10000) {
      return;
    }
    if (ratio >= 0.98) {
      updateEntry({
        id: playbackData.progressId,
        kind,
        title: playbackData.title,
        poster: playbackData.poster,
        progress: 1,
        position: duration,
        duration,
        completedAt: new Date().toISOString()
      });
      lastUpdateRef.current = now;
    } else if (now - lastUpdateRef.current > 10000) {
      updateEntry({
        id: playbackData.progressId,
        kind,
        title: playbackData.title,
        poster: playbackData.poster,
        progress: ratio,
        position: currentTime,
        duration
      });
      lastUpdateRef.current = now;
    }
  }

  function handleEnded() {
    if (!playbackData) return;
    updateEntry({
      id: playbackData.progressId,
      kind,
      title: playbackData.title,
      poster: playbackData.poster,
      progress: 1,
      position: lastDurationRef.current,
      duration: lastDurationRef.current,
      completedAt: new Date().toISOString()
    });
    if (nextEpisode) {
      navigate(`/lecture/series/${series.id}::${nextEpisode.id}`);
    }
  }

  if (error) {
    return <div className={styles.wrapper}>{error}</div>;
  }

  if (!playbackData) {
    return <div className={styles.wrapper}>Chargement du lecteur...</div>;
  }

  return (
    <div className={styles.wrapper}>
      <VideoPlayer
        source={playbackData.streamUrl}
        type={playbackData.streamType}
        subtitles={playbackData.subtitles}
        poster={playbackData.poster}
        onProgress={handleProgress}
        onEnded={handleEnded}
      />
      <div className={styles.info}>
        <h1>{playbackData.title}</h1>
        {kind === 'series' && series && episode && (
          <p>
            Saison {episode.seasonNumber} · Épisode {episode.episodeNumber}
          </p>
        )}
        {nextEpisode && (
          <Link className={styles.next} to={`/lecture/series/${series.id}::${nextEpisode.id}`}>
            ▶ Épisode suivant
          </Link>
        )}
      </div>
    </div>
  );
}
