# Harmony Atlas — Phase 2 Roadmap

Phase 1 delivers the pure theory engine, 669 prerendered reference pages, Web Audio electric-piano synthesis, Web MIDI chord detection, and three interactive explorers. The codebase leaves clean extension points for Phase 2:

1. **Voice-Leading Lab (`/tools/voice-leading-lab/`)**
   - Build a multi-bar voice-leading sandbox on top of `src/engine/voicings.ts`, `src/engine/tonnetz.ts`, and `src/engine/progressions.ts` (`pickSmoothVoicing`) that scores semitone motion between consecutive chords and animates individual voice paths.

2. **Ear-Training Mini Games (`/practice/`)**
   - Reuse the Web Audio synth (`src/client/audio.ts`) and pure chord/scale/interval models (`src/engine/intervals.ts`, `chords.ts`, `scales.ts`) for local interval recognition, chord quality drills, and inversion identification—complementing the daily Reharm Lab games.

3. **Dedicated Static Pages for All 12 Keys per Progression**
   - `transposeProgression(progId, root)` in `src/engine/progressions.ts` already generates exact enharmonic spellings and smooth voicings across all 12 keys. Phase 2 can expand `src/pages/progressionPages.ts` from 16 pages in C (with live transposer) to 192 dedicated key-specific URLs (`/progressions/ii-v-i-in-eb/`, etc.) once search demand warrants it.

4. **Printable Cheat Sheets**
   - Add a `@media print` stylesheet in `src/client/styles.css` plus a `/print/` collection rendering single-page chord voicing charts, mode brightness tables, and Circle of Fifths reference sheets.

5. **Expanded Editorial Guides & Chord-Scale Pairings**
   - Append new entries to `GUIDE_ARTICLES` in `src/content/articles.ts` (e.g., upper-structure triads, slash-chord voicings, backdoor cadences in minor keys, quartal voicings) — `registry.ts` and `generate.ts` automatically index and cross-link new articles.
