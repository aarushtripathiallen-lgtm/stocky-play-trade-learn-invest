export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span className={`logo-badge ${className}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" className="h-[70%] w-[70%]" fill="none">
        <path
          d="M4 25 L11 18 L16 21 L24 10"
          stroke="var(--primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 10 L28 6 M24 10 L28.5 13 M28 6 L28.5 13"
          stroke="var(--primary)"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        <circle cx="24" cy="10" r="2.4" fill="var(--primary)" />
        <circle cx="28" cy="6" r="1.6" fill="var(--splash-indigo)" />
        <circle cx="28.5" cy="13" r="1.6" fill="var(--splash-violet)" />
        <circle cx="11" cy="18" r="1.3" fill="var(--primary)" fillOpacity="0.7" />
      </svg>
    </span>
  );
}
