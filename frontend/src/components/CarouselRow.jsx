import { useRef } from 'react';
import { motion } from 'framer-motion';
import PosterCard from './PosterCard.jsx';
import styles from './CarouselRow.module.css';

export default function CarouselRow({ title, items = [] }) {
  const scrollRef = useRef(null);

  function scroll(offset) {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollBy({ left: offset, behavior: 'smooth' });
  }

  if (!items.length) {
    return null;
  }

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h2>{title}</h2>
        <div className={styles.actions}>
          <button onClick={() => scroll(-320)} aria-label="Défiler vers la gauche">◀</button>
          <button onClick={() => scroll(320)} aria-label="Défiler vers la droite">▶</button>
        </div>
      </header>
      <motion.div ref={scrollRef} className={styles.scroller} whileTap={{ cursor: 'grabbing' }}>
        {items.map((item) => (
          <PosterCard key={item.id} item={item} />
        ))}
      </motion.div>
    </section>
  );
}
