import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import styles from './HeroBanner.module.css';

export default function HeroBanner({ item }) {
  if (!item) {
    return null;
  }

  const target = item.kind === 'movie' ? `/film/${item.id}` : `/serie/${item.id}`;

  return (
    <section className={styles.hero}>
      <motion.div
        className={styles.backdrop}
        style={{ backgroundImage: `url(${item.backdrop})` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      />
      <div className={styles.overlay}>
        <motion.div className={styles.content} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1>{item.title}</h1>
          <p>{item.synopsis}</p>
          <div className={styles.meta}>
            <span>{item.year}</span>
            <span>{item.rating}</span>
            <span>{item.genres?.join(' · ')}</span>
          </div>
          <div className={styles.actions}>
            <Link to={`/lecture/${item.kind}/${item.id}`} className={styles.primary}>▶ Regarder</Link>
            <Link to={target} className={styles.secondary}>Détails</Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
