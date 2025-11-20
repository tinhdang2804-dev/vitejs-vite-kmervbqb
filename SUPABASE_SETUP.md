# Supabase Database Setup for Sunny Manager

This application now uses Supabase for persistent data storage instead of localStorage. All your projects, expenses, outputs, and assets will be saved to the cloud database.

## Setup Instructions

### Step 1: Run the Database Migration

1. Open your Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to your project
3. Go to **SQL Editor** (left sidebar)
4. Copy the entire contents of `SETUP_DATABASE.sql` file
5. Paste it into the SQL Editor
6. Click **Run** to execute the migration

This will create all necessary tables:
- `projects` - Main project data
- `project_data` - Documents and links for each project
- `project_expenses` - Financial tracking
- `project_outputs` - Video versions and review links
- `assets` - Resource library

### Step 2: Verify the Setup

After running the migration, you should see:
- ✅ 5 new tables created
- ✅ Row Level Security (RLS) enabled with public access policies
- ✅ Sample data inserted (1 project, 2 assets)

### Step 3: Start the Application

```bash
npm install
npm run dev
```

The app will automatically connect to your Supabase database using the credentials in `.env` file.

## Features

### What's New:
- **Cloud Storage**: All data persists across sessions and devices
- **Real-time Updates**: Changes are immediately saved to the database
- **Scalability**: No storage limits like localStorage
- **Reliability**: Your data is backed up and secure

### Data Structure:

**Projects Table:**
- Stores project name, client, type, status, dates, budget
- Links to related data through foreign keys

**Related Tables:**
- Project data (documents/links)
- Expenses (cost tracking)
- Outputs (video versions for review)

**Assets Table:**
- Independent resource library
- Supports categories and tags

## Database Schema

```sql
projects
  ├── id (bigint)
  ├── name, client, type, status
  ├── start_date, deadline
  ├── budget
  └── team (jsonb array)

project_data
  ├── id (bigint)
  ├── project_id → projects.id
  ├── name, link

project_expenses
  ├── id (bigint)
  ├── project_id → projects.id
  ├── item, cost

project_outputs
  ├── id (bigint)
  ├── project_id → projects.id
  ├── version, date, status, link

assets
  ├── id (bigint)
  ├── title, category, link
  └── tags (jsonb array)
```

## Security

All tables use Row Level Security (RLS) with public access policies for demo purposes.

**For production**, you should:
1. Enable authentication
2. Update RLS policies to restrict access based on `auth.uid()`
3. Remove public access policies

## Troubleshooting

### "Loading data from Supabase..." shows forever

1. Check your `.env` file has correct credentials
2. Verify the SQL migration ran successfully
3. Check browser console for error messages
4. Ensure Supabase project is active

### Changes aren't saving

1. Check browser console for errors
2. Verify RLS policies are enabled
3. Ensure you have internet connection

### Need to reset data

Run this in Supabase SQL Editor:
```sql
TRUNCATE projects, project_data, project_expenses, project_outputs, assets CASCADE;
```

Then re-run the sample data inserts from `SETUP_DATABASE.sql`.

## Next Steps

Consider adding:
- User authentication
- Team collaboration features
- File upload to Supabase Storage
- Real-time subscriptions for live updates
- Advanced search and filtering
