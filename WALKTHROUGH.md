# Focus — Technical Walkthrough

This guide describes the main ideas used in the Focus study timer. It is intended as a preparation aid; explain the implementation in your own words during a walkthrough.

## Concepts in this project

### What is React?

React is a JavaScript library for building user interfaces from reusable components. It updates the displayed interface when component state changes.

### Why use Vite?

Vite provides a fast local development server and bundles the static application for production. The result is a `dist` folder that can be hosted on a static platform such as Vercel.

### Components, props, and state

Components are focused UI units: `Timer`, `DailyStats`, `ActivityChart`, `SessionHistory`, `Settings`, `Header`, and `Footer`. Props carry values and event callbacks from `App`. State holds values that change, such as the active mode, remaining time, settings, and completed sessions.

### `useState`

`useState` returns a state value and a setter. Calling the setter asks React to render the component again with the updated value. Focus keeps related timer state in the `usePomodoro` hook and application-wide preferences/history in `App`.

### `useEffect` and interval cleanup

The timer effect creates an interval only while the phase is running. It returns a cleanup function that calls `clearInterval`, so pausing, resetting, changing the active phase, or unmounting cannot leave an old timer interval running. Other effects manage the browser tab title and the local date refresh.

### Timestamp-based countdown

At start, the timer records an end time in milliseconds. Each interval checks `endAt - Date.now()` and derives the remaining seconds. It does not assume that one interval callback always equals exactly one second. This helps the timer catch up after browser background-tab throttling. On returning after the timestamp has passed, the active effect completes the session once.

### Focus and break switching

The custom `usePomodoro` hook owns the current mode and session status. When a phase reaches zero, it records a completed focus session only for focus mode, changes to the other mode, resets that mode's duration, and optionally starts the next phase.

### Preventing duplicate timers and records

There is a single interval effect in the shared timer hook. It clears the previous interval on effect cleanup. A ref stores the end timestamp that has already been completed; repeated ticks or effect setup cannot process that same completion again. The app is rendered in React StrictMode.

### Daily statistics and streak

Each focus completion creates one record with an ID, completion timestamp, and configured duration. The statistics utilities format dates using local year/month/day values rather than slicing a UTC date string. Daily totals sum only today's focus records. The streak counts distinct consecutive qualifying local dates and can remain anchored to yesterday until today's date ends.

### LocalStorage

Settings and completed sessions are stored as JSON in the browser's LocalStorage. Storage access is centralized in `src/utils/storage.js`; malformed values are checked and safe defaults are used. Data is device/browser-local and is not synchronized. Active timer state is deliberately not saved.

### Sound

`src/utils/audio.js` uses two gentle Web Audio oscillator tones. The timer's start action provides a user gesture to resume audio when a browser requires it. The user can turn off the completion tone or test it. The app also shows a completion notification.

### Deployment

Run `npm run build` to create the static `dist` output. On Vercel, import the repository, use `npm run build` as the build command, and set `dist` as the output directory. Deployment must be performed and verified manually.

## Practice questions and short answers

1. **What does React solve?** It helps build interactive interfaces from reusable components and updates them when state changes.
2. **Why was Vite selected?** It offers a quick development server and a straightforward production build for a static React app.
3. **What is a component?** A reusable function that returns part of the interface.
4. **What are props?** Inputs a parent passes to a component, such as the timer's current mode and button handlers.
5. **What is state?** Data that can change and cause React to render updated UI.
6. **How is `useState` used here?** It stores timer status, preferences, history, and notification state.
7. **What is `useEffect` used for?** It synchronizes effects such as the timer interval and document title with React state.
8. **Why clear the interval?** To stop stale or duplicate work when the timer pauses, resets, changes, or unmounts.
9. **Why use an end timestamp?** It computes remaining time from the clock, so delayed callbacks do not cause the countdown to drift.
10. **How does the app handle a background tab?** When interval callbacks run late, it recalculates from `Date.now()` and completes an expired phase.
11. **How does the app prevent duplicate completions?** A ref remembers which end timestamp was already processed.
12. **When is a focus session counted?** Only once the full focus countdown reaches zero.
13. **How are breaks treated in the statistics?** Breaks switch the timer but do not create focus history records.
14. **How does the streak work?** It counts distinct, consecutive local calendar days with at least one completed focus session.
15. **Why use local dates?** Study progress should belong to the user's calendar day rather than a UTC day that might differ.
16. **What is stored locally?** Settings and completed focus history; active timer state is not persisted.
17. **What happens if LocalStorage is unavailable?** The app continues in memory and shows a notice that changes may not survive refresh.
18. **How is sound generated?** The browser Web Audio API generates short tones; there is no remote audio asset.
19. **How can the app be deployed?** Build with Vite and host the `dist` output on a static host such as Vercel.
20. **What tests are included?** Node's built-in test runner checks local-date totals, streak boundaries, and seven-day chart values.

## Personal reflection template

Complete this only after reflecting on what actually happened during your work:

- The part of the timer or interface I learned the most from was: **[write your own experience]**
- One challenge I personally encountered and how I addressed it: **[write what actually happened]**
- One decision I would revisit or improve next time: **[your honest reflection]**
- A feature I would like to explore in a future version: **[your idea]**

## LinkedIn post preparation (optional)

Write your post in your own voice after testing and capturing your own screenshots or demo. Mention Ascent Labs and include `#AscentLabs` if appropriate. Do not claim tests, deployment, or personal experiences that you have not verified.
