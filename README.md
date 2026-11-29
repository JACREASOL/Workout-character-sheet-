# Lift Log

A workout tracker styled like a D&D character sheet. Built with React Native, Expo SDK 58, Expo Router and TypeScript (strict). It is Android-first, fully offline, and uses pounds.

- **Character sheet header** on the main screen: name, level, class (Fighter), XP bar, week streak, the six ability scores with modifiers, and Conditions.
- **Workout days** (Arms, Chest + Shoulders, Upper, Lower). Each exercise card shows your last session, a suggested next weight, the target, a form-video link, warning chips, a sparkline, and big weight/rep steppers. Logging a set takes two taps.
- **Rest timer** after each set (1/2/3 min, −15/+15/skip). It is a scheduled notification, so it still rings with the screen off. It does not start after the last set of the last exercise.
- **Library** (59 exercises, filterable by equipment and muscle), **Feats** (quests, badges, XP, PRs), **PT**, **Stretch**, **Food**, **Sports**, **Mind**.
- **Optional Ask Claude** box, off by default.
- **Several profiles** on one phone. JSON export, import and reset.

## Run it

```bash
npm install
npx expo start          # press "a" for an Android emulator/device, or scan the QR code
npm run web             # quick look in a browser (notifications are skipped on web)
```

The app uses `expo-notifications`, so the rest-timer alarm works fully only in a development build or an installed APK, not in Expo Go:

```bash
npx eas-cli@latest build -p android --profile development   # dev client
```

## Build an Android APK

```bash
npm install -g eas-cli            # or use npx eas-cli@latest
eas login
eas build -p android --profile preview    # same as: npm run build:apk
```

The `preview` profile in `eas.json` produces an installable `.apk`. When the build finishes, EAS gives you a download link and a QR code. Open it on the phone and allow installing from that source. The `production` profile builds an `.aab` for the Play Store.

The Android package id is `app.liftlog`. Change it in `app.json` before you publish.

## Web app (Android and iPhone)

The same code also runs as an installable web app (PWA), at **https://jacreasol.github.io/Workout-character-sheet-/**.

- **Install:** on Android, open the link in Chrome and tap **Install app** or **Add to Home screen**. On iPhone, open it in Safari, tap **Share**, then **Add to Home Screen**.
- **Offline:** after the first visit, the app works with no connection.
- **Deploys:** every push to `main` or `ccr-0ecd4902-7c0543` runs `.github/workflows/pages.yml`. That workflow typechecks, tests, runs `expo export -p web`, and publishes to GitHub Pages.
- **One-time setup:** in the repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
- **Local web build:** run `EXPO_BASE_URL=/Workout-character-sheet- npx expo export -p web`. The output goes to `dist/`. Leave `EXPO_BASE_URL` unset to build for a site's root.

Differences from the Android app:

| | Android app | Web app |
| --- | --- | --- |
| Rest timer | Rings and vibrates with the screen off | Keeps the screen on while resting and chimes at zero. It can't ring once the screen is off. |
| PT daily reminder | Yes | No |
| Vibration | Yes | Android only |
| Data | Stays on the phone | Stays in that browser. Export backups now and then. |

## Tests and checks

```bash
npm test            # Jest unit tests for the pure game logic
npm run typecheck   # tsc --noEmit (strict)
```

## How the rules work

Everything in the game layer is computed from the logs by pure functions in `src/logic/`. Only the logs are stored.

| Rule | Where |
| --- | --- |
| Suggestion: if every set last time hit the top of the range (and there were 3 or more sets), add 5 lb and aim for the bottom of the range. Otherwise stay at the last (heaviest) weight and aim for the top. Bodyweight moves aim for best reps + 1. "Hold" moves never go up. | `suggest.ts` |
| Est. 1RM = w × (1 + reps/30). For bodyweight moves, best reps is used instead. | `suggest.ts`, `history.ts` |
| XP per set = 10 + floor(w×reps/100), or 10 + reps for bodyweight. +25 per PR, +5 per PT item, +3 per stretch, +4 per drill, +30 per jiu-jitsu class, +1 per 5 Mind minutes. | `game.ts` |
| Level = floor(√(xp/60)) + 1 | `game.ts` |
| Streak = consecutive Monday-start weeks with any workout, PT, stretch, drill or class. It counts from this week, or from last week if this week is still empty. | `game.ts` |
| A PR is a session whose best e1RM (or best reps) beats every earlier session. | `game.ts` |
| STR = 8 + floor(total lb / 5000). DEX = 8 + floor(drills/3) + classes. CON = 8 + streak + floor(protein days/3). INT/WIS/CHA = 8 + floor(Mind minutes / 120) for Learning/Reflection/People. All capped at 20. Modifier = floor((score − 10)/2). | `game.ts` |
| Conditions: any body area whose latest pain rating in the last 14 days is 4/10 or higher. | `game.ts` |

Interpretation notes:

- "Total lb lifted" counts each-hand dumbbell moves twice (both hands). XP uses the weight as logged.
- **Upper** = one-arm DB row plus the Chest + Shoulders moves.
- "Never skip legs" counts Lower days or any day with a leg exercise. "Rep machine" ignores timed or step-counted moves such as "Plank (seconds)".
- **Quest clear** means every weekly quest was finished in the same week.
- The seeded history (Nov 2–23, 2026) loads into the default profile, **Chris**. Profiles you add start empty.

## Ask Claude (optional)

This feature is off by default. Turn it on in **Settings → Ask Claude**. Your question is sent with your recent workouts, pain log and limits to `claude-opus-5-5`. There are two ways to connect:

1. **Backend (recommended).** Your key stays on your computer:
   ```bash
   ANTHROPIC_API_KEY=sk-ant-... node server/index.mjs     # listens on :8787
   ```
   Then set the backend URL in the app to `http://<computer-ip>:8787/ask`.
2. **Key on the device.** Paste a key in Settings, or build with `EXPO_PUBLIC_ANTHROPIC_API_KEY` set. A key pasted in Settings is stored only on the phone and is removed from exported backups. A key set at build time is embedded in the APK, so use this only for your own personal build.

## Data

- Data is stored locally in AsyncStorage through a persisted Zustand store (`src/store/store.ts`).
- **Export** writes `lift-log-backup-YYYY-MM-DD.json` and opens the share sheet. **Import** replaces every profile on the phone with the backup.
- **Reset** clears the active profile's logs and keeps its name, limits and settings.

## Project layout

```
src/app/          Expo Router screens (index = tabbed main screen, character, settings, ask)
src/screens/      Tab contents (WorkoutDay, Library, Feats, PT, Stretch, Food, Sports, Mind)
src/components/   Character header, UI kit, sparkline, toasts + rest timer bar
src/logic/        Pure functions + Jest tests
src/data/         Exercises, PT/stretch/sports content, seed history
src/lib/          Notifications, backup, Ask Claude
server/           Tiny optional Ask Claude backend
```

*PT content is general information, not medical advice. Follow your therapist's plan.*
