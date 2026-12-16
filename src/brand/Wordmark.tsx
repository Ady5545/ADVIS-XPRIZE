import React from 'react';

/** Drawn letterforms, not a typeface dependency. */
export default function Wordmark({ className = 'qw-wordmark' }: { className?: string } = {}) {
  return (
    <svg className={className} viewBox="0 0 176 32" role="img" aria-label="ADVIS">
      <path fill="currentColor" d="M0 31 17 1h8l17 30H32L21 10 10 31Z M46 1h26l9 9v12l-9 9H46v-7h22l5-5v-6l-5-5H46Z M85 1h10l11 21 11-21h10l-17 30h-8Z M132 1h8v30h-8Z M153 1h23l-4 7h-16l-2 2v2h15l7 6v7l-6 6h-25l4-7h17l2-2v-3h-15l-7-6V7Z"/>
      <path fill="var(--ice, currentColor)" d="m15.6 26 5.4-9 5.4 9Z M46 12h8v8h-8Z"/>
    </svg>
  );
}
