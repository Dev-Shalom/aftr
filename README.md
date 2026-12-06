# AFTR

A fitness app that works like a game. Pick what you train, get a starting level, then earn XP, stats and a streak by finishing daily quests.

Built with Expo (React Native) + TypeScript. Android first, iOS later. Works offline: all progress is saved on the phone.

## What is in this version

- Onboarding: age wheel picker (haptic ticks and click sound), multi-select training types, adaptive level questions for each type, starting rank reveal
- Level, rank and XP engine, four stats (Strength, Endurance, Discipline, Recovery)
- Daily quests built from the player's own answers (main quest plus side quests that target the weakest stat)
- Streak ladder, plain-language System messages
- Six themes (Ice, Mono, Violet, Ember, Lime, Crimson) that change colour and font everywhere
- Sound and haptics settings, data reset

Not built yet: workout logger, reminders, stat decay, rank promotion trials, cloud sync, Pro paywall.

## Motion

- Onboarding is one continuous flow: a persistent progress bar and Apple-style push transitions between steps (Back reverses the direction).
- "Get started" pulls the intro art into the centre, then a doorway ring opens onto the first question.
- Finishing onboarding fades out, then Today builds in with staggered motion and a second doorway ring.
- Cards, tabs, streak nodes, XP and stat bars all animate between states.
- Custom transitions run on Android and iOS. The browser preview uses simpler built-in equivalents, so judge the real motion on your phone.

## Run it on your Android phone

1. Install Node.js (LTS) from https://nodejs.org
2. In this folder run:
   ```
   npm install
   npx expo start
   ```
3. Install **Expo Go** from the Play Store, open it, and scan the QR code shown in the terminal. Phone and computer must be on the same Wi-Fi.

If Expo Go says this SDK is not supported, build an installable app instead (see "Build an APK").

Check that dependency versions match the Expo SDK at any time with `npx expo install --check`.

## Build an APK (free)

```
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```
EAS gives you a link to download the APK. Free builds can queue for a while, and free-tier limits change, so check expo.dev for the current ones.

## Upload to GitHub

1. Create an empty repository on github.com (no README, no .gitignore).
2. In this folder run:
   ```
   git init
   git add .
   git commit -m "AFTR: onboarding, player engine, Today screen"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/aftr.git
   git push -u origin main
   ```
`node_modules` and build folders are already excluded by `.gitignore`.

## Project layout

```
app/                 screens (Expo Router)
  onboarding/        intro, age, types, levels, result
  (tabs)/            Today, Train, Progress, Profile
src/components/      wheel picker, system message, streak ladder, bars, logo
src/engine/          levels, stats, quests, message wording
src/data/            onboarding questions
src/store/           saved player data and settings
src/theme/           colours, fonts, theme switcher
assets/              logo.svg, chevron.svg, app icons, click sound
```

## Notes

- Android package name: `com.aftr.fitness` (in `app.json`). Change it before your first Play Store upload if you want a different one. It cannot be changed after publishing.
- In development builds all Pro themes are unlocked so you can test them. In a release build they show as Pro.
- `assets/logo.svg` and `src/components/Logo.tsx` are traced from your AFTR brand reference screenshot. If you get the original vector from a designer, replace `assets/logo.svg` and the shapes in `src/components/Logo.tsx`.
