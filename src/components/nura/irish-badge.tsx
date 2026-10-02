/** Small shamrock marking a product as Irish. */
export function IrishBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-bold text-primary ${className}`}
      title="Irish product"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
        <circle cx="12" cy="7" r="4.2" />
        <circle cx="7.2" cy="12.6" r="4.2" />
        <circle cx="16.8" cy="12.6" r="4.2" />
        <path d="M11.2 12h1.6c.3 3.6 1.3 6.6 3 9.2l-1.3.8c-1.9-2.9-3-6.2-3.3-10z" />
      </svg>
      Irish
    </span>
  );
}
