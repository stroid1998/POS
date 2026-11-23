import fs from 'fs';

const STAGE_FILES = [
  // 1. Audit Report & Progress Roadmap
  'docs/REMEDIATION_PROGRESS_AND_ROADMAP_REPORT.md',

  // 2. Updated Core Server Migration
  'supabase/migrations/14_sync_contract_and_sales_return_engine.sql',
  'supabase/migrations/phase0_pilot_blocker_quarantine.sql',
  'supabase/combined_production_migrations.sql',

  // 3. Updated Client Sync & Checkout Logic
  'src/components/checkout/CheckoutModal.tsx',
  'src/services/syncEngine.ts',
  'src/lib/db.ts',

  // 4. Hardened Cryptography & Search
  'src/lib/dexieCrypto.ts',
  'src/services/dekEscrowService.ts',

  // 5. Auth & Security
  'src/context/AuthContext.tsx',
  'scripts/check_bundle_leaks.js'
];

let output = '';
output += '================================================================================\n';
output += '🍎 KANWAR ENTERPRISES — AUDIT REMEDIATION CODE PACK (STAGES 1 & 2)\n';
output += 'Full Source Code of All Remediated Files & Complete Audit Changelog\n';
output += 'Date: November 14, 2026\n';
output += '================================================================================\n\n';

output += 'TABLE OF CONTENTS (' + STAGE_FILES.length + ' Remediated Files):\n';
output += '--------------------------------------------------------------------------------\n';
STAGE_FILES.forEach((file, idx) => {
  output += `${String(idx + 1).padStart(2, ' ')}. ${file}\n`;
});
output += '--------------------------------------------------------------------------------\n\n';

for (const file of STAGE_FILES) {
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

const outFile = 'AUDIT_STAGE_1_AND_2_CHANGES_EXPORT.txt';
fs.writeFileSync(outFile, output, 'utf8');
const sizeKb = (Buffer.byteLength(output, 'utf8') / 1024).toFixed(1);
console.log(`Generated ${outFile} (${sizeKb} KB, ${STAGE_FILES.length} files).`);
