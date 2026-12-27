import type { ReactNode } from 'react';

const icon = (paths: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {paths}
  </svg>
);

export const soundOnIcon = icon(<path d="M11 5 6 9H3v6h3l5 4zM15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />);
export const soundOffIcon = icon(<path d="M11 5 6 9H3v6h3l5 4zM16 9.5l5 5M21 9.5l-5 5" />);
export const micIcon = icon(
  <>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </>,
);
export const moonIcon = icon(<path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z" />);
export const sunIcon = icon(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M5.6 18.4l1-1M17.4 6.6l1-1" />
  </>,
);
export const saveIcon = icon(<path d="M12 4v11M7 11l5 5 5-5M5 20h14" />);
export const chevronIcon = icon(<path d="m7 10 5 5 5-5" />);
export const linkIcon = icon(
  <path d="M10 13a4.5 4.5 0 0 0 6.8.500l2.5-2.5a4.5 4.5 0 0 0-6.4-6.4L11.5 6M14 11a4.5 4.5 0 0 0-6.8-.5L4.7 13a4.5 4.5 0 0 0 6.4 6.4l1.4-1.4" />,
);
export const diceIcon = icon(
  <>
    <rect x="4" y="4" width="16" height="16" rx="4.5" />
    <path d="M8.8 8.8h.01M15.2 15.2h.01M12 12h.01M15.2 8.8h.01M8.8 15.2h.01" strokeWidth="2.4" />
  </>,
);
export const closeIcon = icon(<path d="M6 6l12 12M18 6 6 18" />);
