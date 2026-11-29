import * as React from "react"
import { observeResize } from "@lisse/core"
import type { ShadowLayer } from "@/lib/shadows"

/**
 * Paints `box-shadow` layers behind a squircled element, traced to its exact
 * outline.
 *
 * A real `box-shadow` on the element would be cut off by its clip-path, and
 * `filter: drop-shadow()` (the old approach) has no spread. The plate is an SVG
 * behind the element that reads the element's own clip-path and, per layer:
 * grows or shrinks the outline by `spread` (feMorphology), blurs it (a
 * box-shadow blur of B is a Gaussian of B/2), and offsets it. Like box-shadow,
 * nothing paints under the element itself, so translucent surfaces stay clean.
 *
 * Render it as the first child of a `position: relative; isolation: isolate`
 * wrapper that also holds the target; it sits at z-index -1 inside it.
 */

type Geometry = { w: number; h: number; left: number; top: number; d: string }

const CLIP_PATH_RE = /path\(\s*(?:(?:nonzero|evenodd)\s*,\s*)?["'](.+?)["']\s*\)/

/** A rounded rect path, for targets with no clip-path. */
function roundedRect(w: number, h: number, r: number): string {
  const k = Math.max(0, Math.min(r, w / 2, h / 2))
  return `M${k} 0H${w - k}A${k} ${k} 0 0 1 ${w} ${k}V${h - k}A${k} ${k} 0 0 1 ${w - k} ${h}H${k}A${k} ${k} 0 0 1 0 ${h - k}V${k}A${k} ${k} 0 0 1 ${k} 0Z`
}

function readGeometry(el: HTMLElement): Geometry | null {
  const w = el.offsetWidth
  const h = el.offsetHeight
  if (w <= 0 || h <= 0) return null
  // A fixed element (a modal in the top layer) can't have anything painted
  // behind it from inside the page, so it gets no plate.
  if (getComputedStyle(el).position === "fixed") return null
  const fromClip = el.style.clipPath.match(CLIP_PATH_RE)?.[1]
  const d = fromClip ?? roundedRect(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0)
  return { w, h, left: el.offsetLeft, top: el.offsetTop, d }
}

const sameGeometry = (a: Geometry | null, b: Geometry | null) =>
  a === b || (!!a && !!b && a.w === b.w && a.h === b.h && a.left === b.left && a.top === b.top && a.d === b.d)

export function ShadowPlate({ layers, target }: { layers: ShadowLayer[]; target: HTMLElement | null }) {
  const id = React.useId().replace(/:/g, "")
  const [geo, setGeo] = React.useState<Geometry | null>(null)

  React.useEffect(() => {
    if (!target) return
    // Synchronous reads: the squircle writes its clip-path synchronously on
    // mount, and when a resize rewrites it the style mutation lands here too.
    const read = () => {
      const next = readGeometry(target)
      setGeo((prev) => (sameGeometry(prev, next) ? prev : next))
    }
    read()
    const unobserve = observeResize(target, read)
    const mutations = new MutationObserver(read)
    mutations.observe(target, { attributes: true, attributeFilter: ["style", "class"] })
    return () => {
      unobserve()
      mutations.disconnect()
    }
  }, [target])

  const visible = layers.filter((l) => l.opacity > 0)
  if (!geo || !visible.length) return null

  const { w, h, left, top, d } = geo
  const pad =
    Math.ceil(Math.max(...visible.map((l) => Math.abs(l.x) + Math.abs(l.y) + l.blur * 1.5 + Math.max(0, l.spread)))) + 2
  const region = { x: -pad, y: -pad, width: w + pad * 2, height: h + pad * 2 }

  return (
    <svg
      aria-hidden
      data-slot="shadow-plate"
      width={w}
      height={h}
      style={{ position: "absolute", left, top, overflow: "visible", zIndex: -1, pointerEvents: "none" }}
    >
      <defs>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" {...region}>
          <rect {...region} fill="white" />
          <path d={d} fill="black" />
        </mask>
        {visible.map((l, i) => (
          <filter key={i} id={`${id}-f${i}`} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB" {...region}>
            {l.spread !== 0 && (
              <feMorphology operator={l.spread > 0 ? "dilate" : "erode"} radius={Math.abs(l.spread)} />
            )}
            {l.blur > 0 ? <feGaussianBlur stdDeviation={l.blur / 2} /> : <feOffset />}
          </filter>
        ))}
      </defs>
      <g mask={`url(#${id}-m)`}>
        {/* box-shadow paints its first layer on top; SVG paints in order. */}
        {visible
          .map((l, i) => (
            <path
              key={i}
              d={d}
              fill={l.color}
              fillOpacity={l.opacity / 100}
              transform={l.x || l.y ? `translate(${l.x} ${l.y})` : undefined}
              filter={`url(#${id}-f${i})`}
            />
          ))
          .reverse()}
      </g>
    </svg>
  )
}
