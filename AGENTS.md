# Project rules

- The Resume page's CV link uses `src/assets/resume.pdf.asset.json`; host replacement PDFs with Lovable Assets to avoid committing binary documents.
- Shared Navigation and Footer match each public page’s main container width and horizontal spacing; keep the homepage’s explicit alignment override to preserve its atelier layout.
- Consulting writing columns use shared CSS subgrid rows at desktop sizes so descriptions align despite different title lengths.
- Consulting services live in `PILLARS` (`src/data/consulting.ts`); the active column is the `?service=` URL param, shared by the terminal and the inquiry form's `topic`. Why: deep links and the saved inquiry must agree.
- Terminal shortcut rules stay in the pure `src/lib/terminalKeys.ts` (tested); single-key shortcuts must pause in fields and stay switchable off. Why: WCAG 2.1.4.
- `consulting-agent` keeps its own service summary in the function file; update it when `PILLARS` copy changes. Why: edge functions cannot import from `src/`.
- Portfolio cards carry `problem` in `artifacts.json`; a card with no repository uses `badge` + `extraLinks`, and principle "See:" links target artifact ids (`PRINCIPLES`, tested). Why: anchors and card ids must agree.
