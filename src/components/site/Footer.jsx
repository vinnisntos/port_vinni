import { Link } from 'react-router-dom';
import { useLocale } from '../../hooks/useLocale';

const COPY = {
  pt: {
    what: 'Portfólio de Vinnicius Santos',
    navLabel: 'Links do rodapé',
    links: { projects: 'Projetos', tools: 'Ferramentas', about: 'Sobre' },
  },
  en: {
    what: 'Portfolio of Vinnicius Santos',
    navLabel: 'Footer links',
    links: { projects: 'Projects', tools: 'Tools', about: 'About' },
  },
};

/**
 * Rodapé numa linha só: o que é isto, os links e o ano. Sem bloco, sem
 * fundo próprio e sem linha acima. O convite já foi feito pela seção de
 * contato da home.
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const locale = useLocale();
  const t = COPY[locale];
  const en = locale === 'en';

  const links = [
    { to: en ? '/en/projects' : '/projects', label: t.links.projects },
    { to: '/tools', label: t.links.tools },
    { to: en ? '/en/about' : '/about', label: t.links.about },
  ];

  return (
    <footer className="px-4 pt-[20svh] pb-6 md:px-8 md:pt-[30svh] md:pb-[30px]">
      <div className="mx-auto grid max-w-7xl gap-2 text-small md:grid-cols-[1fr_auto_1fr] md:items-baseline md:gap-6">
        <p className="text-muted-foreground">{t.what}</p>
        <nav aria-label={t.navLabel} className="flex flex-wrap gap-x-6 gap-y-1">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="text-foreground transition-colors hover:text-primary">
              {link.label}
            </Link>
          ))}
          <a
            href="https://github.com/vinnisntos"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground transition-colors hover:text-primary"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/vinnisantos"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground transition-colors hover:text-primary"
          >
            LinkedIn
          </a>
        </nav>
        <p className="text-muted-foreground md:text-right">© {year}</p>
      </div>
    </footer>
  );
}
