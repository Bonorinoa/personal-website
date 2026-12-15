import { Helmet } from 'react-helmet-async';
import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const PORTFOLIO_URL = 'https://augusto-gonzalezbonorino.com/portfolio';

/**
 * Old /build links land here and are sent to /portfolio (query and #anchor kept).
 * The prerendered copy carries a canonical and an instant refresh, which crawlers
 * read as a permanent move; static hosting cannot send a 301.
 */
const BuildRedirect = () => {
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ pathname: '/portfolio', search, hash }, { replace: true });
  }, [navigate, search, hash]);
  // Only the prerendered copy carries the refresh; in the browser the effect above redirects.
  const prerendering = typeof window === 'undefined';
  return (
    <>
      <Helmet>
        <title>Portfolio — Augusto González-Bonorino</title>
        <link rel="canonical" href={PORTFOLIO_URL} />
        {prerendering && <meta httpEquiv="refresh" content="0; url=/portfolio" />}
        <meta property="og:url" content={PORTFOLIO_URL} />
      </Helmet>
      <main className="min-h-screen bg-background flex items-center justify-center px-6 text-foreground">
        <p className="font-serif text-lg">
          The Portfolio has moved.{' '}
          <Link to="/portfolio" className="underline underline-offset-4">
            Open the Portfolio
          </Link>
        </p>
      </main>
    </>
  );
};

export default BuildRedirect;
