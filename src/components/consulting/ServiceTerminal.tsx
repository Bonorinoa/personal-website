import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CALENDLY_LINK, LORO_REPO_API, PILLARS, type Pillar, type PillarId } from '@/data/consulting';
import { isTypingTarget, resolveTerminalKey } from '@/lib/terminalKeys';
import { AskAgent } from './AskAgent';

interface ServiceTerminalProps {
  active: PillarId;
  onSelect: (id: PillarId) => void;
  /** Scrolls to the written form, optionally carrying text into it. */
  onWrite: (text?: string) => void;
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--oxblood))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--paper))]';
const linkClass = `text-[hsl(var(--oxblood))] underline decoration-[hsl(var(--oxblood)/0.35)] underline-offset-4 hover:decoration-[hsl(var(--oxblood))] ${focusRing}`;
const label = 'text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--oxblood))]';
const prose = 'max-w-[68ch] text-[13px] leading-[1.75] text-foreground/90';

const KEYS: [string, string][] = [
  ['1 – 4', 'switch column'],
  ['j / k', 'next / previous column'],
  ['← →', 'move between tabs when one is focused'],
  ['c', 'book a call'],
  ['d', 'describe it in writing'],
  ['?', 'show or hide this list'],
  ['Esc', 'close this list'],
];

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Types the command once per column; prints it at once when motion is reduced. */
function useTyped(text: string) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (reducedMotion()) {
      setShown(text);
      return;
    }
    setShown('');
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) window.clearInterval(timer);
    }, 16);
    return () => window.clearInterval(timer);
  }, [text]);
  return shown;
}

/** The licence label follows the repository, so it changes when the repository does. */
function useLoroLicence() {
  const { data } = useQuery({
    queryKey: ['github-licence', LORO_REPO_API],
    queryFn: async () => {
      const res = await fetch(LORO_REPO_API);
      if (!res.ok) throw new Error(`GitHub ${res.status}`);
      const repo = await res.json();
      return (repo?.license?.spdx_id as string | undefined) ?? null;
    },
    staleTime: Infinity,
    retry: false,
  });
  return data && data !== 'NOASSERTION' ? data : null;
}

function Block({ title, delay, children }: { title: string; delay: number; children: React.ReactNode }) {
  return (
    <section
      className="term-in grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-[8.5rem_minmax(0,1fr)]"
      style={{ animationDelay: `${delay}ms` }}
    >
      <h3 className={`${label} md:pt-[3px]`}>{title}</h3>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function PillarOutput({ pillar, onWrite }: { pillar: Pillar; onWrite: () => void }) {
  const licence = useLoroLicence();

  return (
    <div className="space-y-7">
      <Block title="The problem" delay={120}>
        <p className={prose}>{pillar.problem}</p>
      </Block>

      <Block title="What I do" delay={220}>
        <ul className="space-y-2">
          {pillar.approach?.map((line) => (
            <li key={line} className={`${prose} flex gap-3`}>
              <span aria-hidden="true" className="text-[hsl(var(--oxblood))]">*</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
        {pillar.glosses && (
          <div className="mt-3 space-y-1">
            {pillar.glosses.map((gloss) => (
              <p key={gloss} className="max-w-[68ch] text-[12px] leading-relaxed text-[hsl(var(--muted-ink))]">
                {gloss}
              </p>
            ))}
          </div>
        )}
      </Block>

      <Block title="Evidence" delay={320}>
        <ol className="space-y-5">
          {pillar.evidence?.map((item, i) => (
            <li key={item.title} className="flex gap-3">
              <span aria-hidden="true" className="text-[13px] leading-[1.75] text-[hsl(var(--muted-ink))]">
                {i + 1}.
              </span>
              <div className="min-w-0">
                <div className="text-[13px] leading-[1.75]">
                  <span className="font-medium text-foreground">{item.title}</span>
                  <span className="text-[hsl(var(--muted-ink))]">
                    {' '}
                    — {item.kind}
                    {item.title === 'loro-starter' && licence ? ` · ${licence}` : ''}
                  </span>
                </div>
                <p className={`${prose} mt-1`}>{item.line}</p>
                {item.note && (
                  <p className="mt-1 max-w-[68ch] text-[12px] italic leading-relaxed text-[hsl(var(--muted-ink))]">
                    {item.note}
                  </p>
                )}
                <div className="mt-1 flex flex-wrap gap-x-5">
                  {item.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`${linkClass} inline-flex min-h-[44px] items-center text-[13px] sm:min-h-[32px]`}
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Block>

      <Block title="Start" delay={420}>
        <p className={prose}>{pillar.start}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={CALENDLY_LINK}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex min-h-[44px] items-center rounded-[2px] border border-[hsl(var(--oxblood))] bg-[hsl(var(--oxblood))] px-4 text-[12px] tracking-wide text-[hsl(var(--paper))] transition-colors hover:bg-[hsl(var(--oxblood)/0.88)] ${focusRing}`}
          >
            <span aria-hidden="true" className="mr-2 hidden opacity-70 sm:inline">[c]</span>
            Book a 20-minute call ↗
          </a>
          <button
            type="button"
            onClick={onWrite}
            className={`inline-flex min-h-[44px] items-center rounded-[2px] border border-[hsl(var(--oxblood))] px-4 text-[12px] tracking-wide text-[hsl(var(--oxblood))] transition-colors hover:bg-[hsl(var(--oxblood))] hover:text-[hsl(var(--paper))] ${focusRing}`}
          >
            <span aria-hidden="true" className="mr-2 hidden opacity-70 sm:inline">[d]</span>
            Describe it in writing ↓
          </button>
        </div>
      </Block>
    </div>
  );
}

export function ServiceTerminal({ active, onSelect, onWrite }: ServiceTerminalProps) {
  const index = Math.max(0, PILLARS.findIndex((p) => p.id === active));
  const pillar = PILLARS[index];
  const typed = useTyped(pillar.command);
  const [helpOpen, setHelpOpen] = useState(false);
  const [keysOn, setKeysOn] = useState(true);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Page-wide shortcuts. Off while typing in a field, and switchable off.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const action = resolveTerminalKey(event, {
        index,
        count: PILLARS.length,
        typing: isTypingTarget(event.target),
        enabled: keysOn,
      });
      if (!action) return;
      if (action.type === 'close') {
        setHelpOpen(false);
        return;
      }
      event.preventDefault();
      if (action.type === 'select') onSelect(PILLARS[action.index].id);
      if (action.type === 'call') window.open(CALENDLY_LINK, '_blank', 'noopener,noreferrer');
      if (action.type === 'write') onWrite();
      if (action.type === 'help') setHelpOpen((open) => !open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, keysOn, onSelect, onWrite]);

  const onTabKey = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const last = PILLARS.length - 1;
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    if (next < 0) return;
    event.preventDefault();
    onSelect(PILLARS[next].id);
    tabRefs.current[next]?.focus();
  };

  // Phones: the panel is long, so its last line leads back to the selector.
  const backToTabs = () => {
    document
      .getElementById('service-tabs-label')
      ?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    tabRefs.current[index]?.focus({ preventScroll: true });
  };

  return (
    <div className="font-mono">
      <div id="service-tabs-label" className="scroll-mt-20 text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--muted-ink))]">
        Select a problem
      </div>

      <div
        role="tablist"
        aria-labelledby="service-tabs-label"
        className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4"
      >
        {PILLARS.map((p, i) => {
          const selected = p.id === active;
          return (
            <button
              key={p.id}
              ref={(el) => (tabRefs.current[i] = el)}
              type="button"
              role="tab"
              id={`service-tab-${p.id}`}
              aria-selected={selected}
              aria-controls="service-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(p.id)}
              onKeyDown={onTabKey}
              className={`flex min-h-[52px] items-center gap-2 rounded-[2px] border px-3 py-2 text-left text-[12px] leading-snug transition-colors sm:text-[13px] ${focusRing} ${
                selected
                  ? 'border-[hsl(var(--oxblood))] bg-[hsl(var(--oxblood))] text-[hsl(var(--paper))]'
                  : 'border-[hsl(var(--rule))] bg-[hsl(var(--paper))] text-foreground hover:border-[hsl(var(--oxblood))] hover:text-[hsl(var(--oxblood))]'
              }`}
            >
              <span aria-hidden="true" className={selected ? 'opacity-70' : 'text-[hsl(var(--muted-ink))]'}>
                [{p.key}]
              </span>
              <span>{p.tab}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing: {pillar.tab}
      </p>

      <div className="mt-3 overflow-hidden rounded-[3px] border border-[hsl(var(--ink)/0.55)] bg-[hsl(var(--paper))]">
        <div className="flex items-center justify-between gap-4 border-b border-[hsl(var(--rule))] bg-[hsl(var(--paper-deep)/0.6)] px-4 py-2 text-[11px] text-[hsl(var(--muted-ink))]">
          <span className="min-w-0 truncate">consulting — augusto@tucumán</span>
          <span className="hidden truncate sm:block">{pillar.status}</span>
        </div>

        <div
          role="tabpanel"
          id="service-panel"
          aria-labelledby={`service-tab-${pillar.id}`}
          tabIndex={0}
          className={`px-4 py-6 sm:px-7 sm:py-8 ${focusRing}`}
        >
          <p className="text-[13px] text-foreground">
            <span aria-hidden="true">
              <span className="text-[hsl(var(--oxblood))]">&gt;</span> {typed}
              <span className="cursor-blink text-[hsl(var(--oxblood))]">▍</span>
            </span>
            <span className="sr-only">{pillar.command}</span>
          </p>
          <p className="mt-1 text-[12px] text-[hsl(var(--muted-ink))] sm:hidden">{pillar.status}</p>

          <div key={pillar.id} className="mt-6">
            {pillar.id === 'other' ? (
              <AskAgent onSelect={onSelect} onAskAugusto={(text) => onWrite(text)} />
            ) : (
              <PillarOutput pillar={pillar} onWrite={() => onWrite()} />
            )}
          </div>

          <button
            type="button"
            onClick={backToTabs}
            className={`mt-8 inline-flex min-h-[44px] items-center text-[12px] sm:hidden ${linkClass}`}
          >
            ← change problem
          </button>
        </div>

        {helpOpen && (
          <div
            id="terminal-keys"
            role="region"
            aria-label="Keyboard shortcuts"
            className="border-t border-[hsl(var(--rule))] bg-[hsl(var(--paper-deep)/0.6)] px-4 py-4 sm:px-7"
          >
            <dl className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-1 text-[12px] sm:max-w-md">
              {KEYS.map(([key, what]) => (
                <div key={key} className="contents">
                  <dt className="text-[hsl(var(--oxblood))]">{key}</dt>
                  <dd className="text-foreground/85">{what}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[11px] text-[hsl(var(--muted-ink))]">
              Shortcuts pause while you type in a field. Everything here also works with Tab, Enter and the mouse.
            </p>
          </div>
        )}

        <div className="hidden items-center justify-between gap-4 border-t border-[hsl(var(--rule))] px-4 py-2 text-[11px] text-[hsl(var(--muted-ink))] sm:flex">
          <span aria-hidden="true" className={keysOn ? '' : 'line-through opacity-60'}>
            1–4 switch · j/k next/prev · c call · d write · ? keys
          </span>
          <span className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              aria-pressed={keysOn}
              onClick={() => setKeysOn((on) => !on)}
              className={`underline decoration-dotted underline-offset-4 hover:text-[hsl(var(--oxblood))] ${focusRing}`}
            >
              Shortcuts: {keysOn ? 'on' : 'off'}
            </button>
            <button
              type="button"
              aria-expanded={helpOpen}
              aria-controls="terminal-keys"
              onClick={() => setHelpOpen((open) => !open)}
              className={`underline decoration-dotted underline-offset-4 hover:text-[hsl(var(--oxblood))] ${focusRing}`}
            >
              {helpOpen ? 'Hide keys' : 'Show keys'}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
