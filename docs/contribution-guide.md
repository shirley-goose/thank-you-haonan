# Contribution Guide

## For students

Use the website form:

```txt
/write/index.html
```

Submit your name, role/class, letter, and optional photo. The site creates your individual letter page automatically and lists your name on:

```txt
/letters/index.html
```

No GitHub pull, commit, or push is needed for normal student submissions.

## For maintainers

Use GitHub only for code, design, documentation, or curated homepage changes.

Common files:

- `data/messages.js` — six curated homepage notes.
- `src/main.js` — homepage layout and copy.
- `public/styles.css` — shared visual design.
- `public/write/index.html` — student submission page.
- `public/letters/index.html` — student-name list page.
- `public/letters/page.html` — dynamic individual letter page.
- `api/messages.js` — Supabase-backed API.
