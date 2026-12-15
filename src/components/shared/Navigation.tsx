import { Link, NavLink, useLocation } from 'react-router-dom';
import { useMode } from '@/hooks/useMode';

const pages = [
  { to: '/consulting', label: 'Consulting' },
  { to: '/academic', label: 'Resume' },
  { to: '/portfolio', label: 'Portfolio' },
] as const;

export function Navigation() {
  const { setMode } = useMode();
  const { pathname } = useLocation();
  if (pathname === '/') return null;

  const width = pathname === '/academic' ? 'max-w-3xl' : pathname === '/consulting' ? 'max-w-5xl' : 'max-w-6xl';

  return (
    <nav aria-label="Main navigation" className="nav-cream fixed top-0 inset-x-0 z-50 bg-background/80 text-foreground backdrop-blur-xl backdrop-saturate-150 hairline-b">
      <div className={`${width} mx-auto px-4 sm:px-6 lg:px-8`}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 min-h-14">
          <Link to="/" className="flex items-baseline text-sm tracking-tight text-foreground min-h-[44px] py-2">
            <span className="whitespace-nowrap font-serif italic text-[13px] sm:text-base">
              <span className="sm:hidden">González-Bonorino</span>
              <span className="hidden sm:inline">A. González-Bonorino</span>
            </span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            {pages.map(({ to, label }, index) => (
              <div key={to} className="flex items-center gap-1 sm:gap-2">
                {index > 0 && <span aria-hidden="true" className="text-[hsl(var(--muted-ink))]">·</span>}
                <NavLink
                  to={to}
                  onClick={() => setMode(to === '/portfolio' ? 'build' : 'academic')}
                  className={({ isActive }) => `inline-flex min-h-[44px] items-center font-serif text-[13px] sm:text-[15px] transition-colors ${isActive ? 'text-[hsl(var(--oxblood))] underline decoration-[hsl(var(--oxblood)/0.5)] underline-offset-4' : 'text-[hsl(var(--muted-ink))] hover:text-[hsl(var(--oxblood))]'}`}
                >
                  {label}
                </NavLink>
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
