# Weather music

A generative ambient music page: plain HTML, CSS and JavaScript, Web Audio and
canvas. No framework, no build step and no dependencies. Ask before adding any.

@docs/how-it-works.md

## Rules

- The current sound is approved. Don't change chords, scales, timbres, volume
  or timing unless the task asks for it. You can't hear the result, so describe
  any audible change in the pull request and say what to listen for.
- Sound and picture follow the same schedule: when a note is scheduled, an
  event is queued with its start time. Don't replace this with audio analysis.
- Audio may only start from a click.
- The page must still play if weather can't be loaded, and must say so plainly.
  Never present old or invented weather as live.
- Respect `prefers-reduced-motion`, and keep every control usable by keyboard.
- No secrets in this repository. Everything in it reaches the browser.

## Check before calling work done

1. Serve the folder with `python3 -m http.server 8000`.
2. In Chrome, press Play, visit every city and move every slider. There must be
   no console errors.
3. Measure the output for changes to sound: it must not be silent, and its peak
   must stay below 0.9.
4. Take screenshots at 390 px and 1280 px wide. Nothing may scroll sideways.

## Working style

- One branch and one draft pull request per task. Never merge it yourself.
- Update `docs/how-it-works.md` when the behaviour it describes changes.
