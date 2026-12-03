import React from 'react';

export function RobloxWordmark({ className = 'h-[19px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 132 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Roblox"
    >
      {/* R */}
      <path
        d="M1 3H9.5C13.3 3 15.6 5 15.6 8.2C15.6 10.7 14.2 12.4 11.9 13.1L16.2 21H11.5L7.8 13.7H5.1V21H1V3ZM5.1 10.4H8.9C10.7 10.4 11.6 9.6 11.6 8.3C11.6 7 10.7 6.3 8.9 6.3H5.1V10.4Z"
        fill="#191B1D"
      />
      {/* Tilted Square O */}
      <g transform="translate(28, 12) rotate(14)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M-8.5 -8.5H8.5V8.5H-8.5V-8.5ZM-2.7 -2.7V2.7H2.7V-2.7H-2.7Z"
          fill="#191B1D"
        />
      </g>
      {/* B */}
      <path
        d="M41.5 3H50.2C53.6 3 55.6 4.7 55.6 7.4C55.6 9.4 54.4 10.8 52.5 11.4C54.8 11.9 56.2 13.5 56.2 15.9C56.2 19 53.9 21 50.1 21H41.5V3ZM45.6 10.2H49.2C50.7 10.2 51.6 9.5 51.6 8.2C51.6 7 50.7 6.3 49.2 6.3H45.6V10.2ZM45.6 17.6H49.6C51.3 17.6 52.2 16.8 52.2 15.4C52.2 14 51.3 13.3 49.6 13.3H45.6V17.6Z"
        fill="#191B1D"
      />
      {/* L */}
      <path d="M59.8 3H64V17.4H72.3V21H59.8V3Z" fill="#191B1D" />
      {/* O */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M83.2 2.6C88.7 2.6 92.6 6.4 92.6 12C92.6 17.6 88.7 21.4 83.2 21.4C77.7 21.4 73.8 17.6 73.8 12C73.8 6.4 77.7 2.6 83.2 2.6ZM83.2 6.3C80.1 6.3 78.1 8.6 78.1 12C78.1 15.4 80.1 17.7 83.2 17.7C86.3 17.7 88.3 15.4 88.3 12C88.3 8.6 86.3 6.3 83.2 6.3Z"
        fill="#191B1D"
      />
      {/* X */}
      <path
        d="M94.5 3H99.4L103.6 9.3L107.8 3H112.5L106.1 11.9L112.9 21H108L103.5 14.3L99 21H94.3L101.1 11.9L94.5 3Z"
        fill="#191B1D"
      />
    </svg>
  );
}

export function RobuxIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5L20.2 7.25V16.75L12 21.5L3.8 16.75V7.25L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function PremiumBadgeIcon({ className = 'w-[14px] h-[14px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="7.2" stroke="#606266" strokeWidth="1.4" />
      <path
        d="M7 12.5V5.8H9.5C10.9 5.8 11.7 6.5 11.7 7.7C11.7 8.9 10.9 9.6 9.5 9.6H8.3V12.5H7ZM8.3 8.4H9.4C10.1 8.4 10.4 8.1 10.4 7.7C10.4 7.2 10.1 6.9 9.4 6.9H8.3V8.4Z"
        fill="#606266"
      />
    </svg>
  );
}

export function RobloxPlusHexIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 16V8.2H12.5C14.1 8.2 15.1 9.1 15.1 10.5C15.1 11.9 14.1 12.8 12.5 12.8H11V16H9.5ZM11 11.4H12.4C13.2 11.4 13.6 11 13.6 10.5C13.6 9.9 13.2 9.5 12.4 9.5H11V11.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ThumbsUpSmallIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.5 9.2V16.5H3.8C3.2 16.5 2.8 16 2.8 15.5V10.2C2.8 9.6 3.2 9.2 3.8 9.2H6.5ZM6.5 9.2L9.6 3.5C10.1 2.7 11.3 2.9 11.4 3.9L11.1 7.6H15.5C16.6 7.6 17.4 8.6 17.1 9.7L15.8 14.9C15.6 15.8 14.8 16.5 13.8 16.5H6.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
