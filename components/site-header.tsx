import Link from "next/link";

import { GitHubIcon, Logo } from "@/components/icons";
import { MAIN_SITE, REPO } from "@/lib/catalog";

/* Floating translucent pill, centred at the top, like aceternal.in. */
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        aria-label="Main"
        className="flex items-center gap-1 rounded-full border border-white/15 bg-black/60 p-1.5 pl-3 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl"
      >
        <Link href="/" className="mr-2 flex items-center gap-2 text-sm font-extrabold tracking-[-0.03em]">
          <Logo className="size-6" />
          <span>
            Aceternal <span className="text-neutral-500">Components</span>
          </span>
        </Link>
        <Link href="/#library" className="hidden rounded-full px-3 py-1.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white sm:block">
          Components
        </Link>
        <a href={MAIN_SITE} className="hidden rounded-full px-3 py-1.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white sm:block">
          Aceternal
        </a>
        <a
          href={REPO}
          className="flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-black hover:bg-neutral-300"
        >
          <GitHubIcon className="size-4" />
          GitHub
        </a>
      </nav>
    </header>
  );
}
