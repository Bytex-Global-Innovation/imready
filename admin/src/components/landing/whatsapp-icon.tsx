export default function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.5-4.8A8.5 8.5 0 1 1 20.5 11.7z" />
      <path
        d="M8.5 7.5c-.8.4-1 1.4-.6 2.5a8 8 0 0 0 5.9 5.8c1.3.3 2.5-.3 2.8-1.5l-2.5-1.3-1.1 1.1a5.5 5.5 0 0 1-3.3-3.3l1.1-1.1-1.1-2.5z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}
