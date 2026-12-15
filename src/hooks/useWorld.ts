import { useEffect } from 'react';

export type World = 'academic' | 'build' | null;

/**
 * Sets the `data-world` attribute on <html> so CSS can swap the entire
 * design-token palette. Pass `null` (or omit) on the landing page to use
 * the shared editorial cream.
 */
/** Last world requested while rendering without a browser (build-time prerender). */
export const prerenderedWorld: { current: World } = { current: null };

export function useWorld(world: World) {
  // The effect below never runs at build time, so record the palette for the static HTML.
  if (typeof document === 'undefined') prerenderedWorld.current = world;

  useEffect(() => {
    const root = document.documentElement;
    if (world) {
      root.setAttribute('data-world', world);
    } else {
      root.removeAttribute('data-world');
    }
    return () => {
      root.removeAttribute('data-world');
    };
  }, [world]);
}
