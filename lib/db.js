const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'motiview.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let _db = null;

function getDb() {
  if (_db) return _db;

  _db = new DatabaseSync(DB_PATH);

  _db.exec('PRAGMA journal_mode = WAL');
  _db.exec('PRAGMA foreign_keys = ON');

  initSchema(_db);
  return _db;
}

function initSchema(db) {
  const migrations = [
    'ALTER TABLE motivation_entries ADD COLUMN note TEXT',
  ];
  for (const sql of migrations) {
    try { db.exec(sql); } catch (_) {} // eslint-disable-line no-empty
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS anonymous_sessions (
      session_id        TEXT PRIMARY KEY,
      created_at        TEXT NOT NULL,
      last_active_at    TEXT NOT NULL,
      consent_confirmed INTEGER NOT NULL DEFAULT 0,
      session_source    TEXT NOT NULL DEFAULT 'web'
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      activity_id       TEXT PRIMARY KEY,
      session_id        TEXT NOT NULL,
      activity_name     TEXT NOT NULL,
      category          TEXT NOT NULL,
      stimulation_level TEXT NOT NULL,
      duration_minutes  INTEGER NOT NULL,
      reflection_note   TEXT,
      created_at        TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
    );

    CREATE TABLE IF NOT EXISTS motivation_entries (
      motivation_id       TEXT PRIMARY KEY,
      session_id          TEXT NOT NULL,
      rating              INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 10),
      entry_context       TEXT NOT NULL,
      note                TEXT,
      related_activity_id TEXT,
      created_at          TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
    );

    CREATE TABLE IF NOT EXISTS feedback_records (
      feedback_id      TEXT PRIMARY KEY,
      session_id       TEXT NOT NULL,
      feedback_type    TEXT NOT NULL,
      feedback_message TEXT NOT NULL,
      generated_from   TEXT NOT NULL,
      generated_at     TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
    );

    CREATE TABLE IF NOT EXISTS usability_metrics (
      metric_id               TEXT PRIMARY KEY,
      session_id              TEXT NOT NULL,
      task_name               TEXT NOT NULL,
      completion_time_seconds INTEGER,
      completed               INTEGER NOT NULL DEFAULT 0,
      interaction_count       INTEGER NOT NULL DEFAULT 0,
      delay_observed          INTEGER NOT NULL DEFAULT 0,
      recorded_at             TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
    );
  `);
}

module.exports = { getDb };
