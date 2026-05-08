export default function AstronautsList({ astronauts, loading }) {
  const issAstronauts = astronauts.filter((a) => a.craft === 'ISS');
  const others = astronauts.filter((a) => a.craft !== 'ISS');

  const craftColors = {
    ISS: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    Tiangong: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  };

  const SkeletonRow = () => (
    <div className="flex items-center gap-3 px-4 py-3 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/10 flex-shrink-0" />
      <div className="flex-1">
        <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-white/10 mb-1.5" />
        <div className="h-2.5 w-16 rounded bg-slate-200 dark:bg-white/10" />
      </div>
      <div className="h-5 w-12 rounded-full bg-slate-200 dark:bg-white/10" />
    </div>
  );

  return (
    <div className="rounded-2xl border border-white/10 dark:border-white/5 bg-white dark:bg-white/5 backdrop-blur-xl overflow-hidden shadow-lg h-full flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 dark:border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">👨‍🚀</span>
          <h2 className="font-semibold text-slate-900 dark:text-white">People in Space</h2>
        </div>
        {!loading && (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            {astronauts.length} total
          </span>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto divide-y divide-white/5 dark:divide-white/5">
        {loading ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : astronauts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-slate-400">
            <span className="text-4xl mb-3">🌌</span>
            <p className="text-sm">No data available</p>
          </div>
        ) : (
          [...issAstronauts, ...others].map((person, i) => {
            const initials = person.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
            const colorClass = craftColors[person.craft] || 'bg-slate-500/20 text-slate-300 border-slate-500/30';
            const avatarColors = [
              'from-indigo-500 to-purple-600',
              'from-cyan-500 to-blue-600',
              'from-emerald-500 to-teal-600',
              'from-pink-500 to-rose-600',
              'from-amber-500 to-orange-600',
              'from-violet-500 to-indigo-600',
              'from-teal-500 to-cyan-600',
            ];
            const avatar = avatarColors[i % avatarColors.length];

            return (
              <div
                key={person.name}
                className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 dark:hover:bg-white/5 transition-colors duration-150 group"
              >
                {/* Avatar */}
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatar} flex items-center justify-center flex-shrink-0 shadow-md`}>
                  <span className="text-white text-xs font-bold">{initials}</span>
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate group-hover:text-indigo-400 transition-colors">
                    {person.name}
                  </p>
                  <p className="text-xs text-slate-400">Astronaut</p>
                </div>

                {/* Craft badge */}
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${colorClass} flex-shrink-0`}>
                  {person.craft}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      {!loading && astronauts.length > 0 && (
        <div className="px-5 py-3 border-t border-white/10 dark:border-white/5 bg-white/30 dark:bg-white/2">
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            {issAstronauts.length} aboard ISS · {others.length} on other craft
          </p>
        </div>
      )}
    </div>
  );
}
