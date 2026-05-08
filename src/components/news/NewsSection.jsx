import NewsCard, { NewsCardSkeleton } from './NewsCard';
import NewsChart from './NewsChart';
import NewsFilters from './NewsFilters';
import { useNews } from '../../hooks/useNews';

function ErrorState({ message, onRetry }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4 mx-auto">
        <span className="text-3xl">⚠️</span>
      </div>
      <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Failed to load news</h3>
      <p className="text-sm text-slate-400 mb-4 max-w-xs">{message}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-500 hover:bg-indigo-600 text-white transition-colors shadow-lg shadow-indigo-500/25"
      >
        ↺ Retry
      </button>
    </div>
  );
}

function EmptyState({ query }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <span className="text-5xl mb-4">🔍</span>
      <h3 className="font-semibold text-slate-900 dark:text-white mb-1">No articles found</h3>
      <p className="text-sm text-slate-400">
        {query ? `No results for "${query}"` : 'No articles available right now'}
      </p>
    </div>
  );
}

export default function NewsSection() {
  const {
    articles,
    sourceData,
    loading,
    error,
    query,
    setQuery,
    sortBy,
    setSortBy,
    activeSource,
    setActiveSource,
    handleRefresh,
    handleRetry,
  } = useNews();

  return (
    <section className="space-y-0">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-2 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-base shadow-lg shadow-amber-500/30">
              📰
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Live{' '}
              <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                News
              </span>
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 pl-11">
            Top headlines · 15-min cache · Powered by GNews
          </p>
        </div>
      </div>

      {/* Search + Filters */}
      <NewsFilters
        query={query}
        onQueryChange={setQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        count={articles.length}
        onRefresh={handleRefresh}
        isLoading={loading}
      />

      {/* Source Distribution Chart */}
      {!loading && !error && sourceData.length > 0 && (
        <NewsChart
          sourceData={sourceData}
          activeSource={activeSource}
          onSourceClick={setActiveSource}
        />
      )}

      {/* Article Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => <NewsCardSkeleton key={i} />)
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : articles.length === 0 ? (
          <EmptyState query={query} />
        ) : (
          articles.map((article, i) => (
            <NewsCard key={`${article.url}-${i}`} article={article} />
          ))
        )}
      </div>

      {/* Cache notice */}
      {!loading && !error && articles.length > 0 && (
        <p className="text-center text-[11px] text-slate-400 dark:text-slate-600 pt-4">
          Data cached for 15 minutes · Last source: GNews API
        </p>
      )}
    </section>
  );
}
