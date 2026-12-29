import { Check, Lock, Play } from 'lucide-react';
import type { OfferConfig } from '@/src/config/offer';
import { buildCheckoutUrl, triggerLowTrackIC } from '@/src/utils/checkout';

interface OfferCardProps {
  config: OfferConfig;
  checkoutUrl?: string;
  onBuyClick: () => void;
}

const CTA_CLASS_NAME =
  'mt-4 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#E50914] px-5 py-3 text-[15px] font-bold tracking-wide text-white transition-colors duration-150 hover:bg-[#f6121d] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap';

export function OfferCard({ config, checkoutUrl, onBuyClick }: OfferCardProps) {
  const resolvedHref = buildCheckoutUrl(checkoutUrl ?? config.checkoutUrl);

  return (
    <section
      id="oferta"
      aria-labelledby="oferta-heading"
      className="scroll-mt-6"
    >
      <div className="rounded-lg bg-[#1f2938] p-5 ring-1 ring-white/10 sm:p-6">
        <h2
          id="oferta-heading"
          className="text-[19px] font-bold tracking-tight text-white sm:text-xl"
        >
          {config.offerCardTitle}
        </h2>

        <ul className="mt-3.5 space-y-2">
          {config.benefits.map((benefit) => (
            <li
              key={benefit}
              className="flex items-start gap-2.5 text-sm leading-snug text-[#e5e5e5] sm:text-[15px]"
            >
              <Check
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914] stroke-[2.5]"
              />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col items-center justify-center border-t border-white/10 pt-4 text-center">
          <span className="text-xs font-medium text-[#a3a3a3]">
            {config.priceLabel}
          </span>
          <div className="mt-0.5 grid w-full grid-cols-[1fr_auto_1fr] items-baseline gap-2.5">
            <span className="whitespace-nowrap text-right text-sm font-semibold text-[#ff4d55] line-through tabular-nums">
              {config.originalPriceDisplay}
            </span>
            <span className="shrink-0 whitespace-nowrap text-4xl font-extrabold tracking-tight text-white tabular-nums">
              {config.priceDisplay}
            </span>
            <span aria-hidden="true" />
          </div>
        </div>

        {resolvedHref ? (
          <a
            href={resolvedHref}
            onClick={(e) => {
              e.currentTarget.href = buildCheckoutUrl(
                checkoutUrl ?? config.checkoutUrl
              );
              triggerLowTrackIC();
            }}
            className={CTA_CLASS_NAME}
          >
            <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
            <span>{config.ctaLabel}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onBuyClick}
            className={CTA_CLASS_NAME}
          >
            <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
            <span>{config.ctaLabel}</span>
          </button>
        )}

        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[#a3a3a3]">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Você será levado a um pagamento seguro</span>
        </p>
      </div>
    </section>
  );
}
