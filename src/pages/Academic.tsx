import { useEffect } from 'react';
import resumeAsset from '@/assets/resume.pdf.asset.json';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { useMode } from '@/hooks/useMode';
import { useWorld } from '@/hooks/useWorld';
import { Navigation } from '@/components/shared/Navigation';
import { Footer } from '@/components/shared/Footer';
import { Section, SectionItem } from '@/components/academic/Section';
import { PublicationList } from '@/components/academic/PublicationList';
import { getArtifactsBySection, sortByDate } from '@/lib/artifacts';
import { Github, ExternalLink, Linkedin, BookOpen, GraduationCap, Download, Mail } from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1] as const;

const Academic = () => {
  const { mode, setMode, isLoading } = useMode();
  useWorld('academic');

  useEffect(() => {
    if (!isLoading && mode !== 'academic') setMode('academic');
  }, [isLoading, mode, setMode]);

  const education = sortByDate(getArtifactsBySection('education'));
  const experience = [...getArtifactsBySection('experience')].sort((a, b) => b.date.localeCompare(a.date));
  const teaching = sortByDate(getArtifactsBySection('teaching'));
  const publications = sortByDate(getArtifactsBySection('publications'));
  
  const certifications = getArtifactsBySection('certifications');
  const honors = sortByDate(getArtifactsBySection('honors'));
  const grants = sortByDate(getArtifactsBySection('grants'));

  const formatDateRange = (start: string, end?: string, forceUpper = false) => {
    const fmt = (d: string) => {
      if (d === 'current') return 'Present';
      const m = /^(\d{4})-(\d{2})$/.exec(d);
      if (!m) return d; // free text ("Summer 2025") or a bare year
      const date = new Date(Number(m[1]), Number(m[2]) - 1, 1);
      const formatted = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      return forceUpper ? formatted.toUpperCase() : formatted;
    };
    if (!end) return fmt(start);
    return `${fmt(start)} – ${fmt(end)}`;
  };

  return (
    <>
      <Helmet>
        <title>Resume — Augusto González-Bonorino</title>
        <meta
          name="description"
          content="Curriculum vitae of Augusto González-Bonorino: economics training, research and consulting roles, teaching, publications, grants, and awards."
        />
        <link rel="canonical" href="https://augusto-gonzalezbonorino.com/academic" />
        <meta property="og:title" content="Resume — Augusto González-Bonorino" />
        <meta
          property="og:description"
          content="Economics training, research and consulting roles, teaching, publications, grants, and awards."
        />
        <meta property="og:type" content="profile" />
        <meta property="og:url" content="https://augusto-gonzalezbonorino.com/academic" />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        <Navigation />

        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-8">
          {/* Top label */}
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-cobalt mb-6">
            Curriculum vitae
          </div>


          {/* Hero */}
          <motion.header
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mb-12 sm:mb-16"
          >
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight font-medium">
              Augusto<br />González-Bonorino
            </h1>
            <p className="mt-6 font-serif italic text-lg sm:text-xl text-muted-foreground">
              Arizona State University
            </p>



            <div className="mt-8 max-w-2xl space-y-4 text-[15px] leading-relaxed text-foreground/85">
              <p>
                I was born in Salta (“la linda”) and raised in Ushuaia and Tucumán by two amazing geologists who taught me the value of deep curiosity. I spent eight years competing semi-professionally on tennis courts around the world, including Division I college tennis at the College of Charleston and Marist University. That background is part of my story and has shaped how I approach difficult questions. 🎾🇦🇷
                <br /><br />
                My work sits at the intersection of applied micro-econometrics, experimental economics, and large language models focusing on how to operationalize open-source models to support quantitative social science research at EconLLM Lab.
              </p>
              <p className="text-muted-foreground">
                My approach to economic modeling is computational with complexity science features. I am fascinated by artificial societies as a general scientific instrument to study the evolution of cultural norms and preferences over time. This means I mostly live out-of-equilibrium and spend my time running simulations.{`\u00a0`}
              </p>
            </div>

            {/* Currently block */}
            <div className="mt-10 hairline-t pt-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-2">
                Currently
              </div>
              <div className="text-[15px] space-y-3">
                <p>
                  Research Engineer to Dr. Raymond Duch at Talking to Machines,
                  Nuffield College, University of Oxford, developing the LADT Colombia
                  twin construction pipeline and evaluation harness.
                </p>
                <p>
                  Leading research on cultural alignment and multi-agent systems at{' '}
                  <a
                    href="https://www.econllm-lab.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-cobalt"
                  >
                    EconLLM Lab
                  </a>.
                </p>
                <p>
                  Co-founder of{' '}
                  <a
                    href="https://perwellgroup.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-cobalt"
                  >
                    Perwell Group LLC
                  </a>, a business consulting company focused on latent structural models and multimodal AI systems applied to wellbeing measurement.
                </p>
              </div>
            </div>

            {/* Links — two rows: personal / professional */}
            <div className="mt-8 space-y-1 text-sm">
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-x-5 gap-y-1">
                <a href="mailto:agbonorino@proton.me" className="inline-flex items-center gap-1.5 text-foreground hover:text-cobalt transition-colors min-h-[44px] py-2">
                  <Mail className="w-3.5 h-3.5" /> <span className="truncate">agbonorino@proton.me</span>
                </a>
                <a href={resumeAsset.url} className="inline-flex items-center gap-1.5 text-foreground hover:text-cobalt transition-colors min-h-[44px] py-2">
                  <Download className="w-3.5 h-3.5" /> CV (PDF)
                </a>
                <a href="https://www.linkedin.com/in/augustogbono/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-foreground hover:text-cobalt transition-colors min-h-[44px] py-2">
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                </a>
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-x-5 gap-y-1">
                <a href="https://scholar.google.com/citations?user=xdO0FqwAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors min-h-[44px] py-2">
                  <GraduationCap className="w-3.5 h-3.5" /> Google Scholar
                </a>
                <a href="https://github.com/orgs/EconLLM-Lab/repositories" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors min-h-[44px] py-2">
                  <Github className="w-3.5 h-3.5" /> EconLLM GitHub
                </a>
                <a href="https://perwellgroup.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors min-h-[44px] py-2">
                  <ExternalLink className="w-3.5 h-3.5" /> Perwell Group
                </a>
              </div>
            </div>
          </motion.header>



          {/* Sections */}
          <Section title="Education" collapsible defaultOpen>
            {education.map((e) => (
              <SectionItem key={e.id} title={e.title} subtitle={e.subtitle} organization={e.organization} location={e.location} date={e.displayDate ?? formatDateRange(e.date, e.endDate)} details={e.details} />
            ))}
          </Section>

          <Section title="Research & Work" collapsible defaultOpen>
            {experience.map((x) => (
              <SectionItem key={x.id} title={x.title} organization={x.organization} location={x.location} date={x.displayDate ?? formatDateRange(x.date, x.endDate)} summary={x.summary} details={x.details} links={x.links?.website ? [{ label: 'Website', url: x.links.website }] : undefined} />
            ))}
          </Section>

          <Section title="Teaching" collapsible defaultOpen>
            {teaching.map((t) => (
              <SectionItem key={t.id} title={t.title} organization={t.organization} location={t.location} date={formatDateRange(t.date, t.endDate, true)} details={t.details} />
            ))}
          </Section>

          <Section title="Publications & Presentations" collapsible defaultOpen>
            <PublicationList publications={publications} />
          </Section>


          <Section title="Grants & Fellowships" collapsible defaultOpen={false}>
            {grants.map((g) => (
              <SectionItem key={g.id} title={g.title} subtitle={g.subtitle} organization={g.organization} date={g.date} summary={g.summary} />
            ))}
          </Section>

          {certifications.length > 0 && (
            <Section title="Certifications" collapsible defaultOpen={false}>
              {certifications.map((c) => (
                <SectionItem
                  key={c.id}
                  title={c.title}
                  organization={c.organization}
                  date={c.date}
                  links={c.links?.paper ? [{ label: 'Certificate', url: c.links.paper }] : undefined}
                />
              ))}
            </Section>
          )}

          <Section title="Honors & Awards" collapsible defaultOpen={false}>
            {honors.map((h) => (
              <SectionItem key={h.id} title={h.title} organization={h.organization} date={h.date} summary={h.summary} />
            ))}
          </Section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Academic;
