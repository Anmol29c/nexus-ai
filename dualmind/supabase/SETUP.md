# SYNVORA account setup (one-time)

The account UI and Supabase client are implemented. To activate real accounts and cloud-saved sessions, connect a free Supabase project. Do not paste any service-role key into the frontend or a public repository.

## 1. Create the database project
1. Create a Supabase project in your own account.
2. Open **SQL Editor** and run the complete contents of `schema.sql`.
3. In **Authentication → URL Configuration**, set the Site URL to `https://synvora-eight.vercel.app`.
4. Add these redirect URLs:
   - `https://synvora-eight.vercel.app/**`
   - `https://synvora-anmol-chaturvedi-s-projects1.vercel.app/**`

## 2. Add public client configuration to Vercel
In Project → Settings → Environment Variables, add these for Production and Preview:
- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase publishable/anon public key

These are browser-safe keys when Row Level Security is enabled as in schema.sql. Never add the `service_role` key to Vite or expose it in a browser.

The Vercel project is connected to GitHub branch `dualmind-ai`; adding these values and redeploying activates email/password sign-up, login, profile metadata, saved sessions and cross-device language progress.

## 3. Email confirmation
For a public launch, keep email confirmation enabled and configure the email templates / SMTP settings in Supabase. Until email confirmation is complete, the UI will ask the user to check their inbox.

## Data safety
- Passwords are handled by Supabase Auth; SYNVORA does not store plaintext passwords.
- RLS policies restrict profiles and saved sessions to their owner.
- Do not collect health details or sensitive personal information in the profile.
- Guest language progress remains in the current browser only until sign-in and cloud sync are configured.
