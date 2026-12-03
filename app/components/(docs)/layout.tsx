import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";
import { DocsSidebar } from "@/components/docs-sidebar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

/* Docs shell for /components: the sidebar on the left, the page (and its own outline) on the right. */
export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Our signature scrollbar: Chapter Rail's ruler on the right edge. */}
      <ChapterRail backdrop={false} monoFamily="var(--font-geist-mono)" />
      <SiteHeader />
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 pt-28 pb-24 sm:px-8 lg:pr-[88px] lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto pr-2">
            <DocsSidebar />
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
      <SiteFooter />
    </>
  );
}
