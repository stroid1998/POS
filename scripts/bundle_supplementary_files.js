import fs from 'fs';

const additionalFiles = [
  'src/components/checkout/OwnerPinModal.tsx',
  'src/hooks/useTerminalLock.ts',
  'src/lib/settings.ts',
  'src/services/dekEscrowService.ts',
  'src/data/seedData.ts'
];

let output = '';
output += '================================================================================\n';
output += '🍎 KANWAR ENTERPRISES — AUDITOR SUPPLEMENTARY VERIFICATION BUNDLE (PART 2)\n';
output += 'Files: OwnerPinModal, useTerminalLock, formatInvoiceNumber (settings.ts), dekEscrowService, seedData\n';
output += 'Date: November 2026\n';
output += '================================================================================\n\n';

output += 'TABLE OF CONTENTS:\n';
additionalFiles.forEach((file, idx) => {
  output += `${idx + 1}. ${file}\n`;
});
output += '\n================================================================================\n\n';

for (const file of additionalFiles) {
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

fs.writeFileSync('KANWAR_AUDITOR_SUPPLEMENTARY_FILES.txt', output, 'utf8');
console.log('Successfully created KANWAR_AUDITOR_SUPPLEMENTARY_FILES.txt (' + (output.length / 1024).toFixed(1) + ' KB)');
