import { useLocation } from 'react-router-dom';

export function Footer({ className }: { className?: string }) {
  const { pathname } = useLocation();
  const width = pathname === '/academic' ? 'max-w-3xl' : pathname === '/consulting' ? 'max-w-5xl' : 'max-w-6xl';
  const alignment = className ?? `${width} w-full mx-auto px-4 sm:px-6 lg:px-8`;
  const year = new Date().getFullYear();
  return (
    <footer className={`${alignment} pt-6 sm:pt-8 pb-4 sm:pb-6`}>
      <p className="text-[10px] uppercase tracking-[0.28em] text-ink/40 font-mono">
        © {year} Augusto González-Bonorino
      </p>
    </footer>
  );
}
