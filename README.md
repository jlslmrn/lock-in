# LOCK IN

LOCK IN is a personal tracker for learning AI engineering and looking for work. Its seven-phase roadmap runs from Python fundamentals through portfolio projects and the job search. BRO, the bull mascot, reacts to progress and missed days.

## Using the app

- **Home** shows your current phase. Enroll in a track, then tap **Worked on this today** when you've put in time. **Finish track** unlocks after that day's check-in. Check-ins follow Manila time.
- **Progress** shows your weekly activity and a monthly calendar from December 2026 through February 2027. Green marks a check-in or a completed roadmap milestone. After your first active day, missed days turn red at midnight in Manila. The bottle fills as you move through the phases.
- **Roadmap** shows what's ahead and which phases you've completed or skipped. In **Settings** you can undo your last action or reset your progress.

## Run locally

Use Node.js 24 and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To test offline use locally, run the production build so the service worker can register.

```bash
npm run build
npm start
```

## Install on iPhone

Open the production site over HTTPS in Safari. Tap **Share**, then **Add to Home Screen**. Launch LOCK IN from its new icon once while online. After the app caches its files, you can reopen it and log work offline.

Progress is saved in `localStorage` and stays with the browser or installed app where you logged it. Safari and the Home Screen app keep separate saves. [WebKit storage guidance](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/)
