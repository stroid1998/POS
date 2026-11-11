import fs from 'fs';

const verifyFiles = [
  'src/lib/dexieCrypto.ts',
  'src/lib/financialMath.ts',
  'src/lib/safeLinks.ts',
  'src/services/syncEngine.ts',
  'src/components/checkout/CheckoutModal.tsx',
  'supabase/migrations/02_allow_anon_read.sql',
  'supabase/migrations/03_phase5_pricing_and_mandi.sql',
  'supabase/migrations/04_custom_spray_bundles.sql',
  'supabase/migrations/05_phase6_erp_features.sql',
  'supabase/migrations/06_real_catalog_seed.sql',
  'supabase/migrations/07_auxiliary_business_suite_schema.sql',
  'supabase/migrations/10_tenant_dek_escrow.sql'
];

let output = '';
output += '================================================================================\n';
output += '🍎 KANWAR ENTERPRISES — AUDITOR VERIFICATION FILES BUNDLE\n';
output += 'Files: dexieCrypto, financialMath, safeLinks, syncEngine, CheckoutModal, migrations 02-07, 10\n';
output += 'Date: November 2026\n';
output += '================================================================================\n\n';

output += 'TABLE OF CONTENTS:\n';
verifyFiles.forEach((file, idx) => {
  output += `${idx + 1}. ${file}\n`;
});
output += '\n================================================================================\n\n';

for (const file of verifyFiles) {
  if (fs.existsSync(file)) {
    // For 06_real_catalog_seed.sql, it might be large due to 473 product inserts.
    // Let's include the full file or if > 2MB truncate smartly, but let's check size first.
    output += '################################################################################\n';
    output += `### FILE: ${file}\n`;
    output += '################################################################################\n\n';
    const content = fs.readFileSync(file, 'utf8');
    output += content;
    output += '\n\n';
  } else {
    output += `### FILE: ${file} (NOT FOUND)\n\n`;
  }
}

fs.writeFileSync('KANWAR_AUDITOR_VERIFICATION_FILES.txt', output, 'utf8');
console.log('Successfully created KANWAR_AUDITOR_VERIFICATION_FILES.txt (' + (output.length / 1024).toFixed(1) + ' KB)');
