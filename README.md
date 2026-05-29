# Thank You, Haonan

A warm gratitude website for Haonan Peng, built as a lightweight Vite project and ready to deploy with Vercel from GitHub.

## What this site includes

- A polished homepage with six curated thank-you notes.
- A bottom-right **Write to Haonan** button.
- A `/write/index.html` form where students submit a letter and optional photo.
- A `/letters/index.html` page listing student names.
- A dynamic `/letters/page.html?id=...` page for each student submission.
- A Supabase-backed serverless API for shared storage on Vercel.

## Project structure

```txt
thank-you-haonan/
├── api/
│   └── messages.js          # Supabase-backed message/photo API
├── data/
│   └── messages.js          # Six curated homepage notes
├── public/
│   ├── styles.css           # Shared visual system
│   ├── messages-store.js    # Browser API helper for static pages
│   ├── write/index.html     # Student submission form
│   └── letters/
│       ├── index.html       # List of student names
│       └── page.html        # Dynamic individual letter page
├── src/
│   ├── main.js              # Homepage rendering logic
│   └── messages-store.js    # Source copy of API helper
├── index.html               # App entry
├── package.json
├── vercel.json
└── README.md
```

## Run locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```


## Public student submissions

Students use `/write/index.html` to submit a public letter directly from the website. Each submission becomes an individual page, and the student’s name appears on `/letters/index.html` so Haonan can click through to read it. Students can also upload one optional photo. They do **not** need to use GitHub for normal letter pages.

For deployed submissions on Vercel, create a Supabase table and storage bucket, then set these Vercel environment variables:

```txt
SUPABASE_URL=your-supabase-project-url
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_MESSAGES_TABLE=student_messages
SUPABASE_STORAGE_BUCKET=letter-photos
```

Create the table and public storage bucket in Supabase SQL Editor:

```sql
create table if not exists public.student_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text default 'Student',
  text text not null,
  photo_url text,
  created_at timestamptz not null default now()
);

alter table public.student_messages enable row level security;

insert into storage.buckets (id, name, public)
values ('letter-photos', 'letter-photos', true)
on conflict (id) do update set public = true;
```

The serverless API uses the service role key on Vercel only, so students never see the secret key in the browser.

## Add a curated homepage message

The homepage intentionally shows only six curated notes. To change those, open `data/messages.js` and edit the objects:

```js
{
  name: "Your name",
  role: "Student",
  text: "Your thank-you message here."
}
```

Then commit your change and open a pull request.

## Student letter pages

Students do not create files manually. They submit through:

```txt
/write/index.html
```

The site automatically creates an individual dynamic page like:

```txt
/letters/page.html?id=LETTER_ID
```

Haonan can browse all names from:

```txt
/letters/index.html
```

## Deploy on Vercel from GitHub

1. Create a GitHub repository, for example `thank-you-haonan`.
2. Push this project to the repository.
3. Go to [Vercel](https://vercel.com/), choose **Add New Project**, and import the GitHub repository.
4. Vercel should auto-detect Vite. If needed, use:
   - Build command: `npm run build`
   - Output directory: `dist`
5. Click **Deploy**.

Every time the main branch changes, Vercel will redeploy automatically.

## Suggested collaboration workflow

- Student letters: submit directly at `/write/index.html`; each response appears as a separate page linked from `/letters/index.html`.
- Curated homepage notes: maintainers edit `data/messages.js`; the homepage shows six notes maximum.
- Design/content changes: maintainers use Git pull/commit/push and Vercel redeploys from GitHub.
