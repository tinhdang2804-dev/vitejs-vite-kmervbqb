# Quick Start - Supabase Integration

Your app now uses Supabase for data storage. Follow these 3 simple steps:

## Step 1: Run SQL Migration (2 minutes)

1. Go to: https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** (left sidebar)
4. Copy all content from `SETUP_DATABASE.sql`
5. Paste into SQL Editor
6. Click **RUN**

Done! Tables created.

## Step 2: Test Connection

```bash
npm install
npm run test:db
```

Should show:
```
✅ Connected successfully!
✅ projects
✅ project_data
✅ project_expenses
✅ project_outputs
✅ assets
```

## Step 3: Start App

```bash
npm run dev
```

Visit http://localhost:5173 and your app will load data from Supabase!

---

## What's Different?

- Data now saves to the cloud automatically
- Works across all devices
- No more localStorage limits
- Green "Supabase Connected" badge in sidebar
- Loading indicator shows when fetching data

## Troubleshooting

**Still seeing "Loading from Supabase..."?**
→ Tables not created. Go back to Step 1.

**Test fails?**
→ Check `.env` file has correct Supabase URL and API key

**Need more details?**
→ See `README_DATABASE_MIGRATION.md`

That's it! Your app is now cloud-powered.
