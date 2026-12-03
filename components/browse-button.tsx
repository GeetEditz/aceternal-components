import Link from "next/link";

/*
  The hero's main button. On hover a dark fill sweeps in from the left, the label rolls up and turns
  white, and the arrow drops out while a new one drops in.
*/
export function BrowseButton({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="group relative isolate inline-flex h-12 items-center gap-3 overflow-hidden rounded-full bg-white pr-1.5 pl-6 font-semibold text-black shadow-[0_0_0_0_rgba(255,255,255,0.35)] transition-shadow duration-500 hover:shadow-[0_0_0_6px_rgba(255,255,255,0.12)]"
    >
      {/* The sweep. */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-full bg-neutral-900 transition-transform duration-500 ease-snap group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
      {/* The label rolls from black to white. */}
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden className="text-white">
          {children}
        </span>
      </span>
      {/* The arrow drops out and a new one drops in. */}
      <span
        aria-hidden
        className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-black text-white transition-colors duration-500 group-hover:bg-white group-hover:text-black"
      >
        <Arrow className="transition-transform duration-500 ease-snap group-hover:translate-y-[160%]" />
        <Arrow className="absolute -translate-y-[160%] transition-transform duration-500 ease-snap group-hover:translate-y-0" />
      </span>
    </Link>
  );
}

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`size-4 ${className ?? ""}`}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  );
}
