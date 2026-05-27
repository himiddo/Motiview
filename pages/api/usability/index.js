import { getDb } from '../../../lib/db';
import { randomUUID } from 'crypto';

export default function handler(req, res) {
  const db = getDb();

  if (req.method === 'GET') {
    const { session_id } = req.query;
    if (!session_id) return res.status(400).json({ error: 'session_id required' });
    const rows = db.prepare('SELECT * FROM usability_metrics WHERE session_id = ? ORDER BY recorded_at DESC').all(session_id);
    return res.status(200).json(rows);
  }

  if (req.method === 'POST') {
    const { session_id, task_name, completion_time_seconds, completed = false, interaction_count = 1, delay_observed = false } = req.body || {};
    if (!session_id || !task_name) {
      return res.status(400).json({ error: 'session_id and task_name required' });
    }
    const mid = randomUUID();
    const ts = new Date().toISOString();
    db.prepare('INSERT INTO usability_metrics (metric_id, session_id, task_name, completion_time_seconds, completed, interaction_count, delay_observed, recorded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(mid, session_id, task_name, completion_time_seconds ?? null, completed ? 1 : 0, interaction_count, delay_observed ? 1 : 0, ts);
    return res.status(201).json({ metric_id: mid, recorded_at: ts });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
