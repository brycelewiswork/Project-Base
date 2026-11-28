import { useEffect, useRef, useState, type MouseEvent } from "react"
import { useReducedMotion } from "motion/react"
import { PageShell, PageHeader } from "@/components/PageLayout"
import { cn } from "@/lib/utils"
import { DEMO_GROUPS, DEMOS, INFRASTRUCTURE, demoId } from "./demos/index"

const STACK_ID = "stack"

/** Which group a demo id belongs to. */
const GROUP_OF = new Map(DEMO_GROUPS.flatMap((g) => g.demos.map((d) => [demoId(d), g.id] as const)))

/**
 * The id of the demo whose top has passed 30% down the viewport — the one
 * being read. Scroll position decides it, so jumping or scrolling both agree.
 */
function useActiveDemo(): string {
  const [active, setActive] = useState(() => demoId(DEMOS[0]))
  useEffect(() => {
    const ids = [...DEMOS.map(demoId), STACK_ID]
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.3
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= line) current = id
        else break
      }
      // At the very bottom the last sections can't reach the line; the last one wins.
      const root = document.documentElement
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2) current = ids[ids.length - 1]
      setActive(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    // Capture on the document: the page scrolls on <html> (overflow is set on
    // the root), so a window-only listener can miss it.
    document.addEventListener("scroll", schedule, { capture: true, passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      document.removeEventListener("scroll", schedule, { capture: true })
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return active
}

export function Demos() {
  const reduceMotion = useReducedMotion()
  const active = useActiveDemo()
  const activeGroup = active === STACK_ID ? STACK_ID : GROUP_OF.get(active)
  const chipRow = useRef<HTMLDivElement>(null)

  // Jump to an anchor, smoothly unless reduced motion is on, and keep the hash
  // in the URL so a section can be linked.
  const jump = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
    history.replaceState(null, "", `#${id}`)
  }

  // Arriving with a hash (`/demos#motion`): go there once the page has rendered.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" })
  }, [])

  // Keep the active chip visible in the phone bar.
  useEffect(() => {
    const row = chipRow.current
    const chip = row?.querySelector<HTMLElement>(`[data-group="${activeGroup}"]`)
    if (!row || !chip) return
    row.scrollTo({
      left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }, [activeGroup, reduceMotion])

  const navGroups = [...DEMO_GROUPS.map((g) => ({ id: g.id, label: g.label })), { id: STACK_ID, label: "Also in the stack" }]

  return (
    <PageShell className="lg:max-w-6xl">
      <PageHeader
        title="Demos"
        description="Every library bundled into Project-Base, demonstrated. If it isn't on this page, it shouldn't be in the template."
      />

      {/* Phones and tablets: a sticky row of category chips. */}
      <nav aria-label="Demo categories" className="sticky top-0 z-20 -mx-inset-m bg-surface/85 backdrop-blur-md lg:hidden">
        <div ref={chipRow} className="flex gap-inline-3xs overflow-x-auto px-inset-m py-stack-3xs [scrollbar-width:none]">
          {navGroups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              data-group={g.id}
              onClick={jump(g.id)}
              aria-current={activeGroup === g.id ? "location" : undefined}
              className={cn(
                "flex h-11 shrink-0 items-center whitespace-nowrap rounded-full px-inset-s text-control transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                activeGroup === g.id ? "bg-surface-tertiary text-label" : "text-label-secondary hover:text-label",
              )}
            >
              {g.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-gutter-xl">
        {/* Desktop: a sticky rail listing every category and library. */}
        <nav aria-label="Demos" className="hidden lg:block">
          <div className="sticky top-[var(--space-l)] max-h-[calc(100dvh-2*var(--space-l))] overflow-y-auto pb-stack-m [scrollbar-width:thin]">
            <ul className="flex flex-col gap-stack-s">
              {DEMO_GROUPS.map((g) => (
                <li key={g.id}>
                  <a
                    href={`#${g.id}`}
                    onClick={jump(g.id)}
                    className={cn(
                      "text-caption font-medium transition-colors hover:text-label",
                      activeGroup === g.id ? "text-label" : "text-label-secondary",
                    )}
                  >
                    {g.label}
                  </a>
                  <ul className="mt-stack-3xs flex flex-col border-l border-stroke-faint">
                    {g.demos.map((d) => {
                      const id = demoId(d)
                      const current = active === id
                      return (
                        <li key={id}>
                          <a
                            href={`#${id}`}
                            onClick={jump(id)}
                            aria-current={current ? "location" : undefined}
                            className={cn(
                              "-ml-px block border-l py-1 pl-inset-xs text-caption transition-colors",
                              current
                                ? "border-label text-label"
                                : "border-transparent text-label-secondary hover:text-label",
                            )}
                          >
                            {d.lib}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </li>
              ))}
              <li>
                <a
                  href={`#${STACK_ID}`}
                  onClick={jump(STACK_ID)}
                  className={cn(
                    "text-caption font-medium transition-colors hover:text-label",
                    activeGroup === STACK_ID ? "text-label" : "text-label-secondary",
                  )}
                >
                  Also in the stack
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div className="flex min-w-0 flex-col gap-stack-2xl">
          {DEMO_GROUPS.map((g, i) => (
            <section
              key={g.id}
              id={g.id}
              aria-labelledby={`${g.id}-heading`}
              className={cn("flex scroll-mt-20 flex-col gap-stack-xl lg:scroll-mt-[var(--space-l)]", i > 0 && "border-t border-stroke-faint pt-stack-xl")}
            >
              <h2 id={`${g.id}-heading`} className="text-h5 text-label">
                {g.label}
              </h2>
              {g.demos.map((d) =>
                d.Component ? (
                  <div key={d.lib} id={demoId(d)} className="scroll-mt-20 lg:scroll-mt-[var(--space-l)]">
                    <d.Component />
                  </div>
                ) : null,
              )}
            </section>
          ))}

          <section
            id={STACK_ID}
            aria-labelledby={`${STACK_ID}-heading`}
            className="flex scroll-mt-20 flex-col gap-stack-s border-t border-stroke-faint pt-stack-xl lg:scroll-mt-[var(--space-l)]"
          >
            <h2 id={`${STACK_ID}-heading`} className="text-h5 text-label">
              Also in the stack
            </h2>
            <p className="text-body text-label-secondary">The foundation the demos run on. Nothing to demo on its own.</p>
            <ul className="grid grid-cols-2 gap-x-inline-m gap-y-stack-2xs sm:grid-cols-3">
              {INFRASTRUCTURE.map((d) => (
                <li key={d.lib} className="flex min-w-0 flex-col">
                  <span className="text-caption font-medium text-label">{d.lib}</span>
                  <span className="text-caption text-label-secondary">{d.role}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </PageShell>
  )
}
