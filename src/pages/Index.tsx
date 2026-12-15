import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { useMode, type Mode } from '@/hooks/useMode';
import { useWorld } from '@/hooks/useWorld';
import { FolioCard } from '@/components/landing/FolioCard';
import { LightWell } from '@/components/landing/LightWell';
import { Footer } from '@/components/shared/Footer';
import portfolioArt from '@/assets/portfolio-impressionism.jpg';
import resumeArt from '@/assets/resume-academic-painting.jpg';

import { getAcademicArtifacts, getBuildArtifacts } from '@/lib/artifacts';

const EASE = [0.16, 1, 0.3, 1] as const;

const Index = () => {
  useWorld(null); // shared editorial cream
  const [hovered, setHovered] = useState<Mode | null>(null);
  const { setMode } = useMode();
  const navigate = useNavigate();

  const academicCount = getAcademicArtifacts().filter(
    (a) => a.section === 'publications' || a.section === 'experience'
  ).length;
  const buildCount = getBuildArtifacts().length;

  const handleSelect = (m: Mode) => {
    setMode(m);
    navigate(m === 'build' ? '/portfolio' : `/${m}`);
  };

  return (
    <>
      <Helmet>
        <title>Augusto González-Bonorino — Economist & Builder</title>
        <meta
          name="description"
          content="Augusto González-Bonorino is an economist and open-source builder: consulting on measurement audits, synthetic survey panels and private AI, with his résumé and portfolio."
        />
        <link rel="canonical" href="https://augusto-gonzalezbonorino.com/" />
        <meta property="og:title" content="Augusto González-Bonorino — Economist &amp; Builder" />
        <meta
          property="og:description"
          content="Economist and open-source builder. Consulting on measurement audits, synthetic survey panels and private AI; résumé and portfolio."
        />
        <meta property="og:type" content="profile" />
        <meta property="og:url" content="https://augusto-gonzalezbonorino.com/" />
      </Helmet>

      <div className="relative min-h-[100svh] md:h-[100svh] md:overflow-hidden paper-grain text-ink">
        {/* Background layers */}
        <div className="absolute inset-0 baseline-grid opacity-60 pointer-events-none" aria-hidden />
        <LightWell />

        {/* Content */}
        <div className="relative z-10 min-h-[100svh] md:h-full flex flex-col">
          {/* Hero */}
          <section className="pl-8 sm:pl-16 lg:pl-28 pr-5 sm:pr-10 lg:pr-16 pt-10 sm:pt-14 lg:pt-16 pb-8 sm:pb-10">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="max-w-5xl"
            >
              <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.32em] text-oxblood mb-4">
                Economist &amp; builder
              </div>
              <h1 className="font-serif text-[clamp(2rem,6.2vw,5.25rem)] leading-[0.95] tracking-[-0.02em] text-ink">
                <span className="italic font-medium">Augusto</span>{' '}
                <span className="inline-block whitespace-nowrap font-medium">
                  González<span className="text-oxblood">-</span>Bonorino
                </span>
              </h1>
              <p className="mt-4 sm:mt-5 font-serif italic text-base sm:text-lg lg:text-xl text-ink/65 max-w-3xl leading-snug">
                Applied micro-econometrician. I build measurement tools and research agents.
              </p>

            </motion.div>
          </section>


          {/* Two folios */}
          <section className="flex-1 min-h-0 flex flex-col justify-center pl-8 sm:pl-16 lg:pl-28 pr-5 sm:pr-10 lg:pr-16 pb-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10 lg:gap-16 max-w-6xl"
            >
              <FolioCard
                kind="academic"
                label="Curriculum vitae"
                title="Resume"
                preview="Research, teaching and publications"
                backgroundImage={resumeArt}
                dimmed={hovered !== null && hovered !== 'academic'}
                onHover={(k) => setHovered(k)}
                onSelect={() => handleSelect('academic')}
              />
              <FolioCard
                kind="build"
                label="Software & systems"
                title="Portfolio"
                preview="Open-source tools, with the commit history attached"
                backgroundImage={portfolioArt}
                dimmed={hovered !== null && hovered !== 'build'}
                onHover={(k) => setHovered(k)}
                onSelect={() => handleSelect('build')}
              />

            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}
              className="mt-5 sm:mt-7 max-w-6xl"
            >
              <Link
                to="/consulting"
                className="font-serif italic text-sm sm:text-base text-[hsl(var(--oxblood))] underline-offset-4 hover:underline transition-colors"
              >
                § Consulting: measurement audits, synthetic panels, private AI →
              </Link>
            </motion.p>
          </section>

          <Footer className="pl-8 sm:pl-16 lg:pl-28 pr-5 sm:pr-10 lg:pr-16" />

        </div>
      </div>
    </>
  );
};

export default Index;
