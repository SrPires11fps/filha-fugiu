/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Film } from 'lucide-react';
import { OFFER_CONFIG } from '@/src/config/offer';
import { VerticalPreviewPlayer } from '@/src/components/VerticalPreviewPlayer';
import { OfferCard } from '@/src/components/OfferCard';
import { TestimonialsMarquee } from '@/src/components/TestimonialsMarquee';
import { DownsellModal } from '@/src/components/DownsellModal';
import { InfoSheet, type InfoSheetState } from '@/src/components/InfoSheet';
import { buildCheckoutUrl, triggerLowTrackIC } from '@/src/utils/checkout';

export default function App() {
  const [coverFailed, setCoverFailed] = useState(false);
  const [infoSheet, setInfoSheet] = useState<InfoSheetState>(null);
  const [downsellOpen, setDownsellOpen] = useState(false);
  const downsellTriggeredRef = useRef(false);

  const openCheckout = useCallback(
    (url: string, price: string, title: string, label: string) => {
      const targetUrl = buildCheckoutUrl(url);
      if (targetUrl) {
        triggerLowTrackIC();
        window.location.assign(targetUrl);
        return;
      }
      setInfoSheet({ type: 'checkout', title, price, label });
    },
    []
  );

  const handleMainBuy = useCallback(() => {
    openCheckout(
      OFFER_CONFIG.checkoutUrl,
      OFFER_CONFIG.priceDisplay,
      'Acesso ao dorama completo',
      OFFER_CONFIG.ctaLabel
    );
  }, [openCheckout]);

  const handleDownsellBuy = useCallback(() => {
    setDownsellOpen(false);
    openCheckout(
      OFFER_CONFIG.downsell.checkoutUrl,
      OFFER_CONFIG.downsell.priceDisplay,
      'Condição especial de saída',
      OFFER_CONFIG.downsell.ctaLabel
    );
  }, [openCheckout]);

  // Optional exit-intent downsell (disabled by default via OFFER_CONFIG.downsell.enabled)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview_downsell') === '1') {
      setDownsellOpen(true);
      downsellTriggeredRef.current = true;
      return;
    }

    if (!OFFER_CONFIG.downsell.enabled) return;

    const minDwellMs = Math.max(10, OFFER_CONFIG.downsell.dwellSeconds) * 1000;
    const loadedAt = Date.now();

    const triggerOnce = () => {
      if (downsellTriggeredRef.current) return;
      if (Date.now() - loadedAt < minDwellMs) return;
      downsellTriggeredRef.current = true;
      setDownsellOpen(true);
    };

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 12) triggerOnce();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const onReturn = () => {
          if (document.visibilityState === 'visible') {
            triggerOnce();
            document.removeEventListener('visibilitychange', onReturn);
          }
        };
        document.addEventListener('visibilitychange', onReturn);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div className="min-h-dvh w-full bg-[#141414] text-white">
      <main className="mx-auto flex w-full max-w-[430px] flex-col gap-5 pb-12">
        {/* Hero mobile-first — título e subtítulo no topo, capa centralizada compacta e descrição abaixo */}
        <header className="flex flex-col items-center px-5 pt-5 text-center">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#2b2214] px-3 py-1.5 text-[12px] font-bold leading-none tracking-tight text-[#f5b301] ring-1 ring-[#f5b301]/25">
            <span aria-hidden="true">🔥</span>
            <span>Em alta no Brasil</span>
          </span>

          <h1 className="text-[27px] font-extrabold leading-[1.12] tracking-tight text-white">
            {OFFER_CONFIG.title}
          </h1>

          <p className="mt-2.5 text-[15px] leading-[1.45] text-[#d4d4d4]">
            {OFFER_CONFIG.subtitle}
          </p>

          <figure className="mx-auto mt-5 w-full max-w-[218px] overflow-hidden rounded-xl bg-[#1c1c1c] shadow-[0_14px_36px_rgba(0,0,0,0.55)] ring-1 ring-white/10">
            {coverFailed ? (
              <div className="flex aspect-square w-full flex-col items-center justify-center bg-[#1c1c1c] px-4 text-center">
                <Film className="h-8 w-8 text-[#a3a3a3]" aria-hidden="true" />
                <p className="mt-2 text-sm font-bold text-white">
                  {OFFER_CONFIG.title}
                </p>
              </div>
            ) : (
              <img
                src={OFFER_CONFIG.coverImage}
                srcSet={OFFER_CONFIG.coverImageSrcSet}
                sizes="218px"
                alt={OFFER_CONFIG.coverAlt}
                width={860}
                height={860}
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                onError={() => setCoverFailed(true)}
                className="block h-auto w-full"
              />
            )}
          </figure>
        </header>

        {/* Seção de prévia — VSL vertical 9:16 real */}
        <section aria-labelledby="preview-heading" className="px-5">
          <h2
            id="preview-heading"
            className="mb-3 text-center text-[22px] font-bold leading-tight tracking-tight text-white"
          >
            {OFFER_CONFIG.previewSectionTitle}
          </h2>

          <VerticalPreviewPlayer
            videoUrl={OFFER_CONFIG.previewVideoUrl}
            posterUrl={OFFER_CONFIG.previewPosterUrl}
            priceDisplay={OFFER_CONFIG.priceDisplay}
            checkoutUrl={OFFER_CONFIG.checkoutUrl}
            onUnlockClick={handleMainBuy}
          />
        </section>

        {/* Card de oferta compacto */}
        <div className="px-5">
          <OfferCard
            config={OFFER_CONFIG}
            checkoutUrl={OFFER_CONFIG.checkoutUrl}
            onBuyClick={handleMainBuy}
          />
        </div>

        {/* Depoimentos em slide automático contínuo */}
        <TestimonialsMarquee
          title="Quem assistiu, amou ❤️"
          images={OFFER_CONFIG.testimonialImages}
        />

        {/* Rodapé limpo */}
        <footer className="border-t border-white/10 px-5 pt-5 text-center text-xs text-[#737373]">
          <p className="text-[#a3a3a3]">{OFFER_CONFIG.footer.brandLine}</p>

          <div className="mt-2.5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                if (OFFER_CONFIG.footer.termsUrl) {
                  window.location.assign(OFFER_CONFIG.footer.termsUrl);
                } else {
                  setInfoSheet({ type: 'terms' });
                }
              }}
              className="min-h-[36px] cursor-pointer transition-colors hover:text-white"
            >
              Termos
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                if (OFFER_CONFIG.footer.privacyUrl) {
                  window.location.assign(OFFER_CONFIG.footer.privacyUrl);
                } else {
                  setInfoSheet({ type: 'privacy' });
                }
              }}
              className="min-h-[36px] cursor-pointer transition-colors hover:text-white"
            >
              Privacidade
            </button>
            {OFFER_CONFIG.footer.supportEmail && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={`mailto:${OFFER_CONFIG.footer.supportEmail}`}
                  className="inline-flex min-h-[36px] items-center transition-colors hover:text-white"
                >
                  Suporte
                </a>
              </>
            )}
          </div>

          <p className="mt-2.5 text-[11px]">
            © {OFFER_CONFIG.footer.copyrightYear} Todos os direitos reservados
          </p>
        </footer>
      </main>

      {/* Pop-up opcional de downsell (desativado por padrão) */}
      <DownsellModal
        isOpen={downsellOpen}
        config={OFFER_CONFIG.downsell}
        productTitle={OFFER_CONFIG.title}
        onAccept={handleDownsellBuy}
        onClose={() => setDownsellOpen(false)}
      />

      {/* Modal informativo de checkout e páginas legais */}
      <InfoSheet
        sheet={infoSheet}
        productTitle={OFFER_CONFIG.title}
        onClose={() => setInfoSheet(null)}
      />
    </div>
  );
}
