import { useCallback, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { useWorld } from '@/hooks/useWorld';
import { Navigation } from '@/components/shared/Navigation';
import { Footer } from '@/components/shared/Footer';
import { ServiceTerminal } from '@/components/consulting/ServiceTerminal';
import { DecisionForm } from '@/components/consulting/DecisionForm';
import { METHOD, METHOD_ESSAY_LINK, NOTES, PERWELL, PILLARS, WRITING, pillarById, type PillarId } from '@/data/consulting';

const kicker = 'font-mono text-[11px] uppercase tracking-[0.22em] text-[hsl(var(--oxblood))]';
const inkLink =
  'text-[hsl(var(--oxblood))] underline decoration-[hsl(var(--oxblood)/0.35)] underline-offset-4 hover:decoration-[hsl(var(--oxblood))]';

const TITLE = 'Consulting | Augusto González-Bonorino';
const META_DESCRIPTION =
  'Consulting by an economist: audits of the measures behind a decision, survey-anchored synthetic panels, and private AI for households and small businesses.';
const SOCIAL_DESCRIPTION =
  'Evidence you can safely act on: measurement audits, synthetic respondent panels, and AI you own.';
const URL = 'https://augusto-gonzalezbonorino.com/consulting';

// Tells search and AI engines what the three services are, from the same copy the page shows.
const SERVICES_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Consulting services by Augusto González-Bonorino',
  itemListElement: PILLARS.filter((p) => p.id !== 'other').map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Service',
      name: p.tab,
      description: [p.problem, p.start].filter(Boolean).join(' '),
      url: `${URL}?service=${p.id}`,
      provider: { '@id': 'https://augusto-gonzalezbonorino.com/#person' },
    },
  })),
});

const Consulting = () => {
  useWorld('academic');
  const showNotes = NOTES.length >= 2;
  const [searchParams, setSearchParams] = useSearchParams();
  const active = pillarById(searchParams.get('service')).id;
  const [draft, setDraft] = useState('');

  const selectService = useCallback(
    (id: PillarId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('service', id);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const goToForm = useCallback((text?: string) => {
    if (text) setDraft(text);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('start')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    document.getElementById('decision')?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={META_DESCRIPTION} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={SOCIAL_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={URL} />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={SOCIAL_DESCRIPTION} />
        <script type="application/ld+json">{SERVICES_LD}</script>
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        <Navigation />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-8">
          <header>
            <div className={kicker}>§ Consulting</div>
            <h1
              className="mt-5 max-w-[16ch] font-serif font-medium leading-[1.05] tracking-tight"
              style={{ fontSize: 'clamp(2.4rem, 6vw, 3.8rem)' }}
            >
              Evidence you can safely act on.
            </h1>
            <p className="mt-5 max-w-3xl font-serif text-lg italic leading-relaxed text-[hsl(var(--muted-ink))] sm:text-xl">
              Measurement audits, synthetic survey panels and private AI, with the criteria fixed before the result.
            </p>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[12px] tracking-wide">
              <a href="#method" className={`${inkLink} inline-flex min-h-[44px] items-center`}>
                Scroll to read the method ↓
              </a>
              <a href="#services" className={`${inkLink} inline-flex min-h-[44px] items-center`}>
                Skip to services →
              </a>
            </p>
          </header>

          <section id="method" aria-labelledby="method-heading" className="mt-8 scroll-mt-20 border-t border-[hsl(var(--rule))] pt-6">
            <h2 id="method-heading" className={kicker}>§ I · Method</h2>
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
              {METHOD.map((item) => (
                <div key={item.id}>
                  <div className="font-mono text-[11px] tracking-[0.2em] text-[hsl(var(--oxblood))]">{item.id}</div>
                  <h3 className="mt-2 font-serif text-[17px] font-medium">{item.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-[hsl(var(--muted-ink))]">{item.line}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 font-serif text-[14px] italic text-[hsl(var(--muted-ink))]">
              The longer version is in{' '}
              <a href={METHOD_ESSAY_LINK} target="_blank" rel="noreferrer" className={inkLink}>
                Construct-Identified Inference
              </a>
              .
            </p>
          </section>

          <section id="services" aria-labelledby="services-heading" className="mt-12 scroll-mt-20 border-t border-[hsl(var(--rule))] pt-6">
            <h2 id="services-heading" className={kicker}>§ II · Services</h2>
            <div className="mt-5">
              <ServiceTerminal active={active} onSelect={selectService} onWrite={goToForm} />
            </div>
          </section>

          <section aria-labelledby="institutions-heading" className="mt-12 border-t border-[hsl(var(--rule))] pt-6">
            <h2 id="institutions-heading" className={kicker}>§ For institutions</h2>
            <p className="mt-4 max-w-3xl font-serif text-[15px] leading-relaxed text-foreground/85">
              {PERWELL.text}{' '}
              <a href={PERWELL.href} target="_blank" rel="noreferrer" className={inkLink}>
                {PERWELL.linkLabel}
              </a>
            </p>
          </section>

          {showNotes && (
            <section className="mt-14">
              <div className={kicker}>Notes from clients</div>
              <div className="mt-6 grid grid-cols-1 gap-10 md:grid-cols-2">
                {NOTES.map((note) => (
                  <figure key={note.name + note.quote} className="border-l-2 border-[hsl(var(--oxblood)/0.6)] pl-5">
                    <blockquote className="font-serif text-[17px] italic leading-relaxed">“{note.quote}”</blockquote>
                    <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[hsl(var(--muted-ink))]">
                      {[note.name, note.role, note.stage].filter(Boolean).join(' · ')}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <section className="mt-14 sm:mt-16">
            <div className={kicker}>Also written</div>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 md:gap-x-10 gap-y-8 lg:gap-y-2">
              {WRITING.map((item) => (
                <article key={item.title} className="lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[hsl(var(--muted-ink))]">
                    {item.kind}
                  </div>
                  <h3 className="mt-2 lg:mt-0 font-serif text-lg font-medium leading-snug">
                    {item.href === '#' ? (
                      <span>{item.title}</span>
                    ) : (
                      <a href={item.href} target="_blank" rel="noreferrer" className="inline-block py-[11px] -my-[11px] hover:text-[hsl(var(--oxblood))] transition-colors">{item.title}</a>
                    )}
                  </h3>
                  <p className="mt-2 lg:mt-0 text-[14px] leading-relaxed text-[hsl(var(--muted-ink))]">{item.blurb}</p>
                </article>
              ))}
            </div>
          </section>

          <p className="mt-14 font-serif text-[15px] text-[hsl(var(--muted-ink))]">
            Augusto González-Bonorino is an out-of-equilibrium economist and open-source builder{' '}
            <Link
              to="/academic"
              className={inkLink}
            >
              Resume →
            </Link>
          </p>

          <section id="start" className="mt-8 scroll-mt-20 border-t border-[hsl(var(--rule))] pt-8">
            <div className={kicker}>Start here</div>
            <div className="mt-6">
              <DecisionForm topic={active} prefill={draft} />
            </div>
          </section>

          <p className="mt-14 font-serif text-[14px] italic text-[hsl(var(--muted-ink))]">
            Based in Tucumán, Argentina (UTC−3). Working with teams in the Americas and Europe.
          </p>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Consulting;
