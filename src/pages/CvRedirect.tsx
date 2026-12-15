import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import resume from '@/assets/resume.pdf.asset.json';

/** Old /cv.pdf links land here and are sent to the current résumé file. */
const CvRedirect = () => {
  useEffect(() => {
    window.location.replace(resume.url);
  }, []);

  return (
    <>
      <Helmet>
        <title>Résumé (PDF) — Augusto González-Bonorino</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen bg-background flex items-center justify-center px-6 text-foreground">
        <p className="font-serif text-lg">
          Opening the current résumé…{' '}
          <a href={resume.url} className="underline underline-offset-4">
            Open it here
          </a>{' '}
          if nothing happens.
        </p>
      </main>
    </>
  );
};

export default CvRedirect;
