// Build-time entry: renders one route to an HTML string for scripts/prerender-plugin.ts.
import { renderToString } from "react-dom/server";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import { StaticRouter } from "react-router-dom";
import { AppProviders, AppRoutes } from "./App";
import { prerenderedWorld } from "./hooks/useWorld";

export function render(url: string) {
  prerenderedWorld.current = null;
  const helmetContext: { helmet?: HelmetServerState } = {};
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <AppProviders>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </AppProviders>
    </HelmetProvider>,
  );
  const h = helmetContext.helmet;
  return {
    html,
    world: prerenderedWorld.current,
    head: {
      title: h?.title.toString() ?? "",
      meta: h?.meta.toString() ?? "",
      link: h?.link.toString() ?? "",
      script: h?.script.toString() ?? "",
    },
  };
}
