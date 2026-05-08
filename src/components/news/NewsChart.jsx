import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const COLORS = [
  '#6366f1', '#a855f7', '#ec4899', '#f59e0b',
  '#10b981', '#3b82f6', '#ef4444', '#8b5cf6',
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900/95 border border-indigo-500/30 rounded-xl px-3 py-2 shadow-xl backdrop-blur-xl text-sm">
      <p className="font-semibold text-white">{payload[0].payload.name}</p>
      <p className="text-indigo-400 font-mono">{payload[0].value} article{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  );
};

export default function NewsChart({ sourceData, activeSource, onSourceClick }) {
  if (!sourceData.length) return null;

  return (
    <div className="rounded-2xl border border-white/10 dark:border-white/5 bg-white dark:bg-white/5 backdrop-blur-xl overflow-hidden shadow-lg mb-6">
      <div className="px-5 py-4 border-b border-white/10 dark:border-white/5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">📊</span>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">Articles by Source</h3>
            <p className="text-xs text-slate-400">Click a bar to filter articles</p>
          </div>
        </div>
        {activeSource && (
          <button
            onClick={() => onSourceClick(null)}
            className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-colors"
          >
            ✕ Clear filter: {activeSource}
          </button>
        )}
      </div>

      <div className="p-5">
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={sourceData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              width={24}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
            <Bar
              dataKey="count"
              radius={[6, 6, 0, 0]}
              cursor="pointer"
              onClick={(data) => onSourceClick(data.name === activeSource ? null : data.name)}
            >
              {sourceData.map((entry, i) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[i % COLORS.length]}
                  opacity={!activeSource || activeSource === entry.name ? 1 : 0.3}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
