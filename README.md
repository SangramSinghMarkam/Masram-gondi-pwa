# Masram Gondi Learning (offline PWA)

Host all files in this folder together over https:// (e.g. GitHub Pages). Open once online; the service worker (`sw.js`) then caches everything so it works offline. When you change any file, bump `VERSION` in `sw.js`.

## Learning path (learn.js)
- Units: Vowels, Consonants, Vowel signs, Digits, Words (from the dictionary), Phrases & reading.
- Mastery crowns per lesson: 1 Recognize, 2 Transcribe, 3 Build words. 70% earns a crown.
- Lessons unlock in order. Use "Jump anywhere", or tap a locked lesson to Test out (9 of 10).
- Smart review gathers the letters and words you miss most. Saved words and dictionary words have their own practice.
- Daily goal (20/40/80 XP), streak, and a streak freeze (1 to start, +1 every 7 days, max 2). Progress is stored on the device (`gdPath`).

## Dictionary packs
Entries may carry an optional `"dialect"` field (e.g. "Betul"). Use Save JSON / Load JSON to share packs.
Audio is a Hindi (Devanagari) text-to-speech aid, not native Gondi speech.

## Firebase (cloud.js)
Project `gondi-dictionary-1`, Realtime Database `https://gondi-dictionary-1-default-rtdb.firebaseio.com`.
Uses the REST API only, so the app stays offline-first. In the Firebase console open Realtime Database > Rules and publish `database.rules.json`.
- `/dictionary` : community words. Everyone can read; only you write (console). Approved words from `/submissions` are copied here.
- `/submissions` : words learners share. Write-only from the app; you review them in the console.
- `/progress/{code}` : optional progress backup, found only with the learner's private sync code.
Dictionary entry format: `{ "primaryWord": "...", "associatedWords": ["हिंदी", "English"], "emoji": "", "dialect": "Betul" }`.

## Languages (i18n.js)
First launch asks for the interface language (हिन्दी / English) and the letter-name style (Hindi क, का or English KA, KAA). Both can be changed later in About & Support. Typed answers accept Hindi or Roman; a built-in Hindi keyboard is provided.

## Developer option > Cloud database
Unlock developer mode in About & Support, then open "Cloud database (Firebase)": Project ID, Database URL, optional Web API key (enables anonymous sign-in) and optional auth token. Use Test connection, Save, or Copy firebase-config.js. Settings are stored on that device only; to ship them to everyone, paste them into `firebase-config.js`, bump `VERSION` in `sw.js`, and upload. Never put a database secret or admin credential in the app.

## Offline
`sw.js` precaches every file listed in CORE on first visit (https only). The app opens from the saved copy when offline or when the network is slow (3 s). Add any new file to CORE and bump VERSION.

## Footer, Stories and Statistics (story.js)
- Sticky footer: Home, Story, Statistics, Settings (Settings = language, cloud backup, support, developer option).
- Story: 4 built-in stories, "Write my story", import, community stories. Reader highlights words while it speaks (Hindi voice) and listens with the browser's speech recognition (hi-IN) to mark words green/red and give 1-3 stars. Where recognition is unavailable, "I read it" is offered.
- Sharing: link (`#s=`), JSON file, or "Send to community" (`/storysubs`, review in the Firebase console, then copy to `/stories`). Re-publish `database.rules.json` for the new nodes.
- Statistics: streak, XP, crowns, accuracy, weekly XP chart, unit progress, reading stars, weak letters.
