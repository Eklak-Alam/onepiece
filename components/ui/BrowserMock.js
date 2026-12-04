import { cn } from "@/lib/utils";

/**
 * A quiet, monochrome "screenshot" of a project (ink + one accent).
 * Swap for a real <Image> screenshot whenever you have one.
 */
export default function BrowserMock({ project, className, variant = 0 }) {
  const accent = project.color === "#5b4cf0" ? "var(--accent)" : "var(--ink)";
  return (
    <div className={cn("overflow-hidden rounded-xl border border-line bg-card ", className)}>
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
        <span className="size-2.5 rounded-full bg-stone-2" />
        <span className="size-2.5 rounded-full bg-stone-2" />
        <span className="size-2.5 rounded-full bg-stone-2" />
        <span className="ml-3 h-5 flex-1 rounded-md bg-stone px-2 font-mono text-[10px] leading-5 text-mute">
          {project.title.toLowerCase().replace(/\s+/g, "")}.com
        </span>
      </div>
      <div className="relative aspect-[16/10] bg-paper p-[6%]">
        <div className="flex items-center justify-between">
          <span className="h-2.5 w-14 rounded-full" style={{ background: accent }} />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-8 rounded-full bg-stone-2" />
            ))}
          </div>
        </div>
        {variant % 2 === 0 ? (
          <div className="mt-[8%] grid grid-cols-[1.2fr_1fr] items-center gap-[7%]">
            <div className="space-y-2.5">
              <span className="block h-4 w-11/12 rounded bg-ink/85" />
              <span className="block h-4 w-7/12 rounded bg-ink/85" />
              <span className="block h-2 w-10/12 rounded bg-stone-2" />
              <span className="block h-2 w-9/12 rounded bg-stone-2" />
              <span className="mt-4 block h-6 w-24 rounded-md" style={{ background: accent }} />
            </div>
            <div className="relative aspect-square rounded-xl border border-line bg-card ">
              <span className="absolute inset-[24%] rounded-full bg-accent-soft" />
              <span className="absolute inset-[38%] rounded-full" style={{ background: accent }} />
            </div>
          </div>
        ) : (
          <div className="mt-[6%] space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {[0.9, 0.6, 0.75].map((h, i) => (
                <div key={i} className="rounded-lg border border-line bg-card p-2">
                  <span className="block h-1.5 w-1/2 rounded bg-stone-2" />
                  <span className="mt-2 block h-3 w-2/3 rounded bg-ink/80" />
                  <div className="mt-2 flex h-8 items-end gap-0.5">
                    {[0.3, 0.6, 0.45, 0.8, h, 0.5, 0.7].map((v, k) => (
                      <span key={k} className="flex-1 rounded-sm" style={{ height: `${v * 100}%`, background: k === 4 ? accent : "var(--stone-2)" }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="h-16 rounded-lg border border-line bg-card">
              <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="h-full w-full">
                <path d="M0 30 C 30 10, 50 35, 80 20 S 130 5, 160 18 S 190 8, 200 12" fill="none" stroke={project.color} strokeWidth="1.5" />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
