import { getDb } from '../../lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const db = getDb();

  const sessions = db
    .prepare('SELECT * FROM anonymous_sessions ORDER BY created_at ASC')
    .all();

  const result = sessions.map((s) => {
    const activities = db
      .prepare('SELECT * FROM activity_logs WHERE session_id = ? ORDER BY created_at ASC')
      .all(s.session_id);

    const motivations = db
      .prepare('SELECT * FROM motivation_entries WHERE session_id = ? ORDER BY created_at ASC')
      .all(s.session_id);

    const feedback = db
      .prepare('SELECT * FROM feedback_records WHERE session_id = ? ORDER BY generated_at ASC')
      .all(s.session_id);

    const usability = db
      .prepare('SELECT * FROM usability_metrics WHERE session_id = ? ORDER BY recorded_at ASC')
      .all(s.session_id);

    const avgMotivation = motivations.length
      ? Math.round((motivations.reduce((s, m) => s + m.rating, 0) / motivations.length) * 10) / 10
      : null;

    const stimCounts = { Low: 0, Medium: 0, High: 0 };
    const catCounts = {};
    activities.forEach((a) => {
      stimCounts[a.stimulation_level] = (stimCounts[a.stimulation_level] || 0) + 1;
      catCounts[a.category] = (catCounts[a.category] || 0) + 1;
    });

    const linkedPairs = (() => {
      const groups = {};
      motivations.filter((m) => m.related_activity_id).forEach((m) => {
        if (!groups[m.related_activity_id]) groups[m.related_activity_id] = [];
        groups[m.related_activity_id].push(m);
      });
      return Object.values(groups).filter((g) => {
        const before = g.find((m) => m.entry_context === 'Before activity');
        const after  = g.find((m) => m.entry_context === 'After activity');
        return before && after;
      }).length;
    })();

    return {
      session_id:        s.session_id,
      created_at:        s.created_at,
      last_active_at:    s.last_active_at,
      consent_confirmed: s.consent_confirmed === 1,
      activity_count:    activities.length,
      motivation_count:  motivations.length,
      avg_motivation:    avgMotivation,
      stimulation_counts: stimCounts,
      category_counts:   catCounts,
      linked_before_after_pairs: linkedPairs,
      feedback_count:    feedback.length,
      last_feedback_rule: feedback.length ? feedback[feedback.length - 1].generated_from : null,
      usability_events:  usability,
      activities,
      motivations,
    };
  });

  return res.status(200).json({
    exported_at:   new Date().toISOString(),
    session_count: sessions.length,
    sessions:      result,
  });
}
