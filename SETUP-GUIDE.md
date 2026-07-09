# Good Heritage Academy Rwanda — Website Setup Guide

This website has a working admin panel and database backed by **Supabase**
(free tier — no credit card required for this scale of use).

Once set up, you'll be able to:
- Post/edit/delete announcements that appear on the homepage
- View every Admissions form submission and Contact form message
- Mark registrations as New / Contacted / Enrolled

---

## Step 1 — Create your free Supabase project

1. Go to **https://supabase.com** and sign up (free).
2. Click **"New project"**.
3. Give it a name (e.g. `good-heritage-academy`), set a database password
   (save it somewhere safe), choose a region close to Rwanda (e.g. Europe),
   and click **Create new project**. Wait ~2 minutes for it to finish setting up.

## Step 2 — Run the database setup script

1. In your new project, open the **SQL Editor** (left sidebar).
2. Click **New query**.
3. Open the file `schema.sql` (included in this website folder), copy its
   entire contents, and paste it into the SQL editor.
4. Click **Run**. You should see "Success. No rows returned."

This creates three tables: `announcements`, `admission_registrations`,
and `contact_messages`, each with the correct security rules already applied
(visitors can submit forms, but only you can read/edit/delete the data).

## Step 3 — Create your admin login

1. In Supabase, go to **Authentication → Users**.
2. Click **Add user → Create new user**.
3. Enter the email and password you (the school) will use to log into
   `admin.html`. This is the **only** account that can access the admin panel.
4. Make sure "Auto Confirm User" is checked (or confirm via the email sent).

You can create more than one staff login later the same way if needed.

## Step 4 — Connect the website to your project

1. In Supabase, go to **Settings → API**.
2. Copy the **Project URL** and the **anon public** key.
3. Open `assets/supabase-config.js` in this website folder and paste them in:

```js
window.SUPABASE_URL = "https://your-project-ref.supabase.co";
window.SUPABASE_ANON_KEY = "your-long-anon-key-here";
```

4. Save the file.

## Step 5 — Test it locally

Open `index.html` in a browser (or use a simple local server). You should see
the homepage load without errors. Try submitting the Admissions form, then
open `admin.html`, log in with the account you created in Step 3, and confirm
the submission appears under **Admission Registrations**.

## Step 6 — Deploy to a real domain

Any static hosting works, since this site is plain HTML/CSS/JS with no
server to run. Easiest free options:

- **Netlify** (drag-and-drop the whole folder at app.netlify.com/drop)
- **Vercel**
- **GitHub Pages**
- Your existing web hosting via FTP, if you buy a domain like
  `goodheritageacademyrwanda.com` or `.rw`

Just upload the entire folder (including `assets/`) — nothing needs to be
"built" or compiled first.

---

## Notes on security

- The **anon public key** is safe to expose in the website code — that's
  what it's designed for. Row Level Security rules (already set up by
  `schema.sql`) control exactly what it's allowed to do: visitors can only
  *submit* forms, and only a signed-in admin can *read or change* the data.
- Keep your Supabase **service role key** (shown in the same API settings
  page) completely private — it is never used in this website and should
  never be pasted anywhere in the code.
- Only create admin logins for people you trust with access to all
  submitted family data.

## Adding more announcements or staff later

- **Announcements**: just log into `admin.html` and use the "Post a new
  announcement" form — no code changes needed.
- **More staff logins**: repeat Step 3 in Supabase for each additional
  person.

## Getting email notifications too (optional, later)

Right now, form submissions are stored in the database and visible in the
admin panel, but don't trigger an email automatically. If you'd like an
email alert every time someone applies, this can be added later using a
Supabase Edge Function connected to a free email service (e.g. Resend) —
happy to set that up whenever you're ready.
