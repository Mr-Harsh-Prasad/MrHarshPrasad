/** Five-petal sakura blossom glyph. */
export default function Petal({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M24 23.5 C19.4 17.4 19.2 9.4 24 4.6 C28.8 9.4 28.6 17.4 24 23.5 Z"
          fill="currentColor"
          transform={`rotate(${angle} 24 24)`}
        />
      ))}
      <circle cx="24" cy="24" r="2.6" fill="var(--seal)" />
    </svg>
  );
}
