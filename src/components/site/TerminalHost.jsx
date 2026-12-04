import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { on } from '@/lib/events';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useLocale } from '../../hooks/useLocale';

const Terminal = lazy(() => import('./Terminal'));

/**
 * O terminal interativo (easter egg) numa janela própria. Abre pela tecla `
 * (fora de campos de texto) ou pelo evento 'terminal:open' da paleta de
 * comandos. O componente do terminal só é baixado na primeira abertura.
 */
export default function TerminalHost() {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const terminalRef = useRef(null);
  // O terminal chega por import tardio: o foco vai para ele assim que monta.
  const attachTerminal = useCallback((handle) => {
    terminalRef.current = handle;
    handle?.focus();
  }, []);

  const openTerminal = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const onKey = (event) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
      if (event.key === '`' && !typing && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        openTerminal();
      }
    };
    window.addEventListener('keydown', onKey);
    const off = on('terminal:open', openTerminal);
    return () => {
      window.removeEventListener('keydown', onKey);
      off();
    };
  }, [openTerminal]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="max-w-3xl p-4 md:p-6"
        closeLabel={locale === 'en' ? 'Close terminal' : 'Fechar terminal'}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          requestAnimationFrame(() => terminalRef.current?.focus());
        }}
      >
        <DialogTitle>terminal</DialogTitle>
        <Suspense fallback={<div className="h-80" />}>
          <Terminal key={locale} ref={attachTerminal} locale={locale} className="h-[60vh] max-h-[28rem]" />
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}
