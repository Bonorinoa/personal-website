// Build-only Vite plugin: after the bundle is written, renders each public page
// to static HTML (dist/<route>/index.html and dist/<route>.html) so crawlers get
// the page's own title, text and links without running scripts.
// Dev and the SPA shell (dist/index.html) are untouched.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { build, type Plugin } from "vite";

/** Public pages to prerender. Keep this a short, fixed list (publish output is capped). */
export const PRERENDER_ROUTES = ["/academic", "/portfolio", "/consulting", "/build"];

interface Rendered {
  html: string;
  /** Palette the page sets on <html> once scripts run; baked in so first paint matches. */
  world?: string | null;
  head: { title: string; meta: string; link: string; script: string };
}

const attr = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

/** Replace the shell's head tags with the page's own, and fill #root. */
export function mergeIntoShell(shell: string, page: Rendered): string {
  const { title, meta, link, script } = page.head;

  // Keys (name/property) the page sets itself; the shell's copies are dropped.
  const keys = new Set<string>();
  for (const tag of meta.match(/<meta\b[^>]*>/g) ?? []) {
    const key = attr(tag, "name") ?? attr(tag, "property");
    if (key) keys.add(key);
  }

  let out = shell.replace(/[ \t]*<meta\b[^>]*>[ \t]*\n?/g, (tag) => {
    const key = attr(tag, "name") ?? attr(tag, "property");
    return key && keys.has(key) ? "" : tag;
  });
  if (title) out = out.replace(/[ \t]*<title>[\s\S]*?<\/title>[ \t]*\n?/, "");
  if (link.includes('rel="canonical"')) {
    out = out.replace(/[ \t]*<link\b[^>]*rel="canonical"[^>]*>[ \t]*\n?/g, "");
  }

  const headTags = [title, meta, link, script].filter(Boolean).join("\n    ");
  if (page.world) out = out.replace(/<html\b/, `<html data-world="${page.world}"`);
  out = out.replace("</head>", `    ${headTags}\n  </head>`);
  return out.replace('<div id="root"></div>', `<div id="root">${page.html}</div>`);
}

export function prerender(): Plugin {
  let root = process.cwd();
  let outDir = "dist";
  let isSsr = false;

  return {
    name: "prerender-public-pages",
    apply: "build",
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
      isSsr = Boolean(config.build.ssr);
    },
    async closeBundle() {
      if (isSsr) return;
      // Bundle the server entry (all dependencies inlined, so module formats never matter).
      const tmp = path.resolve(root, "node_modules/.prerender");
      try {
        await build({
          root,
          configFile: false,
          logLevel: "error",
          publicDir: false,
          esbuild: { jsx: "automatic" },
          ssr: { noExternal: true },
          build: {
            ssr: path.resolve(root, "src/entry-server.tsx"),
            outDir: tmp,
            emptyOutDir: true,
            copyPublicDir: false,
            rollupOptions: {
              output: { entryFileNames: "entry-server.mjs" },
              onwarn(warning, warn) {
                if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
              },
            },
          },
          resolve: {
            alias: [
              // The backend client needs a browser; nothing calls it while rendering to a string.
              {
                find: "@/integrations/supabase/client",
                replacement: path.resolve(root, "scripts/prerender-backend-stub.ts"),
              },
              { find: "@", replacement: path.resolve(root, "src") },
            ],
          },
        });
        const { render } = (await import(
          pathToFileURL(path.join(tmp, "entry-server.mjs")).href
        )) as { render: (url: string) => Rendered };
        const shell = readFileSync(path.join(outDir, "index.html"), "utf8");
        for (const route of PRERENDER_ROUTES) {
          const page = mergeIntoShell(shell, render(route));
          const name = route.replace(/^\//, "");
          mkdirSync(path.join(outDir, name), { recursive: true });
          writeFileSync(path.join(outDir, name, "index.html"), page);
          writeFileSync(path.join(outDir, `${name}.html`), page);
        }
        console.log(`prerendered ${PRERENDER_ROUTES.join(", ")}`);
      } catch (err) {
        // Never fail a publish over this: the pages still work as a normal SPA.
        console.warn("prerender skipped:", err);
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }
    },
  };
}
