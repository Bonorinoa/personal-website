# Consulting page redesign: the terminal

## What changes for a visitor

The Consulting page becomes one short story with a terminal at its centre. A visitor picks the problem they have, and the terminal prints how I define that problem, what I do about it, proof that I have done it before, and how to start.

```text
§ Consulting
Evidence you can safely act on.
[ scroll to read the method ]   [ skip to services ]

SELECT A PROBLEM
[1] Audit a measure   [2] Simulate a population   [3] Run AI you own   [4] Other
+----------------------------------------------------------------------+
| > select 03_private_ai                                               |
| THE PROBLEM      ...                                                 |
| WHAT I DO        ...                                                 |
| EVIDENCE         Silicus TA 3.0 · loro-starter                       |
| START            [c] Book a call   [d] Describe it in writing        |
+----------------------------------------------------------------------+
| 1-4 switch · j/k next/prev · c call · d write · ? keys               |
+----------------------------------------------------------------------+

§ Method (short)      three stages, one line each, link to the essay
§ Institutions        one paragraph, link to perwellgroup.com
§ Also written        unchanged
§ Start here          the existing form
```

The page stays in the cream paper look of Resume. The terminal is paper, hairlines, ink and oxblood with mono type; no dark mode.

## The four columns

1. **Audit a measure.** The current three-stage review (upstream, midstream, downstream) condensed into one column. Evidence: cvprofiles (repo and live demo), the Construct-Identified Inference essay.
2. **Simulate a population.** Survey-anchored socio-economic digital twins, stated plainly as synthetic respondent panels, not engineering twins. Evidence: the Oxford–IDB Colombia preregistration (OSF), Synthetic Cultural Agents from Aggregate Anchors, the non-WEIRD paper.
3. **Run AI you own.** For households and small businesses. Evidence bundles the two repositories, with copy taken from what they say today:
   - **loro-starter**: private network with no public ports, open-weight models only, about $10–13 a month measured against a $15 cap, voice reply in 3.7 s today. It keeps its own live / in progress / planned ledger, which I will quote rather than round up. The licence label shows whatever the repository says; it reads MIT right now and will show Apache 2.0 once you switch it.
   - **Silicus TA 3.0** (ASFAI): the AI proposes, the teacher confirms, published versions cannot change, course records stay in the teacher's browser. Framed as "AI with a human checkpoint", not as local AI: the hosted demo sends source text through Vercel and a model provider, and the repository says so. The demo link is marked passcode-gated.
4. **Other.** A prompt line where the visitor types their problem in their own words. Two ways out:
   - **Ask the agent**: a short answer saying whether it fits one of the three columns (and jumping there), or that it is outside what I do. It answers only from this page's content and never quotes prices or promises availability.
   - **Ask Augusto**: carries the typed text into the existing form so nothing is retyped.

## Keys and accessibility

- `1`–`4` switch column, `j`/`k` and arrow keys move between columns, `c` opens the calendar, `d` jumps to the form, `?` shows the key list, `Esc` closes it.
- Shortcuts are off while typing in any field, and the tab row works with Tab and arrow keys alone.
- The columns are real tabs for screen readers; a change of column is announced once.
- The typing effect is brief and skipped entirely for visitors who ask for reduced motion. The full text is always in the page, so nothing depends on the animation.
- At phone width the tabs become a 2×2 grid, the key hints are hidden, and nothing scrolls sideways.

## What goes and what stays

- Removed: the "Two ways to work" cards, the stage net with its side panel, "What you get" as a separate section (its three lines move into the START block of each column).
- Kept as is: the form and its inbox, the Calendly hand-off after sending, "Also written", the closing lines, navigation and footer alignment.
- Perwell becomes one paragraph with a link out.
- The form gains one line showing which column the visitor came from, saved with the inquiry.
- Homepage link text "§ Independent review for a named decision →" is updated to match the broader page.

## Technical details

- New `src/components/consulting/ServiceTerminal.tsx` (tablist, panels, key handler, help overlay, typing effect with `prefers-reduced-motion` bypass) and `AskAgent.tsx` for column 4.
- `src/data/consulting.ts`: replace `NODES`/`WORK_WAYS`/`WHAT_YOU_GET` with a `PILLARS` array (problem, approach bullets, evidence items with status notes, CTA labels); keep `WRITING`, `CALENDLY_LINK`, `NOTES`.
- `src/pages/Consulting.tsx`: new hero with the two jump links, terminal, short method strip, Perwell paragraph; update title and meta descriptions. Delete `NomologicalNet.tsx`.
- `DecisionForm.tsx`: accept a prefilled description and a `topic` value; shared through a small page-level state, no router changes.
- Backend: migration adding a nullable `topic` column to `consulting_inquiries`; `consulting-inquiries` function accepts and validates it; Admin → Inquiries shows it.
- New public function `consulting-agent` using the Lovable AI Gateway (`@lovable.dev/ai-gateway`, default model, strict JSON output: `fit`, `pillar`, `reply`). Input capped at 600 characters, reply capped short, system prompt built from `PILLARS`, no conversation history, nothing stored, honeypot reused. If the call fails the UI falls back to "Ask Augusto".
- Test: unit test for the key-handler mapping (keys ignored while typing; 1–4, j/k wrap) and for the topic validation.
- Checks: Playwright at 1280 and 390px for tab switching by click and by key, focus order, reduced motion, form prefill, no horizontal overflow; one live agent question.

## Open points I will settle while building unless you say otherwise

- Column 3 is titled "Run AI you own" rather than "sovereign AI", to read plainly for households.
- The agent is a single question and answer, not a chat.
