import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export default function MotivationChart({ data, darkMode }) {
  const grid    = darkMode ? '#334155' : '#e2e8f0';
  const tick    = darkMode ? '#94a3b8' : '#94a3b8';
  const tipBg   = darkMode ? '#1e293b' : '#ffffff';
  const tipBdr  = darkMode ? '#334155' : '#e2e8f0';
  const tipHdr  = darkMode ? '#f1f5f9' : '#1e293b';
  const tipSub  = darkMode ? '#94a3b8' : '#64748b';

  function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: tipBg, border: `1px solid ${tipBdr}` }} className="rounded-lg px-3 py-2 shadow text-sm">
        <p style={{ color: tipSub }} className="text-xs mb-1">{label}</p>
        <p style={{ color: tipHdr }} className="font-semibold">Rating: {payload[0].value} / 10</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        No motivation entries yet.
      </div>
    );
  }

  const chartData = data.map((entry) => ({
    date: formatDate(entry.created_at),
    rating: entry.rating,
    context: entry.entry_context,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={grid} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: tick }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[1, 10]}
          ticks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
          tick={{ fontSize: 11, fill: tick }}
          axisLine={false}
          tickLine={false}
        />
        <ReferenceLine y={5} stroke={grid} strokeDasharray="4 4" />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="rating"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6', r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
