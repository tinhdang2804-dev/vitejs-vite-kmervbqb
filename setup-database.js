import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { config } from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupDatabase() {
  console.log('Setting up database schema...');

  const tables = [
    {
      name: 'projects',
      sql: `
        CREATE TABLE IF NOT EXISTS projects (
          id bigint PRIMARY KEY,
          name text NOT NULL,
          client text NOT NULL DEFAULT '',
          type text NOT NULL DEFAULT 'Freelance',
          status text NOT NULL DEFAULT 'Running',
          start_date date NOT NULL DEFAULT CURRENT_DATE,
          deadline date NOT NULL DEFAULT CURRENT_DATE,
          thumbnail text NOT NULL DEFAULT 'linear-gradient(135deg, #333 0%, #000 100%)',
          budget bigint NOT NULL DEFAULT 0,
          team jsonb NOT NULL DEFAULT '[]'::jsonb,
          created_at timestamptz DEFAULT now(),
          updated_at timestamptz DEFAULT now()
        );
      `
    },
    {
      name: 'project_data',
      sql: `
        CREATE TABLE IF NOT EXISTS project_data (
          id bigint PRIMARY KEY,
          project_id bigint NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          name text NOT NULL,
          link text NOT NULL DEFAULT '',
          created_at timestamptz DEFAULT now()
        );
      `
    },
    {
      name: 'project_expenses',
      sql: `
        CREATE TABLE IF NOT EXISTS project_expenses (
          id bigint PRIMARY KEY,
          project_id bigint NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          item text NOT NULL,
          cost bigint NOT NULL DEFAULT 0,
          created_at timestamptz DEFAULT now()
        );
      `
    },
    {
      name: 'project_outputs',
      sql: `
        CREATE TABLE IF NOT EXISTS project_outputs (
          id bigint PRIMARY KEY,
          project_id bigint NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          version text NOT NULL,
          date date NOT NULL DEFAULT CURRENT_DATE,
          status text NOT NULL DEFAULT 'Feedback',
          link text NOT NULL DEFAULT '',
          created_at timestamptz DEFAULT now()
        );
      `
    },
    {
      name: 'assets',
      sql: `
        CREATE TABLE IF NOT EXISTS assets (
          id bigint PRIMARY KEY,
          title text NOT NULL,
          category text NOT NULL DEFAULT 'Resource',
          link text NOT NULL DEFAULT '',
          tags jsonb NOT NULL DEFAULT '[]'::jsonb,
          created_at timestamptz DEFAULT now()
        );
      `
    }
  ];

  for (const table of tables) {
    const { error } = await supabase.rpc('exec', { sql: table.sql });
    if (error) {
      console.error(`Error creating ${table.name}:`, error.message);
    } else {
      console.log(`✓ Created table: ${table.name}`);
    }
  }

  console.log('Database setup complete!');
}

setupDatabase().catch(console.error);
