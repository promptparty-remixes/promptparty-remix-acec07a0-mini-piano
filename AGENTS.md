# AGENTS.md

## Project identity

Mini Piano is a small, polished, production-quality interactive browser piano. Treat this repository as real application code, not a disposable prototype or visual mockup.

The app has one core promise: a user sees a simple piano on a black background, presses a key, hears the correct note, and sees that key animate like it is being physically pressed.

## Core stack

Use this stack unless a task explicitly changes it:

- Vite
- React
- TypeScript
- Tone.js
- Plain CSS
- Vercel static deployment

Do not migrate this app to Next.js, add a backend, add auth, add a database, or introduce heavy UI frameworks unless the task explicitly requires it.

## Product mindset

This is a real interactive app, not a fake demo.

Do not implement:
- fake audio behavior
- fake pressed states
- placeholder-only key interactions
- visual-only keys that do not map to notes
- buttons or UI that imply unavailable behavior
- unlicensed audio samples
- unnecessary navigation or marketing pages

Every visible piano key should have a real note mapping and a real interaction.

## Audio rules

Use Tone.js for browser audio.

The app must:
- start or resume audio only after a user gesture
- handle browser autoplay restrictions gracefully
- avoid stuck notes
- support multiple simultaneous notes when possible
- release notes cleanly on pointer release, key release, pointer cancel, pointer leave, and window blur

Start with a Tone.js synth-based implementation unless high-quality, clearly licensed piano samples are intentionally added later.

Do not add audio samples unless their license is clear and documented in the repository.

## Interaction rules

The piano should work with:
- mouse
- touch
- pointer events
- computer keyboard input

Pressed animation must be driven by real input state, not a fake timeout-only animation.

A key is considered pressed while:
- pointer is down on that key, or
- the mapped computer keyboard key is held down

Ignore repeated `keydown` events so one held keyboard key does not retrigger the same note repeatedly.

## Visual direction

The app is dark and minimal.

The default screen should be:
- black background
- centered simple keyboard
- light gray rounded piano body
- white keys
- black keys
- soft shadows
- smooth pressed-key animation
- responsive sizing for desktop and mobile

The visual design should resemble a clean cartoon piano keyboard, not a realistic concert piano and not a generic SaaS UI.

Do not add visual clutter. The keyboard is the focus.

## Accessibility

Use semantic interactive elements where practical.

Each piano key should have:
- an accessible label with the musical note
- visible pressed/focused state
- keyboard operability
- no inaccessible div-only controls unless proper ARIA behavior is implemented

Respect users who prefer reduced motion by minimizing or disabling nonessential animation when `prefers-reduced-motion` is active.

## Suggested repository structure

Use a simple structure like:

```txt
src/
  App.tsx
  main.tsx
  components/
    Piano.tsx
    PianoKey.tsx
  lib/
    audio.ts
    notes.ts
  styles/
    piano.css
  test/
    setup.ts
```
