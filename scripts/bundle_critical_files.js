import fs from 'fs';

const CRITICAL_FILES = [
  // 1. Core Architecture Dossier
  'docs/EXPERT_HANDOVER_REMEDIATION_DOSSIER.md',

  // 2. Authentication & Security Root
  'src/context/AuthContext.tsx',
  'src/services/ownerPinService.ts',
  'src/hooks/useTerminalLock.ts',
  'src/components/checkout/OwnerPinModal.tsx',

  // 3. Database, Crypto & Tenant Isolation
  'src/lib/db.ts',
  'src/lib/dexieCrypto.ts',
  'src/services/dekEscrowService.ts',
  'src/context/TenantContext.tsx',
  'src/lib/tenantStorage.ts',

  // 4. Offline Sync Engine & Hardware
  'src/services/syncEngine.ts',
  'src/components/checkout/CheckoutModal.tsx',
  'src/store/useCartStore.ts',

  // 5. Statutory Finance, Rounding & Receipts
  'src/lib/financialMath.ts',
  'src/lib/receipt.ts',
  'src/lib/settings.ts',

  // 6. Security Migrations & Server-side RLS
  'supabase/migrations/11_critical_security_and_rls_lockdown.sql',
  'supabase/migrations/12_sync_engine_multi_action_support.sql',
  'supabase/migrations/13_fix_auth_admin_user_creation.sql',
  'supabase/migrations/phase0_pilot_blocker_quarantine.sql',

  // 7. Automated Test Suites & Verification
  'src/__tests__/securityHardening.test.ts',
  'src/__tests__/financialEngine.test.ts',
  'scripts/check_bundle_leaks.js',
  'scripts/audit_supabase_health.js'
];

let output = '';
output += '================================================================================\n';
output += '🍎 KANWAR ENTERPRISES — CORE ARCHITECTURE & REMEDIATION CODE AUDIT PACK\n';
output += 'Curated Critical Source Files for External Expert Verification\n';
output += 'Date: November 2026\n';
output += '================================================================================\n\n';

output += 'TABLE OF CONTENTS (' + CRITICAL_FILES.length + ' Core Files):\n';
output += '--------------------------------------------------------------------------------\n';
CRITICAL_FILES.forEach((file, idx) => {
  output += `${String(idx + 1).padStart(2, ' ')}. ${file}\n`;
});
output += '--------------------------------------------------------------------------------\n\n';

for (const file of CRITICAL_FILES) {
  output += '################################################################################\n';
  output += `### FILE: ${file}\n`;
  output += '################################################################################\n\n';
  try {
    if (fs.existsSync(file)) {
      output += fs.readFileSync(file, 'utf8');
    } else {
      output += `/* FILE NOT FOUND: ${file} */`;
    }
  } catch (err) {
    output += `/* ERROR READING FILE: ${err.message} */`;
  }
  output += '\n\n';
}

const outFile = 'EXPERT_CRITICAL_CORE_CODE.txt';
fs.writeFileSync(outFile, output, 'utf8');
const sizeKb = (Buffer.byteLength(output, 'utf8') / 1024).toFixed(1);
console.log(`Generated ${outFile} (${sizeKb} KB, ${CRITICAL_FILES.length} files).`);
