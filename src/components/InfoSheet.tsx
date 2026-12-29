import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export type InfoSheetState =
  | { type: 'checkout'; title: string; price: string; label: string }
  | { type: 'terms' }
  | { type: 'privacy' }
  | null;

interface InfoSheetProps {
  sheet: InfoSheetState;
  productTitle: string;
  onClose: () => void;
}

export function InfoSheet({ sheet, productTitle, onClose }: InfoSheetProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!sheet) return;
    closeRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [sheet, onClose]);

  if (!sheet) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-fade-in relative w-full max-w-[420px] rounded-t-xl bg-[#1c1c1c] p-6 ring-1 ring-white/15 sm:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-2 top-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#a3a3a3] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {sheet.type === 'checkout' && (
          <div>
            <h3 className="text-lg font-bold text-white">{sheet.title}</h3>
            <p className="mt-1 text-sm text-[#a3a3a3]">{productTitle}</p>

            <div className="mt-5 flex items-baseline justify-between border-y border-white/10 py-4">
              <span className="text-sm text-[#a3a3a3]">Pagamento único</span>
              <span className="text-2xl font-extrabold text-white tabular-nums">
                {sheet.price}
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#a3a3a3]">
              Configure o link real de pagamento em{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">
                src/config/offer.ts
              </code>{' '}
              para direcionar este botão diretamente ao checkout.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-md bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/15"
            >
              Fechar
            </button>
          </div>
        )}

        {sheet.type === 'terms' && (
          <div>
            <h3 className="text-lg font-bold text-white">Termos de uso</h3>
            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#a3a3a3]">
              <p>
                Acesso digital individual ao dorama{' '}
                <strong className="text-white">{productTitle}</strong>, mediante pagamento único e sem mensalidades.
              </p>
              <p>Uso pessoal e intransferível, vedada redistribuição sem autorização.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-md bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/15"
            >
              Fechar
            </button>
          </div>
        )}

        {sheet.type === 'privacy' && (
          <div>
            <h3 className="text-lg font-bold text-white">Privacidade</h3>
            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#a3a3a3]">
              <p>
                O pagamento ocorre exclusivamente no ambiente seguro da plataforma de checkout escolhida.
              </p>
              <p>
                Os dados da compra são usados apenas para envio do acesso e suporte ao pedido.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-md bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/15"
            >
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
