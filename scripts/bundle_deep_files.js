import fs from 'fs';

const deepAuditFiles = [
  'src/services/ownerPinService.ts',
  'src/components/pos/TerminalLockModal.tsx',
  'src/components/pos/TerminalPinRecoveryModal.tsx',
  'supabase/migrations/10_tenant_dek_escrow.sql',
  'src/lib/dexieCrypto.ts'
];

let output = '';
output += '================================================================================\n';
output += '🍎 KANWAR ENTERPRISES — AUDITOR DEEP VERIFICATION BUNDLE (PART 3)\n';
output += 'Files: ownerPinService, TerminalLockModal, TerminalPinRecoveryModal, migration 10, dexieCrypto\n';
output += 'Date: November 2026\n';
output += '================================================================================\n\n';

output += 'TABLE OF CONTENTS:\n';
deepAuditFiles.forEach((file, idx) => {
  output += `${idx + 1}. ${file}\n`;
});
output += '\n================================================================================\n\n';

for (const file of deepAuditFiles) {
  if (fs.existsSync(file)) {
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

fs.writeFileSync('KANWAR_AUDITOR_DEEP_FILES_PART3.txt', output, 'utf8');
console.log('Successfully created KANWAR_AUDITOR_DEEP_FILES_PART3.txt (' + (output.length / 1024).toFixed(1) + ' KB)');
