## Overview

Motiview is a prototype web application that allows users to:
- Log daily activities with a category, stimulation level, duration, and optional reflection note
- Rate their motivation (1–10) as a daily check-in or before/after an activity
- View visual trend charts of motivation and activity patterns
- Receive neutral, rule-based reflective feedback based on their own logged data

---

## Prerequisites

- **Node.js** v22.5 or later — [nodejs.org](https://nodejs.org)  
  *(The database uses the built-in `node:sqlite` module — no native compilation or extra packages required)*
- **npm** v9 or later (bundled with Node.js)

---

## Setup Instructions

### 1. Install dependencies

Open a terminal in the project root  and run:

```bash
npm install
```

This installs Next.js, React, Tailwind CSS, Recharts, and better-sqlite3.

### 2. Start the development server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**

## Project Structure

```
motiview/
│
├── data/                        ← SQLite database file (auto-created)
│   └── motiview.db
│
├── lib/
│   ├── db.js                    ← SQLite singleton + schema initialisation
│   └── feedback.js              ← Rule reflective feedback engine
│
├── context/
│   └── SessionContext.js        ← React context for anonymous session ID
│
├── hooks/
│   ├── useSession.js            ← Creates/loads session from localStorage
│   └── useUsability.js          ← Records usability metrics anonymously
│
├── pages/
│   ├── _app.js                  ← Global app wrapper + session provider
│   ├── index.js                 ← Dashboard (summary cards + feedback)
│   ├── log-activity.js          ← Activity logging form
│   ├── motivation.js            ← Motivation check-in form
│   ├── trends.js                ← Charts + reflective feedback
│   └── history.js               ← Activity history table with filter
│
├── pages/api/
│   ├── session.js               ← Session CRUD
│   ├── activities/index.js      ← Activity log CRUD
│   ├── motivation/index.js      ← Motivation entry CRUD
│   ├── feedback/index.js        ← Feedback generation + storage
│   ├── usability/index.js       ← Usability metric recording
│   └── dashboard.js             ← Combined dashboard summary
│
├── components/
│   ├── Layout.js                ← Page wrapper with Navbar
│   ├── Navbar.js                ← Navigation bar
│   ├── StatCard.js              ← Summary metric card
│   ├── FeedbackPanel.js         ← Reflective feedback display
│   ├── ConsentBanner.js         ← First timer consent notice
│   └── charts/
│       ├── MotivationChart.js   ← Line chart: motivation over time
│       ├── CategoryChart.js     ← Bar chart: activities by category
│       └── StimulationChart.js  ← Pie chart: stimulation distribution
│
├── scripts/
│   └── seed.js                  ← Demo data
│
├── styles/
│   └── globals.css              ← Tailwind base + global overrides
│
├── package.json
├── next.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

