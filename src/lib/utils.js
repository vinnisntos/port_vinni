import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Os cinco tamanhos de texto do tema (--text-small ... --text-display). Sem
// isso o tailwind-merge acha que `text-small` é uma cor e o descarta quando
// aparece junto de `text-foreground`.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ['small', 'body', 'lead', 'head', 'display'] } },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** "Life OS" -> "life-os"; usado nas âncoras dos estudos de caso. */
export function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
