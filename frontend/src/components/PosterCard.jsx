import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import styles from './PosterCard.module.css';

export default function PosterCard({ item }) {
  const target = item.kind === 'series' ? `/serie/${item.id}` : `/film/${item.id}`;
  return (
    <motion.div className={styles.card} whileHover={{ scale: 1.05 }}>
      <Link to={target}>
        <div className={styles.imageWrap}>
          <img src={item.poster || item.backdrop} alt={item.title} loading="lazy" />
          <div className={styles.overlay}>
            <span>▶</span>
          </div>
        </div>
        <div className={styles.meta}>
          <h4>{item.title}</h4>
          <p>{item.year} · {item.genres?.[0]}</p>
        </div>
      </Link>
    </motion.div>
  );
}
