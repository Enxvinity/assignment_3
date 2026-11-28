# Job Application Tracker

A React Native (Expo) app for keeping track of the jobs you apply for. Each application moves through four statuses (Applied, Interview, Offer, Rejected) and everything is saved on the phone, so the list is still there after the app is closed.

Built for CPRG 303, Assignment 3.

## Features

- Add, edit and delete applications with one shared form
- Validation with Zod and React Hook Form, including rules that compare fields (interview date against date applied, maximum salary against minimum, and so on)
- Fields that only matter for one status (interview date, offer amount) appear only when needed
- List sorted by newest date applied, with a status summary and filter buttons
- Local storage with AsyncStorage
- Light and dark themes with a toggle in the header

## Running it

```
npm install
npx expo start
```

Open the project in Expo Go on a phone, or press `a` for an Android emulator, `i` for the iOS simulator or `w` for the browser.

## Project layout

```
src/
  app/          screens (Expo Router)
  components/   form fields, status selector, list rows, buttons
  constants/    statuses and colour palettes
  context/      theme and applications state
  schemas/      the Zod schema for the form
  storage/      AsyncStorage helpers
  utils/        date helpers, sorting and counting, dialogs
```
