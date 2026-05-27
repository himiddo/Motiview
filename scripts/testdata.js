const { DatabaseSync } = require('node:sqlite');
const { randomUUID } = require('crypto');
const path = require('path');

const DB_PATH = path.join(process.cwd(), 'data', 'motiview.db');

const SCENARIO_NAME = process.argv[2];
const VALID_SCENARIOS = [
  'high-drop', 'high-stable', 'low-stable',
  'low-sustained', 'trending-up', 'trending-down', 'before-after',
];

if (!SCENARIO_NAME || !VALID_SCENARIOS.includes(SCENARIO_NAME)) {
  console.error(`Usage: node scripts/testdata.js <scenario>\n`);
  console.error(`Available scenarios:\n${VALID_SCENARIOS.map((s) => `  ${s}`).join('\n')}`);
  process.exit(1);
}

function ago(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function insertActivity(db, sessionId, { name, category, stim, duration, id, hoursAgo }) {
  const actId = id || randomUUID();
  db.prepare(`
    INSERT INTO activity_logs
      (activity_id, session_id, activity_name, category, stimulation_level, duration_minutes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(actId, sessionId, name, category, stim, duration, ago(hoursAgo));
  return actId;
}

function insertMotivation(db, sessionId, { rating, context, hoursAgo, activityId }) {
  db.prepare(`
    INSERT INTO motivation_entries
      (motivation_id, session_id, rating, entry_context, related_activity_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(randomUUID(), sessionId, rating, context, activityId || null, ago(hoursAgo));
}

function scenarioHighDrop(db, sessionId) {
  insertActivity(db, sessionId, { name: 'Scrolled Instagram',  category: 'Social media',  stim: 'High', duration: 45,  hoursAgo: 96 });
  insertActivity(db, sessionId, { name: 'Watched YouTube',     category: 'Video content', stim: 'High', duration: 60,  hoursAgo: 72 });
  insertActivity(db, sessionId, { name: 'Gaming session',      category: 'Gaming',        stim: 'High', duration: 90,  hoursAgo: 48 });
  insertActivity(db, sessionId, { name: 'TikTok browsing',     category: 'Social media',  stim: 'High', duration: 30,  hoursAgo: 24 });
  insertActivity(db, sessionId, { name: 'Netflix episode',     category: 'Video content', stim: 'High', duration: 50,  hoursAgo: 4  });

  insertMotivation(db, sessionId, { rating: 8, context: 'Daily check-in', hoursAgo: 100 });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 76  });
  insertMotivation(db, sessionId, { rating: 5, context: 'Daily check-in', hoursAgo: 50  });
  insertMotivation(db, sessionId, { rating: 4, context: 'Daily check-in', hoursAgo: 26  });
  insertMotivation(db, sessionId, { rating: 3, context: 'Daily check-in', hoursAgo: 2   });
}

function scenarioHighStable(db, sessionId) {
  insertActivity(db, sessionId, { name: 'Online gaming',       category: 'Gaming',        stim: 'High', duration: 90,  hoursAgo: 72 });
  insertActivity(db, sessionId, { name: 'YouTube videos',      category: 'Video content', stim: 'High', duration: 60,  hoursAgo: 48 });
  insertActivity(db, sessionId, { name: 'Scrolled Twitter',    category: 'Social media',  stim: 'High', duration: 40,  hoursAgo: 36 });
  insertActivity(db, sessionId, { name: 'Streamed a show',     category: 'Video content', stim: 'High', duration: 50,  hoursAgo: 12 });
  insertActivity(db, sessionId, { name: 'Instagram reels',     category: 'Social media',  stim: 'High', duration: 30,  hoursAgo: 3  });

  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 80 });
  insertMotivation(db, sessionId, { rating: 8, context: 'Daily check-in', hoursAgo: 55 });
  insertMotivation(db, sessionId, { rating: 6, context: 'Daily check-in', hoursAgo: 40 });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 15 });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 1  });
}

function scenarioLowStable(db, sessionId) {
  insertActivity(db, sessionId, { name: 'Did the dishes',      category: 'Everyday task', stim: 'Low',    duration: 15, hoursAgo: 72 });
  insertActivity(db, sessionId, { name: 'Read a book',         category: 'Other',         stim: 'Low',    duration: 40, hoursAgo: 48 });
  insertActivity(db, sessionId, { name: 'Worked on project',   category: 'Productivity',  stim: 'Medium', duration: 60, hoursAgo: 36 });
  insertActivity(db, sessionId, { name: 'Tidied my room',      category: 'Everyday task', stim: 'Low',    duration: 20, hoursAgo: 12 });
  insertActivity(db, sessionId, { name: 'Studied for module',  category: 'Productivity',  stim: 'Medium', duration: 45, hoursAgo: 3  });

  insertMotivation(db, sessionId, { rating: 6, context: 'Daily check-in', hoursAgo: 80 });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 55 });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 40 });
  insertMotivation(db, sessionId, { rating: 6, context: 'Daily check-in', hoursAgo: 15 });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 1  });
}

function scenarioLowSustained(db, sessionId) {
  insertActivity(db, sessionId, { name: 'Scrolled Instagram',  category: 'Social media',  stim: 'High', duration: 30, hoursAgo: 72 });
  insertActivity(db, sessionId, { name: 'Watched YouTube',     category: 'Video content', stim: 'High', duration: 45, hoursAgo: 48 });
  insertActivity(db, sessionId, { name: 'Did laundry',         category: 'Everyday task', stim: 'Low',  duration: 20, hoursAgo: 36 });
  insertActivity(db, sessionId, { name: 'Gaming session',      category: 'Gaming',        stim: 'High', duration: 60, hoursAgo: 12 });
  insertActivity(db, sessionId, { name: 'Read some articles',  category: 'Other',         stim: 'Low',  duration: 25, hoursAgo: 2  });

  insertMotivation(db, sessionId, { rating: 3, context: 'Daily check-in', hoursAgo: 76 });
  insertMotivation(db, sessionId, { rating: 4, context: 'Daily check-in', hoursAgo: 52 });
  insertMotivation(db, sessionId, { rating: 2, context: 'Daily check-in', hoursAgo: 38 });
  insertMotivation(db, sessionId, { rating: 4, context: 'Daily check-in', hoursAgo: 14 });
  insertMotivation(db, sessionId, { rating: 3, context: 'Daily check-in', hoursAgo: 1  });
}

function scenarioTrendingUp(db, sessionId) {
  insertActivity(db, sessionId, { name: 'Watched Netflix',     category: 'Video content', stim: 'Medium', duration: 60, hoursAgo: 120 });
  insertActivity(db, sessionId, { name: 'Scrolled Reddit',     category: 'Social media',  stim: 'High',   duration: 30, hoursAgo: 96  });
  insertActivity(db, sessionId, { name: 'Worked on project',   category: 'Productivity',  stim: 'Medium', duration: 90, hoursAgo: 48  });
  insertActivity(db, sessionId, { name: 'Went for a walk',     category: 'Everyday task', stim: 'Low',    duration: 30, hoursAgo: 24  });
  insertActivity(db, sessionId, { name: 'Studied for module',  category: 'Productivity',  stim: 'Medium', duration: 60, hoursAgo: 4   });

  insertMotivation(db, sessionId, { rating: 3, context: 'Daily check-in', hoursAgo: 128 });
  insertMotivation(db, sessionId, { rating: 4, context: 'Daily check-in', hoursAgo: 104 });
  insertMotivation(db, sessionId, { rating: 3, context: 'Daily check-in', hoursAgo: 80  });
  insertMotivation(db, sessionId, { rating: 8, context: 'Daily check-in', hoursAgo: 28  });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 6   });
  insertMotivation(db, sessionId, { rating: 9, context: 'Daily check-in', hoursAgo: 1   });
}

function scenarioTrendingDown(db, sessionId) {
  insertActivity(db, sessionId, { name: 'Scrolled Twitter',    category: 'Social media',  stim: 'High', duration: 60,  hoursAgo: 120 });
  insertActivity(db, sessionId, { name: 'Watched streams',     category: 'Video content', stim: 'High', duration: 120, hoursAgo: 96  });
  insertActivity(db, sessionId, { name: 'Gaming session',      category: 'Gaming',        stim: 'High', duration: 90,  hoursAgo: 48  });
  insertActivity(db, sessionId, { name: 'YouTube browsing',    category: 'Video content', stim: 'Medium', duration: 45, hoursAgo: 24  });
  insertActivity(db, sessionId, { name: 'Reddit scrolling',    category: 'Social media',  stim: 'High', duration: 30,  hoursAgo: 4   });

  insertMotivation(db, sessionId, { rating: 8, context: 'Daily check-in', hoursAgo: 128 });
  insertMotivation(db, sessionId, { rating: 7, context: 'Daily check-in', hoursAgo: 104 });
  insertMotivation(db, sessionId, { rating: 8, context: 'Daily check-in', hoursAgo: 80  });
  insertMotivation(db, sessionId, { rating: 4, context: 'Daily check-in', hoursAgo: 28  });
  insertMotivation(db, sessionId, { rating: 3, context: 'Daily check-in', hoursAgo: 6   });
  insertMotivation(db, sessionId, { rating: 3, context: 'Daily check-in', hoursAgo: 1   });
}

function scenarioBeforeAfter(db, sessionId) {
  const act1 = insertActivity(db, sessionId, { name: 'Gaming session',     category: 'Gaming',       stim: 'High', duration: 120, hoursAgo: 52 });
  const act2 = insertActivity(db, sessionId, { name: 'Social media scroll',category: 'Social media', stim: 'High', duration: 60,  hoursAgo: 26 });
  insertActivity(db, sessionId,              { name: 'Went for a walk',    category: 'Everyday task',stim: 'Low',  duration: 30,  hoursAgo: 4  });

  insertMotivation(db, sessionId, { rating: 7, context: 'Before activity', hoursAgo: 54,  activityId: act1 });
  insertMotivation(db, sessionId, { rating: 3, context: 'After activity',  hoursAgo: 50,  activityId: act1 });
  insertMotivation(db, sessionId, { rating: 6, context: 'Before activity', hoursAgo: 28,  activityId: act2 });
  insertMotivation(db, sessionId, { rating: 2, context: 'After activity',  hoursAgo: 24,  activityId: act2 });
  insertMotivation(db, sessionId, { rating: 5, context: 'Daily check-in',  hoursAgo: 2   });
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

try { db.exec('ALTER TABLE motivation_entries ADD COLUMN note TEXT'); } catch (_) {}

const session = db.prepare(
  'SELECT session_id FROM anonymous_sessions ORDER BY created_at ASC LIMIT 1'
).get();

if (!session) {
  console.error('No session found. Open the app in a browser first to create one.');
  process.exit(1);
}

const { session_id } = session;

db.prepare('DELETE FROM activity_logs      WHERE session_id = ?').run(session_id);
db.prepare('DELETE FROM motivation_entries WHERE session_id = ?').run(session_id);
db.prepare('DELETE FROM feedback_records   WHERE session_id = ?').run(session_id);

const RUNNERS = {
  'high-drop':     scenarioHighDrop,
  'high-stable':   scenarioHighStable,
  'low-stable':    scenarioLowStable,
  'low-sustained': scenarioLowSustained,
  'trending-up':   scenarioTrendingUp,
  'trending-down': scenarioTrendingDown,
  'before-after':  scenarioBeforeAfter,
};

RUNNERS[SCENARIO_NAME](db, session_id);

const actCount = db.prepare('SELECT COUNT(*) AS n FROM activity_logs      WHERE session_id = ?').get(session_id).n;
const motCount = db.prepare('SELECT COUNT(*) AS n FROM motivation_entries WHERE session_id = ?').get(session_id).n;

const EXPECTED = {
  'high-drop':     'high_stim_dominant_low_motivation',
  'high-stable':   'high_stim_dominant_stable_motivation',
  'low-stable':    'low_med_stim_stable_motivation',
  'low-sustained': 'low_motivation_any_stim',
  'trending-up':   'motivation_trending_up',
  'trending-down': 'motivation_trending_down',
  'before-after':  'before_after_change',
};

console.log(`\nScenario "${SCENARIO_NAME}" loaded into session ${session_id.slice(0, 8)}…`);
console.log(`  Activities:  ${actCount}`);
console.log(`  Motivations: ${motCount}`);
console.log(`  Expected rule: ${EXPECTED[SCENARIO_NAME]}`);
console.log(`\nRefresh the app to see the updated feedback.\n`);
