const StatCard = ({ label, value, sub, accent }) => {
  const valCls = accent || 'text-slate-800 dark:text-slate-100';
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-2xl font-bold leading-tight ${valCls}`}>
        {value ?? <span className="text-slate-300 dark:text-slate-600 text-base font-normal">No data yet</span>}
      </p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
    </div>
  );
};

export default StatCard;
