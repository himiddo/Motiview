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

const CAT_COLOURS = {
  'Social media':  '#818cf8',
  'Gaming':        '#a78bfa',
  'Video content': '#60a5fa',
  'Productivity':  '#34d399',
  'Everyday task': '#fbbf24',
  'Other':         '#94a3b8',
};

export default function CategoryChart({ data, darkMode }) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        No activity entries yet.
      </div>
    );
  }

  const gridColor  = darkMode ? '#334155' : '#e2e8f0';
  const tickColor  = darkMode ? '#94a3b8' : '#94a3b8';
  const labelColor = darkMode ? '#94a3b8' : '#64748b';
  const hoverFill  = darkMode ? '#1e293b' : '#f1f5f9';
  const tipBg      = darkMode ? '#1e293b' : '#ffffff';
  const tipBorder  = darkMode ? '#334155' : '#e2e8f0';
  const tipPrimary = darkMode ? '#f1f5f9' : '#1e293b';
  const tipMuted   = darkMode ? '#94a3b8' : '#64748b';

  function CustomTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const { category, count } = payload[0].payload;
    return (
      <div style={{ background: tipBg, border: `1px solid ${tipBorder}` }} className="rounded-lg px-3 py-2 shadow text-sm">
        <p style={{ color: tipPrimary }} className="font-semibold">{category}</p>
        <p style={{ color: tipMuted }}>{count} {count === 1 ? 'entry' : 'entries'}</p>
      </div>
    );
  }

  const chartData = Object.entries(data)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fontSize: 11, fill: tickColor }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="category"
          width={100}
          tick={{ fontSize: 11, fill: labelColor }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: hoverFill }} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.category} fill={CAT_COLOURS[entry.category] ?? '#94a3b8'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
