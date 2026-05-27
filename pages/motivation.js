import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { useSessionContext } from '../context/SessionContext';
import { useUsability } from '../hooks/useUsability';

const CONTEXTS = [
  { value: 'Daily check-in', label: 'Daily check-in', desc: 'General daily motivation level' },
  { value: 'Before activity', label: 'Before activity', desc: 'How I feel before starting something' },
  { value: 'After activity', label: 'After activity', desc: 'How I feel after completing something' },
];

const RATING_LABELS = {
  1: 'Very low',
  2: 'Low',
  3: 'Low–medium',
  4: 'Below average',
  5: 'Average',
  6: 'Above average',
  7: 'Medium–high',
  8: 'High',
  9: 'Very high',
  10: 'Peak',
};

export default function Motivation() {
  const router = useRouter();
  const { sessionId } = useSessionContext();
  const { startTask } = useUsability(sessionId);

  const [rating, setRating] = useState(null);
  const [context, setContext] = useState('');
  const [note, setNote] = useState('');
  const [relatedActivityId, setRelatedActivityId] = useState('');
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const showActivityPicker = context === 'Before activity' || context === 'After activity';

  useEffect(() => {
    if (!sessionId || !showActivityPicker) return;
    if (activities.length > 0) return;
    fetch(`/api/activities?session_id=${sessionId}&limit=20`)
      .then((r) => r.json())
      .then((rows) => setActivities(Array.isArray(rows) ? rows : []))
      .catch(() => {});
  }, [sessionId, showActivityPicker]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!rating) return setError('Please select a motivation rating.');
    if (!context) return setError('Please select the context for this rating.');
    if (!sessionId) return setError('Session not ready. Please refresh.');

    setSaving(true);
    const stop = startTask('motivation_checkin');

    try {
      const res = await fetch('/api/motivation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          rating,
          entry_context: context,
          note: note.trim() || null,
          related_activity_id: relatedActivityId || null,
        }),
      });

      stop(res.ok);

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Something went wrong.');
        return;
      }

      setSuccess(true);
      setRating(null);
      setContext('');
      setNote('');
      setRelatedActivityId('');
      setTimeout(() => {
        setSuccess(false);
        router.push('/');
      }, 1500);
    } catch {
      stop(false);
      setError('Network error. Please check your connection.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Layout>
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Motivation Check-in</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Rate your motivation level right now on a scale of 1 to 10.
          </p>
        </div>

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-5 py-3 mb-5 text-sm font-medium">
            Motivation rating saved. Returning to dashboard…
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 space-y-6">

          <div>
            <p className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-3">
              Motivation rating
              {rating && (
                <span className="ml-2 text-blue-600 font-semibold">
                  {rating} / 10 · {RATING_LABELS[rating]}
                </span>
              )}
            </p>

            <div className="grid grid-cols-10 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                const selected = rating === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => { setRating(n); setError(''); }}
                    className={`h-10 rounded-lg text-sm font-semibold transition-all ${
                      selected
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 mt-1.5 px-0.5">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          <div>
            <p className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Context</p>
            <div className="space-y-2">
              {CONTEXTS.map(({ value, label, desc }) => {
                const selected = context === value;
                return (
                  <label
                    key={value}
                    className={`flex items-start gap-3 border rounded-lg px-4 py-3 cursor-pointer transition-all ${
                      selected
                        ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-200'
                        : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="context"
                      value={value}
                      checked={selected}
                      onChange={() => { setContext(value); setRelatedActivityId(''); setError(''); }}
                      className="mt-0.5 accent-blue-600"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{label}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {showActivityPicker && (
            <div>
              <label htmlFor="related_activity" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Link to activity <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <select
                id="related_activity"
                value={relatedActivityId}
                onChange={(e) => setRelatedActivityId(e.target.value)}
                className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-sm bg-white dark:bg-slate-700 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
              >
                <option value="">No activity selected</option>
                {activities.map((a) => (
                  <option key={a.activity_id} value={a.activity_id}>
                    {a.activity_name} ({a.category}, {a.duration_minutes} min)
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Linking lets the app compare your motivation before and after the same activity.
              </p>
            </div>
          )}

          <div>
            <label htmlFor="note" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Anything to add about how you're feeling right now?"
              rows={2}
              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-700 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none resize-none"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving…' : 'Save rating'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
