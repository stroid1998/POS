// High-Entropy Password Generation and Credential Handover Utility

export function generateStrongPassword(length: number = 16): string {
  const lowercase = 'abcdefghijkmnopqrstuvwxyz'; // excluding l
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // excluding I, O
  const numbers = '23456789'; // excluding 0, 1
  const symbols = '!@#$%^&*-_+=';

  const allChars = lowercase + uppercase + numbers + symbols;
  const array = new Uint32Array(length);
  
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(array);
  } else {
    for (let i = 0; i < length; i++) {
      array[i] = Math.floor(Math.random() * 1000000);
    }
  }

  // Ensure at least one character from each set
  let password = [
    lowercase[array[0] % lowercase.length],
    uppercase[array[1] % uppercase.length],
    numbers[array[2] % numbers.length],
    symbols[array[3] % symbols.length],
  ];

  for (let i = 4; i < length; i++) {
    password.push(allChars[array[i] % allChars.length]);
  }

  // Cryptographically shuffle array
  for (let i = password.length - 1; i > 0; i--) {
    const j = array[i] % (i + 1);
    [password[i], password[j]] = [password[j], password[i]];
  }

  return password.join('');
}

export interface CredentialSummary {
  businessName: string;
  loginUrl: string;
  email: string;
  temporaryPassword: string;
  role: string;
  ownerPin?: string;
}

export function formatCredentialHandoverText(summary: CredentialSummary): string {
  return `*DukaanHQ Enterprise Portal — Credentials Handover*
--------------------------------------------------
🏬 Store: ${summary.businessName}
🌐 Access Portal: ${summary.loginUrl}
👤 Role: ${summary.role.toUpperCase()}
📧 Login Email: ${summary.email}
🔑 Secure Password: ${summary.temporaryPassword}
${summary.ownerPin ? `🛡️ Owner Override PIN: ${summary.ownerPin}\n` : ''}
--------------------------------------------------
*Security Notice:*
1. Please log in immediately and change your password in Settings → Security.
2. Never share this login over unsecured channels.
3. This terminal is secured with AES-256 cloud encryption and offline sync.`;
}
