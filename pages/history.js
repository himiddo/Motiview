import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useSessionContext } from '../context/SessionContext';
import { useUsability } from '../hooks/useUsability';

const FILTERS = ['All', 'Motivation', 'Social media', 'Gaming', 'Video content', 'Productivity', 'Everyday task', 'Other'];

const STIM_BADGE = {
  Low:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  Medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  High:   'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400',
};

function formatDate(iso) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function groupedTimeline(items) {
  const today = new Date().toDateString();
  const yd = new Date();
  yd.setDate(yd.getDate() - 1);
  const yesterday = yd.toDateString();

  const result = [];
  let lastLabel = null;
  for (const item of items) {
    const d = new Date(item.created_at).toDateString();
    let label;
    if (d === today) label = 'Today';
    else if (d === yesterday) label = 'Yesterday';
    else label = new Date(item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    if (label !== lastLabel) {
      result.push({ _type: 'separator', label, _key: `sep-${label}` });
      lastLabel = label;
    }
    result.push(item);
  }
  return result;
}

export default function History() {
  const { sessionId, loading: sessionLoading } = useSessionContext();
  const { trackEvent } = useUsability(sessionId);

  const [activities, setActivities] = useState([]);
  const [motivations, setMotivations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!sessionId) return;
    trackEvent('page_opened_history');
  }, [sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!sessionId) return;
    setLoading(true);

    Promise.all([
      fetch(`/api/activities?session_id=${sessionId}&limit=200`).then((r) => r.json()),
      fetch(`/api/motivation?session_id=${sessionId}&limit=200`).then((r) => r.json()),
    ])
      .then(([acts, mots]) => {
        setActivities(Array.isArray(acts) ? acts : []);
        setMotivations(Array.isArray(mots) ? mots : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sessionId]);

  async function handleDelete(item) {
    const isActivity = item._type === 'activity';
    const res = await fetch(isActivity ? '/api/activities' : '/api/motivation', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        isActivity
          ? { session_id: sessionId, activity_id: item.activity_id }
          : { session_id: sessionId, motivation_id: item.motivation_id }
      ),
    });
    if (res.ok) {
      if (isActivity) {
        setActivities((prev) => prev.filter((a) => a.activity_id !== item.activity_id));
      } else {
        setMotivations((prev) => prev.filter((m) => m.motivation_id !== item.motivation_id));
      }
      setDeletingId(null);
    }
  }

  const filteredActivities = (filter === 'All' || filter === 'Motivation')
    ? activities
    : activities.filter((a) => a.category === filter);

  const timeline =
    filter === 'Motivation'
      ? motivations.map((m) => ({ ...m, _type: 'motivation' })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      : filter === 'All'
      ? [
          ...activities.map((a) => ({ ...a, _type: 'activity' })),
          ...motivations.map((m) => ({ ...m, _type: 'motivation' })),
        ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      : filteredActivities.map((a) => ({ ...a, _type: 'activity' }));

  const activityCount = filter === 'Motivation' ? 0 : filteredActivities.length;

  if (sessionLoading) {
    return <Layout><div className="h-8 bg-slate-200 dark:bg-slate-700 animate-pulse rounded w-48" /></Layout>;
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">History</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          All your logged activities and motivation check-ins, most recent first.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : timeline.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-10 text-center text-slate-400 dark:text-slate-500 text-sm">
          {filter === 'All' ? 'No entries logged yet.' : filter === 'Motivation' ? 'No motivation entries logged yet.' : `No ${filter} entries found.`}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-700 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            <div className="col-span-4">Activity / Entry</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Stimulation</div>
            <div className="col-span-1 text-right">Duration</div>
            <div className="col-span-2 text-right">Time</div>
            <div className="col-span-1" />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {groupedTimeline(timeline).map((item) => {
              if (item._type === 'separator') {
                return (
                  <div key={item._key} className="px-5 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-700">
                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                      {item.label}
                    </span>
                  </div>
                );
              }

              if (item._type === 'motivation') {
                const isConfirmingMot = deletingId === item.motivation_id;
                const TrashIcon = () => (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                );
                return (
                  <div key={item.motivation_id} className="px-5 py-3 bg-slate-50/50 dark:bg-slate-800/40">
                    <div className="md:hidden flex items-center gap-3">
                      <span className="text-blue-400 dark:text-blue-500 text-sm shrink-0">◉</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Motivation</span>
                          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 rounded-full">{item.rating} / 10</span>
                          <span className="text-xs text-slate-400 dark:text-slate-500">{item.entry_context}</span>
                        </div>
                        {item.note && <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-1 border-l-2 border-slate-200 dark:border-slate-600 pl-2">{item.note}</p>}
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{new Date(item.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <div className="shrink-0">
                        {isConfirmingMot ? (
                          <div className="flex flex-col items-end gap-1">
                            <button onClick={() => handleDelete(item)} className="text-xs text-red-500 font-medium hover:underline">Confirm</button>
                            <button onClick={() => setDeletingId(null)} className="text-xs text-slate-400 hover:underline">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeletingId(item.motivation_id)} className="text-slate-300 dark:text-slate-600 hover:text-red-400 dark:hover:text-red-400 transition-colors" aria-label="Delete motivation entry">
                            <TrashIcon />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="hidden md:grid grid-cols-12 gap-4 items-center">
                      <div className="col-span-9 flex items-center gap-2 flex-wrap">
                        <span className="text-blue-400 dark:text-blue-500">◉</span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Motivation</span>
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 rounded-full">{item.rating} / 10</span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">{item.entry_context}</span>
                        {item.note && <span className="text-xs text-slate-500 dark:text-slate-400 italic border-l-2 border-slate-200 dark:border-slate-600 pl-2">{item.note}</span>}
                      </div>
                      <div className="col-span-2 text-right text-xs text-slate-400 dark:text-slate-500">
                        {formatDate(item.created_at)}
                      </div>
                      <div className="col-span-1 text-right">
                        {isConfirmingMot ? (
                          <div className="flex flex-col items-end gap-1">
                            <button onClick={() => handleDelete(item)} className="text-xs text-red-500 font-medium hover:underline">Confirm</button>
                            <button onClick={() => setDeletingId(null)} className="text-xs text-slate-400 hover:underline">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeletingId(item.motivation_id)} className="text-slate-300 dark:text-slate-600 hover:text-red-400 dark:hover:text-red-400 transition-colors" aria-label="Delete motivation entry">
                            <TrashIcon />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              const a = item;
              const isConfirming = deletingId === a.activity_id;
                const confirmDelete = () => handleDelete(a);

              return (
                <div key={a.activity_id} className="px-5 py-4">
                  <div className="md:hidden">
                    <div className="flex items-start justify-between mb-1">
                      <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">{a.activity_name}</p>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ml-2 shrink-0 ${STIM_BADGE[a.stimulation_level]}`}>
                        {a.stimulation_level}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {a.category} · {a.duration_minutes} min · {new Date(a.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {a.reflection_note && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-1.5 border-l-2 border-slate-200 dark:border-slate-600 pl-2">
                        {a.reflection_note}
                      </p>
                    )}
                    <div className="mt-2">
                      {isConfirming ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Delete this entry?</span>
                          <button onClick={confirmDelete} className="text-xs text-red-500 font-medium hover:underline">Yes, delete</button>
                          <button onClick={() => setDeletingId(null)} className="text-xs text-slate-400 hover:underline">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setDeletingId(a.activity_id)} className="text-xs text-slate-400 dark:text-slate-500 hover:text-red-400 transition-colors">
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="hidden md:grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-4">
                      <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">{a.activity_name}</p>
                      {a.reflection_note && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic mt-0.5 truncate">{a.reflection_note}</p>
                      )}
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                        {a.category}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STIM_BADGE[a.stimulation_level]}`}>
                        {a.stimulation_level}
                      </span>
                    </div>
                    <div className="col-span-1 text-right text-sm text-slate-600 dark:text-slate-300">
                      {a.duration_minutes}m
                    </div>
                    <div className="col-span-2 text-right text-xs text-slate-400 dark:text-slate-500">
                      {formatDate(a.created_at)}
                    </div>
                    <div className="col-span-1 text-right">
                      {isConfirming ? (
                        <div className="flex flex-col items-end gap-1">
                          <button onClick={() => handleDelete(a.activity_id)} className="text-xs text-red-500 font-medium hover:underline">Confirm</button>
                          <button onClick={() => setDeletingId(null)} className="text-xs text-slate-400 hover:underline">Cancel</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeletingId(a.activity_id)}
                          className="text-slate-300 dark:text-slate-600 hover:text-red-400 dark:hover:text-red-400 transition-colors"
                          aria-label="Delete activity"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}

                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
            {filter === 'Motivation'
              ? `${motivations.length} motivation ${motivations.length === 1 ? 'entry' : 'entries'}`
              : filter === 'All'
              ? `${activityCount} ${activityCount === 1 ? 'activity' : 'activities'}${motivations.length > 0 ? ` · ${motivations.length} motivation ${motivations.length === 1 ? 'entry' : 'entries'}` : ''}`
              : `${activityCount} ${activityCount === 1 ? 'activity' : 'activities'} in ${filter}`
            }
          </div>
        </div>
      )}
    </Layout>
  );
}
