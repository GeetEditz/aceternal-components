import Link from "next/link";

/*
  The hero's main button. On hover a dark fill sweeps in from the left and the label rolls up,
  turning white.
*/
export function BrowseButton({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="group relative isolate inline-flex h-12 items-center overflow-hidden rounded-full bg-white px-7 font-semibold text-black shadow-[0_0_0_0_rgba(255,255,255,0.35)] transition-shadow duration-500 hover:shadow-[0_0_0_6px_rgba(255,255,255,0.12)]"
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
    </Link>
  );
}
