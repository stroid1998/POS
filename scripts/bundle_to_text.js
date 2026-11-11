import fs from 'fs';
import path from 'path';

// Files that represent the essential core architecture of the app for an expert to inspect
const filesToBundle = [
  'package.json',
  'vite.config.ts',
  'src/types/database.ts',
  'src/types/tenant.ts',
  'src/types/auth.ts',
  'src/context/AuthContext.tsx',
  'src/context/TenantContext.tsx',
  'src/lib/db.ts',
  'src/lib/supabase.ts',
  'src/lib/receipt.ts',
  'src/lib/utils.ts',
  'src/store/useCartStore.ts',
  'src/pages/PosPage.tsx',
  'src/pages/ProductsPage.tsx',
  'src/pages/LedgerPage.tsx',
  'src/pages/PurchasesPage.tsx',
  'src/pages/SettingsPage.tsx',
  'src/components/inventory/ProductCsvImportModal.tsx',
  'supabase/migrations/01_initial_schema.sql',
  'supabase/migrations/08_multi_tenant.sql',
  'supabase/migrations/09_saas_multi_tenant_rls_and_quotas.sql',
  'src/__tests__/securityHardening.test.ts',
  'src/__tests__/financialEngine.test.ts',
  'src/__tests__/batchExpiryEngine.test.ts',
  'EXPERT_AUDIT_DOSSIER.md'
];

let output = '';
output += '================================================================================\n';
output += '🍎 KANWAR ENTERPRISES — COMPLETE CODEBASE & SYSTEM ARCHITECTURE EXPORT\n';
output += 'Agri-Retail Point of Sale (POS) & Modular Mini-ERP\n';
output += 'Branch: feature/role-dashboard-pos-refactor\n';
output += 'Date: November 2026\n';
output += '================================================================================\n\n';

output += 'TABLE OF CONTENTS:\n';
filesToBundle.forEach((file, idx) => {
  output += `${idx + 1}. ${file}\n`;
});
output += '\n================================================================================\n\n';

for (const file of filesToBundle) {
  if (fs.existsSync(file)) {
    output += '################################################################################\n';
    output += `### FILE: ${file}\n`;
    output += '################################################################################\n\n';
    output += fs.readFileSync(file, 'utf8');
    output += '\n\n';
  } else {
    output += `### FILE: ${file} (NOT FOUND)\n\n`;
  }
}

fs.writeFileSync('KANWAR_POS_SOURCE_BUNDLE.txt', output, 'utf8');
console.log('Successfully created KANWAR_POS_SOURCE_BUNDLE.txt (' + (output.length / 1024).toFixed(1) + ' KB)');
