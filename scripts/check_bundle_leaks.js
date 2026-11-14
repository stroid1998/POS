import fs from 'fs';
import path from 'path';

const distDir = path.join(process.cwd(), 'dist', 'assets');
const files = fs.readdirSync(distDir).filter(f => f.endsWith('.js'));

// High-risk PII and burned demo credential patterns
const LEAK_PATTERNS = [
  { name: 'Burned Demo Password', pattern: /LmI@3664/ },
  { name: 'Burned Pilot Owner Email', pattern: /thakur3664@gmail\.com/i },
  { name: 'Pilot GSTIN', pattern: /02AYPPS3238K1Z2/ },
  { name: 'Pilot Bank Account', pattern: /13290500010156/ },
  { name: 'Pilot Phone VPA', pattern: /8219740484@okbizaxis/ },
  { name: 'Pilot Store VPA', pattern: /kanwar\.enterprises@upi/ },
  { name: 'Hardcoded Demo Owner UUID', pattern: /demo-owner-uuid-0001/ },
  { name: 'Hardcoded Kanwar Owner UUID', pattern: /kanwar-owner-0001/ },
];

let leaksFound = 0;
for (const file of files) {
  const content = fs.readFileSync(path.join(distDir, file), 'utf8');
  for (const leak of LEAK_PATTERNS) {
    if (leak.pattern.test(content)) {
      console.error(`LEAK DETECTED in ${file}: [${leak.name}]`);
      leaksFound++;
    }
  }
}

if (leaksFound === 0) {
  console.log('PASS: 0 leaked merchant identities, credentials, or bypass strings found in production bundle.');
  process.exit(0);
} else {
  console.error(`FAIL: ${leaksFound} leak(s) detected.`);
  process.exit(1);
}
