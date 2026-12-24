# Turning on submissions and your admin page

When this is set up:

- Anyone can use **Add a place** on the site. Their submission is saved as *pending*, and nobody else sees it.
- You sign in at **your-site/#/admin**, tidy the details, write the ordering tip, and click **Approve and publish** or **Reject**.
- Approved places appear on the site straight away, with a map pin placed from the address. You don't need to upload files.

It uses **Supabase**, a free hosted database. One-off setup takes about 15 minutes.

## 1. Create a Supabase project

1. Go to **supabase.com** and sign up (signing in with GitHub is easiest).
2. Click **New project**. Name it `halfplate`, pick the **Sydney** region, and set a database password (keep it somewhere safe).
3. Wait a minute or two for it to finish setting up.

## 2. Create the database

1. In the left menu, open **SQL Editor** and click **New query**.
2. Open the file `supabase-setup.sql` from this repo, copy everything, and paste it in.
3. Click **Run**. You should see "Success".

## 3. Create your admin login

1. Left menu: **Authentication**, then **Users**, then **Add user**, then **Create new user**.
2. Enter your email and a strong password, and tick **Auto Confirm User**.
3. Click the new user and copy its **User UID**. It's a long code like `3f2a…`.

## 4. Turn off public sign-ups

Go to **Authentication**, then **Sign In / Providers** (on some dashboards it's under **Settings**), and switch off **Allow new users to sign up**. Then only the login you just made exists.

## 5. Make yourself the admin

Back in **SQL Editor**, open a new query, paste the line below with your User UID in place of the placeholder, and click **Run**:

```sql
insert into public.admins (user_id) values ('PASTE-YOUR-USER-UID-HERE');
```

## 6. Connect the site

1. Go to **Project Settings**, then **API** (sometimes called **Data API** or **API Keys**).
2. Copy the **Project URL** and the **anon public** key.
3. Open `config.js` in this repo and paste them in:

```js
window.HALFPLATE_CONFIG = {
  supabaseUrl: "https://your-project-id.supabase.co",
  supabaseAnonKey: "your-anon-public-key"
};
```

4. Upload the changed `config.js` to GitHub.

These two values are meant to be public. The database rules in `supabase-setup.sql` are what stop anyone except you from seeing pending submissions or approving anything. **Never** paste the `service_role` key anywhere on the site.

## 7. Try it

1. On your site, go to **Add a place** and send in a test.
2. Go to `https://olliescott200-design.github.io/halfplate/#/admin` and sign in.
3. The test appears under **Pending**. Click **Approve and publish**, and it shows up under Explore.
4. Reject it, or switch it back with **Unpublish**, when you're done.

## Good to know

- **Edits to existing listings:** when someone uses **Suggest an edit**, it shows in your admin as "Edit to …". Mark it done once you've made the change, or send it to Claude to update the listing.
- **Map pins:** placed from the street address when you approve, using OpenStreetMap's free address lookup. If the address is missing, the pin goes to central Melbourne, so add an address before approving.
- **Free plan:** Supabase may pause a free project after a period of no activity. If submissions stop working, open the Supabase dashboard and restore the project.
- **Spam:** the form has a hidden trap field for bots, and nothing is public until you approve it.
