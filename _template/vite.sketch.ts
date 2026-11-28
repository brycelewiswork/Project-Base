// ---------------------------------------------------------------------------
// Sketch-owned. `pnpm sync-base` never overwrites this file once you change it.
// vite.config.ts belongs to the base and merges this in, so a sketch adds its
// own Vite plugins and settings here instead of editing vite.config.ts (an
// edited vite.config.ts stops receiving base upgrades).
//
//   export const sketchPlugins: PluginOption[] = [myPlugin()]
//   export const sketchConfig: UserConfig = { base: "/my-sketch/" }
// ---------------------------------------------------------------------------
import type { PluginOption, UserConfig } from "vite"

/** Extra Vite plugins, added after the base ones. */
export const sketchPlugins: PluginOption[] = []

/** Extra Vite settings, deep-merged over the base config. */
export const sketchConfig: UserConfig = {}
