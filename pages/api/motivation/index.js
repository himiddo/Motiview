import { getDb } from '../../../lib/db';
import { randomUUID } from 'crypto';

const VALID_CONTEXTS = ['Daily check-in', 'Before activity', 'After activity'];

export default function handler(req, res) {
  const db = getDb();

  if (req.method === 'GET') {
    const { session_id, limit } = req.query;
    if (!session_id) return res.status(400).json({ error: 'session_id required' });
    const rows = db.prepare('SELECT * FROM motivation_entries WHERE session_id = ? ORDER BY created_at ASC LIMIT ?')
      .all(session_id, parseInt(limit || '200', 10));
    return res.status(200).json(rows);
  }

  if (req.method === 'POST') {
    const body = req.body || {};
    const { session_id, rating, entry_context: ctx, note, related_activity_id: rid } = body;

    if (!session_id || !ctx || rating == null) {
      return res.status(400).json({ error: 'Required fields missing' });
    }
    if (!VALID_CONTEXTS.includes(ctx)) {
      return res.status(400).json({ error: 'Invalid context' });
    }
    const r = Number(rating);
    if (!Number.isInteger(r) || r < 1 || r > 10) {
      return res.status(400).json({ error: 'Rating must be 1–10' });
    }

    const id = randomUUID();
    const ts = new Date().toISOString();

    try {
      db.prepare('INSERT INTO motivation_entries (motivation_id, session_id, rating, entry_context, note, related_activity_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(id, session_id, r, ctx, note ? note.trim() : null, rid || null, ts);
      db.prepare('UPDATE anonymous_sessions SET last_active_at = ? WHERE session_id = ?').run(ts, session_id);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to save entry' });
    }

    return res.status(201).json({ motivation_id: id, created_at: ts });
  }

  if (req.method === 'DELETE') {
    const { session_id, motivation_id } = req.body || {};
    if (!session_id || !motivation_id) return res.status(400).json({ error: 'Missing fields' });

    const row = db.prepare('SELECT session_id FROM motivation_entries WHERE motivation_id = ?').get(motivation_id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    if (row.session_id !== session_id) return res.status(403).json({ error: 'Forbidden' });

    db.prepare('DELETE FROM motivation_entries WHERE motivation_id = ?').run(motivation_id);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
