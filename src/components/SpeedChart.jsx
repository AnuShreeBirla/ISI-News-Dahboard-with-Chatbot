import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 border border-indigo-500/30 rounded-xl px-3 py-2 shadow-2xl backdrop-blur-xl">
      <p className="text-[10px] text-slate-400 mb-1 font-mono">{label}</p>
      <p className="text-sm font-bold text-indigo-400 font-mono">
        {payload[0].value.toLocaleString()} km/h
      </p>
    </div>
  );
};

export default function SpeedChart({ speedHistory, loading }) {
  const avg =
    speedHistory.length > 0
      ? Math.round(speedHistory.reduce((s, d) => s + d.speed, 0) / speedHistory.length)
      : null;

  const max = speedHistory.length > 0 ? Math.max(...speedHistory.map((d) => d.speed)) : null;

  const SkeletonChart = () => (
    <div className="h-56 flex items-end gap-1 px-2 animate-pulse">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="flex-1 rounded-t bg-slate-200 dark:bg-white/10"
          style={{ height: `${20 + Math.random() * 60}%` }}
        />
      ))}
    </div>
  );

  return (
    <div className="rounded-2xl border border-white/10 dark:border-white/5 bg-white dark:bg-white/5 backdrop-blur-xl overflow-hidden shadow-lg">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 dark:border-white/5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">📈</span>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">ISS Speed History</h2>
            <p className="text-xs text-slate-400">Last {speedHistory.length} measurements</p>
          </div>
        </div>

        {avg !== null && (
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-lg font-bold font-mono text-indigo-400">{avg.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">Avg km/h</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold font-mono text-purple-400">{max?.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">Peak km/h</p>
            </div>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="p-5">
        {loading ? (
          <SkeletonChart />
        ) : speedHistory.length === 0 ? (
          <div className="h-56 flex flex-col items-center justify-center text-slate-400">
            <span className="text-4xl mb-3">⚡</span>
            <p className="text-sm">Collecting speed data…</p>
            <p className="text-xs mt-1 text-slate-500">Requires 2 position samples</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={speedHistory} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 9, fill: '#64748b', fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 9, fill: '#64748b', fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                width={32}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="speed"
                stroke="#6366f1"
                strokeWidth={2.5}
                fill="url(#speedGradient)"
                dot={false}
                activeDot={{ r: 5, fill: '#818cf8', stroke: '#c7d2fe', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
