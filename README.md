# Daily Badminton

An iPhone and Android app for a group that plays badminton every day. Live scoring, top performer, rankings, records and match history. Built with Expo (React Native), one codebase for both phones.

Scores are stored on the phone. There is no server and no login. Use Players > "Back up or move to another phone" to copy them.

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
| `src/store.js` | Saved data, sample data, suggested matches |
| `src/screens/` | Home, Setup, Live, Ranking, History, Players |
| `src/art.js`, `src/theme.js` | Drawings, icons, colours |
| `test/` | Rules tests: `npm test` |

Change the app id `com.halagalimath.dailybadminton` in `app.json` before the first store upload if you want another one. It cannot be changed after that.
