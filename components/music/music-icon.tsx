export function MusicIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 17V5l11-2v12M9 9l11-2" />
      <ellipse cx="6" cy="17.8" rx="3" ry="2.5" />
      <ellipse cx="17" cy="15.8" rx="3" ry="2.5" />
    </svg>
  );
}
