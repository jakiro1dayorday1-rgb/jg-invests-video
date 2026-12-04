# Thumbnail templates
S4_question.html = the question style (edit the h1 text, tag and the underline width/position under the key words, then screenshot at 1080x1920 with Playwright). abd_styles.py / simple_styles.py generated the A/B/D and simple mockups; reuse their layouts. Rules: Brand Guide "Thumbnails (covers)".

covers_build.py = the production cover builder: functions S4(), A(), B() (D = see abd_styles.py). Edit the C dict, run it, then `node covers_shot.js` (reads names.txt) to screenshot each cover. Fix the G/STAR paths to this checkout first.
