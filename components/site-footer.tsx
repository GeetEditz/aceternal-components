import { GitHubIcon } from "@/components/icons";
import { MAIN_SITE, REPO } from "@/lib/catalog";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 px-4 py-10 sm:px-10">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 text-sm text-neutral-500">
        <div className="space-y-1">
          <p>
            Aceternal Components · free under the{" "}
            <a href={`${REPO}/blob/main/LICENSE`} className="underline underline-offset-4 hover:text-white">
              MIT licence
            </a>
          </p>
          <p className="text-xs text-neutral-600">
            Installed with the{" "}
            <a href="https://ui.shadcn.com/docs/cli" className="underline underline-offset-4 hover:text-white">
              shadcn CLI
            </a>
            . Not affiliated with shadcn/ui.
          </p>
        </div>
        <div className="flex items-center gap-5">
          <a href={MAIN_SITE} className="hover:text-white">
            aceternal.in
          </a>
          <a href={REPO} className="flex items-center gap-1.5 hover:text-white">
            <GitHubIcon className="size-4" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
