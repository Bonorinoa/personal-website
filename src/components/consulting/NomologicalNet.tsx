import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { DEMOS_LINE, METHOD_ESSAY_LINK, NODES, type ConsultingNode } from '@/data/consulting';

function nodeById(id: ConsultingNode['id']) {
  return NODES.find((node) => node.id === id) ?? NODES[1];
}

const linkClass =
  'font-serif text-[14px] text-[hsl(var(--oxblood))] underline decoration-[hsl(var(--oxblood)/0.35)] underline-offset-4 hover:decoration-[hsl(var(--oxblood))]';

function StagePanel({ node }: { node: ConsultingNode }) {
  return (
    <div className="w-full">
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--oxblood))]">
        {node.id} · {node.title}
      </div>
      <h2 className="mt-4 max-w-[18ch] font-serif text-2xl sm:text-[28px] font-medium leading-tight">
        {node.question}
      </h2>
      <p className="mt-5 max-w-[56ch] font-serif text-[15px] leading-relaxed text-foreground/85">{node.body}</p>
      {node.bodyNote && (
        <p className="mt-3 max-w-[56ch] font-serif text-[15px] leading-relaxed text-foreground/85">{node.bodyNote}</p>
      )}
      <p className="mt-5 max-w-[56ch] font-serif text-[15px] leading-relaxed text-foreground/85">
        <strong className="font-semibold">The reduction:</strong> {node.reduction}
      </p>
      {node.glosses && node.glosses.length > 0 && (
        <div className="mt-4 max-w-[56ch] space-y-1">
          {node.glosses.map((gloss) => (
            <p key={gloss} className="font-serif text-[14px] italic leading-relaxed text-[hsl(var(--muted-ink))]">
              {gloss}
            </p>
          ))}
        </div>
      )}
      {node.example && (
        <p className="mt-4 max-w-[56ch] font-serif text-[14px] italic leading-relaxed text-[hsl(var(--muted-ink))]">
          {node.example}
        </p>
      )}
      <div className="mt-7 border-t border-[hsl(var(--rule))] pt-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--muted-ink))]">Evidence</div>
        {node.links.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {node.links.map((link) =>
              link.href ? (
                <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className={linkClass}>
                  {link.label}
                </a>
              ) : (
                <span key={link.label} className="font-serif text-[14px] italic text-[hsl(var(--muted-ink))]">
                  {link.label}
                </span>
              ),
            )}
          </div>
        ) : (
          <p className="mt-3 font-serif text-[14px] italic text-[hsl(var(--muted-ink))]">
            {DEMOS_LINE}{' '}
            <a href={METHOD_ESSAY_LINK} target="_blank" rel="noreferrer" className={`${linkClass} not-italic`}>
              Read the essay →
            </a>
          </p>
        )}
      </div>
    </div>
  );
}

export function NomologicalNet() {
  const [active, setActive] = useState<ConsultingNode['id']>('02');
  const current = nodeById(active);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  // Render the stage panel in exactly one place so its heading appears once.
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!current) return null;

  const select = (id: ConsultingNode['id']) => {
    setActive(id);
    if (typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      itemRefs.current[id]?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(290px,.86fr)_1.14fr] border border-[hsl(var(--rule))] rounded-[2px] overflow-hidden">
      <div className="bg-[hsl(var(--paper-deep))] px-5 py-6 sm:px-7 sm:py-8 md:border-r border-[hsl(var(--rule))]">
        <div role="list" aria-label="Empirical research stages">
          {NODES.map((node, index) => {
            const isActive = node.id === active;
            const panelId = `stage-panel-${node.id}`;
            return (
              <div key={node.id} role="listitem" ref={(el) => (itemRefs.current[node.id] = el)}>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => select(node.id)}
                  aria-pressed={isActive}
                  aria-expanded={isActive}
                  aria-controls={panelId}
                  className={`h-auto min-h-[64px] md:min-h-[92px] w-full justify-start whitespace-normal rounded-[2px] border bg-[hsl(var(--paper))] px-4 py-3 text-left hover:bg-[hsl(var(--paper))] hover:text-foreground focus-visible:ring-[hsl(var(--oxblood))] ${
                    isActive
                      ? 'border-[hsl(var(--oxblood))] opacity-100 shadow-[5px_5px_0_0_hsl(var(--oxblood)/0.16)]'
                      : 'border-[hsl(var(--rule))] opacity-70 hover:opacity-100 hover:border-[hsl(var(--oxblood)/0.5)] hover:shadow-[3px_3px_0_0_hsl(var(--oxblood)/0.1)]'
                  }`}
                >
                  <span className="grid w-full grid-cols-[2rem_1fr] gap-x-3">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[hsl(var(--oxblood))]">{node.id}</span>
                    <span>
                      <span className="block font-serif text-[18px] font-medium leading-none">{node.title}</span>
                      <span className="mt-2 block font-serif text-[13px] font-normal leading-snug text-[hsl(var(--muted-ink))] line-clamp-2 md:line-clamp-none">
                        {node.scope}
                      </span>
                    </span>
                  </span>
                </Button>
                {isActive && !isDesktop && (
                  <div
                    id={panelId}
                    className="md:hidden mt-3 rounded-[2px] border border-[hsl(var(--rule))] bg-[hsl(var(--paper))] p-5"
                    aria-live="polite"
                  >
                    <StagePanel node={node} />
                  </div>
                )}
                {index < NODES.length - 1 && (
                  <div className="pipeline-connector" aria-hidden="true">
                    <span className={`pipeline-glint ${index === 1 ? 'pipeline-glint-late' : ''}`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="hidden md:flex min-h-0 md:min-h-[460px] items-center bg-[hsl(var(--paper))] p-5 sm:p-9 lg:p-12">
        <div className="w-full" aria-live="polite">
          {isDesktop && <StagePanel node={current} />}
        </div>
      </div>
    </div>
  );
}
