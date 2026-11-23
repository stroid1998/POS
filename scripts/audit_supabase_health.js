import { createClient } from '@supabase/supabase-js';

const url = 'https://qynqymibiuepeyxfxrtx.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5bnF5bWliaXVlcGV5eGZ4cnR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwNzMwMjcsImV4cCI6MjEwNTY0OTAyN30.nQGYdjM_Mry4Evvnm-wcTY-LjP92WA9_Ze4KjuXVYmw';

const supabase = createClient(url, key);

async function inspectFullSupabase() {
  console.log('=== AUDITING SUPABASE CLOUD STATUS ===\n');

  // 1. Verify RLS blocks anon reading
  const tables = ['profiles', 'products', 'customers', 'orders', 'order_items', 'khata_ledger'];
  for (const tbl of tables) {
    const { data, error, count } = await supabase.from(tbl).select('*', { count: 'exact', head: true });
    if (error) {
      console.log(`Table [${tbl}]: RLS BLOCKED / ERROR: ${error.message} (Code: ${error.code})`);
    } else {
      console.log(`Table [${tbl}]: Accessible by Anon? Row count visible: ${count ?? (data ? data.length : 0)}`);
    }
  }

  // 2. Check RPCs
  console.log('\nTesting sync_ingest_order RPC presence...');
  const { data: rpcData, error: rpcErr } = await supabase.rpc('sync_ingest_order', {
    p_order: { client_order_id: 'test_probe_id', items: [] }
  });
  console.log('sync_ingest_order RPC response:', { rpcData, message: rpcErr?.message, code: rpcErr?.code });

  console.log('\nTesting process_offline_order RPC presence...');
  const { data: bridgeData, error: bridgeErr } = await supabase.rpc('process_offline_order', {
    order_data: { client_order_id: 'test_probe_id', items: [] }
  });
  console.log('process_offline_order RPC response:', { bridgeData, message: bridgeErr?.message, code: bridgeErr?.code });
}

inspectFullSupabase();
