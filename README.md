# Mission 2027

A multi-page habit tracker that runs entirely in the browser. No account, no server, no build step.

## Features

- **Dashboard:** countdown, today's habits, streaks, XP and levels, weekly chart, mood, consistency map
- **Habits:** done/not-done or count targets, chosen weekdays, categories, templates, search, archive, rest days
- **Calendar:** fill in or correct past days
- **Analytics:** 7, 30 and 90 day completion rates, weekday and category charts, weekly review, leaderboard
- **Focus:** Pomodoro timer linked to habits, rain sound
- **Journal:** mood, energy, gratitude and notes
- **Goals:** deadlines and milestones
- **Awards:** 12 achievement badges
- **Settings:** theme, accent colour, week start, sounds, backup, restore and erase

## Tech stack

HTML, CSS and vanilla JavaScript. Charts are inline SVG. Data is kept in `localStorage`. There are no external libraries or fonts.

## Run locally

Unzip and open `index.html` in a modern browser. Keep all the files in one folder.

Or serve the folder, then visit http://localhost:8000:

    python -m http.server 8000


## Project structure

| File | Purpose |
|---|---|
| `index.html` | Dashboard |
| `habits.html`, `calendar.html`, `analytics.html`, `focus.html` | Tracking and insights pages |
| `journal.html`, `goals.html`, `achievements.html`, `settings.html` | Personal pages |
| `privacy.html`, `terms.html` | Legal pages |
| `app.js` | All logic and page content |
| `style.css` | Layout and themes |

## Keyboard shortcuts

| Key | Action |
|---|---|
| `N` | New habit |
| `Ctrl/Cmd + K` | Quick jump |
| `1` to `9` | Open a page |
| `Esc` | Close a dialog |

## Data and privacy

- Entries stay in your browser and are not sent to the author. A hosting provider may log visit details such as IP addresses.
- Each browser and web address has its own data. To move it, use Settings > Download backup, then restore it.
- Clearing browser data erases your entries, so back up regularly.
- Stored data and backup files are not encrypted.

## Customise

- Owner name and contact email: `OWNER` and `CONTACT` near the top of `app.js`
- Colours: the variables at the top of `style.css`
- Habit templates and quotes: `TEMPLATES` and `QUOTES` in `app.js`

## Limitations

- Reminders work only while the app is open.
- No sync between devices and no offline install.
- The app has not had a legal or accessibility audit.

## Author

Nishant — nishantchaudhary7557@gmail.com
# Mission-2027-habit-tracker
