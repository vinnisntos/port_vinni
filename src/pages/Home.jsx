import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, DownloadSimple } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { cn, slugify } from '@/lib/utils';
import Reveal from '../components/site/Reveal';
import LiveGenerator from '../components/site/LiveGenerator';
import Seo from '../components/Seo';
import { itemListSchema, personNode, PERSON_ID } from '../utils/seo';
import { projectsContent } from '../content/projects';
import { toolsPt, toolsEn } from '../content/tools';
import { homeContent } from '../content/home';
import { aboutPt } from '../content/about.pt';
import { useLocale, getLocalizedPath } from '../hooks/useLocale';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SITE_URL = 'https://vinnisantos.com.br';
const LINKEDIN = 'https://www.linkedin.com/in/vinnisantos';
const GITHUB = 'https://github.com/vinnisntos';

/*
 * A ideia da página: as telas reais dos sistemas em produção são as peças
 * acesas de uma sala escura. A faixa do hero é a vitrine (arraste para o
 * lado); o resto da página anda devagar por elas.
 */

// Faixa do hero: capturas dos sistemas no ar (public/strip), em alturas iguais
// e larguras naturais. `who` é o projeto; `what` diz de que tela se trata.
const FRAMES = [
  { src: '/strip/agenda-hero.webp', w: 862, who: 'Agenda Osvair', what: { pt: 'reserva de corrida', en: 'ride booking' } },
  { src: '/strip/pendurai-pdv.webp', w: 1131, who: 'PendurAi', what: { pt: 'frente de caixa', en: 'checkout screen' } },
  { src: '/strip/lifeos-home.webp', w: 1024, who: 'Life OS', what: { pt: 'página inicial', en: 'homepage' } },
  { src: '/strip/carpina.webp', w: 1024, who: 'Carpina', what: { pt: 'jogo feito na Godot', en: 'a game built in Godot' } },
  { src: '/strip/pendurai-home.webp', w: 1024, who: 'PendurAi', what: { pt: 'página inicial', en: 'homepage' } },
  { src: '/strip/lifeos-headline.webp', w: 1690, who: 'Life OS', what: { pt: 'o título da página inicial', en: 'the homepage headline' } },
  { src: '/strip/agenda-steps.webp', w: 674, who: 'Agenda Osvair', what: { pt: 'os três passos da reserva', en: 'the three booking steps' } },
  { src: '/strip/pendurai-tall.webp', w: 731, who: 'PendurAi', what: { pt: 'caixa, estoque e fiado', en: 'till, stock and tabs' } },
  { src: '/strip/agenda-home.webp', w: 1024, who: 'Agenda Osvair', what: { pt: 'página inicial', en: 'homepage' } },
];
const FRAME_H = 640;

// A posição do cartão anda uma coluna por destaque: a sequência está na posição.
const CARD_COLUMN = ['md:col-start-2', 'md:col-start-3', 'md:col-start-4'];

// Destaques em close-up: o detalhe ocupa a tela, o cartão mostra o todo.
const SHOWCASE = [
  { name: 'PendurAi', closeup: '/closeup/pendurai.webp', size: [1520, 900], whole: '/strip/pendurai-home.webp' },
  { name: 'Life OS', closeup: '/closeup/lifeos.webp', size: [2400, 1083], whole: '/strip/lifeos-home.webp' },
  { name: 'Agenda Osvair', closeup: '/closeup/agenda.webp', size: [2400, 1500], whole: '/strip/agenda-home.webp' },
];

function homeSchema(locale, path, tools) {
  const toolList = itemListSchema({
    name: locale === 'en' ? 'Developer tools' : 'Ferramentas para desenvolvedores',
    items: tools.map((tool) => ({ name: tool.title, path: tool.path })),
  });
  delete toolList['@context'];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Vinnicius Santos',
        inLanguage: ['pt-BR', 'en-US'],
        author: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        url: `${SITE_URL}${path}`,
        mainEntity: { '@id': PERSON_ID },
      },
      personNode(locale),
      toolList,
    ],
  };
}

/* -------------------------------------------------------------------------
   Hero: a faixa acesa no meio de um campo escuro
   ------------------------------------------------------------------------- */
function Strip({ locale, label }) {
  const strip = useRef(null);
  const [lit, setLit] = useState(1);

  // Acende a peça mais perto do centro da faixa.
  useEffect(() => {
    const el = strip.current;
    if (!el) return undefined;
    const frames = [...el.children];

    const update = () => {
      const center = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;
      frames.forEach((frame, i) => {
        const distance = Math.abs(frame.offsetLeft + frame.offsetWidth / 2 - center);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      setLit(best);
    };

    // Começa com a segunda peça no centro: a primeira e a última aparecem
    // cortadas pelas bordas, e a fileira mostra que continua.
    const second = frames[1];
    if (second) el.scrollLeft = second.offsetLeft + second.offsetWidth / 2 - el.clientWidth / 2;
    update();

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Arrastar com o mouse (no toque, a rolagem nativa já faz isso).
  useEffect(() => {
    const el = strip.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return undefined;
    let startX = 0;
    let startScroll = 0;
    let dragging = false;

    const down = (event) => {
      dragging = true;
      startX = event.clientX;
      startScroll = el.scrollLeft;
      el.classList.add('is-dragging');
    };
    const move = (event) => {
      if (!dragging) return;
      el.scrollLeft = startScroll - (event.clientX - startX);
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('is-dragging');
      // Devolve o snap: a peça mais perto do centro se encaixa.
      const target = [...el.children].reduce((best, frame) => {
        const offset = frame.offsetLeft + frame.offsetWidth / 2 - el.clientWidth / 2;
        return Math.abs(offset - el.scrollLeft) < Math.abs(best - el.scrollLeft) ? offset : best;
      }, Infinity);
      el.scrollTo({ left: target, behavior: 'smooth' });
    };

    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  // Entrada: as peças sobem uma a uma.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.strip__frame', { y: 32, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out', clearProps: 'transform,opacity' });
      });
    },
    { scope: strip }
  );

  const current = FRAMES[lit];

  return (
    <div>
      <div
        ref={strip}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="strip h-[46svh] md:h-[56svh]"
      >
        {FRAMES.map((frame, i) => (
          <figure key={frame.src} className={cn('strip__frame h-full', i === lit && 'is-lit')}>
            <img
              src={frame.src}
              alt={`${frame.who}: ${frame.what[locale]}`}
              width={frame.w}
              height={FRAME_H}
              draggable="false"
              loading={i < 4 ? 'eager' : 'lazy'}
              decoding="async"
            />
          </figure>
        ))}
      </div>
      <p className="mt-4 px-4 text-small text-muted-foreground md:px-8" aria-hidden="true">
        <span className="text-foreground">{current.who}</span> · {current.what[locale]}
      </p>
    </div>
  );
}

function Hero({ t, locale, projectsHref }) {
  return (
    <section className="-mx-4 flex min-h-[100svh] flex-col justify-between pt-[14svh] pb-10 md:-mx-8 md:pt-[11svh]">
      <Strip locale={locale} label={t.stripLabel} />

      <div className="mt-10 grid items-end gap-8 px-4 md:px-8 lg:grid-cols-[1fr_auto]">
        <Reveal>
          <h1 className="max-w-[36ch] text-lead text-foreground">{t.heroTitle}</h1>
          <p className="mt-3 max-w-[52ch] text-body text-foreground/85">{t.heroLead}</p>
        </Reveal>
        <Reveal delay={0.08} className="flex flex-wrap items-center gap-6">
          <Button asChild size="lg" className="group">
            <Link to={projectsHref}>
              {t.ctaProjects}
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" weight="bold" aria-hidden="true" />
            </Link>
          </Button>
          <a
            href={`${import.meta.env.BASE_URL}${t.resumeFile}`}
            download={t.resumeDownloadName}
            className="group inline-flex min-h-11 items-center gap-2 text-body text-foreground underline decoration-primary decoration-2 underline-offset-[6px] transition-colors hover:text-primary"
          >
            {t.ctaResume}
            <DownloadSimple className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" weight="bold" aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
   Índice: os nomes dos sistemas, com a tela do ativo numa moldura fixa
   ------------------------------------------------------------------------- */
function Work({ t, projects, projectsHref }) {
  const [active, setActive] = useState(0);

  return (
    <section aria-labelledby="work-heading" className="mt-40 md:mt-56">
      <Reveal>
        <h2 id="work-heading" className="text-lead text-foreground">
          {t.workTitle}
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <ul className="flex flex-col gap-10 lg:col-span-8 lg:gap-4">
          {projects.map((project, i) => (
            <Reveal as="li" key={project.name} delay={Math.min(i, 5) * 0.05}>
              <Link
                to={`${projectsHref}#${slugify(project.name)}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group block lg:py-2.5"
              >
                {/* No celular, cada nome vem depois da própria tela */}
                {project.image && (
                  <img
                    src={project.image}
                    alt=""
                    width="1440"
                    height="900"
                    loading="lazy"
                    decoding="async"
                    className="mb-4 aspect-[16/10] w-full object-cover object-top lg:hidden"
                  />
                )}
                <span className="flex flex-col gap-1">
                  <span
                    className={cn(
                      'text-head leading-none transition-colors duration-300',
                      active === i ? 'text-foreground' : 'text-foreground lg:text-muted-foreground',
                      'group-hover:text-foreground'
                    )}
                  >
                    {project.name}
                  </span>
                  <span className="text-body text-muted-foreground">
                    {project.kind} · {project.status}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        {/* Moldura fixa: as telas empilhadas, trocadas por opacidade */}
        <div className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-[15vh] aspect-[4/3] w-full overflow-hidden bg-surface" aria-hidden="true">
            {projects.map((project, i) =>
              project.image ? (
                <img
                  key={project.name}
                  src={project.image}
                  alt=""
                  width="1440"
                  height="900"
                  loading="lazy"
                  decoding="async"
                  className={cn(
                    'absolute inset-0 size-full object-cover object-top transition-[opacity,visibility] duration-200',
                    active === i ? 'visible opacity-100' : 'invisible opacity-0'
                  )}
                />
              ) : (
                <div
                  key={project.name}
                  className={cn(
                    'absolute inset-0 flex flex-col justify-end gap-3 p-8 transition-[opacity,visibility] duration-200',
                    active === i ? 'visible opacity-100' : 'invisible opacity-0'
                  )}
                >
                  <p className="text-small text-muted-foreground">{t.noShot}</p>
                  <p className="text-lead text-foreground">{project.decisions[0].title}</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
   A frase fixa à esquerda; à direita, o lugar e as telas passam
   ------------------------------------------------------------------------- */
function Statement({ t }) {
  const pictures = [
    {
      src: '/world/rio-sorocaba.webp',
      width: 1600,
      height: 1072,
      alt: t.worldCaptions.rio,
      caption: t.worldCaptions.rio,
      credit: { text: `${t.photoBy}: RobSabino, CC BY 2.0, via Wikimedia Commons`, href: 'https://commons.wikimedia.org/w/index.php?curid=35980429' },
      className: 'lowkey w-full',
    },
    {
      src: '/strip/agenda-hero.webp',
      width: 862,
      height: 640,
      alt: t.worldCaptions.agenda,
      caption: t.worldCaptions.agenda,
      className: 'w-full',
    },
    {
      src: '/strip/pendurai-pdv.webp',
      width: 1131,
      height: 640,
      alt: t.worldCaptions.pendurai,
      caption: t.worldCaptions.pendurai,
      className: 'w-full',
    },
  ];

  return (
    <section className="mt-40 grid gap-12 md:mt-56 lg:grid-cols-12 lg:gap-10">
      <div className="lg:sticky lg:top-[38vh] lg:col-span-5 lg:self-start">
        <Reveal>
          <p className="text-lead text-foreground">{t.statement}</p>
        </Reveal>
      </div>
      <div className="flex flex-col gap-20 lg:col-span-6 lg:col-start-7 lg:gap-[14vh]">
        {pictures.map((picture) => (
          <Reveal as="figure" key={picture.src} className="m-0">
            <img
              src={picture.src}
              alt={picture.alt}
              width={picture.width}
              height={picture.height}
              loading="lazy"
              decoding="async"
              className={cn('block h-auto', picture.className)}
            />
            <figcaption className="mt-3 text-small text-muted-foreground">
              {picture.caption}
              {picture.credit && (
                <>
                  {' '}
                  <a href={picture.credit.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                    {picture.credit.text}
                  </a>
                </>
              )}
            </figcaption>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
   Close-ups: o detalhe em tela cheia, um cartão de uma coluna com o todo
   ------------------------------------------------------------------------- */
function Showcase({ t, projects, projectsHref }) {
  const root = useRef(null);

  // A foto de fundo aproxima devagar enquanto a seção cruza a tela.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('[data-drift]').forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.12 },
            { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }
          );
        });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-labelledby="showcase-0" className="-mx-4 mt-40 md:-mx-8 md:mt-56">
      {SHOWCASE.map((item, i) => {
        const project = projects.find((p) => p.name === item.name);
        const Heading = i === 0 ? 'h2' : 'h3';
        return (
          <article key={item.name} className="relative flex h-[100svh] min-h-[640px] overflow-hidden">
            <img
              data-drift
              src={item.closeup}
              alt={t.projectsShotAlt(item.name)}
              width={item.size[0]}
              height={item.size[1]}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover brightness-[0.85]"
            />
            {/* Camada do cartão: transparente ao ponteiro, só o cartão recebe clique */}
            <div className="pointer-events-none relative grid w-full grid-cols-1 items-end md:grid-cols-4 md:items-center md:px-8">
              <Reveal
                className={cn(
                  'pointer-events-auto flex min-h-[46svh] flex-col gap-3 bg-foreground p-5 text-background md:min-h-[52svh] md:p-6',
                  CARD_COLUMN[i]
                )}
              >
                <Heading id={`showcase-${i}`} className="text-lead text-background">
                  {project.name}
                </Heading>
                <p className="text-body text-background">{project.kind}</p>
                <p className="text-body text-[#3d3d3d]">
                  {t.showcaseFact}: {project.decisions[0].title}
                </p>
                <img
                  src={item.whole}
                  alt=""
                  width="1024"
                  height="640"
                  loading="lazy"
                  decoding="async"
                  className="mt-2 aspect-[3/2] w-full object-cover object-top"
                />
                <Link
                  to={`${projectsHref}#${slugify(project.name)}`}
                  className="group mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-background px-5 text-body font-semibold text-foreground transition-[transform,background-color] duration-300 hover:-translate-y-px hover:bg-[#2a2a2a] active:scale-[0.97]"
                >
                  {t.caseStudy}
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" weight="bold" aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
          </article>
        );
      })}
    </section>
  );
}

/* -------------------------------------------------------------------------
   Ferramentas: a lista e o gerador que funciona ali mesmo
   ------------------------------------------------------------------------- */
function Tools({ t, tools }) {
  return (
    <section aria-labelledby="tools-heading" className="mt-40 grid grid-cols-1 gap-12 md:mt-56 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-5">
        <Reveal>
          <h2 id="tools-heading" className="text-head text-foreground">
            {t.toolsTitle}
          </h2>
          <p className="mt-5 max-w-md text-body text-foreground">{t.toolsLead}</p>
        </Reveal>
        <ul className="mt-10 grid gap-1">
          {tools.map((tool, i) => (
            <Reveal as="li" key={tool.path} delay={0.06 + i * 0.04}>
              <Link
                to={tool.path}
                aria-label={t.toolAriaLabel(tool.title)}
                className="group flex items-center gap-4 py-3 transition-colors duration-300"
              >
                <tool.icon className="size-5 shrink-0 text-primary" weight="regular" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-body text-foreground transition-colors group-hover:text-primary">{tool.title}</span>
                  <span className="block text-body text-muted-foreground">{tool.description}</span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                  weight="bold"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>

      <Reveal delay={0.1} className="lg:col-span-7 lg:pt-32">
        <LiveGenerator t={t.live} />
      </Reveal>
    </section>
  );
}

/* -------------------------------------------------------------------------
   Sobre: painel recuado, a foto recortada em arco pelo próprio painel
   ------------------------------------------------------------------------- */
function About({ t, aboutHref }) {
  return (
    <section
      aria-labelledby="about-heading"
      className="relative mt-40 grid gap-12 overflow-hidden bg-surface px-5 pt-12 md:mt-56 md:px-14 md:pt-14 lg:min-h-[110svh] lg:grid-cols-[1fr_minmax(0,20rem)] lg:gap-16"
    >
      <div className="flex flex-col">
        <Reveal>
          <h2 id="about-heading" className="text-head text-foreground">
            {t.aboutTitle}
          </h2>
        </Reveal>
        <Reveal as="figure" delay={0.12} className="m-0 mt-auto hidden pt-16 lg:block">
          <img
            src="/world/museu-sorocabana.webp"
            alt={t.aboutPhotoCaption}
            width="1600"
            height="1600"
            loading="lazy"
            decoding="async"
            className="lowkey -mb-[8vw] aspect-square w-[34vw] object-cover [clip-path:inset(0_round_50%_50%_0_0/35%_35%_0_0)]"
          />
        </Reveal>
      </div>

      <div className="flex flex-col gap-14 pb-12 lg:pt-2">
        {t.aboutBlocks.map((block, i) => (
          <Reveal key={block.title} delay={0.06 + i * 0.06}>
            <h3 className="text-lead text-foreground">{block.title}</h3>
            <p className="mt-3 text-body text-foreground/85">{block.text}</p>
          </Reveal>
        ))}
        <Reveal delay={0.18}>
          <Button asChild variant="secondary" size="lg" className="group">
            <Link to={aboutHref}>
              {t.aboutCta}
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" weight="bold" aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>
        <Reveal as="figure" delay={0.12} className="m-0 lg:hidden">
          <img
            src="/world/museu-sorocabana.webp"
            alt={t.aboutPhotoCaption}
            width="1600"
            height="1600"
            loading="lazy"
            decoding="async"
            className="lowkey mx-auto aspect-square w-[86%] object-cover [clip-path:inset(0_round_50%_50%_0_0/35%_35%_0_0)]"
          />
        </Reveal>
        <p className="-mt-8 text-small text-muted-foreground">
          {t.aboutPhotoCaption}{' '}
          <a
            href="https://commons.wikimedia.org/w/index.php?curid=137361356"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            {t.photoBy}: Ferik80, CC BY-SA 4.0, via Wikimedia Commons
          </a>
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------
   Contato: o endereço como tipografia, nas cores invertidas
   ------------------------------------------------------------------------- */
function Contact({ t }) {
  const phone = aboutPt.profile.phones[0];
  return (
    <section
      aria-label={t.contactLabel}
      className="-mx-4 mt-40 flex min-h-[100svh] flex-col justify-between bg-foreground px-4 py-10 text-background md:-mx-8 md:mt-56 md:px-8 md:py-12"
    >
      <Reveal>
        <p className="max-w-[30ch] text-lead text-background">{t.contactLead}</p>
      </Reveal>

      <Reveal delay={0.08}>
        <a
          href={LINKEDIN}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-head leading-[0.95] tracking-[-0.035em] text-background transition-colors duration-300 hover:text-[#6e5a4b] md:text-display"
        >
          linkedin.com/in/
          <br />
          vinnisantos
        </a>
      </Reveal>

      <div className="flex flex-col gap-3 text-small md:flex-row md:items-end md:justify-between">
        <p className="text-background">
          <a href={phone.href} className="underline-offset-4 hover:underline">
            {phone.display}
          </a>
          {' · '}
          {t.contactCity}
        </p>
        <p className="flex gap-6">
          <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="text-background underline-offset-4 hover:underline">
            GitHub
          </a>
          <a
            href={`${import.meta.env.BASE_URL}${t.resumeFile}`}
            download={t.resumeDownloadName}
            className="text-background underline-offset-4 hover:underline"
          >
            {t.ctaResume}
          </a>
        </p>
      </div>
    </section>
  );
}

export default function Home() {
  const locale = useLocale();
  const { pathname } = useLocation();
  const t = homeContent[locale];
  const tools = locale === 'en' ? toolsEn : toolsPt;
  const en = locale === 'en';
  const projectsHref = en ? '/en/projects' : '/projects';
  const aboutHref = en ? '/en/about' : '/about';
  const projects = projectsContent[locale].projects;
  const currentPath = en ? '/en' : '/';

  return (
    <div>
      <Seo
        title={t.seo.title}
        description={t.seo.description}
        path={currentPath}
        lang={en ? 'en-US' : 'pt-BR'}
        structuredData={homeSchema(locale, currentPath, tools)}
        alternates={[
          { hreflang: 'pt-BR', href: SITE_URL + getLocalizedPath(pathname, 'pt') },
          { hreflang: 'en-US', href: SITE_URL + getLocalizedPath(pathname, 'en') },
          { hreflang: 'x-default', href: SITE_URL + getLocalizedPath(pathname, 'pt') },
        ]}
      />

      <Hero t={t} locale={locale} projectsHref={projectsHref} />
      <Work t={t} projects={projects} projectsHref={projectsHref} />
      <Statement t={t} />
      <Showcase t={t} projects={projects} projectsHref={projectsHref} />
      <Tools t={t} tools={tools} />
      <About t={t} aboutHref={aboutHref} />
      <Contact t={t} />
    </div>
  );
}
