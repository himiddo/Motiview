import { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { useSessionContext } from '../context/SessionContext';
import { useUsability } from '../hooks/useUsability';

const CATEGORIES = [
  'Social media',
  'Gaming',
  'Video content',
  'Productivity',
  'Everyday task',
  'Other',
];

const STIMULATION_LEVELS = [
  {
    value: 'Low',
    label: 'Low',
    desc: 'Felt calm and relaxed, little mental effort or engagement required',
    colour: 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400',
    selected: 'border-emerald-500 bg-emerald-100 ring-2 ring-emerald-300 dark:border-emerald-600 dark:bg-emerald-900/50 dark:ring-emerald-700',
  },
  {
    value: 'Medium',
    label: 'Medium',
    desc: 'Felt present and engaged, active but not overwhelmed or pulled in',
    colour: 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-400',
    selected: 'border-blue-500 bg-blue-100 ring-2 ring-blue-300 dark:border-blue-600 dark:bg-blue-900/50 dark:ring-blue-700',
  },
  {
    value: 'High',
    label: 'High',
    desc: 'Felt absorbing or hard to step away from, mind was very active',
    colour: 'border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-400',
    selected: 'border-violet-500 bg-violet-100 ring-2 ring-violet-300 dark:border-violet-600 dark:bg-violet-900/50 dark:ring-violet-700',
  },
];

const EMPTY_FORM = {
  activity_name: '',
  category: '',
  stimulation_level: '',
  duration_minutes: '',
  reflection_note: '',
};

export default function LogActivity() {
  const router = useRouter();
  const { sessionId } = useSessionContext();
  const { startTask } = useUsability(sessionId);

  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saveMode, setSaveMode] = useState('redirect');

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  }

  function setStimulation(value) {
    setForm((prev) => ({ ...prev, stimulation_level: value }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.activity_name.trim()) return setError('Please enter an activity name.');
    if (!form.category) return setError('Please select a category.');
    if (!form.stimulation_level) return setError('Please select a stimulation level.');
    if (!form.duration_minutes || parseInt(form.duration_minutes) < 1)
      return setError('Please enter a duration of at least 1 minute.');

    if (!sessionId) return setError('Session not ready. Please refresh.');

    setSaving(true);
    const stop = startTask('log_activity');

    try {
      const res = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          activity_name: form.activity_name.trim(),
          category: form.category,
          stimulation_level: form.stimulation_level,
          duration_minutes: parseInt(form.duration_minutes),
          reflection_note: form.reflection_note.trim() || null,
        }),
      });

      stop(res.ok);

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }

      setForm(EMPTY_FORM);
      setSuccess(true);
      if (saveMode === 'again') {
        setTimeout(() => setSuccess(false), 2000);
      } else {
        setTimeout(() => { setSuccess(false); router.push('/'); }, 1500);
      }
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
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Log an Activity</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Record what you spent time doing. All fields except the reflection note are required.
          </p>
        </div>

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-5 py-3 mb-5 text-sm font-medium">
            Activity saved. Returning to dashboard…
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 space-y-5">

          <div>
            <label htmlFor="activity_name" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Activity name
            </label>
            <input
              id="activity_name"
              name="activity_name"
              type="text"
              value={form.activity_name}
              onChange={handleChange}
              placeholder="e.g. Watched YouTube, played a game, did laundry…"
              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-700 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-sm bg-white dark:bg-slate-700 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
            >
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Stimulation level</p>
            <div className="grid grid-cols-3 gap-3">
              {STIMULATION_LEVELS.map(({ value, label, desc, colour, selected }) => {
                const isSelected = form.stimulation_level === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStimulation(value)}
                    className={`border rounded-lg px-3 py-3 text-left text-sm transition-all cursor-pointer ${
                      isSelected ? selected : `${colour} hover:opacity-80`
                    }`}
                  >
                    <span className="font-semibold block">{label}</span>
                    <span className="text-xs opacity-75 leading-snug">{desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="duration_minutes" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Duration (minutes)
            </label>
            <input
              id="duration_minutes"
              name="duration_minutes"
              type="number"
              min="1"
              max="1440"
              value={form.duration_minutes}
              onChange={handleChange}
              placeholder="e.g. 30"
              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-700 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label htmlFor="reflection_note" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Reflection note{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="reflection_note"
              name="reflection_note"
              value={form.reflection_note}
              onChange={handleChange}
              placeholder="How did this feel? Anything to note?"
              rows={3}
              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-700 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none resize-none"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              onClick={() => setSaveMode('redirect')}
              disabled={saving}
              className="flex-1 bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving && saveMode === 'redirect' ? 'Saving…' : 'Save activity'}
            </button>
            <button
              type="submit"
              onClick={() => setSaveMode('again')}
              disabled={saving}
              className="flex-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving && saveMode === 'again' ? 'Saving…' : 'Save & log another'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
