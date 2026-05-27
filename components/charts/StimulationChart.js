import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const SLICE_COLOURS = {
  Low:    '#34d399',
  Medium: '#60a5fa',
  High:   '#a78bfa',
};

export default function StimulationChart({ data, darkMode }) {
  const chartData = [
    { name: 'Low',    value: data?.Low    ?? 0 },
    { name: 'Medium', value: data?.Medium ?? 0 },
    { name: 'High',   value: data?.High   ?? 0 },
  ].filter(d => d.value > 0);

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        No activity entries yet.
      </div>
    );
  }

  const bg      = darkMode ? '#1e293b' : '#ffffff';
  const border  = darkMode ? '#334155' : '#e2e8f0';
  const heading = darkMode ? '#f1f5f9' : '#1e293b';
  const muted   = darkMode ? '#94a3b8' : '#64748b';

  function CustomTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const { name, value } = payload[0];
    return (
      <div style={{ background: bg, border: `1px solid ${border}` }} className="rounded-lg px-3 py-2 shadow text-sm">
        <p style={{ color: heading }} className="font-semibold">{name} stimulation</p>
        <p style={{ color: muted }}>{value} {value === 1 ? 'activity' : 'activities'}</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="45%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map(entry => (
            <Cell key={entry.name} fill={SLICE_COLOURS[entry.name]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
