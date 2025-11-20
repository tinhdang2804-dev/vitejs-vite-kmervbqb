-- Sunny Manager Database Setup
-- Copy and paste this SQL into your Supabase SQL Editor to create all tables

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

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_project_data_project_id ON project_data(project_id);
CREATE INDEX IF NOT EXISTS idx_project_expenses_project_id ON project_expenses(project_id);
CREATE INDEX IF NOT EXISTS idx_project_outputs_project_id ON project_outputs(project_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_deadline ON projects(deadline);

-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access to projects" ON projects;
DROP POLICY IF EXISTS "Allow public insert to projects" ON projects;
DROP POLICY IF EXISTS "Allow public update to projects" ON projects;
DROP POLICY IF EXISTS "Allow public delete to projects" ON projects;

DROP POLICY IF EXISTS "Allow public read access to project_data" ON project_data;
DROP POLICY IF EXISTS "Allow public insert to project_data" ON project_data;
DROP POLICY IF EXISTS "Allow public update to project_data" ON project_data;
DROP POLICY IF EXISTS "Allow public delete to project_data" ON project_data;

DROP POLICY IF EXISTS "Allow public read access to project_expenses" ON project_expenses;
DROP POLICY IF EXISTS "Allow public insert to project_expenses" ON project_expenses;
DROP POLICY IF EXISTS "Allow public update to project_expenses" ON project_expenses;
DROP POLICY IF EXISTS "Allow public delete to project_expenses" ON project_expenses;

DROP POLICY IF EXISTS "Allow public read access to project_outputs" ON project_outputs;
DROP POLICY IF EXISTS "Allow public insert to project_outputs" ON project_outputs;
DROP POLICY IF EXISTS "Allow public update to project_outputs" ON project_outputs;
DROP POLICY IF EXISTS "Allow public delete to project_outputs" ON project_outputs;

DROP POLICY IF EXISTS "Allow public read access to assets" ON assets;
DROP POLICY IF EXISTS "Allow public insert to assets" ON assets;
DROP POLICY IF EXISTS "Allow public update to assets" ON assets;
DROP POLICY IF EXISTS "Allow public delete to assets" ON assets;

-- Create policies for public access (demo purposes)

CREATE POLICY "Allow public read access to projects"
  ON projects FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to projects"
  ON projects FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to projects"
  ON projects FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to projects"
  ON projects FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to project_data"
  ON project_data FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to project_data"
  ON project_data FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to project_data"
  ON project_data FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to project_data"
  ON project_data FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to project_expenses"
  ON project_expenses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to project_expenses"
  ON project_expenses FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to project_expenses"
  ON project_expenses FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to project_expenses"
  ON project_expenses FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to project_outputs"
  ON project_outputs FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to project_outputs"
  ON project_outputs FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to project_outputs"
  ON project_outputs FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to project_outputs"
  ON project_outputs FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to assets"
  ON assets FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to assets"
  ON assets FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to assets"
  ON assets FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to assets"
  ON assets FOR DELETE
  TO public
  USING (true);

-- Insert sample data
INSERT INTO projects (id, name, client, type, status, start_date, deadline, thumbnail, budget, team) VALUES
(1732120000000, 'TVC Intro Summer 2024', 'Vinamilk', 'Company', 'Running', '2024-05-10', '2024-06-05', 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', 50000000, '["Nam Director", "Tuan Editor"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO project_data (id, project_id, name, link) VALUES
(1732120001000, 1732120000000, 'Brief Yêu Cầu', 'https://docs.google.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO project_expenses (id, project_id, item, cost) VALUES
(1732120002000, 1732120000000, 'Music License', 1500000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO assets (id, title, category, link, tags) VALUES
(1732120003000, 'Animation Bootcamp', 'Course', 'https://schoolofmotion.com', '["Animation"]'::jsonb),
(1732120004000, 'Plugin List 2024', 'Tools', 'https://aescripts.com', '["AE"]'::jsonb)
ON CONFLICT (id) DO NOTHING;
