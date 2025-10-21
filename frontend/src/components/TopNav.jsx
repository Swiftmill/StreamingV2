import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './TopNav.module.css';

export default function TopNav() {
  const [term, setTerm] = useState('');
  const navigate = useNavigate();

  function onSubmit(event) {
    event.preventDefault();
    if (!term.trim()) {
      return;
    }
    navigate(`/recherche?q=${encodeURIComponent(term.trim())}`);
  }

  return (
    <header className={styles.wrapper}>
      <div className={styles.brand} onClick={() => navigate('/')}>Stream<span>V2</span></div>
      <nav className={styles.navLinks}>
        <Link to="/">Accueil</Link>
        <Link to="/recherche">Explorer</Link>
        <Link to="/admin">Admin</Link>
      </nav>
      <form className={styles.search} onSubmit={onSubmit}>
        <input
          type="search"
          placeholder="Rechercher..."
          value={term}
          onChange={(event) => setTerm(event.target.value)}
        />
      </form>
    </header>
  );
}
