import fs from 'fs';
import path from 'path';

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.gemini',
  'coverage',
  '.system_generated'
]);

const IGNORED_FILES = new Set([
  'package-lock.json',
  'products_backup.json',
  'products_catalog_backup.csv',
  'products_catalog_sanitized.json',
  'KANWAR_POS_SOURCE_BUNDLE.txt',
  'KANWAR_AUDITOR_SUPPLEMENTARY_FILES.txt',
  'KANWAR_AUDITOR_DEEP_FILES_PART3.txt',
  'KANWAR_AUDITOR_VERIFICATION_FILES.txt',
  'Kanwar_POS_Production_Bundle.zip',
  'FULL_CODEBASE_BUNDLE.txt'
]);

const ALLOWED_EXTS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.json',
  '.sql',
  '.css',
  '.html',
  '.md',
  '.csv'
]);

const collectedFiles = [];

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walk(fullPath);
    } else if (entry.isFile()) {
      if (IGNORED_FILES.has(entry.name)) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_EXTS.has(ext)) continue;
      
      // Skip very large data backups if any
      const stats = fs.statSync(fullPath);
      if (stats.size > 1024 * 1024) continue; // skip files > 1MB

      collectedFiles.push(relPath);
    }
  }
}

walk(process.cwd());
collectedFiles.sort();

console.log(`Found ${collectedFiles.length} source files to bundle.`);

let output = '';
output += '================================================================================\n';
output += '🍎 KANWAR ENTERPRISES — COMPLETE PRODUCTION CODEBASE & REMEDIATION REPOSITORY\n';
output += 'Agri-Retail Point of Sale (POS) & Modular Mini-ERP\n';
output += 'Architecture: Vite + React + TypeScript + Tailwind CSS + Dexie.js + Supabase PostgreSQL\n';
output += 'Git Commit: ' + (process.env.GIT_COMMIT || 'Latest Production Release (main)') + '\n';
output += 'Generated: ' + new Date().toISOString() + '\n';
output += '================================================================================\n\n';

output += 'TABLE OF CONTENTS (' + collectedFiles.length + ' files):\n';
output += '--------------------------------------------------------------------------------\n';
collectedFiles.forEach((file, idx) => {
  output += `${String(idx + 1).padStart(3, ' ')}. ${file}\n`;
});
output += '--------------------------------------------------------------------------------\n\n';

for (const file of collectedFiles) {
  output += '################################################################################\n';
  output += `### FILE: ${file}\n`;
  output += '################################################################################\n\n';
  try {
    const content = fs.readFileSync(file, 'utf8');
    output += content;
  } catch (err) {
    output += `/* Error reading file: ${err.message} */`;
  }
  output += '\n\n';
}

const outputFile = 'FULL_CODEBASE_BUNDLE.txt';
fs.writeFileSync(outputFile, output, 'utf8');

const sizeMb = (Buffer.byteLength(output, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`Successfully generated ${outputFile} (${sizeMb} MB, ${collectedFiles.length} files).`);
