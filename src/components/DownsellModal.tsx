import { useEffect, useRef } from 'react';
import { Play, X } from 'lucide-react';
import type { OfferConfig } from '@/src/config/offer';
import { buildCheckoutUrl, triggerLowTrackIC } from '@/src/utils/checkout';

interface DownsellModalProps {
  isOpen: boolean;
  config: OfferConfig['downsell'];
  productTitle: string;
  onAccept: () => void;
  onClose: () => void;
}

export function DownsellModal({
  isOpen,
  config,
  productTitle,
  onAccept,
  onClose,
}: DownsellModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="downsell-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-in relative w-full max-w-[380px] rounded-lg bg-[#1c1c1c] p-6 text-center ring-1 ring-white/15 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar oferta"
          className="absolute right-2 top-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#a3a3a3] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <h2
          id="downsell-title"
          className="mt-1 text-xl font-bold text-white"
        >
          {config.headline}
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-[#a3a3a3]">
          {config.description}
        </p>

        <div className="my-5 border-y border-white/10 py-4">
          <p className="text-xs text-[#a3a3a3]">{productTitle}</p>
          <div className="mt-1 flex items-baseline justify-center gap-2.5">
            <span className="text-sm text-[#a3a3a3] line-through tabular-nums">
              {config.originalPriceDisplay}
            </span>
            <span className="text-4xl font-extrabold text-white tabular-nums">
              {config.priceDisplay}
            </span>
          </div>
        </div>

        {config.checkoutUrl && buildCheckoutUrl(config.checkoutUrl) ? (
          <a
            href={buildCheckoutUrl(config.checkoutUrl)}
            onClick={(e) => {
              e.currentTarget.href = buildCheckoutUrl(config.checkoutUrl);
              triggerLowTrackIC();
            }}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#E50914] px-5 text-sm font-bold text-white transition-colors hover:bg-[#f6121d] whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
            <span>{config.ctaLabel}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onAccept}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#E50914] px-5 text-sm font-bold text-white transition-colors hover:bg-[#f6121d] whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
            <span>{config.ctaLabel}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-2.5 inline-flex min-h-[44px] cursor-pointer items-center justify-center px-3 text-xs font-medium text-[#a3a3a3] transition-colors hover:text-white"
        >
          {config.dismissLabel}
        </button>
      </div>
    </div>
  );
}
