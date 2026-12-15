import type { MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Evidence for each principle: ids of Portfolio cards on the same page. */
export const PRINCIPLES = [
  {
    label: 'Design the system first',
    body: 'The design doc with failure modes and metrics of success is a v0 deliverable shipped in the first commit.',
    see: [
      { label: 'LeanEcon v4', id: 'project-leanecon-v4' },
      { label: 'Silicus TA', id: 'project-silicus-ta-asfai' },
    ],
  },
  {
    label: 'Observability is a first-class citizen',
    body: 'Agentic systems are easier to inspect when modeled as State Machines.\u00a0States, transitions, and frozen runs make a system observable.',
    see: [
      { label: 'Loro', id: 'project-loro' },
      { label: 'Silicus TA', id: 'project-silicus-ta-asfai' },
    ],
  },
  {
    label: 'Open-source by default',
    body: 'I default to open-source and local models, so the work stays auditable and reusable by educators and researchers.',
    see: [
      { label: 'cvprofiles', id: 'project-cvprofiles' },
      { label: 'Kevin', id: 'project-kevin' },
    ],
  },
];

interface BuildPhilosophyProps {
  /** Called before jumping to a card, so the page can show every card first. */
  onJump?: () => void;
}

export const BuildPhilosophy = ({ onJump }: BuildPhilosophyProps) => {
  const reduce = useReducedMotion();

  const jumpTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    onJump?.();
    // Wait a frame so a cleared filter has put the card back on the page.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        el.querySelector<HTMLElement>('article')?.focus({ preventScroll: true });
        el.classList.remove('card-highlight');
        void el.offsetWidth; // restart the highlight when the same card is picked twice
        el.classList.add('card-highlight');
        window.setTimeout(() => el.classList.remove('card-highlight'), 2000);
      }),
    );
  };

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55, ease: EASE }}
      className="mb-14 sm:mb-20"
      aria-labelledby="how-i-work"
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-cobalt mb-5 sm:mb-6">
        02 / How I work
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-7">
          <h2
            id="how-i-work"
            className="font-mono text-2xl sm:text-3xl leading-[1.15] tracking-tight font-medium mb-5"
          >
            Generative Systems
          </h2>
          <div className="space-y-4 max-w-xl text-base leading-relaxed text-foreground/85">
            <p>
              I build systems the way Joshua Epstein builds generative models
              in <em>Generative Social Science</em>: not by predicting every
              outcome, but by writing the local rules that let outcomes emerge.
              Most of the code I ship is written by agents. Thus my work moves
              upstream - setting the constraints, defining the observability
              standards, and designing the evaluation experiments; the agents
              implement against that specification.
            </p>
            <p>
              Just like in adaptive complex systems, unexpected outcomes are
              bound to emerge from time to time with agentic workflows. These
              "emergent" outcomes point to limitations I don't yet understand,
              so I design harnesses — interfaces, autoresearch loops, decision
              rules — that let me steer without needing to determine every
              result. A systems mindset is not about drawing boxes; it is about
              making the work inspectable, repeatable, and accountable. It lets
              me focus on the object that matters: a user behind a product or a
              question behind a research project.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-4">
            Principles
          </div>
          <ul className="hairline-t">
            {PRINCIPLES.map((p, i) => (
              <li key={p.label} className="hairline-b py-4">
                <div className="flex gap-3">
                  <span className="font-mono text-[11px] text-cobalt pt-[3px] shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="font-mono text-sm text-foreground mb-1">
                      {p.label}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {p.body}
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                      See:{' '}
                      {p.see.map((s, j) => (
                        <span key={s.id}>
                          {j > 0 && ', '}
                          <a
                            href={`#${s.id}`}
                            onClick={(e) => jumpTo(e, s.id)}
                            className="link-cobalt inline-block py-1"
                          >
                            {s.label}
                          </a>
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.section>
  );
};
