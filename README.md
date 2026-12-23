# Daily Badminton

An iPhone and Android app for a group that plays badminton every day. It asks who is coming, rings a morning alarm, marks attendance, starts games, and keeps scores and winners. Built with Expo (React Native), one codebase for both phones.

People create an account with email and password, then start a private group or join one with a group code. Everyone in the group sees the same players, games and live score.

Each group has one owner. The owner sets the time, manages players, and can change any score or attendance. The owner invites people by email or username, and they accept in their own app. People may add a photo of themselves, which only their groups can see. Members answer, mark who came, play and write scores, and can change a score for one day. The database enforces this (see `supabase/schema.sql`). Scoring keeps working without internet and is sent later.

Shared costs are a record only: no money moves in the app. Requests for a nearby player show a group's name, place and time to people in the same city, never contact details.

Each group sets its own place, days and times. The Today screen follows the day: who is coming, who has arrived, who plays next and who keeps score, and the time left. Reminders and the alarm are made on each phone, so no push service is needed.

On Android the alarm is a small native module, `modules/wake-alarm`. It uses the system alarm clock, plays the sound itself until someone stops it, and is set again after a restart. The workflow "Alarm on a virtual phone" proves this on emulators. Before a Google Play upload, check Play's rules for `USE_EXACT_ALARM` and `USE_FULL_SCREEN_INTENT`.

## Switch on accounts (Supabase)

This is already set up for the `daily-badminton` project. Follow these steps to use another project. Without one, the app opens without login and keeps scores on the phone only.

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
3. Open **Authentication > Sign In / Providers > Email** and turn off **Confirm email** until step 6 is done. Supabase's own test email only reaches your project team.
4. From **Connect** or **API Keys**, copy the project URL and the **publishable** key into `src/config.js`. Both are public by design; the rules in `schema.sql` protect the data. Never put a secret or `service_role` key in this repository.
5. To see user counts in the app (More > My account), create your own account in the app, then run this in the SQL Editor with your email:

   ```sql
   insert into app_admins select id from auth.users where email = 'you@example.com';
   ```

   The full list of accounts is in Supabase under **Authentication > Users**.
6. For "Forgot password" and email confirmation, add an email service such as Brevo under **Authentication > SMTP**, then put `{{ .Token }}` in the "Reset password" and "Confirm sign up" email templates, because the app asks for a code.

## Try it on your phone

You need Node.js 22.13 or newer on the computer, and the free **Expo Go** app on the phone. Both must be on the same Wi-Fi.

```
npm install
npx expo start
```

Scan the QR code: with the Camera app on iPhone, or inside Expo Go on Android. The computer must stay on, because the phone loads the app from it.

## Android: install it properly

**On GitHub.** Push this folder to the `main` branch of its own repository. The "Android APK" job runs by itself. When it is done, open Actions > the latest run > Artifacts, download `daily-badminton-apk`, unzip it, and open the `.apk` file on the phone. Android asks you to allow installing from that source.

**Or with Expo's build service** (free Expo account):

```
npx eas-cli@latest build -p android --profile preview
```

These APKs are for sharing with your group. Google Play needs `--profile production` and a Play developer account.

## Links in shared messages

Every shared message ends with a link. It opens the small page in `docs/`, and that page opens the app on the right group. The page needs GitHub Pages: Settings > Pages > Deploy from a branch > `main`, folder `/docs`. Reminders and invitations carry the group code, so a friend can also join with them. Results, attendance and money messages do not.

## iPhone: install it properly

Apple requires a paid Apple Developer membership to put an app on iPhones, or on TestFlight and the App Store. With one:

```
npx eas-cli@latest build -p ios --profile production
npx eas-cli@latest submit -p ios
```

## Where things are

| Path | What it holds |
| --- | --- |
| `App.js` | Tabs and navigation |
| `src/rules.js` | Scoring, serve rotation, ratings, ranking, records |
| `src/screens/Live.js` | Live scoring, who serves next, fixing the serve, winning shots |
| `src/plan.js` | Playing times and fair turns |
| `src/money.js`, `src/cup.js` | Shared costs, tournament fixtures |
| `src/alarm.js`, `modules/wake-alarm/` | Evening question, wake-up alarm, 10-minute warning |
| `src/scene.js` | The sky and the court with the players |
| `src/store.js` | Saved data, sending and receiving scores, suggested matches |
| `src/cloud.js`, `src/clean.js` | Login, groups, and checks on data from other phones |
| `supabase/schema.sql` | Database tables and privacy rules |
| `src/screens/` | Today, attendance, winners, games, group, more, login |
| `src/art.js`, `src/theme.js` | Drawings, icons, colours |
| `test/` | Rules tests: `npm test` |

Change the app id `com.halagalimath.dailybadminton` in `app.json` before the first store upload if you want another one. It cannot be changed after that.
