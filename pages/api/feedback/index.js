import { getDb } from '../../../lib/db';
import { generateFeedbackPair } from '../../../lib/feedback';
import { randomUUID } from 'crypto';

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const { session_id } = req.query;
  if (!session_id) return res.status(400).json({ error: 'session_id required' });

  const db = getDb();

  const activities = db
    .prepare('SELECT * FROM activity_logs WHERE session_id = ? ORDER BY created_at ASC')
    .all(session_id);

  const motivations = db
    .prepare('SELECT * FROM motivation_entries WHERE session_id = ? ORDER BY created_at ASC')
    .all(session_id);

  const { primary, secondary } = generateFeedbackPair(activities, motivations);

  const now = new Date().toISOString();

  const lastRecord = db
    .prepare(
      `SELECT feedback_id, feedback_message, generated_at
       FROM feedback_records
       WHERE session_id = ?
       ORDER BY generated_at DESC
       LIMIT 1`
    )
    .get(session_id);

  let feedback_id;
  let generated_at;

  if (lastRecord && lastRecord.feedback_message === primary.message) {
    feedback_id = lastRecord.feedback_id;
    generated_at = lastRecord.generated_at;
  } else {
    feedback_id = randomUUID();
    generated_at = now;
    db.prepare(`
      INSERT INTO feedback_records
        (feedback_id, session_id, feedback_type, feedback_message, generated_from, generated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(feedback_id, session_id, primary.type, primary.message, primary.generatedFrom, generated_at);
  }

  return res.status(200).json({
    feedback_id,
    type: primary.type,
    message: primary.message,
    generatedFrom: primary.generatedFrom,
    generated_at,
    secondary: secondary ?? null,
  });
}
