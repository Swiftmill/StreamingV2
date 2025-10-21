import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import MovieDetailPage from './pages/MovieDetailPage.jsx';
import SeriesDetailPage from './pages/SeriesDetailPage.jsx';
import PlayerPage from './pages/PlayerPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/film/:movieId" element={<MovieDetailPage />} />
        <Route path="/serie/:seriesId" element={<SeriesDetailPage />} />
        <Route path="/lecture/:kind/:id" element={<PlayerPage />} />
        <Route path="/recherche" element={<SearchPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Layout>
  );
}
