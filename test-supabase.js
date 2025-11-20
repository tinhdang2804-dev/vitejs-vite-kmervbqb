import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

console.log('Testing Supabase connection...\n');
console.log('URL:', supabaseUrl);
console.log('Key:', supabaseKey ? '***' + supabaseKey.slice(-10) : 'NOT FOUND');

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('\n1. Testing connection...');
    const { data, error } = await supabase.from('projects').select('count');

    if (error) {
      console.error('❌ Error:', error.message);
      console.log('\n⚠️  You need to run the SQL migration first!');
      console.log('   See SUPABASE_SETUP.md for instructions.');
      return;
    }

    console.log('✅ Connected successfully!');

    console.log('\n2. Checking tables...');
    const tables = ['projects', 'project_data', 'project_expenses', 'project_outputs', 'assets'];

    for (const table of tables) {
      const { data, error } = await supabase.from(table).select('count');
      if (!error) {
        console.log(`   ✅ ${table}`);
      } else {
        console.log(`   ❌ ${table} - ${error.message}`);
      }
    }

    console.log('\n3. Sample data check...');
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('*')
      .limit(5);

    if (!projectsError) {
      console.log(`   Found ${projects.length} projects`);
      projects.forEach(p => console.log(`   - ${p.name} (${p.client})`));
    }

    const { data: assets, error: assetsError } = await supabase
      .from('assets')
      .select('*')
      .limit(5);

    if (!assetsError) {
      console.log(`   Found ${assets.length} assets`);
      assets.forEach(a => console.log(`   - ${a.title}`));
    }

    console.log('\n✨ Database is ready!');
    console.log('   Run: npm run dev');

  } catch (err) {
    console.error('❌ Unexpected error:', err.message);
  }
}

testConnection();
