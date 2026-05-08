import { useState } from 'react';

function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function NewsCardSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 dark:border-white/5 bg-white dark:bg-white/5 overflow-hidden animate-pulse">
      <div className="h-44 bg-slate-200 dark:bg-white/10" />
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="h-4 w-20 rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-4 w-16 rounded bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="h-3 w-full rounded bg-slate-200 dark:bg-white/10" />
        <div className="h-3 w-4/5 rounded bg-slate-200 dark:bg-white/10" />
        <div className="h-8 w-28 rounded-lg bg-slate-200 dark:bg-white/10 mt-2" />
      </div>
    </div>
  );
}

export default function NewsCard({ article }) {
  const { title, description, url, image, publishedAt, source, author } = article;
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group rounded-2xl border border-white/10 dark:border-white/5 bg-white dark:bg-white/5 overflow-hidden shadow-md hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1 flex flex-col">
      {/* Image */}
      <div className="h-44 overflow-hidden relative bg-slate-100 dark:bg-slate-800/50 flex-shrink-0">
        {image && !imgError ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl opacity-30">📰</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-500/90 text-white backdrop-blur-sm shadow-lg">
            {source?.name || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[10px] text-slate-400 font-mono">{formatDate(publishedAt)}</span>
          {author && (
            <span className="text-[10px] text-slate-400 truncate max-w-[130px]" title={author}>
              ✍️ {author}
            </span>
          )}
        </div>

        <h3 className="font-semibold text-sm text-slate-900 dark:text-white leading-snug mb-2 line-clamp-2 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
          {title}
        </h3>

        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed flex-1">
            {description}
          </p>
        )}

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors group/link"
        >
          Read More
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </a>
      </div>
    </div>
  );
}
