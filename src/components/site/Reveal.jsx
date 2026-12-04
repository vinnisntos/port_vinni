import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Entrada ao rolar: quando a peça chega a 88% da tela, ela sobe `y` px e
 * aparece. Acontece uma vez. Com movimento reduzido nada se move, e se o
 * script não rodar o conteúdo já está visível (o estado inicial só é
 * aplicado aqui). Devolve a limpeza.
 */
function revealElement(el, { delay = 0, y = 24 } = {}) {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Peça que já ficou para cima da tela (página aberta no meio): só aparece.
    if (el.getBoundingClientRect().bottom < 0) return undefined;

    const tween = gsap.fromTo(
      el,
      { y, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        delay,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          // Limitada ao scroll máximo, para as peças do fim da página dispararem.
          // O que já está na primeira tela entra de imediato (start negativo).
          start: () => {
            const top = el.getBoundingClientRect().top + window.scrollY;
            if (top < window.innerHeight) return -1;
            return Math.min(top - window.innerHeight * 0.88, ScrollTrigger.maxScroll(window) - 1);
          },
          once: true,
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(el, { clearProps: 'transform,opacity' });
    };
  });

  return () => mm.revert();
}

/**
 * Peça que entra ao rolar (ver revealElement). `delay` em passos de ~70ms dá
 * a ordem título → texto → imagem.
 */
export default function Reveal({ children, delay = 0, y = 24, as: Tag = 'div', className, ...props }) {
  const ref = useRef(null);

  useGSAP(() => revealElement(ref.current, { delay, y }));

  return (
    <Tag ref={ref} data-reveal className={className} {...props}>
      {children}
    </Tag>
  );
}

/**
 * Contêiner cujos filhos diretos entram ao rolar, um a um, sem precisar
 * embrulhar cada um num Reveal. Filhos que já têm Reveal dentro (o
 * PageHeader, por exemplo) ficam de fora, para não animar duas vezes.
 */
export function RevealGroup({ children, as: Tag = 'div', className, ...props }) {
  const ref = useRef(null);

  useGSAP(() => {
    const cleanups = [...ref.current.children]
      .filter((child) => !child.matches('[data-reveal]') && !child.querySelector('[data-reveal]'))
      .map((child, i) => revealElement(child, { delay: Math.min(i, 4) * 0.06 }));
    return () => cleanups.forEach((cleanup) => cleanup());
  });

  return (
    <Tag ref={ref} className={className} {...props}>
      {children}
    </Tag>
  );
}
