export function CurlyArrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 100"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M14 6c22 2 34 14 30 26-3 10-18 12-22 4-4-8 6-16 20-15 20 2 34 16 38 44"
        strokeDasharray="9 8"
      />
      <path d="M70 57c8 4 12 12 10 22" strokeDasharray="9 8" />
      <path d="M72 78l8 12 11-9" />
    </svg>
  );
}
