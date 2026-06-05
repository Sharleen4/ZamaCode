# ZamaCode — Heritage-Based Curriculum Learning App

A cross-platform, mobile-first revision app for Zimbabwean learners following the
**ZIMSEC Heritage-Based Curriculum (HBC)**. Built with **React Native + Expo** and
**Firebase**, styled in the Zimbabwean palette (navy blue, orange, lime green).

## Features

- **Home dashboard** — colourful subject cards, grade-aware
- **Subjects & quizzes** — HBC subjects per level (Infant / Junior / Secondary)
- **Calendar** — upcoming exams and event days
- **Auth** — parent / learner login + activation code entry
- **Subscription gating**
  - **Free plan:** English fully unlocked · Mathematics limited to **5 questions/day** (rotating daily) · all other subjects locked
  - **Premium plan:** all subjects, unlimited questions, quizzes, exam tips, progress reports, study plans
  - Expiry checked on every app open; on expiry the account drops to free, **progress is kept**, and a renewal message is shown

## Tech stack

| Layer | Choice |
|---|---|
| Framework | React Native + Expo (Expo Router) |
| State | Zustand + AsyncStorage (offline plan cache) |
| Backend | Firebase Auth, Firestore, Cloud Functions |
| Icons | `@expo/vector-icons` (Ionicons) |

## Project layout

```
app/
  (auth)/login.tsx        Parent/learner login
  (auth)/activate.tsx     Activation code entry
  (tabs)/index.tsx        Home dashboard
  (tabs)/subjects.tsx     Subjects + homework + tests
  (tabs)/calendar.tsx     Exam calendar
  (tabs)/profile.tsx      Account + subscription status
  subject/[id].tsx        Subject detail / daily Maths quiz gate
components/               SubjectCard, LockedOverlay, ExamItem, Header
firebase/                config, auth, subscriptions, freeQuestions, curriculum
store/                   useAuthStore, useSubjectStore
functions/index.ts       checkExpiry + rotateDailyQuestions scheduled jobs
theme/                   colors, typography
```

## Setup

> ⚠️ **Disk space:** a full `node_modules` for this stack needs **~1 GB free**.
> Ensure you have headroom before installing.

1. Install dependencies:
   ```
   npm install
   npx expo install expo-application
   ```
2. Create a Firebase project at https://console.firebase.google.com and paste the
   web config into `firebase/config.ts` (replace the `YOUR_*` placeholders).
3. Enable **Email/Password** auth and create the **Firestore** database.
4. Deploy Cloud Functions:
   ```
   cd functions && npm install && firebase deploy --only functions
   ```

## Run

```
npx expo start          # scan QR with Expo Go (Android/iOS)
npx expo start --web    # run in browser
```

## Firestore collections

`users`, `subscription_plans`, `activation_codes`, `subscriptions`,
`activation_history`, `free_daily_question_pool`,
`daily_free_question_rotation`, `free_daily_question_access`.

To test premium: create an `activation_codes/<CODE>` doc with
`{ planType: "monthly", status: "unused" }`, then enter `<CODE>` on the activate
screen.
