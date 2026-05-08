import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import Navbar from './components/Navbar';
import StatCard from './components/StatCard';
import ISSMap from './components/ISSMap';
import SpeedChart from './components/SpeedChart';
import AstronautsList from './components/AstronautsList';
import NewsSection from './components/news/NewsSection';
import Chatbot from './components/chatbot/Chatbot';
import { useISSTracker } from './hooks/useISSTracker';
import { useNews } from './hooks/useNews';

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem('iss-theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('iss-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const {
    issData,
    positions,
    speedHistory,
    astronauts,
    loading,
    error,
    nearestPlace,
    lastUpdated,
    isRefreshing,
    manualRefresh,
  } = useISSTracker();

  const { allArticles } = useNews();

  const latStr = issData ? `${issData.lat.toFixed(4)}°` : null;
  const lonStr = issData ? `${issData.lon.toFixed(4)}°` : null;
  const speedStr = issData?.speed != null ? `${issData.speed.toLocaleString()} km/h` : 'Calculating…';

  // Context data for chatbot
  const dashboardData = {
    issData,
    astronauts,
    newsArticles: allArticles,
    nearestPlace,
    positionsCount: positions.length
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0e1a] font-sans transition-colors duration-300">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: isDark ? '#1e293b' : '#fff',
            color: isDark ? '#e2e8f0' : '#1e293b',
            border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.08)',
            borderRadius: '12px',
            fontSize: '14px',
          },
        }}
      />

      <Navbar
        isDark={isDark}
        toggleDark={() => setIsDark((d) => !d)}
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
        onRefresh={manualRefresh}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Hero */}
        <section className="animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end gap-2 mb-1">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              International Space{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Station
              </span>
            </h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Real-time telemetry · Auto-refresh every 15 s · Haversine speed calculation
          </p>

          {error && (
            <div className="mt-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
              <span>⚠️</span>
              <span>{error} — retrying automatically</span>
            </div>
          )}
        </section>

        {/* Stats grid */}
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard icon="🌐" label="Latitude"   value={latStr}   sub="degrees N/S"          accent="indigo"  loading={loading} />
          <StatCard icon="📍" label="Longitude"  value={lonStr}   sub="degrees E/W"          accent="purple"  loading={loading} />
          <StatCard icon="⚡" label="Speed"      value={speedStr} sub="orbital velocity"      accent="cyan"    loading={loading} />
          <StatCard icon="🗺️" label="Location"   value={nearestPlace} sub="nearest place"    accent="emerald" loading={loading} />
          <StatCard icon="📡" label="Tracked"    value={positions.length > 0 ? `${positions.length} pts` : null} sub="last 15 positions" accent="amber" loading={loading} />
          <StatCard icon="👨‍🚀" label="In Space"  value={astronauts.length > 0 ? `${astronauts.length}` : null} sub="people aboard"   accent="pink"    loading={loading} />
        </section>

        {/* Map + Astronauts */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ minHeight: '460px' }}>
          <div className="lg:col-span-2 h-full" style={{ minHeight: '420px' }}>
            <ISSMap positions={positions} issData={issData} loading={loading} />
          </div>
          <div className="h-full" style={{ minHeight: '420px' }}>
            <AstronautsList astronauts={astronauts} loading={loading} />
          </div>
        </section>

        {/* Speed Chart */}
        <section>
          <SpeedChart speedHistory={speedHistory} loading={loading} />
        </section>

        {/* News Section */}
        <NewsSection />

        {/* AI Chatbot */}
        <Chatbot dashboardData={dashboardData} />

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 dark:text-slate-600 pb-6 space-y-1">
          <p>Data from <a href="http://api.open-notify.org" className="text-indigo-400 hover:underline" target="_blank" rel="noreferrer">Open Notify API</a> · Map tiles © <a href="https://carto.com" className="text-indigo-400 hover:underline" target="_blank" rel="noreferrer">CARTO</a></p>
          <p>Geocoding © <a href="https://nominatim.openstreetmap.org" className="text-indigo-400 hover:underline" target="_blank" rel="noreferrer">OpenStreetMap Nominatim</a> · ISS Tracker Dashboard</p>
        </footer>
      </main>
    </div>
  );
}
