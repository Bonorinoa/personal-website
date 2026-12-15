# Project rules

- The Resume page's CV link uses `src/assets/resume.pdf.asset.json`; host replacement PDFs with Lovable Assets to avoid committing binary documents.
- Shared Navigation and Footer match each public page’s main container width and horizontal spacing; keep the homepage’s explicit alignment override to preserve its atelier layout.
- Consulting writing columns use shared CSS subgrid rows at desktop sizes so descriptions align despite different title lengths.
- Consulting services live in `PILLARS` (`src/data/consulting.ts`); the active column is the `?service=` URL param, shared by the terminal and the inquiry form's `topic`. Why: deep links and the saved inquiry must agree.
- Terminal shortcut rules stay in the pure `src/lib/terminalKeys.ts` (tested); single-key shortcuts must pause in fields and stay switchable off. Why: WCAG 2.1.4.
- `consulting-agent` keeps its own service summary in the function file; update it when `PILLARS` copy changes. Why: edge functions cannot import from `src/`.
- Portfolio cards carry `problem` in `artifacts.json`; a card with no repository uses `badge` + `extraLinks`, and principle "See:" links target artifact ids (`PRINCIPLES`, tested). Why: anchors and card ids must agree.
- `/cv.pdf` is a route (`CvRedirect`) that forwards to the résumé asset; never add a PDF under `public/`. Why: one résumé file, old links keep working.
- Portfolio relative dates ("today / 2d ago") come only from `src/lib/relTime.ts` (tested). Why: the card and its sparkline must agree.
- `consulting-agent` answers only requests whose Origin is this site or its previews (`isSiteOrigin`); add new domains there.
- `public/llms.txt` summarises the three pages for AI search; update it when services or headline projects change.
- Public pages are prerendered at build by `scripts/prerender-plugin.ts` (via `src/entry-server.tsx`); add a new public route to `PRERENDER_ROUTES` and keep page render code free of `window`/`document` outside effects. Why: crawlers read each page's own head and text without scripts.
- The Portfolio page lives at `/portfolio`; `/build` is `BuildRedirect` (client redirect + prerendered canonical/refresh stub) and must stay. Internal names (`Build.tsx`, mode `build`) are unchanged. Why: old links and indexed URLs keep working.
- Admin inbox reads throw backend errors to React Query instead of returning an empty list. Why: failed reads must show the existing error and Retry state, not imply that no items exist.
- The admin panel reads and writes `inbox_items` only through the `admin-inbox` function (admin email check, service role); the table stays deny-all. Why: direct client access is refused by design.
- The Consulting form submits through the `submit-inquiry` function, which stores the row and then calls `notifyOwner`; the visitor's result depends only on the insert. Why: every inquiry must be stored even when the owner email is not sent.
