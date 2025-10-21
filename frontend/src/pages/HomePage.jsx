import { useEffect, useState } from 'react';
import HeroBanner from '../components/HeroBanner.jsx';
import CarouselRow from '../components/CarouselRow.jsx';
import { fetchHome } from '../api/client.js';

export default function HomePage() {
  const [layout, setLayout] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await fetchHome();
        if (!cancelled) {
          setLayout(data.layout);
        }
      } catch (error) {
        console.error(error);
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
  }, []);

  if (loading) {
    return <div style={{ padding: '120px 64px', fontSize: '1.2rem' }}>Chargement...</div>;
  }

  const hero = layout.find((item) => item.type === 'hero');
  const carousels = layout.filter((item) => item.type !== 'hero');

  return (
    <div>
      <HeroBanner item={hero?.featured} />
      {carousels.map((category) => (
        <CarouselRow key={category.id} title={category.title} items={category.items} />
      ))}
    </div>
  );
}
