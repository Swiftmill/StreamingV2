import TopNav from './TopNav.jsx';
import ContinueRail from './ContinueRail.jsx';
import styles from './Layout.module.css';

export default function Layout({ children }) {
  return (
    <div className={styles.layout}>
      <TopNav />
      <main className={styles.main}>{children}</main>
      <ContinueRail />
    </div>
  );
}
