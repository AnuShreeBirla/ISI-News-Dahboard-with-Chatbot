import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { haversineDistance } from '../utils/haversine';
import { reverseGeocode } from '../utils/geocode';

const ISS_URL = 'http://api.open-notify.org/iss-now.json';
const ASTRO_URL = 'http://api.open-notify.org/astros.json';
const MAX_POSITIONS = 15;
const MAX_SPEED_HISTORY = 30;
const INTERVAL_MS = 15000;
const SPEED_KEY = 'iss_speed_history';

export function useISSTracker() {
  const [issData, setIssData] = useState(null);
  const [positions, setPositions] = useState([]);
  const [speedHistory, setSpeedHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SPEED_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [astronauts, setAstronauts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nearestPlace, setNearestPlace] = useState('Calculating…');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const prevPos = useRef(null);
  const prevTs = useRef(null);

  const fetchAstronauts = useCallback(async () => {
    try {
      const res = await fetch(ASTRO_URL);
      const data = await res.json();
      if (data.message === 'success') setAstronauts(data.people);
    } catch {
      // silent — not critical
    }
  }, []);

  const fetchISS = useCallback(async (manual = false) => {
    if (manual) setIsRefreshing(true);
    try {
      const res = await fetch(ISS_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const lat = parseFloat(data.iss_position.latitude);
      const lon = parseFloat(data.iss_position.longitude);
      const ts = data.timestamp * 1000; // ms

      // Speed via Haversine
      let speed = null;
      if (prevPos.current && prevTs.current) {
        const { lat: pLat, lon: pLon } = prevPos.current;
        const dtHours = (ts - prevTs.current) / 3_600_000;
        if (dtHours > 0) {
          const dist = haversineDistance(pLat, pLon, lat, lon);
          speed = Math.round(dist / dtHours);
        }
      }
      prevPos.current = { lat, lon };
      prevTs.current = ts;

      const point = { lat, lon, ts, speed };

      setPositions((prev) => [...prev, point].slice(-MAX_POSITIONS));

      if (speed !== null) {
        setSpeedHistory((prev) => {
          const updated = [
            ...prev,
            { speed, time: new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) },
          ].slice(-MAX_SPEED_HISTORY);
          localStorage.setItem(SPEED_KEY, JSON.stringify(updated));
          return updated;
        });
      }

      setIssData({ lat, lon, ts, speed });
      setLastUpdated(new Date());
      setError(null);
      if (manual) toast.success('ISS location refreshed!');

      // Geocode (fire-and-forget)
      reverseGeocode(lat, lon).then(setNearestPlace).catch(() => {});
    } catch (err) {
      setError(err.message);
      if (manual) toast.error('Failed to refresh ISS data');
    } finally {
      setLoading(false);
      if (manual) setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchISS();
    fetchAstronauts();
    const id = setInterval(fetchISS, INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchISS, fetchAstronauts]);

  const manualRefresh = useCallback(() => fetchISS(true), [fetchISS]);

  return {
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
  };
}
