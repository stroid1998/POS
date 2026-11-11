import fs from 'fs';
import path from 'path';

const distDir = path.join(process.cwd(), 'dist', 'assets');
const files = fs.readdirSync(distDir).filter(f => f.endsWith('.js'));

const leakedStrings = [
  '02AYPPS3238K1Z2',
  '13290500010156',
  '8219740484@okbizaxis',
  'kanwar.enterprises@upi',
  'thakur3664@gmail.com',
  'LmI@3664',
  'demo-owner-uuid-0001',
  'kanwar-owner-0001'
];

let leaksFound = 0;
for (const file of files) {
  const content = fs.readFileSync(path.join(distDir, file), 'utf8');
  for (const needle of leakedStrings) {
    if (content.includes(needle)) {
      console.error(`LEAK DETECTED in ${file}: "${needle}"`);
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
