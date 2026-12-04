import { cn } from '@/lib/utils';

/**
 * Painel do site: um degrau de tom acima do fundo, canto reto, sem borda,
 * sem sombra e sem desfoque. O nome ficou por compatibilidade com as páginas
 * que já o usam; `spotlight` é aceito e ignorado (o brilho sob o cursor saiu
 * com a direção nova).
 */
// eslint-disable-next-line no-unused-vars
export default function GlassCard({ children, className = '', spotlight = false, as: Tag = 'div', ...props }) {
  return (
    <Tag className={cn('bg-surface p-6 md:p-8', className)} {...props}>
      {children}
    </Tag>
  );
}
