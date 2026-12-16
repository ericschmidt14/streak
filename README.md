# streak

> **streak** _noun_ – something that happens or is done over a period of time without a break.

A minimal, dark-only web app for tracking a daily running streak. Log one run per day, rate its effort, and watch the streak grow.

## Features

- **Daily log** – one tap on "Log run" records today's run; tap any past day to add, edit or delete a run.
- **Effort levels** – Easy, Moderate or Hard, shown as dot size throughout the app.
- **Streaks** – current and longest streak, plus how many days are left to beat your record.
- **Three views** – a year grid, a monthly calendar and a statistics view. The last-used view is remembered.
- **Statistics** – per selected year:
  - **Year-over-year pace** – cumulative runs compared with the previous year; hover, press or use the arrow keys to see both totals for any day.
  - **Weekday rhythm** – how often you run on each weekday, with your strongest day highlighted.
  - **Effort mix** and **monthly effort**.
- **Milestones** – all-time goals for total runs, longest streak, perfect weeks and perfect months (a run on every day of a finished week or month). Newly reached milestones show up as a chip on the home screen for a week.
- **Profile** – a separate page (`/profile`) with all-time stats (run rate, runs per week, active years), your milestones and account settings.
- **Accounts** – email/password sign-up via Supabase; runs are stored per user.
- **Installable** – ships a web app manifest and icons, so it can be added to the home screen as a PWA.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19 and TypeScript
- [Mantine 9](https://mantine.dev) components and [Tailwind CSS 4](https://tailwindcss.com) utilities
- [Supabase](https://supabase.com) for authentication and storage
- [Day.js](https://day.js.org) for date handling

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- A Supabase project

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

Both values are in your Supabase dashboard under **Project Settings → API**.

### 3. Set up the database

The app reads and writes a table named `Streak`. In the Supabase SQL editor:

```sql
create table public."Streak" (
  user_id uuid not null references auth.users (id) on delete cascade,
  date    date not null,
  effort  smallint not null check (effort in (1, 3, 5)),
  primary key (user_id, date)
);

-- The anon key is used in the browser, so restrict every row to its owner.
alter table public."Streak" enable row level security;

create policy "Users manage their own runs"
  on public."Streak"
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

Effort is stored as `1` (Easy), `3` (Moderate) or `5` (Hard).

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and create an account.

## Scripts

| Command         | Description                                                            |
| --------------- | ---------------------------------------------------------------------- |
| `npm run dev`   | Start the development server                                           |
| `npm run build` | Generate `favicon.ico` from `public/logo.svg` and build for production |
| `npm run start` | Serve the production build                                             |
| `npm run lint`  | Run ESLint                                                             |

## Project structure

```text
src/
├── app/          # Routes (/ and /profile), root layout and global styles
├── components/   # UI components (dock, sheets, year grid, stats, …)
├── context/      # StreakContext: auth, runs and derived streak data
└── lib/          # Theme, config, types, static data, streak and milestone calculations
```

## Design

The app uses a single accent color (orange, `--color-accent` in `src/app/globals.css`); everything else is neutral. Changing that variable and the `accent` palette in `src/lib/theme.ts` re-themes the whole app.

In the grid and calendar, dot **size** shows effort and dot **style** shows streak membership:

- solid orange: current streak
- orange ring: longest streak
- solid orange with a ring: both

Icons always use opaque colors (the `text-fg-*` classes), because semi-transparent strokes look darker where they overlap.
