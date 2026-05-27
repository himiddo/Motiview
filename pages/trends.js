import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Layout from '../components/Layout';
import FeedbackPanel from '../components/FeedbackPanel';
import { useSessionContext } from '../context/SessionContext';
import { useUsability } from '../hooks/useUsability';
import { useDarkMode } from '../context/DarkModeContext';

const MotivationChart = dynamic(
  () => import('../components/charts/MotivationChart'),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const CategoryChart = dynamic(
  () => import('../components/charts/CategoryChart'),
  { ssr: false, loading: () => <ChartSkeleton /> }
);
const StimulationChart = dynamic(
  () => import('../components/charts/StimulationChart'),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

function ChartSkeleton() {
  return <div className="h-52 bg-slate-100 dark:bg-slate-700 animate-pulse rounded-lg" />;
}

function ChartCard({ title, children }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
      <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-4">{title}</h2>
      {children}
    </div>
  );
}

export default function Trends() {
  const { sessionId, loading: sessionLoading } = useSessionContext();
  const { trackEvent } = useUsability(sessionId);
  const { darkMode } = useDarkMode();

  const [motivations, setMotivations] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) return;

    trackEvent('page_opened_trends');

    Promise.all([
      fetch(`/api/motivation?session_id=${sessionId}`).then((r) => r.json()),
      fetch(`/api/dashboard?session_id=${sessionId}`).then((r) => r.json()),
      fetch(`/api/feedback?session_id=${sessionId}`).then((r) => r.json()),
    ])
      .then(([mot, dash, fb]) => {
        setMotivations(Array.isArray(mot) ? mot : []);
        setDashboard(dash);
        setFeedback(fb);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (sessionLoading || loading) {
    return (
      <Layout>
        <div className="space-y-6 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-64 bg-slate-200 rounded-xl" />
            <div className="h-64 bg-slate-200 rounded-xl" />
          </div>
        </div>
      </Layout>
    );
  }

  const hasData = motivations.length > 0 || dashboard?.activityCount > 0;

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Trends</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Visual summaries of your logged activity and motivation data.
        </p>
      </div>

      {!hasData && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400 text-sm">
          No data to display yet. Log some activities and motivation ratings first.
        </div>
      )}

      {hasData && (
        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-3">
              Reflective Feedback
            </h2>
            <FeedbackPanel
              feedback={feedback}
              secondaryFeedback={feedback?.secondary ?? null}
              loading={false}
            />
            {feedback?.generated_at && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 pl-1">
                Generated at {new Date(feedback.generated_at).toLocaleTimeString('en-GB')}, based on your current entries.
              </p>
            )}
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ChartCard title="Motivation over time">
              <MotivationChart data={motivations} darkMode={darkMode} />
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                Each point represents a saved motivation rating (1–10).
              </p>
            </ChartCard>

            <ChartCard title="Stimulation level distribution">
              <StimulationChart data={dashboard?.stimulationCounts} darkMode={darkMode} />
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                How activities were classified across Low, Medium, and High stimulation.
              </p>
            </ChartCard>
          </div>

          <ChartCard title="Activity by category">
            <CategoryChart data={dashboard?.categoryCounts} darkMode={darkMode} />
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
              Number of logged entries per activity category.
            </p>
          </ChartCard>
        </div>
      )}
    </Layout>
  );
}
