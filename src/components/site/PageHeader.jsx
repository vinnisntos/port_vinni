import Reveal from './Reveal';

/**
 * Cabeçalho das páginas internas: o título numa voz só (sem palavra em outra
 * cor) e uma descrição curta embaixo, na tinta cheia.
 */
export default function PageHeader({ title, accent, description }) {
  // Títulos curtos ganham o tamanho de vitrine; os longos (ferramentas) ficam
  // no tamanho de título, para nunca passar de duas linhas.
  const full = accent ? `${title} ${accent}` : title;
  const size = full.length <= 22 ? 'md:text-display' : '';
  return (
    <header className="mb-16 md:mb-24">
      <Reveal>
        <h1 className={`max-w-5xl text-head leading-none text-foreground ${size}`}>
          {title}
          {accent && ` ${accent}`}
        </h1>
      </Reveal>
      {description && (
        <Reveal delay={0.08}>
          <p className="mt-6 max-w-2xl text-lead text-foreground">{description}</p>
        </Reveal>
      )}
    </header>
  );
}
