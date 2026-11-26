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
