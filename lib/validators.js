const SAFE_PROTOCOLS = ['http:', 'https:'];
const ALLOWED_MEDIA_DOMAINS = [
  'storage.googleapis.com',
  'test-streams.mux.dev',
  'bitdash-a.akamaihd.net',
  'images.unsplash.com'
];

export function sanitizeString(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[<>]/g, '').trim();
}

export function isValidMediaUrl(value) {
  try {
    const url = new URL(value);
    if (!SAFE_PROTOCOLS.includes(url.protocol)) {
      return false;
    }
    if (!ALLOWED_MEDIA_DOMAINS.some((domain) => url.hostname.endsWith(domain))) {
      return false;
    }
    return true;
  } catch (error) {
    return false;
  }
}

export function validateSubtitles(subtitles = []) {
  return subtitles
    .filter((track) => track && track.url && isValidMediaUrl(track.url))
    .map((track) => ({
      lang: sanitizeString(track.lang),
      label: sanitizeString(track.label),
      url: track.url
    }));
}

export function validateMoviePayload(payload) {
  const normalized = {
    id: sanitizeString(payload.id || ''),
    title: sanitizeString(payload.title),
    synopsis: sanitizeString(payload.synopsis || ''),
    year: Number(payload.year) || new Date().getFullYear(),
    duration: Number(payload.duration) || 0,
    genres: Array.isArray(payload.genres) ? payload.genres.map(sanitizeString) : [],
    tags: Array.isArray(payload.tags) ? payload.tags.map(sanitizeString) : [],
    poster: sanitizeString(payload.poster || ''),
    backdrop: sanitizeString(payload.backdrop || ''),
    trailerUrl: payload.trailerUrl && isValidMediaUrl(payload.trailerUrl) ? payload.trailerUrl : undefined,
    streamUrl: isValidMediaUrl(payload.streamUrl) ? payload.streamUrl : '',
    streamType: sanitizeString(payload.streamType || 'mp4'),
    subtitles: validateSubtitles(payload.subtitles || []),
    rating: sanitizeString(payload.rating || 'NR'),
    published: payload.published !== false,
    featured: Boolean(payload.featured)
  };
  if (!normalized.id) {
    normalized.id = sanitizeString(payload.title).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
  return normalized;
}

export function validateSeriesPayload(payload) {
  const normalized = {
    id: sanitizeString(payload.id || ''),
    title: sanitizeString(payload.title),
    synopsis: sanitizeString(payload.synopsis || ''),
    year: Number(payload.year) || new Date().getFullYear(),
    genres: Array.isArray(payload.genres) ? payload.genres.map(sanitizeString) : [],
    tags: Array.isArray(payload.tags) ? payload.tags.map(sanitizeString) : [],
    poster: sanitizeString(payload.poster || ''),
    backdrop: sanitizeString(payload.backdrop || ''),
    rating: sanitizeString(payload.rating || 'NR'),
    published: payload.published !== false,
    seasons: []
  };

  if (!normalized.id) {
    normalized.id = sanitizeString(payload.title).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  const seasons = Array.isArray(payload.seasons) ? payload.seasons : [];
  normalized.seasons = seasons.map((season, index) => {
    const seasonNumber = Number(season.seasonNumber || index + 1);
    const episodes = Array.isArray(season.episodes) ? season.episodes : [];
    return {
      seasonNumber,
      title: sanitizeString(season.title || `Saison ${seasonNumber}`),
      episodes: episodes.map((episode, epIndex) => ({
        id: sanitizeString(episode.id || `${normalized.id}-s${seasonNumber}e${epIndex + 1}`),
        episodeNumber: Number(episode.episodeNumber || epIndex + 1),
        title: sanitizeString(episode.title || `Épisode ${epIndex + 1}`),
        synopsis: sanitizeString(episode.synopsis || ''),
        duration: Number(episode.duration) || 0,
        streamUrl: isValidMediaUrl(episode.streamUrl) ? episode.streamUrl : '',
        streamType: sanitizeString(episode.streamType || 'mp4'),
        subtitles: validateSubtitles(episode.subtitles || [])
      }))
    };
  });

  return normalized;
}

export function validateCategoryPayload(payload) {
  return {
    id: sanitizeString(payload.id || payload.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title: sanitizeString(payload.title),
    type: sanitizeString(payload.type || 'carousel'),
    published: payload.published !== false,
    items: Array.isArray(payload.items) ? payload.items.map(sanitizeString) : [],
    featured: payload.featured || null
  };
}

