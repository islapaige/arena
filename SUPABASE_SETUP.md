# Connecting Supabase (for the adult on the team)

About 15 minutes. Until this is done, Arena runs in **test mode**: accounts are saved only on each phone.

## A. Create the project (on supabase.com)

1. Go to **supabase.com** → **Start your project** → sign up (free plan).
2. **New project**
   - Name: `arena`
   - Database password: click **Generate**, and save it somewhere safe. The app doesn't need it.
   - Region: **East US (North Virginia)**, the closest to Costa Rica.
   - Click **Create new project** and wait about 2 minutes.

## B. Create the tables and privacy rules

3. Left menu → **SQL Editor** → **New query**.
4. Open [`supabase/schema.sql`](supabase/schema.sql) in our repo, copy **all** of it, and paste it in.
5. Click **Run**. You should see "Success. No rows returned."

This creates the `profiles` and `burn_logs` tables, turns on Row Level Security (each person sees only their own rows), and adds the "delete my account" function.

## C. Login settings

6. Left menu → **Authentication** → **Sign In / Providers** → **Email**:
   - **Enable Email provider:** on
   - **Confirm email:** **off** (recommended for the demo). Supabase's free email service only sends a few emails per hour, so confirmation emails would block sign-ups on demo day.
   - Click **Save**.
7. **Authentication** → **URL Configuration**:
   - **Site URL:** `https://islapaige.github.io/arena/`
   - **Redirect URLs** → **Add URL:** `https://islapaige.github.io/arena/**`
   - **Save**.

## D. Copy the two keys

8. Click **Connect** at the top of the project, or go to **Project Settings → API Keys**. Copy:
   - **Project URL**: looks like `https://abcdefgh.supabase.co`
   - The **anon / public** key (it may be called **publishable** key)

⚠️ **Never** copy the `service_role` or **secret** key anywhere. Only the public one.

The public key is safe in a website. It only allows what Row Level Security allows.

## E. Put the keys in GitHub (Isla, as the repo owner)

9. github.com/islapaige/arena → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Add two:

| Name | Value |
|---|---|
| `SUPABASE_URL` | the Project URL |
| `SUPABASE_ANON_KEY` | the anon / public key |

10. **Actions** tab → **Deploy to GitHub Pages** → **Run workflow**. Or push any change.

## F. Check it worked

11. Open https://islapaige.github.io/arena/ on a phone. The green **"Test mode"** banner should be **gone**.
12. Create an account. In Supabase → **Table Editor** → **profiles**, a new row with your first name should appear.

If something fails, send Claude the exact error message.
