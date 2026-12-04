import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import PageHeader from '../components/site/PageHeader';
import Reveal from '../components/site/Reveal';
import Seo from '../components/Seo';
import { itemListSchema } from '../utils/seo';
import { toolsPt as tools } from '../content/tools';

// Tela de cada ferramenta já em uso (capturas do próprio site, public/tool-shots).
const SHOTS = {
  '/tools/email-validator': { src: '/tool-shots/email-validator.webp', h: 467 },
  '/tools/cpf': { src: '/tool-shots/cpf.webp', h: 729 },
  '/tools/cnpj': { src: '/tool-shots/cnpj.webp', h: 723 },
  '/tools/cep': { src: '/tool-shots/cep.webp', h: 719 },
  '/tools/phone-validator': { src: '/tool-shots/phone-validator.webp', h: 495 },
  '/tools/fake-data': { src: '/tool-shots/fake-data.webp', h: 739 },
};

/**
 * Índice: os nomes das ferramentas em tamanho de título, a tela da ativa numa
 * moldura fixa ao lado. No celular, cada nome vem depois da própria tela.
 */
function ToolIndex() {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <ul className="flex flex-col gap-12 lg:col-span-7 lg:gap-6">
        {tools.map((tool, i) => (
          <Reveal as="li" key={tool.path} delay={Math.min(i, 5) * 0.05}>
            <Link
              to={tool.path}
              aria-label={`Abrir ${tool.title}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group block"
            >
              <img
                src={SHOTS[tool.path].src}
                alt=""
                width="1200"
                height={SHOTS[tool.path].h}
                loading="lazy"
                decoding="async"
                className="mb-4 w-full lg:hidden"
              />
              <span className="flex items-baseline justify-between gap-6">
                <span
                  className={cn(
                    'text-head leading-none transition-colors duration-300 group-hover:text-foreground',
                    active === i ? 'text-foreground' : 'text-foreground lg:text-muted-foreground'
                  )}
                >
                  {tool.title}
                </span>
                <ArrowUpRight
                  className="size-6 shrink-0 text-muted-foreground transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                  weight="bold"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-2 block text-body text-muted-foreground">
                {tool.description} · {tool.tags.join(', ')}
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>

      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-[18vh] aspect-[1200/740] w-full" aria-hidden="true">
          {tools.map((tool, i) => (
            <img
              key={tool.path}
              src={SHOTS[tool.path].src}
              alt=""
              width="1200"
              height={SHOTS[tool.path].h}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className={cn(
                'absolute inset-x-0 top-0 w-full transition-[opacity,visibility] duration-200',
                active === i ? 'visible opacity-100' : 'invisible opacity-0'
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Tools() {
  return (
    <div className="pt-36 md:pt-44">
      <Seo
        title="Ferramentas para Desenvolvedores · Vinnicius Santos"
        description="Validadores e geradores gratuitos para devs: CPF, CNPJ, e-mail, telefone, busca de CEP e dados fake. Processamento 100% local, sem envio de dados."
        path="/tools"
        structuredData={itemListSchema({
          name: 'Ferramentas para desenvolvedores',
          items: tools.map((tool) => ({ name: tool.title, path: tool.path })),
        })}
      />
      <PageHeader
        title="Ferramentas"
        accent="para devs"
        description="Utilitários e validadores para desenvolvedores. Todas as ferramentas são executadas no navegador, sem envio de dados para servidores externos."
      />

      <ToolIndex />

      <Reveal>
        <div className="mt-40 flex flex-col items-start gap-6 md:mt-56 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-lead text-foreground">
            Precisa de mais alguma ferramenta específica?
          </p>
          <Button asChild size="lg" variant="secondary">
            <a href="https://github.com/vinnisntos" target="_blank" rel="noopener noreferrer">
              <GithubLogo weight="bold" aria-hidden="true" />
              Solicitar no GitHub
            </a>
          </Button>
        </div>
      </Reveal>
    </div>
  );
}
