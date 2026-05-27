import { getDb } from '../../lib/db';
import { generateFeedbackPair } from '../../lib/feedback';

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const { session_id } = req.query;
  if (!session_id) return res.status(400).json({ error: 'session_id required' });

  const db = getDb();

  const activities = db.prepare('SELECT * FROM activity_logs WHERE session_id = ? ORDER BY created_at ASC').all(session_id);
  const motivations = db.prepare('SELECT * FROM motivation_entries WHERE session_id = ? ORDER BY created_at ASC').all(session_id);

  const latestMotivation = motivations.length ? motivations[motivations.length - 1].rating : null;
  const avgMotivation = motivations.length
    ? Math.round((motivations.reduce((s, m) => s + m.rating, 0) / motivations.length) * 10) / 10
    : null;

  const stimulationCounts = { Low: 0, Medium: 0, High: 0 };
  const categoryCounts = {};
  for (const a of activities) {
    if (a.stimulation_level in stimulationCounts) stimulationCounts[a.stimulation_level]++;
    categoryCounts[a.category] = (categoryCounts[a.category] || 0) + 1;
  }

  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const recentActivities = activities.slice().reverse().slice(0, 5);

  const lastActivityAt = activities.length ? activities[activities.length - 1].created_at : null;
  const lastMotivationAt = motivations.length ? motivations[motivations.length - 1].created_at : null;
  const lastEntryAt = [lastActivityAt, lastMotivationAt].filter(Boolean).sort().pop() ?? null;

  const { primary: feedback, secondary: feedbackSecondary } = generateFeedbackPair(activities, motivations);

  const fbRecord = db.prepare('SELECT generated_at FROM feedback_records WHERE session_id = ? ORDER BY generated_at DESC LIMIT 1').get(session_id);

  return res.status(200).json({
    activityCount: activities.length,
    motivationCount: motivations.length,
    latestMotivation,
    avgMotivation,
    stimulationCounts,
    categoryCounts,
    topCategory,
    recentActivities,
    lastEntryAt,
    feedback,
    feedbackSecondary,
    feedbackGeneratedAt: fbRecord?.generated_at ?? null,
  });
}
