import { getDb } from '../../lib/db';
import { randomUUID } from 'crypto';

export default function handler(req, res) {
  const db = getDb();

  if (req.method === 'POST') {
    const { session_source = 'web' } = req.body || {};
    const session_id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO anonymous_sessions (session_id, created_at, last_active_at, consent_confirmed, session_source)
      VALUES (?, ?, ?, 0, ?)
    `).run(session_id, now, now, session_source);

    return res.status(201).json({ session_id, created_at: now });
  }

  if (req.method === 'PATCH') {
    const { session_id } = req.body || {};
    if (!session_id) return res.status(400).json({ error: 'session_id required' });

    db.prepare(
      'UPDATE anonymous_sessions SET last_active_at = ? WHERE session_id = ?'
    ).run(new Date().toISOString(), session_id);

    return res.status(200).json({ ok: true });
  }

  if (req.method === 'PUT') {
    const { session_id } = req.body || {};
    if (!session_id) return res.status(400).json({ error: 'session_id required' });

    db.prepare(
      'UPDATE anonymous_sessions SET consent_confirmed = 1 WHERE session_id = ?'
    ).run(session_id);

    return res.status(200).json({ ok: true });
  }

  if (req.method === 'GET') {
    const { session_id } = req.query;
    if (!session_id) return res.status(400).json({ error: 'session_id required' });

    const session = db
      .prepare('SELECT * FROM anonymous_sessions WHERE session_id = ?')
      .get(session_id);

    if (!session) return res.status(404).json({ error: 'Session not found' });
    return res.status(200).json(session);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
