import Link from "next/link";

/*
  The hero's main button. On hover the dark half of a single gradient slides across (one layer, so no
  white fringe at the rounded ends) and the label rolls up, turning white.
*/
export function BrowseButton({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex h-12 items-center rounded-full bg-[linear-gradient(to_right,#171717_50%,#fff_50.5%)] bg-[length:200%_100%] bg-right px-7 font-semibold text-black shadow-[0_0_0_1px_rgba(255,255,255,0)] transition-[background-position,box-shadow] duration-500 ease-snap hover:bg-left hover:shadow-[0_0_0_1px_rgba(255,255,255,0.25)] focus-visible:bg-left"
    >
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden className="text-white">
          {children}
        </span>
      </span>
    </Link>
  );
}
