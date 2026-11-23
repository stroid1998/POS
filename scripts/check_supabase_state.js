import { createClient } from '@supabase/supabase-js';

const url = 'https://qynqymibiuepeyxfxrtx.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5bnF5bWliaXVlcGV5eGZ4cnR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwNzMwMjcsImV4cCI6MjEwNTY0OTAyN30.nQGYdjM_Mry4Evvnm-wcTY-LjP92WA9_Ze4KjuXVYmw';

const supabase = createClient(url, key);

async function check() {
  console.log('--- Testing Anonymous Access (Should be blocked by RLS) ---');
  const { data: profiles, error: pErr } = await supabase.from('profiles').select('id, full_name, role, tenant_id');
  console.log('Profiles select result (anon):', { count: profiles?.length, profiles, error: pErr });

  const { data: customers, error: cErr } = await supabase.from('customers').select('id, name');
  console.log('Customers select result (anon):', { count: customers?.length, customers, error: cErr });

  const { data: products, error: prErr } = await supabase.from('products').select('id, name').limit(3);
  console.log('Products select result (anon):', { count: products?.length, products, error: prErr });
}

check();
