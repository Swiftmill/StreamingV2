import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import PosterCard from '../components/PosterCard.jsx';
import { searchCatalog } from '../api/client.js';
import styles from './SearchPage.module.css';

function useQuery() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  return {
    q: params.get('q') || '',
    genre: params.get('genre') || '',
    kind: params.get('kind') || ''
  };
}

export default function SearchPage() {
  const query = useQuery();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await searchCatalog(query);
        if (!cancelled) {
          setResults(data.results);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [query.q, query.genre, query.kind]);

  return (
    <div className={styles.wrapper}>
      <h1>Recherche</h1>
      {query.q && <p className={styles.meta}>Résultats pour « {query.q} »</p>}
      {loading && <p>Recherche en cours...</p>}
      {!loading && !results.length && <p>Aucun résultat.</p>}
      <div className={styles.grid}>
        {results.map((item) => (
          <PosterCard key={`${item.kind}-${item.id}`} item={item} />
        ))}
      </div>
    </div>
  );
}
