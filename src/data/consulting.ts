export const CONSULTING_INBOX = 'agbonorino@proton.me';
export const CALENDLY_LINK = 'https://calendly.com/agbonorino-proton';

export type PillarId = 'measure' | 'population' | 'private-ai' | 'other';

export interface EvidenceLink {
  label: string;
  href: string;
}

export interface EvidenceItem {
  title: string;
  kind: string;
  line: string;
  /** Honest status or limit, shown in italics under the line. */
  note?: string;
  links: EvidenceLink[];
}

export interface Pillar {
  id: PillarId;
  /** Number key and index label. */
  key: '1' | '2' | '3' | '4';
  tab: string;
  command: string;
  status: string;
  problem?: string;
  approach?: string[];
  glosses?: string[];
  evidence?: EvidenceItem[];
  /** What an engagement looks like. */
  start?: string;
}

export const LORO_REPO_API = 'https://api.github.com/repos/Bonorinoa/loro-starter';

export const PILLARS: Pillar[] = [
  {
    id: 'measure',
    key: '1',
    tab: 'Audit a measure',
    command: 'select 01_measure_audit',
    status: 'construct validity as partial identification',
    problem:
      'A team is about to act on a score, an index or a test result without knowing whether the conclusion survives a different, equally reasonable way of building that number.',
    approach: [
      "Before the measure is built: review what you want to capture and the candidate measures, and trace where each number comes from.",
      "Once it exists: find the set of measures your assumptions can't rule out (M*). If that set is empty, the claim as stated isn't supported, and that is a finding.",
      'Before the decision: the range of answers the data allows [L, U], turned into act now, act with a hedge, or collect one more thing first.',
    ],
    glosses: [
      "M* — the measures your assumptions can't rule out.",
      '[L, U] — the lowest and highest answer the data allows.',
    ],
    evidence: [
      {
        title: 'cvprofiles',
        kind: 'Open-source Python package',
        line: 'Reports which measurements survive your own theory and the range of conclusions they permit. Try it on a sample dataset in the live demo.',
        links: [
          { label: 'Live demo', href: 'https://cvprofiles-demo.streamlit.app/' },
          { label: 'Repository', href: 'https://github.com/Bonorinoa/cvprofiles' },
        ],
      },
      {
        title: 'Construct-Identified Inference',
        kind: 'Essay',
        line: 'The method in plain terms: measurement, specification and sampling as three separate uncertainties.',
        links: [{ label: 'Read the essay', href: 'https://augustogbonorino.substack.com/p/construct-identified-inference' }],
      },
    ],
    start:
      "A 20-minute call about the question and the data behind it, then a short written memo: what the evidence supports, what it doesn't, and what to collect next.",
  },
  {
    id: 'population',
    key: '2',
    tab: 'Simulate a population',
    command: 'select 02_synthetic_panel',
    status: 'survey-anchored digital twins',
    problem:
      "You need to know how a population would respond to a policy, a message or a price, and you can't field a survey for every question. Off-the-shelf AI personas answer too agreeably and drift toward rich, Western respondents.",
    approach: [
      'Build a panel of synthetic respondents anchored to real survey data. These are social and economic twins of people, not engineering twins of machines.',
      'Write down, before any run, which human patterns the panel must reproduce and how that will be checked.',
      'Report where the panel fails, so you know which questions it may be used for and which it may not.',
    ],
    evidence: [
      {
        title: 'Latin America Digital Twin study, Colombia',
        kind: 'Preregistration · OSF, 2026',
        line: 'A twin panel of 1,000 Colombians, with construction and every analysis fixed before fieldwork. Co-author, with the Talking to Machines group at Nuffield College, Oxford.',
        links: [{ label: 'OSF record', href: 'https://doi.org/10.17605/OSF.IO/U9TZM' }],
      },
      {
        title: 'Synthetic Cultural Agents from Aggregate Anchors',
        kind: 'Working paper',
        line: 'Sixteen country adapters tested on twenty-three World Values Survey items, with the checks reported separately and the failures included.',
        links: [
          { label: 'arXiv', href: 'https://arxiv.org/abs/2610.06562' },
          { label: 'Repository', href: 'https://github.com/EconLLM-Lab/SCA2_PofW' },
        ],
      },
      {
        title: 'LLMs model non-WEIRD populations',
        kind: 'Paper · forthcoming, Research in Experimental Economics',
        line: 'Experiments on whether simulated respondents reproduce behaviour outside Western samples.',
        links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2501.06834' }],
      },
    ],
    start:
      'A 20-minute scoping call, then a written design: which survey anchors, which checks, and what the panel may and may not be used for.',
  },
  {
    id: 'private-ai',
    key: '3',
    tab: 'Run AI you own',
    command: 'select 03_private_ai',
    status: 'households and small businesses',
    problem:
      "Assistant subscriptions run $20–200 per person each month, and your prompts, voice and memory sit on someone else's servers. Home-made setups tend to break on restart or leave a door open to the internet.",
    approach: [
      'A private network over Tailscale with no public ports. Its free tier is enough for a household or a small team.',
      'Open-weight models only, on your own hardware or through providers contracted to keep no data.',
      'The AI proposes and a person confirms. Every consequential step is logged, so the system can explain itself afterwards.',
      'A monthly cost stated up front, with what is live and what is still planned marked as such.',
    ],
    evidence: [
      {
        title: 'loro-starter',
        kind: 'Open blueprint',
        line: 'Architecture, decision guide and operations kit for a household AI network. The reference build runs at about $10–13 a month against a $15 cap, and answers by voice in 3.7 seconds at the median.',
        note: 'From its own ledger: the private hub, voice surface and verified tools are live; the move to a single runtime is in progress (December 2026); fully local document reading is planned for early 2027.',
        links: [
          { label: 'Repository', href: 'https://github.com/Bonorinoa/loro-starter' },
          { label: 'Blueprint', href: 'https://github.com/Bonorinoa/loro-starter/blob/main/BLUEPRINT.md' },
        ],
      },
      {
        title: 'Silicus TA 3.0',
        kind: 'Deployed prototype · ASFAI education committee',
        line: 'A gated state machine in production: grounded in the Marble skill taxonomy (1,912 topics, 4,000 links), the AI proposes and the teacher confirms. Every decision is recorded in a browser-local provenance ledger, with zero data retention on the paid model route.',
        note: 'The hosted demo needs a passcode, and there the source text passes through the host and a model provider; the repository says so. Self-hosting uses your own key.',
        links: [
          { label: 'Repository', href: 'https://github.com/Bonorinoa/SilicusTA--ASFAI' },
          { label: 'Hosted demo', href: 'https://silicus-ta.vercel.app' },
        ],
      },
    ],
    start:
      'A 20-minute call about who will use it and what must stay private, then a written build plan with the monthly cost.',
  },
  {
    id: 'other',
    key: '4',
    tab: 'Other',
    command: 'select 04_other',
    status: 'ask the agent, or ask me',
  },
];

export function pillarById(id: string | null | undefined): Pillar {
  return PILLARS.find((pillar) => pillar.id === id) ?? PILLARS[0];
}

/** What all three kinds of work have in common. */
export const METHOD: { id: string; title: string; line: string }[] = [
  { id: '01', title: 'Criteria first', line: 'What would count as success or failure is written down before the result exists.' },
  { id: '02', title: 'Checkable evidence', line: 'Code, data and a record of each decision ship with the answer.' },
  { id: '03', title: 'Stated limits', line: 'Every deliverable says plainly what it does not establish.' },
];

export const METHOD_ESSAY_LINK = 'https://augustogbonorino.substack.com/p/construct-identified-inference';

export const PERWELL = {
  text: "Organizations that need well-being or engagement measured and acted on, not only reviewed, work with Perwell Group, the small team I co-founded. It combines executive coaching, organizational research and AI; my part is the measurement.",
  linkLabel: 'perwellgroup.com ↗',
  href: 'https://perwellgroup.com/',
};

export interface WritingItem {
  kind: string;
  title: string;
  href: string;
  blurb: string;
}

export const WRITING: WritingItem[] = [
  {
    kind: 'Substack',
    title: 'Construct-Identified Inference',
    href: 'https://augustogbonorino.substack.com/p/construct-identified-inference',
    blurb: 'Measurement, specification, and sampling as three separate uncertainties.',
  },
  {
    kind: 'Preprint',
    title: 'Synthetic Cultural Agents',
    href: 'https://arxiv.org/abs/2501.06834',
    blurb: 'Whether simulated respondents preserve human patterns. Failures included.',
  },
  {
    kind: 'Column',
    title: 'La Gaceta · ADEPA',
    href: 'https://www.lagaceta.com.ar/nota/1153651/opinion/cartas-lectores-verificacion-social.html',
    blurb: 'Opinion writing in La Gaceta (Tucumán) on checking claims against local context and public data.',
  },
  {
    kind: 'Preregistration',
    title: 'LADT Colombia (OSF, 2026)',
    href: 'https://doi.org/10.17605/OSF.IO/U9TZM',
    blurb: 'A 1,000-person digital-twin panel, with every analysis fixed before fieldwork. Co-author.',
  },
];

export interface Note {
  quote: string;
  name: string;
  /** e.g. "Role, Org" */
  role: string;
  /** e.g. "Midstream" */
  stage?: string;
}

/**
 * Real client notes only. The section renders only when at least two exist.
 * Never add placeholder or invented entries here. Format example (commented out on purpose):
 *
 * {
 *   quote: 'Example quote text.',
 *   name: 'Jane Doe',
 *   role: 'Research Lead, Example Org',
 *   stage: 'Midstream',
 * },
 */
export const NOTES: Note[] = [];
