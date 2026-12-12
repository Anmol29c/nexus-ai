# SYNVORA · Appwrite setup

The active frontend uses the Appwrite Web SDK for email/password authentication, profiles, saved AI sessions and language-learning progress.

## Connected cloud project

- Project: `SYNVORA`
- Project ID: `6b1d36790031e0d499b1`
- Region: Singapore (`sgp`)
- Endpoint: `https://sgp.cloud.appwrite.io/v1`
- TablesDB database: `synvora_main`
- Tables: `profiles`, `saved_sessions`

## Vercel environment

The following browser-safe configuration is already added to the SYNVORA Vercel project for Production, Preview and Development:

- `VITE_APPWRITE_ENDPOINT`
- `VITE_APPWRITE_PROJECT_ID`
- `VITE_APPWRITE_DATABASE_ID`

These are public client configuration values, not admin credentials. Never put an Appwrite API key in a `VITE_*` variable or browser bundle.

## Appwrite web platforms

The Appwrite project has registered:
- `synvora-eight.vercel.app`
- `synvora-anmol-chaturvedi-s-projects1.vercel.app`

If you add another custom domain, register its hostname in Appwrite Project → Platforms → Add platform → Web.

## Authentication

The app uses Appwrite Account email/password signup and login. Passwords are handled by Appwrite Auth and are not stored in SYNVORA tables.

For production launch, review Appwrite Auth settings, enable email verification, and configure SMTP/email templates if needed. Do not disable abuse protection or expose API keys.

## Data model and access

### `profiles`
- `user_id` (varchar, unique)
- `display_name` (varchar)
- `language_progress` (text JSON)

### `saved_sessions`
- `user_id` (varchar, indexed)
- `category` (varchar)
- `prompt` (text)
- `answer` (mediumtext)

Both tables have row-level security enabled. Authenticated users can create rows; each created row receives read/update/delete permissions for its owner only. Never add public read permissions to these tables.

## Deploy

The Vercel project uses `dualmind-ai`. After a new deployment, test signup, login, logout, saved sessions, and progress sync using a test account. Keep the repository's `main` branch untouched.
