import React, { useId } from 'react';

export function WixfoxMark({ size = 40, className = '' }) {
  const rawId = useId();
  const gradientId = `wixfox-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      className={`wixfox-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="WixFox logo"
    >
      <defs>
        <linearGradient id={gradientId} x1="5" y1="3" x2="43" y2="45" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffb259" />
          <stop offset="0.55" stopColor="#ff7a1a" />
          <stop offset="1" stopColor="#e2530a" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${gradientId})`} />
      <path d="M10.5 8.8 21 18.9 11.4 23.4Z" fill="#fff" />
      <path d="M37.5 8.8 27 18.9 36.6 23.4Z" fill="#fff" />
      <path d="M12.6 19.7c3.4-2.3 7.2-3.4 11.4-3.4s8 1.1 11.4 3.4l-3 8.7c-1.4 4-4.2 7.4-8.4 9.9-4.2-2.5-7-5.9-8.4-9.9Z" fill="#fff" />
      <path d="M13.4 12.5 19 18.6 13.6 20.8Z" fill="#8a2d05" opacity="0.55" />
      <path d="M34.6 12.5 29 18.6 34.4 20.8Z" fill="#8a2d05" opacity="0.55" />
      <circle cx="19.4" cy="26.2" r="2.1" fill="#5b2206" />
      <circle cx="28.6" cy="26.2" r="2.1" fill="#5b2206" />
      <path d="M24 31.6 21.9 34.2h4.2Z" fill="#5b2206" />
    </svg>
  );
}
