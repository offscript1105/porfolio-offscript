// An open O and a script line stepping outside its frame. Keep in sync with favicon.svg.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`offscript-logo ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path d="M34 17H12V53H48V37" stroke="currentColor" strokeWidth="8" />
      <path d="M54 8H46L32 22L48 34" stroke="currentColor" strokeWidth="8" strokeLinejoin="miter" />
    </svg>
  );
}
