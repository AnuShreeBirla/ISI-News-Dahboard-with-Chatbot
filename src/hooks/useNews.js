import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

const API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const BASE_URL = 'https://gnews.io/api/v4';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

function getCacheKey(query) {
  return `gnews_${query ? `search_${query}` : 'top_headlines'}`;
}

function readCache(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { timestamp, articles } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL) {
      localStorage.removeItem(key);
      return null;
    }
    return articles;
  } catch {
    return null;
  }
}

function writeCache(key, articles) {
  try {
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), articles }));
  } catch {
    // storage might be full — ignore
  }
}

export function useNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'source'
  const [activeSource, setActiveSource] = useState(null);
  const [totalFetched, setTotalFetched] = useState(0);

  const abortRef = useRef(null);

  const fetchNews = useCallback(async (searchQuery = '', force = false) => {
    // Cancel any in-flight request
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    const cacheKey = getCacheKey(searchQuery);

    // Try cache first (unless forced)
    if (!force) {
      const cached = readCache(cacheKey);
      if (cached) {
        setArticles(cached);
        setTotalFetched(cached.length);
        setLoading(false);
        setError(null);
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const endpoint = searchQuery
        ? `${BASE_URL}/search?q=${encodeURIComponent(searchQuery)}&lang=en&max=10&token=${API_KEY}`
        : `${BASE_URL}/top-headlines?lang=en&max=10&token=${API_KEY}`;

      const res = await fetch(endpoint, { signal: abortRef.current.signal });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.errors?.[0] || `API error ${res.status}`);
      }

      const data = await res.json();
      const fetched = data.articles || [];

      writeCache(cacheKey, fetched);
      setArticles(fetched);
      setTotalFetched(fetched.length);
      setError(null);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to fetch news');
      toast.error('News fetch failed — try refreshing');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // Re-fetch on query change (debounced)
  const debounceTimer = useRef(null);
  useEffect(() => {
    if (query === '') {
      fetchNews('');
      return;
    }
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => fetchNews(query), 600);
    return () => clearTimeout(debounceTimer.current);
  }, [query, fetchNews]);

  // Derived: filtered + sorted articles
  const processed = (() => {
    let result = [...articles];

    // Filter by active chart source
    if (activeSource) {
      result = result.filter((a) => a.source?.name === activeSource);
    }

    // Sort
    if (sortBy === 'date') {
      result.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } else if (sortBy === 'source') {
      result.sort((a, b) =>
        (a.source?.name || '').localeCompare(b.source?.name || '')
      );
    }

    return result;
  })();

  // Source distribution for chart
  const sourceData = (() => {
    const map = {};
    articles.forEach((a) => {
      const name = a.source?.name || 'Unknown';
      map[name] = (map[name] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  })();

  const handleRefresh = useCallback(() => {
    fetchNews(query, true);
    toast.success('News refreshed!');
  }, [fetchNews, query]);

  const handleRetry = useCallback(() => fetchNews(query, true), [fetchNews, query]);

  return {
    articles: processed,
    allArticles: articles,
    sourceData,
    loading,
    error,
    query,
    setQuery,
    sortBy,
    setSortBy,
    activeSource,
    setActiveSource,
    totalFetched,
    handleRefresh,
    handleRetry,
  };
}
