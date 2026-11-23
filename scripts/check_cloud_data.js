import { createClient } from '@supabase/supabase-js';

const url = 'https://qynqymibiuepeyxfxrtx.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5bnF5bWliaXVlcGV5eGZ4cnR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwNzMwMjcsImV4cCI6MjEwNTY0OTAyN30.nQGYdjM_Mry4Evvnm-wcTY-LjP92WA9_Ze4KjuXVYmw';

const supabase = createClient(url, key);

async function checkCloudData() {
  console.log('Querying cloud tables...');
  const { data: pCount, error: pErr } = await supabase.from('products').select('id', { count: 'exact' });
  const { data: cCount, error: cErr } = await supabase.from('customers').select('id', { count: 'exact' });
  const { data: oCount, error: oErr } = await supabase.from('orders').select('id', { count: 'exact' });
  
  console.log('Cloud counts:', {
    products: pCount?.length,
    customers: cCount?.length,
    orders: oCount?.length,
    errors: { pErr, cErr, oErr }
  });
}

checkCloudData();
