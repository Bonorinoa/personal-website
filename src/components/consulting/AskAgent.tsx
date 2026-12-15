import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PILLARS, type PillarId } from '@/data/consulting';

type Fit = Exclude<PillarId, 'other'> | 'none';

interface AskAgentProps {
  onSelect: (id: PillarId) => void;
  /** Carries the typed text to the written form. */
  onAskAugusto: (text: string) => void;
}

const MAX = 600;

const btn =
  'inline-flex min-h-[44px] items-center rounded-[2px] border px-4 font-mono text-[12px] tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--oxblood))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--paper))] disabled:cursor-not-allowed disabled:opacity-50';

export function AskAgent({ onSelect, onAskAugusto }: AskAgentProps) {
  const [question, setQuestion] = useState('');
  // Honeypot: hidden from people, often filled in by bots.
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'asking' | 'answered' | 'error'>('idle');
  const [answer, setAnswer] = useState<{ fit: Fit; reply: string } | null>(null);

  const text = question.trim();
  const ready = text.length >= 8;
  const fitPillar = answer && answer.fit !== 'none' ? PILLARS.find((p) => p.id === answer.fit) : undefined;

  const ask = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || status === 'asking') return;
    setStatus('asking');
    setAnswer(null);
    try {
      const { data, error } = await supabase.functions.invoke('consulting-agent', {
        body: { question: text, website },
      });
      if (error || !data?.reply) throw new Error(error?.message ?? 'No answer');
      setAnswer({ fit: data.fit as Fit, reply: String(data.reply) });
      setStatus('answered');
    } catch (err) {
      console.error('[consulting] agent unavailable:', err instanceof Error ? err.message : String(err));
      setStatus('error');
    }
  };

  return (
    <div className="term-in">
      <p className="max-w-[68ch] text-[13px] leading-[1.75] text-foreground/90">
        Not sure where your problem belongs? Describe it in a sentence or two. The agent says whether it fits one of
        the three columns; or send it straight to me.
      </p>

      <form onSubmit={ask} className="relative mt-5">
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="agent-website">Website</label>
          <input
            id="agent-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <label htmlFor="agent-question" className="block text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--oxblood))]">
          <span aria-hidden="true">&gt; </span>Your problem
        </label>
        <textarea
          id="agent-question"
          rows={3}
          maxLength={MAX}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. We run a small clinic and want to search our own documents without sending them to a cloud service"
          aria-describedby="agent-hint"
          className="mt-2 w-full rounded-[2px] border border-[hsl(var(--rule))] bg-[hsl(var(--paper))] px-3 py-2 font-mono text-[13px] leading-relaxed text-foreground outline-none transition-colors placeholder:text-[hsl(var(--muted-ink)/0.6)] focus:border-[hsl(var(--oxblood))]"
        />
        <div id="agent-hint" className="mt-1 flex flex-wrap justify-between gap-x-4 text-[11px] text-[hsl(var(--muted-ink))]">
          <span>Answered by an AI agent that has read this page. It can be wrong, and nothing you type here is saved.</span>
          <span>
            {question.length}/{MAX}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={!ready || status === 'asking'}
            className={`${btn} border-[hsl(var(--oxblood))] bg-[hsl(var(--oxblood))] text-[hsl(var(--paper))] hover:bg-[hsl(var(--oxblood)/0.88)]`}
          >
            {status === 'asking' ? 'Asking…' : 'Ask the agent'}
          </button>
          <button
            type="button"
            onClick={() => onAskAugusto(text)}
            className={`${btn} border-[hsl(var(--oxblood))] text-[hsl(var(--oxblood))] hover:bg-[hsl(var(--oxblood))] hover:text-[hsl(var(--paper))]`}
          >
            Ask Augusto ↓
          </button>
        </div>
      </form>

      <div aria-live="polite" className="mt-5 min-h-[1.5rem]">
        {status === 'asking' && <p className="text-[13px] text-[hsl(var(--muted-ink))]">reading<span className="cursor-blink">_</span></p>}
        {status === 'answered' && answer && (
          <div className="term-in border-l-2 border-[hsl(var(--oxblood)/0.6)] pl-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--muted-ink))]">Agent</div>
            <p className="mt-2 max-w-[68ch] text-[13px] leading-[1.75] text-foreground">{answer.reply}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              {fitPillar && (
                <button
                  type="button"
                  onClick={() => onSelect(fitPillar.id)}
                  className="inline-flex min-h-[44px] items-center text-[13px] text-[hsl(var(--oxblood))] underline decoration-[hsl(var(--oxblood)/0.35)] underline-offset-4 hover:decoration-[hsl(var(--oxblood))]"
                >
                  Open [{fitPillar.key}] {fitPillar.tab} →
                </button>
              )}
              <button
                type="button"
                onClick={() => onAskAugusto(text)}
                className="inline-flex min-h-[44px] items-center text-[13px] text-[hsl(var(--oxblood))] underline decoration-[hsl(var(--oxblood)/0.35)] underline-offset-4 hover:decoration-[hsl(var(--oxblood))]"
              >
                Send this to Augusto ↓
              </button>
            </div>
          </div>
        )}
        {status === 'error' && (
          <p className="text-[13px] text-foreground">
            The agent isn't answering right now. Your text is still here; use “Ask Augusto” and I'll read it myself.
          </p>
        )}
      </div>
    </div>
  );
}
