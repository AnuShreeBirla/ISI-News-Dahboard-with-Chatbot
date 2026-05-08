export default function StatCard({ icon, label, value, sub, accent = 'indigo', loading = false }) {
  const accents = {
    indigo: {
      bg: 'from-indigo-500/20 to-indigo-600/10',
      border: 'border-indigo-500/20',
      icon: 'from-indigo-500 to-indigo-600',
      glow: 'shadow-indigo-500/10',
      text: 'text-indigo-400',
    },
    purple: {
      bg: 'from-purple-500/20 to-purple-600/10',
      border: 'border-purple-500/20',
      icon: 'from-purple-500 to-purple-600',
      glow: 'shadow-purple-500/10',
      text: 'text-purple-400',
    },
    cyan: {
      bg: 'from-cyan-500/20 to-cyan-600/10',
      border: 'border-cyan-500/20',
      icon: 'from-cyan-500 to-cyan-600',
      glow: 'shadow-cyan-500/10',
      text: 'text-cyan-400',
    },
    emerald: {
      bg: 'from-emerald-500/20 to-emerald-600/10',
      border: 'border-emerald-500/20',
      icon: 'from-emerald-500 to-emerald-600',
      glow: 'shadow-emerald-500/10',
      text: 'text-emerald-400',
    },
    amber: {
      bg: 'from-amber-500/20 to-amber-600/10',
      border: 'border-amber-500/20',
      icon: 'from-amber-500 to-amber-600',
      glow: 'shadow-amber-500/10',
      text: 'text-amber-400',
    },
    pink: {
      bg: 'from-pink-500/20 to-pink-600/10',
      border: 'border-pink-500/20',
      icon: 'from-pink-500 to-pink-600',
      glow: 'shadow-pink-500/10',
      text: 'text-pink-400',
    },
  };

  const a = accents[accent] || accents.indigo;

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 dark:border-white/5 bg-white dark:bg-white/5 p-5 animate-pulse">
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-white/10" />
          <div className="w-16 h-4 rounded bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="w-24 h-7 rounded bg-slate-200 dark:bg-white/10 mb-2" />
        <div className="w-32 h-3 rounded bg-slate-200 dark:bg-white/10" />
      </div>
    );
  }

  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl border ${a.border}
        bg-gradient-to-br ${a.bg}
        backdrop-blur-xl
        shadow-lg ${a.glow}
        transition-all duration-300 hover:scale-[1.02] hover:shadow-xl
        animate-slide-up
        p-5 group
      `}
    >
      {/* Subtle background glow */}
      <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full bg-gradient-to-br ${a.icon} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity duration-500`} />

      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.icon} flex items-center justify-center text-lg shadow-lg`}>
            {icon}
          </div>
          <span className={`text-xs font-semibold uppercase tracking-widest ${a.text} opacity-70`}>{label}</span>
        </div>

        <div className="font-bold text-2xl text-slate-900 dark:text-white truncate font-mono tracking-tight">
          {value ?? '—'}
        </div>

        {sub && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{sub}</p>
        )}
      </div>
    </div>
  );
}
