const FeedbackCard = ({ feedback, label }) => {
  const pat = feedback.type === 'pattern';

  const wrapCls = pat
    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800'
    : 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800';
  const iconCls = pat
    ? 'text-emerald-500 dark:text-emerald-400'
    : 'text-blue-400';
  const labelCls = pat
    ? 'text-emerald-600 dark:text-emerald-400'
    : 'text-blue-500 dark:text-blue-400';
  const textCls = pat
    ? 'text-emerald-900 dark:text-emerald-100'
    : 'text-blue-900 dark:text-blue-100';

  return (
    <div className={`rounded-xl border p-5 shadow-sm ${wrapCls}`}>
      <div className="flex items-start gap-3">
        <span className={`text-lg leading-none mt-0.5 ${iconCls}`} aria-hidden="true">
          {pat ? '◈' : '◉'}
        </span>
        <div>
          <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${labelCls}`}>
            {label}
          </p>
          <p className={`text-sm leading-relaxed ${textCls}`}>
            {feedback.message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default function FeedbackPanel({ feedback, secondaryFeedback, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm animate-pulse">
          <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-3/4" />
        </div>
      </div>
    );
  }

  if (!feedback) return null;

  return (
    <div className="space-y-3">
      <FeedbackCard feedback={feedback} label="Pattern observed" />
      {secondaryFeedback && <FeedbackCard feedback={secondaryFeedback} label="Also noted" />}
    </div>
  );
}
