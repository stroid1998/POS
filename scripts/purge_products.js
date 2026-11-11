import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env', 'utf-8');
const url = env.match(/VITE_SUPABASE_URL=(.*)/)?.[1]?.trim();
const key = env.match(/VITE_SUPABASE_ANON_KEY=(.*)/)?.[1]?.trim();
const supabase = createClient(url, key);

async function purgeProducts() {
  console.log('Starting product clearance from Supabase...');
  // We can delete products using supabase client
  // Since RLS or batching might apply, delete where id is not null
  const { data, error, count } = await supabase
    .from('products')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  console.log('Product deletion result:', { data, error, count });

  const { count: remainingCount, error: countErr } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });
  console.log('Remaining products count in Supabase:', remainingCount, countErr);
}

purgeProducts();
