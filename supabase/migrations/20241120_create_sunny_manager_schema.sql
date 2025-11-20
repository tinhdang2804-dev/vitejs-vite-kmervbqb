/*
  # Sunny Manager Database Schema

  ## Overview
  Creates the complete database schema for Sunny Manager - a project management system for video production teams.

  ## New Tables

  ### `projects`
  Main project management table storing all project information.
  - `id` (bigint, primary key) - Unique project identifier
  - `name` (text) - Project name
  - `client` (text) - Client name
  - `type` (text) - Project type (Freelance/Company)
  - `status` (text) - Current status (Bidding/Running/Done)
  - `start_date` (date) - Project start date
  - `deadline` (date) - Project deadline
  - `thumbnail` (text) - CSS gradient for project card
  - `budget` (bigint) - Project budget in VND
  - `team` (jsonb) - Array of team member names
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `project_data`
  Documents and resources linked to projects.
  - `id` (bigint, primary key) - Unique identifier
  - `project_id` (bigint, foreign key) - Links to projects table
  - `name` (text) - Document name/description
  - `link` (text) - URL to document
  - `created_at` (timestamptz) - Record creation timestamp

  ### `project_expenses`
  Financial expenses tracking for each project.
  - `id` (bigint, primary key) - Unique identifier
  - `project_id` (bigint, foreign key) - Links to projects table
  - `item` (text) - Expense description
  - `cost` (bigint) - Cost amount in VND
  - `created_at` (timestamptz) - Record creation timestamp

  ### `project_outputs`
  Video outputs and versions for review.
  - `id` (bigint, primary key) - Unique identifier
  - `project_id` (bigint, foreign key) - Links to projects table
  - `version` (text) - Version name (v1, Final, etc.)
  - `date` (date) - Output creation date
  - `status` (text) - Review status
  - `link` (text) - URL to video file
  - `created_at` (timestamptz) - Record creation timestamp

  ### `assets`
  Resource library for courses, tools, and references.
  - `id` (bigint, primary key) - Unique identifier
  - `title` (text) - Asset title
  - `category` (text) - Category (Course/Tools/Research/Resource)
  - `link` (text) - URL to asset
  - `tags` (jsonb) - Array of tag strings
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - All tables have RLS enabled
  - Public access policies for demo purposes (can be restricted later with auth)

  ## Notes
  - Using bigint for IDs to match JavaScript Date.now() values
  - JSONB used for flexible array storage (team, tags)
  - All timestamps use timestamptz for timezone awareness
  - Expenses stored as bigint (VND doesn't use decimals)
*/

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
