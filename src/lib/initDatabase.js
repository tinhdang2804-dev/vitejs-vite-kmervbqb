import { supabase } from './supabase';

export async function initDatabase() {
  const { error } = await supabase.rpc('exec_sql', {
    sql: `
      -- Create projects table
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

      -- Create project_data table
      CREATE TABLE IF NOT EXISTS project_data (
        id bigint PRIMARY KEY,
        project_id bigint NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        name text NOT NULL,
        link text NOT NULL DEFAULT '',
        created_at timestamptz DEFAULT now()
      );

      -- Create project_expenses table
      CREATE TABLE IF NOT EXISTS project_expenses (
        id bigint PRIMARY KEY,
        project_id bigint NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        item text NOT NULL,
        cost bigint NOT NULL DEFAULT 0,
        created_at timestamptz DEFAULT now()
      );

      -- Create project_outputs table
      CREATE TABLE IF NOT EXISTS project_outputs (
        id bigint PRIMARY KEY,
        project_id bigint NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        version text NOT NULL,
        date date NOT NULL DEFAULT CURRENT_DATE,
        status text NOT NULL DEFAULT 'Feedback',
        link text NOT NULL DEFAULT '',
        created_at timestamptz DEFAULT now()
      );

      -- Create assets table
      CREATE TABLE IF NOT EXISTS assets (
        id bigint PRIMARY KEY,
        title text NOT NULL,
        category text NOT NULL DEFAULT 'Resource',
        link text NOT NULL DEFAULT '',
        tags jsonb NOT NULL DEFAULT '[]'::jsonb,
        created_at timestamptz DEFAULT now()
      );

      -- Enable Row Level Security
      ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
      ALTER TABLE project_data ENABLE ROW LEVEL SECURITY;
      ALTER TABLE project_expenses ENABLE ROW LEVEL SECURITY;
      ALTER TABLE project_outputs ENABLE ROW LEVEL SECURITY;
      ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

      -- Create policies for public access
      DROP POLICY IF EXISTS "Allow public read access to projects" ON projects;
      DROP POLICY IF EXISTS "Allow public insert to projects" ON projects;
      DROP POLICY IF EXISTS "Allow public update to projects" ON projects;
      DROP POLICY IF EXISTS "Allow public delete to projects" ON projects;

      CREATE POLICY "Allow public read access to projects"
        ON projects FOR SELECT TO public USING (true);

      CREATE POLICY "Allow public insert to projects"
        ON projects FOR INSERT TO public WITH CHECK (true);

      CREATE POLICY "Allow public update to projects"
        ON projects FOR UPDATE TO public USING (true) WITH CHECK (true);

      CREATE POLICY "Allow public delete to projects"
        ON projects FOR DELETE TO public USING (true);
    `
  });

  if (error) {
    console.error('Database initialization error:', error);
    return false;
  }

  return true;
}
