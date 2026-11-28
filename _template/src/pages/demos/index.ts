import type { DemoEntry } from "./types"

import squircle from "./squircle"
import progressiveBlur from "./progressive-blur"
import colorThief from "./color-thief"
import motionPrimitives from "./motion-primitives"
import motion from "./motion"
import gsap from "./gsap"
import router from "./router"
import zustand from "./zustand"
import sonner from "./sonner"
import select from "./select"
import combobox from "./combobox"
import toggleGroup from "./toggle-group"
import tabs from "./tabs"
import recharts from "./recharts"
import visx from "./visx"
import skeleton from "./skeleton"
import pretext from "./pretext"
import htmlInCanvas from "./html-in-canvas"
import shaders from "./shaders"
import vgpu from "./vgpu"
import colorEditor from "./color-editor"
import dialkit from "./dialkit"
import agentation from "./agentation"
import perfHud from "./perf-hud"
import canvasToolbar from "./canvas-toolbar"
import numberFlow from "./number-flow"
import torph from "./torph"
import slotText from "./slot-text"
import atropos from "./atropos"
import blossomCarousel from "./blossom-carousel"
import dndKit from "./dnd-kit"

export type DemoGroup = {
  /** Anchor id, used in the URL hash (`/demos#motion`). */
  id: string
  label: string
  demos: DemoEntry[]
}

/**
 * Single source of truth for the Demos page. Adding a library to the template
 * means adding its entry to the right group here: the side navigation and the
 * demo list both render from this. Order = render order.
 */
export const DEMO_GROUPS: DemoGroup[] = [
  { id: "surface", label: "Shape and surface", demos: [squircle, progressiveBlur] },
  { id: "color", label: "Color", demos: [colorThief, colorEditor] },
  {
    id: "motion",
    label: "Motion",
    demos: [motion, gsap, motionPrimitives, numberFlow, torph, slotText, atropos],
  },
  {
    id: "inputs",
    label: "Inputs and controls",
    demos: [select, combobox, toggleGroup, tabs, dialkit, dndKit, blossomCarousel],
  },
  { id: "charts", label: "Data and charts", demos: [recharts, visx] },
  { id: "text", label: "Text", demos: [pretext, skeleton] },
  { id: "rendering", label: "Rendering", demos: [shaders, vgpu, htmlInCanvas, canvasToolbar] },
  { id: "app", label: "App plumbing", demos: [router, zustand, sonner] },
  { id: "dev", label: "Dev tools", demos: [agentation, perfHud] },
]

/** Also in the stack, with no live demo by design. Listed at the bottom of the page. */
export const INFRASTRUCTURE: DemoEntry[] = [
  { lib: "Vite 8", role: "bundler" },
  { lib: "React 19", role: "ui" },
  { lib: "TypeScript", role: "types" },
  { lib: "Tailwind v4", role: "css" },
  { lib: "shadcn/ui", role: "components" },
  { lib: "Base UI", role: "headless primitives" },
  { lib: "next-themes", role: "light/dark" },
  { lib: "react-use-measure", role: "size hook" },
  { lib: "three", role: "3D / WebGL" },
  { lib: "react-three-fiber", role: "R3F renderer" },
  { lib: "drei", role: "R3F helpers" },
  { lib: "react-three-postprocessing", role: "post FX" },
  { lib: "use-shader-fx", role: "FX hooks" },
]

/** Every entry with a live demo, flattened in render order. */
export const DEMOS: DemoEntry[] = DEMO_GROUPS.flatMap((g) => g.demos)

/** Stable anchor id for a demo, from its library name. */
export function demoId(entry: DemoEntry): string {
  return entry.lib
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export type { DemoEntry }
