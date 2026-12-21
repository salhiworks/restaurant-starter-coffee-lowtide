/** The house mark: a paper cup drawn in one line, filled only to a low tide line. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M6.5 7.5h19" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8.4 11l2.1 16.2c.1.9.9 1.6 1.8 1.6h7.4c.9 0 1.7-.7 1.8-1.6L23.6 11" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M10.7 21.4c1.8-1.1 3.5-1.1 5.3 0s3.5 1.1 5.3 0l-.6 5.3c-.1.6-.6 1-1.2 1h-7.1c-.6 0-1.1-.4-1.2-1z" fill="currentColor" />
      <path d="M9.6 4.2h12.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
