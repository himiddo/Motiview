import { useState, useEffect } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import FeedbackPanel from '../components/FeedbackPanel';
import { useSessionContext } from '../context/SessionContext';
import { useUsability } from '../hooks/useUsability';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

const STIM_BADGE = {
  Low:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  Medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  High:   'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400',
};

export default function Dashboard() {
  const { sessionId, loading: sessionLoading } = useSessionContext();
  const { trackEvent } = useUsability(sessionId);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) return;

    trackEvent('page_opened_dashboard');

    fetch(`/api/dashboard?session_id=${sessionId}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (sessionLoading || loading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-64" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 rounded-xl" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  const hasData = data && (data.activityCount > 0 || data.motivationCount > 0);

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Your personal wellbeing overview.
          {data?.lastEntryAt && (
            <span className="ml-2 text-slate-400 dark:text-slate-500">· Last entry {timeAgo(data.lastEntryAt)}</span>
          )}
        </p>
      </div>

      {!hasData && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-10 text-center mb-6">
          <p className="text-slate-500 dark:text-slate-400 mb-4">
            No entries yet. Start by logging an activity or recording a motivation rating.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/log-activity"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Log an activity
            </Link>
            <Link
              href="/motivation"
              className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
            >
              Rate motivation
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Latest motivation"
          value={data?.latestMotivation ? `${data.latestMotivation} / 10` : null}
          accent="text-blue-600"
        />
        <StatCard
          label="Average motivation"
          value={data?.avgMotivation ? `${data.avgMotivation} / 10` : null}
          sub={data?.motivationCount ? `from ${data.motivationCount} ratings` : undefined}
        />
        <StatCard
          label="Activities logged"
          value={data?.activityCount ?? 0}
        />
        <StatCard
          label="Top category"
          value={data?.topCategory ?? null}
          accent="text-violet-600"
        />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Low stimulation"
          value={data?.stimulationCounts?.Low ?? 0}
          sub="activities"
          accent="text-emerald-600"
        />
        <StatCard
          label="Medium stimulation"
          value={data?.stimulationCounts?.Medium ?? 0}
          sub="activities"
          accent="text-blue-600"
        />
        <StatCard
          label="High stimulation"
          value={data?.stimulationCounts?.High ?? 0}
          sub="activities"
          accent="text-violet-600"
        />
      </div>

      <section className="mb-6">
        <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-3">
          Reflective Feedback
        </h2>
        <FeedbackPanel feedback={data?.feedback} secondaryFeedback={data?.feedbackSecondary} loading={false} />
        {data?.feedbackGeneratedAt && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 pl-1">
            Based on your entries up to {new Date(data.feedbackGeneratedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · {new Date(data.feedbackGeneratedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
          </p>
        )}
      </section>

      {data?.recentActivities?.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
              Recent Activities
            </h2>
            <Link href="/history" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
              View all →
            </Link>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700 shadow-sm overflow-hidden">
            {data.recentActivities.map((a) => (
              <div key={a.activity_id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{a.activity_name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{a.category} · {a.duration_minutes} min · {formatDate(a.created_at)}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STIM_BADGE[a.stimulation_level]}`}>
                  {a.stimulation_level}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex gap-3 mt-8">
        <Link
          href="/log-activity"
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Log activity
        </Link>
        <Link
          href="/motivation"
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          Rate motivation
        </Link>
        <Link
          href="/trends"
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          View trends
        </Link>
      </div>
    </Layout>
  );
}
