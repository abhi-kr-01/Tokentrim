export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <rect width="32" height="32" rx="9" fill="var(--editorial-bg)" />
      <path
        d="M9 8.5h14a1.5 1.5 0 0 1 1.5 1.5v13l-2.8-1.9-2.8 1.9-2.9-1.9-2.9 1.9-2.8-1.9L7.5 23V10A1.5 1.5 0 0 1 9 8.5Z"
        fill="#faf7f2"
      />
      <path
        d="M11.5 13h9M11.5 16.5h5.5"
        stroke="var(--accent)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HandUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 12"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={className}
      fill="none"
    >
      <path
        d="M2 8.5C34 3.2 89 2.4 138 6.8"
        stroke="var(--accent)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
