const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'motiview.db');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS anonymous_sessions (
    session_id TEXT PRIMARY KEY, created_at TEXT NOT NULL, last_active_at TEXT NOT NULL,
    consent_confirmed INTEGER NOT NULL DEFAULT 0, session_source TEXT NOT NULL DEFAULT 'web'
  );
  CREATE TABLE IF NOT EXISTS activity_logs (
    activity_id TEXT PRIMARY KEY, session_id TEXT NOT NULL, activity_name TEXT NOT NULL,
    category TEXT NOT NULL, stimulation_level TEXT NOT NULL, duration_minutes INTEGER NOT NULL,
    reflection_note TEXT, created_at TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
  );
  CREATE TABLE IF NOT EXISTS motivation_entries (
    motivation_id TEXT PRIMARY KEY, session_id TEXT NOT NULL, rating INTEGER NOT NULL,
    entry_context TEXT NOT NULL, note TEXT, related_activity_id TEXT, created_at TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
  );
  CREATE TABLE IF NOT EXISTS feedback_records (
    feedback_id TEXT PRIMARY KEY, session_id TEXT NOT NULL, feedback_type TEXT NOT NULL,
    feedback_message TEXT NOT NULL, generated_from TEXT NOT NULL, generated_at TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
  );
  CREATE TABLE IF NOT EXISTS usability_metrics (
    metric_id TEXT PRIMARY KEY, session_id TEXT NOT NULL, task_name TEXT NOT NULL,
    completion_time_seconds INTEGER, completed INTEGER NOT NULL DEFAULT 0,
    interaction_count INTEGER NOT NULL DEFAULT 0, delay_observed INTEGER NOT NULL DEFAULT 0,
    recorded_at TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES anonymous_sessions(session_id)
  );
`);

const SESSION_ID = randomUUID();
const now = new Date();

function daysAgo(n) {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

db.prepare(`
  INSERT INTO anonymous_sessions (session_id, created_at, last_active_at, consent_confirmed, session_source)
  VALUES (?, ?, ?, 1, 'seed')
`).run(SESSION_ID, daysAgo(14), now.toISOString());

const activities = [
  { name: 'Scrolled Instagram', cat: 'Social media',  stim: 'High',   dur: 45,  note: 'Lost track of time', days: 14 },
  { name: 'Played FIFA',        cat: 'Gaming',        stim: 'High',   dur: 90,  note: null,                 days: 13 },
  { name: 'Watched Netflix',    cat: 'Video content', stim: 'Medium', dur: 60,  note: 'Relaxing episode',   days: 12 },
  { name: 'Did the laundry',    cat: 'Everyday task', stim: 'Low',    dur: 30,  note: null,                 days: 12 },
  { name: 'Browsed TikTok',     cat: 'Social media',  stim: 'High',   dur: 75,  note: 'Very fast paced',   days: 11 },
  { name: 'Read a book',        cat: 'Everyday task', stim: 'Low',    dur: 40,  note: 'Felt calm after',   days: 10 },
  { name: 'Watched YouTube',    cat: 'Video content', stim: 'Medium', dur: 50,  note: null,                 days: 9  },
  { name: 'Coded a project',    cat: 'Productivity',  stim: 'Medium', dur: 120, note: 'Got a lot done',    days: 8  },
  { name: 'Played Minecraft',   cat: 'Gaming',        stim: 'High',   dur: 100, note: null,                 days: 7  },
  { name: 'Checked Twitter',    cat: 'Social media',  stim: 'High',   dur: 35,  note: null,                 days: 6  },
  { name: 'Went for a walk',    cat: 'Everyday task', stim: 'Low',    dur: 45,  note: 'Felt refreshed',    days: 5  },
  { name: 'Studied for exam',   cat: 'Productivity',  stim: 'Medium', dur: 90,  note: 'Steady focus',      days: 3  },
];

const insertActivity = db.prepare(`
  INSERT INTO activity_logs
    (activity_id, session_id, activity_name, category, stimulation_level, duration_minutes, reflection_note, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

activities.forEach((a) => {
  insertActivity.run(randomUUID(), SESSION_ID, a.name, a.cat, a.stim, a.dur, a.note, daysAgo(a.days));
});

const motivationEntries = [
  { rating: 4, ctx: 'Daily check-in',  days: 14 },
  { rating: 5, ctx: 'After activity',  days: 13 },
  { rating: 4, ctx: 'Daily check-in',  days: 12 },
  { rating: 6, ctx: 'Daily check-in',  days: 11 },
  { rating: 7, ctx: 'After activity',  days: 10 },
  { rating: 7, ctx: 'Daily check-in',  days: 9  },
  { rating: 8, ctx: 'After activity',  days: 8  },
  { rating: 5, ctx: 'Before activity', days: 7  },
  { rating: 6, ctx: 'Daily check-in',  days: 5  },
  { rating: 7, ctx: 'After activity',  days: 3  },
];

const insertMotivation = db.prepare(`
  INSERT INTO motivation_entries (motivation_id, session_id, rating, entry_context, note, related_activity_id, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

motivationEntries.forEach((m) => {
  insertMotivation.run(randomUUID(), SESSION_ID, m.rating, m.ctx, null, null, daysAgo(m.days));
});

console.log('\n✓ Seed complete.');
console.log(`  Session ID : ${SESSION_ID}`);
console.log(`  Activities : ${activities.length}`);
console.log(`  Motivation : ${motivationEntries.length}\n`);
console.log('To use this session in the browser:');
console.log('  1. Open http://localhost:3000');
console.log('  2. Open DevTools → Application → Local Storage → http://localhost:3000');
console.log(`  3. Set key "mw_session_id" to: ${SESSION_ID}`);
console.log('  4. Set key "mw_consent" to: true');
console.log('  5. Refresh the page.\n');
