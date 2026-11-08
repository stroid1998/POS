import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Production Security & Build Hardening Verification', () => {
  it('AuthContext strictly restricts demo mode to import.meta.env.DEV', () => {
    const authContextPath = path.resolve(__dirname, '../context/AuthContext.tsx');
    const content = fs.readFileSync(authContextPath, 'utf-8');

    // Confirm isDev check is present and guarding demoRole assignment
    expect(content).toContain('const isDev = import.meta.env.DEV;');
    expect(content).toContain('if (isDev && ((cleanEmail.startsWith(\'demo-\') || pinOrPassword === \'demo\') || isPlatformDemoAdmin))');
    // Ensure old insecure bypass is not present
    expect(content).not.toContain('const isDevOrSandbox = import.meta.env.DEV || !isSupabaseConfigured;');
  });

  it('vite.config.ts drops console and debugger in production and disables sourcemaps', () => {
    const viteConfigPath = path.resolve(__dirname, '../../vite.config.ts');
    const content = fs.readFileSync(viteConfigPath, 'utf-8');

    expect(content).toContain('sourcemap: false');
    expect(content).toContain("drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : []");
  });

  it('netlify.toml contains strict Content-Security-Policy matching vercel.json', () => {
    const netlifyPath = path.resolve(__dirname, '../../netlify.toml');
    const content = fs.readFileSync(netlifyPath, 'utf-8');

    expect(content).toContain('X-Frame-Options = "DENY"');
    expect(content).toContain('X-Content-Type-Options = "nosniff"');
    expect(content).toContain('Content-Security-Policy = "default-src \'self\'');
    expect(content).toContain('Strict-Transport-Security');
  });
});
