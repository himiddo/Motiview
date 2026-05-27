import { getDb } from '../../../lib/db';
import { randomUUID } from 'crypto';

export default function handler(req, res) {
  const db = getDb();

  if (req.method === 'GET') {
    const { session_id, category, limit = '100' } = req.query;
    if (!session_id) return res.status(400).json({ error: 'session_id required' });

    let sql = 'SELECT * FROM activity_logs WHERE session_id = ?';
    const params = [session_id];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY created_at DESC LIMIT ?';
    params.push(parseInt(limit, 10));

    return res.status(200).json(db.prepare(sql).all(...params));
  }

  if (req.method === 'POST') {
    const { session_id, activity_name, category, stimulation_level, duration_minutes, reflection_note } = req.body || {};

    if (!session_id || !activity_name || !category || !stimulation_level || !duration_minutes) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const cats = ['Social media', 'Gaming', 'Video content', 'Productivity', 'Everyday task', 'Other'];
    if (!cats.includes(category)) return res.status(400).json({ error: 'Invalid category' });

    if (!['Low', 'Medium', 'High'].includes(stimulation_level)) {
      return res.status(400).json({ error: 'Invalid stimulation level' });
    }

    const dur = parseInt(duration_minutes, 10);
    if (isNaN(dur) || dur < 1) return res.status(400).json({ error: 'Duration must be at least 1 minute' });

    const activity_id = randomUUID();
    const now = new Date().toISOString();

    db.prepare('INSERT INTO activity_logs (activity_id, session_id, activity_name, category, stimulation_level, duration_minutes, reflection_note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(activity_id, session_id, activity_name.trim(), category, stimulation_level, dur, reflection_note ? reflection_note.trim() : null, now);

    db.prepare('UPDATE anonymous_sessions SET last_active_at = ? WHERE session_id = ?').run(now, session_id);

    return res.status(201).json({ activity_id, created_at: now });
  }

  if (req.method === 'DELETE') {
    const { session_id, activity_id } = req.body || {};
    if (!session_id || !activity_id) return res.status(400).json({ error: 'Missing fields' });

    const existing = db.prepare('SELECT session_id FROM activity_logs WHERE activity_id = ?').get(activity_id);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    if (existing.session_id !== session_id) return res.status(403).json({ error: 'Forbidden' });

    db.prepare('DELETE FROM activity_logs WHERE activity_id = ?').run(activity_id);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
