import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { CALENDLY_LINK, CONSULTING_INBOX, pillarById, type PillarId } from '@/data/consulting';
import { supabase } from '@/integrations/supabase/client';

const fieldClass =
  'mt-2 w-full rounded-[2px] bg-[hsl(var(--paper))] border border-[hsl(var(--rule))] px-3 py-2 text-[15px] text-foreground outline-none focus:border-[hsl(var(--oxblood))] transition-colors';

const placeholderClass = 'placeholder:text-[hsl(var(--muted-ink)/0.6)]';

const labelClass = 'font-mono text-[11px] uppercase tracking-[0.18em] text-[hsl(var(--muted-ink))]';

/** The first question changes with the service the visitor was reading. */
const QUESTIONS: Record<PillarId, { label: string; placeholder: string; cost: string; costPlaceholder: string }> = {
  measure: {
    label: 'What decision?',
    placeholder: "e.g. Whether to roll out a pricing change based on last quarter's A/B test",
    cost: 'Cost of being wrong',
    costPlaceholder: "e.g. We'd fund the wrong program for a year, a published estimate gets retracted",
  },
  population: {
    label: 'Whose response do you need, and for what decision?',
    placeholder: 'e.g. How rural households in two provinces would respond to a new subsidy design',
    cost: 'Cost of being wrong',
    costPlaceholder: 'e.g. A national rollout designed around the wrong response',
  },
  'private-ai': {
    label: 'What do you want to run privately, and for whom?',
    placeholder: 'e.g. A shared assistant for a family of five, or document search for a six-person office',
    cost: 'What must not happen',
    costPlaceholder: 'e.g. Client files leaving the office, a monthly bill above $30',
  },
  other: {
    label: 'What is the problem?',
    placeholder: 'Describe it in your own words',
    cost: 'What is at stake',
    costPlaceholder: 'e.g. What happens if this is not solved, or is solved badly',
  },
};

interface DecisionFormProps {
  /** Service the visitor was reading; saved with the inquiry. */
  topic: PillarId;
  /** Text carried over from the terminal's "Other" column. */
  prefill?: string;
}

export function DecisionForm({ topic, prefill }: DecisionFormProps) {
  const q = QUESTIONS[topic];
  const [decision, setDecision] = useState('');
  const [deadline, setDeadline] = useState('');
  const [cost, setCost] = useState('');
  const [email, setEmail] = useState('');
  // Honeypot: hidden from people, often filled in by bots.
  const [website, setWebsite] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  useEffect(() => {
    if (prefill) setDecision(prefill);
  }, [prefill]);

  const mailtoFallback = () => {
    const body = [
      q.label,
      decision,
      '',
      'Deadline',
      deadline,
      '',
      q.cost,
      cost,
      '',
      'Reply to',
      email || '(not provided)',
    ].join('\n');

    return `mailto:${CONSULTING_INBOX}?subject=${encodeURIComponent(
      'Describe a decision',
    )}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (website.trim()) {
      // Bot submission: drop it without saving, and don't tell the bot.
      setStatus('sent');
      return;
    }
    setStatus('sending');

    const trimmedEmail = email.trim();
    let error: { message: string } | null = null;
    try {
      // The server saves the inquiry and emails the site owner about it.
      const res = await supabase.functions.invoke('submit-inquiry', {
        body: {
          decision: decision.trim(),
          deadline: deadline.trim(),
          cost: cost.trim(),
          email: trimmedEmail || null,
          topic,
        },
      });
      if (res.error) error = { message: res.error.message };
      else if (!res.data?.ok) error = { message: 'Inquiry was not saved' };
    } catch (err) {
      error = { message: err instanceof Error ? err.message : String(err) };
    }

    if (error) {
      console.error('[consulting] submission failed:', error.message);
      setStatus('error');
      return;
    }

    setSubmittedEmail(trimmedEmail);
    setStatus('sent');
    setDecision('');
    setDeadline('');
    setCost('');
    setEmail('');
  };

  if (status === 'sent') {
    const calendlyUrl = new URL(CALENDLY_LINK);
    if (submittedEmail) calendlyUrl.searchParams.set('email', submittedEmail);

    return (
      <div className="max-w-xl">
        <p className="font-serif text-[17px] text-foreground">Received.</p>
        <p className="mt-2 font-serif italic text-[14px] text-[hsl(var(--muted-ink))]">
          I read these myself and reply within a couple of days. If you would like to lock in a time, book the call below.
        </p>
        <Button
          asChild
          variant="outline"
          className="mt-5 min-h-[44px] rounded-[2px] border-[hsl(var(--oxblood))] bg-transparent px-5 text-[14px] font-normal tracking-wide text-[hsl(var(--oxblood))] hover:bg-[hsl(var(--oxblood))] hover:text-[hsl(var(--paper))]"
        >
          <a href={calendlyUrl.toString()} target="_blank" rel="noreferrer">
            Schedule the call →
          </a>
        </Button>
      </div>
    );
  }

  const busy = status === 'sending';
  const inputClass = `${fieldClass} ${placeholderClass} ${busy ? 'opacity-70' : ''}`;

  return (
    <form onSubmit={handleSubmit} className="relative max-w-xl" aria-busy={busy}>
      <p className="mt-3 font-serif italic text-[14px] text-[hsl(var(--muted-ink))]">
        Twenty minutes. A deadline and what is at stake, not a pitch deck.
      </p>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[hsl(var(--muted-ink))]">
        About: <span className="text-[hsl(var(--oxblood))]">{pillarById(topic).tab}</span>
      </p>

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <fieldset disabled={busy} className="mt-6 space-y-5">
        <div>
          <label className={labelClass} htmlFor="decision">
            {q.label}
          </label>
          <textarea
            id="decision"
            required
            rows={3}
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
            placeholder={q.placeholder}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="deadline">
            Deadline
          </label>
          <input
            id="deadline"
            required
            type="text"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            placeholder="e.g. board meeting, 15 Jan"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="cost">
            {q.cost}
          </label>
          <textarea
            id="cost"
            required
            rows={3}
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder={q.costPlaceholder}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="email">
            Your email (so I can reply)
          </label>
          <input
            id="email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
        </div>
      </fieldset>

      {status === 'error' && (
        <div role="alert" className="mt-6 border-l-2 border-[hsl(var(--oxblood))] pl-4 font-serif text-[15px]">
          <p>That didn't go through. Your text is still here.</p>
          <p className="mt-1">
            <a
              href={mailtoFallback()}
              className="text-[hsl(var(--oxblood))] underline decoration-[hsl(var(--oxblood)/0.35)] underline-offset-4 hover:decoration-[hsl(var(--oxblood))]"
            >
              Email it instead →
            </a>{' '}
            <span className="italic text-[hsl(var(--muted-ink))]">or try again.</span>
          </p>
        </div>
      )}

      <Button
        type="submit"
        disabled={busy}
        className={`mt-7 min-h-[44px] rounded-[2px] border border-[hsl(var(--oxblood))] bg-[hsl(var(--oxblood))] px-5 text-[14px] font-normal tracking-wide text-[hsl(var(--paper))] hover:bg-[hsl(var(--oxblood)/0.88)] ${busy ? 'opacity-60 cursor-wait disabled:opacity-60' : ''}`}
      >
        {busy ? 'Sending…' : 'Send request'}
      </Button>
    </form>
  );
}
