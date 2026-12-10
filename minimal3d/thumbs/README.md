# Thumbnail templates

**Production cover (Josh, 12/10/2026): `node thumbs/lean_cover.mjs cover.json thumbnail.png`** from `minimal3d/`. Styles A / B / D / S4 / F with 1-3 headline words, one boxed word, the small star and at most one tiny grey line, on the grey-to-black base. Fields are documented at the top of `lean_cover.mjs`; one example spec per style is in `thumbs/examples/`. For A and D pass `hero` = the episode's clean 3D plate (`node gallery.mjs --clean <Scene>`). For F (news) pass `photo` only when Josh supplies one (licensed, grayscale cut-out); any shape is fitted, never cropped. Without it the cover uses the story's prop plate (or centers the word) and the run's message reminds Josh to add a photo. A and D without a `hero` center their text instead (fallback). Rules: Brand Guide "Thumbnails (covers)".

## Older templates (reference only)
S4_question.html = the question style (edit the h1 text, tag and the underline width/position under the key words, then screenshot at 1080x1920 with Playwright). abd_styles.py / simple_styles.py generated the A/B/D and simple mockups; reuse their layouts. Rules: Brand Guide "Thumbnails (covers)".

covers_build.py = the production cover builder: functions S4(), A(), B() (D = see abd_styles.py). Edit the C dict, run it, then `node covers_shot.js` (reads names.txt) to screenshot each cover. Fix the G/STAR paths to this checkout first.
