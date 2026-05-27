import { useState, useEffect } from 'react';
import Head from 'next/head';

function StatPill({ label, value }) {
  return (
    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 rounded-full px-2.5 py-0.5 text-xs font-medium">
      {label}: <span className="font-semibold">{value ?? 'n/a'}</span>
    </span>
  );
}

function SessionRow({ session, index }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-white hover:bg-slate-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-semibold text-slate-700">Session {index + 1}</span>
          <StatPill label="Activities" value={session.activity_count} />
          <StatPill label="Motivations" value={session.motivation_count} />
          {session.avg_motivation !== null && (
            <StatPill label="Avg motivation" value={`${session.avg_motivation} / 10`} />
          )}
          {session.linked_before_after_pairs > 0 && (
            <StatPill label="Before/after pairs" value={session.linked_before_after_pairs} />
          )}
        </div>
        <span className="text-slate-400 text-xs ml-4 shrink-0">
          {open ? '▲ collapse' : '▼ expand'}
        </span>
      </button>

      {open && (
        <div className="border-t border-slate-100 px-5 py-4 space-y-4 bg-slate-50 text-sm">
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
            <div><span className="font-medium">Session ID:</span> {session.session_id}</div>
            <div><span className="font-medium">Created:</span> {new Date(session.created_at).toLocaleString('en-GB')}</div>
            <div><span className="font-medium">Last active:</span> {new Date(session.last_active_at).toLocaleString('en-GB')}</div>
            <div><span className="font-medium">Consent:</span> {session.consent_confirmed ? 'Yes' : 'No'}</div>
            <div><span className="font-medium">Last feedback rule:</span> {session.last_feedback_rule ?? 'none'}</div>
          </div>

          <div className="flex gap-2 flex-wrap text-xs">
            <span className="font-medium text-slate-600">Stimulation:</span>
            <StatPill label="Low" value={session.stimulation_counts.Low} />
            <StatPill label="Medium" value={session.stimulation_counts.Medium} />
            <StatPill label="High" value={session.stimulation_counts.High} />
          </div>

          {Object.keys(session.category_counts).length > 0 && (
            <div className="flex gap-2 flex-wrap text-xs">
              <span className="font-medium text-slate-600">Categories:</span>
              {Object.entries(session.category_counts)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, n]) => (
                  <StatPill key={cat} label={cat} value={n} />
                ))}
            </div>
          )}

          {session.motivations.length > 0 && (
            <div>
              <p className="font-medium text-slate-600 text-xs mb-1">Motivation entries</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-left text-slate-400 border-b border-slate-200">
                      <th className="pb-1 pr-3">Rating</th>
                      <th className="pb-1 pr-3">Context</th>
                      <th className="pb-1 pr-3">Note</th>
                      <th className="pb-1 pr-3">Linked activity</th>
                      <th className="pb-1">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {session.motivations.map((m) => (
                      <tr key={m.motivation_id} className="border-b border-slate-100 text-slate-600">
                        <td className="py-1 pr-3 font-semibold">{m.rating}</td>
                        <td className="py-1 pr-3">{m.entry_context}</td>
                        <td className="py-1 pr-3 italic text-slate-400">{m.note || 'none'}</td>
                        <td className="py-1 pr-3 text-slate-400">{m.related_activity_id ? 'Yes' : 'No'}</td>
                        <td className="py-1">{new Date(m.created_at).toLocaleString('en-GB')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {session.activities.length > 0 && (
            <div>
              <p className="font-medium text-slate-600 text-xs mb-1">Activity entries</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-left text-slate-400 border-b border-slate-200">
                      <th className="pb-1 pr-3">Activity</th>
                      <th className="pb-1 pr-3">Category</th>
                      <th className="pb-1 pr-3">Stimulation</th>
                      <th className="pb-1 pr-3">Duration</th>
                      <th className="pb-1">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {session.activities.map((a) => (
                      <tr key={a.activity_id} className="border-b border-slate-100 text-slate-600">
                        <td className="py-1 pr-3">{a.activity_name}</td>
                        <td className="py-1 pr-3">{a.category}</td>
                        <td className="py-1 pr-3">{a.stimulation_level}</td>
                        <td className="py-1 pr-3">{a.duration_minutes} min</td>
                        <td className="py-1">{new Date(a.created_at).toLocaleString('en-GB')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {session.usability_events.length > 0 && (
            <div>
              <p className="font-medium text-slate-600 text-xs mb-1">Usability events</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="text-left text-slate-400 border-b border-slate-200">
                      <th className="pb-1 pr-3">Task</th>
                      <th className="pb-1 pr-3">Completed</th>
                      <th className="pb-1 pr-3">Time (s)</th>
                      <th className="pb-1">Recorded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {session.usability_events.map((u) => (
                      <tr key={u.metric_id} className="border-b border-slate-100 text-slate-600">
                        <td className="py-1 pr-3">{u.task_name}</td>
                        <td className="py-1 pr-3">{u.completed ? 'Yes' : 'No'}</td>
                        <td className="py-1 pr-3">{u.completion_time_seconds ?? 'n/a'}</td>
                        <td className="py-1">{new Date(u.recorded_at).toLocaleString('en-GB')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ExportPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/export')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => { setError('Failed to load export data.'); setLoading(false); });
  }, []);

  function downloadJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `motiview-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Head><title>Motiview | Data Export</title></Head>
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Data Export</h1>
              <p className="text-slate-500 text-sm mt-1">
                All anonymous session data collected during the study.
                {data && (
                  <span className="ml-2 text-slate-400">
                    Exported at {new Date(data.exported_at).toLocaleString('en-GB')}
                  </span>
                )}
              </p>
            </div>
            {data && (
              <button
                onClick={downloadJson}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Download JSON
              </button>
            )}
          </div>

          {loading && (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-white border border-slate-200 rounded-xl animate-pulse" />
              ))}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">
              {error}
            </div>
          )}

          {data && !loading && (
            <>
              <div className="flex gap-3 mb-4 flex-wrap">
                <StatPill label="Total sessions" value={data.session_count} />
                <StatPill
                  label="Total activities"
                  value={data.sessions.reduce((s, sess) => s + sess.activity_count, 0)}
                />
                <StatPill
                  label="Total motivations"
                  value={data.sessions.reduce((s, sess) => s + sess.motivation_count, 0)}
                />
              </div>

              {data.session_count === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
                  No sessions recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.sessions.map((session, i) => (
                    <SessionRow key={session.session_id} session={session} index={i} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
