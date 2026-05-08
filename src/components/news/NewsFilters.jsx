export default function NewsFilters({ query, onQueryChange, sortBy, onSortChange, count, onRefresh, isLoading }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      {/* Search */}
      <div className="relative flex-1">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search news articles…"
          className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-white/5 border border-white/20 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
        />
        {query && (
          <button
            onClick={() => onQueryChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Sort */}
      <select
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
        className="px-3 py-2.5 rounded-xl text-sm bg-white dark:bg-white/5 border border-white/20 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer min-w-[140px]"
      >
        <option value="date">Sort: Latest</option>
        <option value="source">Sort: Source</option>
      </select>

      {/* Article count badge */}
      {count > 0 && (
        <div className="flex items-center px-3 py-2.5 rounded-xl text-sm bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-mono whitespace-nowrap">
          {count} article{count !== 1 ? 's' : ''}
        </div>
      )}

      {/* Refresh */}
      <button
        onClick={onRefresh}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white transition-colors shadow-lg shadow-indigo-500/25"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Refresh
      </button>
    </div>
  );
}
