import { Link } from 'react-router-dom';
import useProgress from '../hooks/useProgress.js';
import styles from './ContinueRail.module.css';

export default function ContinueRail() {
  const { entries } = useProgress();

  if (!entries.length) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.inner}>
        <h3>Continuer la lecture</h3>
        <div className={styles.list}>
          {entries.map((entry) => (
            <Link key={entry.id} to={`/lecture/${entry.kind}/${entry.id}`} className={styles.card}>
              <img src={entry.poster || '/images/fallback.svg'} alt={entry.title} loading="lazy" />
              <div className={styles.meta}>
                <span>{entry.title}</span>
                <progress value={entry.progress} max="1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
