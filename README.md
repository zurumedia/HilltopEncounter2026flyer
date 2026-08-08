# Hilltop Encounters 26 — Participant Flyer Generator

## Included
- `index.html` — website UI
- `style.css` — responsive styling
- `app.js` — photo upload, live preview, name replacement, PNG generation and demo local sign-in
- `assets/master-template.png` — master flyer template

## Run
You can open `index.html` in a browser. If your browser blocks local image loading, run a simple local server:

### Python
`python -m http.server 8000`

Then visit:
`http://localhost:8000`

## Important
The sign-in in this starter is local/demo authentication using browser localStorage. For a real public website, connect Firebase Auth or Supabase Auth and a database.

The flyer is rendered on an HTML canvas. The participant photo and name are the editable fields; the rest of the event artwork stays fixed.
