import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

export function InstagramLink({ className = "" }: { className?: string }) {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
      title={`Instagram ${INSTAGRAM_HANDLE}`}
      className={`sr-press inline-grid h-10 w-10 place-items-center hover:text-clay ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.5" />
        <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    </a>
  );
}
