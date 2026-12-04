import { useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { GithubLogo, List, MagnifyingGlass } from '@phosphor-icons/react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { emit } from '@/lib/events';
import { unlock } from '@/lib/eggs';
import { useLocale, getLocalizedPath } from '../../hooks/useLocale';

const COPY = {
  pt: {
    nav: 'Navegação principal',
    homeLink: 'Página inicial: Santos Dev',
    github: 'GitHub de Vinnicius Santos (abre em nova aba)',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    menu: 'Menu',
    langSwitcher: 'Selecionar idioma',
    search: 'Buscar',
    searchLabel: 'Abrir a paleta de comandos (Ctrl+K)',
    links: { home: 'Home', projects: 'Projetos', tools: 'Ferramentas', about: 'Sobre' },
  },
  en: {
    nav: 'Main navigation',
    homeLink: 'Homepage: Santos Dev',
    github: 'Vinnicius Santos on GitHub (opens in new tab)',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    menu: 'Menu',
    langSwitcher: 'Select language',
    search: 'Search',
    searchLabel: 'Open the command palette (Ctrl+K)',
    links: { home: 'Home', projects: 'Projects', tools: 'Tools', about: 'About' },
  },
};

function LanguageSwitcher({ locale, pathname, label, onNavigate, className = '' }) {
  const options = [
    { code: 'pt', short: 'PT', name: 'Português' },
    { code: 'en', short: 'EN', name: 'English (US)' },
  ];

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex items-center gap-1', className)}
    >
      {options.map((option) => {
        const active = locale === option.code;
        return (
          <Link
            key={option.code}
            to={getLocalizedPath(pathname, option.code)}
            onClick={onNavigate}
            aria-current={active ? 'true' : undefined}
            lang={option.code === 'pt' ? 'pt-BR' : 'en-US'}
            className={cn(
              'flex min-h-11 min-w-9 items-center justify-center text-small transition-colors duration-300',
              active ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <span aria-hidden="true">{option.short}</span>
            <span className="sr-only">{option.name}</span>
          </Link>
        );
      })}
    </div>
  );
}

function Wordmark() {
  return <span className="text-small font-semibold text-foreground">Vinnicius Santos</span>;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const { pathname } = useLocation();
  const t = COPY[locale];

  const en = locale === 'en';
  const links = [
    { path: en ? '/en/projects' : '/projects', label: t.links.projects, end: false },
    { path: '/tools', label: t.links.tools, end: false },
    { path: en ? '/en/about' : '/about', label: t.links.about, end: false },
  ];

  const close = () => setOpen(false);

  // Easter egg: sete cliques no logo em menos de 3s soltam a chuva de código
  const clicks = useRef([]);
  const handleLogoClick = () => {
    close();
    const now = Date.now();
    clicks.current = [...clicks.current.filter((at) => now - at < 3000), now];
    if (clicks.current.length >= 7) {
      clicks.current = [];
      unlock('logo', locale);
      emit('matrix:start');
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-background px-4 md:px-8">
      <nav aria-label={t.nav} className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6">
        <Link to={en ? '/en' : '/'} onClick={handleLogoClick} aria-label={t.homeLink} className="flex min-h-11 items-center">
          <Wordmark />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <li key={link.label}>
              <NavLink
                to={link.path}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center text-small transition-colors duration-300',
                    isActive ? 'text-foreground underline decoration-primary decoration-2 underline-offset-[10px]' : 'text-muted-foreground hover:text-foreground'
                  )
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-5 md:flex">
          <button
            type="button"
            onClick={() => emit('palette:open')}
            aria-label={t.searchLabel}
            className="group flex min-h-11 items-center gap-2 text-small text-muted-foreground transition-colors hover:text-foreground"
          >
            <MagnifyingGlass className="size-4 transition-colors group-hover:text-primary" weight="bold" aria-hidden="true" />
            <span>{t.search}</span>
            <kbd className="hidden text-small text-muted-foreground lg:inline">Ctrl K</kbd>
          </button>
          <LanguageSwitcher locale={locale} pathname={pathname} label={t.langSwitcher} />
          <a
            href="https://github.com/vinnisntos"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.github}
            className="flex size-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <GithubLogo className="size-5" weight="bold" aria-hidden="true" />
          </a>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => emit('palette:open')}
              aria-label={t.searchLabel}
              className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-2"
            >
              <MagnifyingGlass className="size-5" weight="bold" aria-hidden="true" />
            </button>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label={t.openMenu}
                className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-2"
              >
                <List className="size-5" weight="bold" aria-hidden="true" />
              </button>
            </SheetTrigger>
          </div>
          <SheetContent side="right" closeLabel={t.closeMenu} className="p-6 pt-20">
            <SheetTitle className="sr-only">{t.menu}</SheetTitle>
            <ul className="flex flex-col gap-1">
              {links.map((link) => (
                <li key={link.label}>
                  <NavLink
                    to={link.path}
                    end={link.end}
                    onClick={close}
                    className={({ isActive }) =>
                      cn(
                        'block py-3 text-head transition-colors',
                        isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-center justify-between">
              <LanguageSwitcher locale={locale} pathname={pathname} label={t.langSwitcher} onNavigate={close} />
              <a
                href="https://github.com/vinnisntos"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full px-3 py-2 text-small font-medium text-muted-foreground hover:text-foreground"
              >
                <GithubLogo className="size-5" weight="bold" aria-hidden="true" /> GitHub
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
