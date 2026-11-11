import React from 'react';

interface LegalDisclaimerProps {
  className?: string;
  variant?: 'light' | 'dark';
}

export const LegalDisclaimer: React.FC<LegalDisclaimerProps> = ({
  className = '',
  variant = 'dark',
}) => {
  const isDark = variant === 'dark';

  return (
    <div
      className={`text-center text-[11px] leading-relaxed select-none ${
        isDark ? 'text-slate-400' : 'text-slate-500'
      } ${className}`}
    >
      <span>By continuing, you agree to our </span>
      <a
        href="#terms"
        onClick={(e) => {
          e.preventDefault();
          window.open('https://kanwarpos.in/terms', '_blank', 'noopener,noreferrer');
        }}
        className={`font-semibold underline transition-colors ${
          isDark
            ? 'text-emerald-400 hover:text-emerald-300'
            : 'text-emerald-700 hover:text-emerald-800'
        }`}
      >
        Terms of Service
      </a>
      <span> &amp; </span>
      <a
        href="#privacy"
        onClick={(e) => {
          e.preventDefault();
          window.open('https://kanwarpos.in/privacy', '_blank', 'noopener,noreferrer');
        }}
        className={`font-semibold underline transition-colors ${
          isDark
            ? 'text-emerald-400 hover:text-emerald-300'
            : 'text-emerald-700 hover:text-emerald-800'
        }`}
      >
        Privacy Policy
      </a>
      <span>.</span>
    </div>
  );
};
