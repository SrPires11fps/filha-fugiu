import { useEffect, useRef, useState } from 'react';
import { Film, Loader2, Pause, Play, RotateCcw, VolumeX } from 'lucide-react';
import { buildCheckoutUrl, triggerLowTrackIC } from '@/src/utils/checkout';

interface VerticalPreviewPlayerProps {
  videoUrl: string;
  posterUrl: string;
  priceDisplay: string;
  checkoutUrl?: string;
  onUnlockClick: () => void;
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function VerticalPreviewPlayer({
  videoUrl,
  posterUrl,
  priceDisplay,
  checkoutUrl,
  onUnlockClick,
}: VerticalPreviewPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasActivatedSoundRef = useRef(false);

  const [hasActivatedSound, setHasActivatedSound] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const [viewerCount, setViewerCount] = useState(
    () => Math.floor(Math.random() * (247 - 211 + 1)) + 211
  );

  // Contador fictício: começa entre 211 e 247, soma +3 nos 10 primeiros ciclos e depois oscila entre -2 e +3 a cada 6s
  useEffect(() => {
    const deltas = [-2, -1, 1, 2, 3];
    let initialIncreases = 0;

    const id = window.setInterval(() => {
      if (initialIncreases < 10) {
        initialIncreases += 1;
        setViewerCount((prev) => prev + 3);
      } else {
        const delta = deltas[Math.floor(Math.random() * deltas.length)];
        setViewerCount((prev) => Math.max(1, prev + delta));
      }
    }, 6000);

    return () => window.clearInterval(id);
  }, []);

  // Silent autoplay: single guarded setup on mount (avoids React muted attribute bug & racing play() calls)
  useEffect(() => {
    const el = videoRef.current;
    if (!el || hasActivatedSoundRef.current) return;

    let cancelled = false;
    let isPlayPending = false;
    let autoplayBlocked = false;

    el.defaultMuted = true;
    el.muted = true;
    el.volume = 0;
    el.playsInline = true;
    el.loop = true;
    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');

    const attemptMutedPlay = () => {
      if (
        cancelled ||
        hasActivatedSoundRef.current ||
        autoplayBlocked ||
        isPlayPending ||
        !el.paused
      ) {
        return;
      }

      el.muted = true;
      el.volume = 0;
      isPlayPending = true;

      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            isPlayPending = false;
          })
          .catch((err: DOMException | Error) => {
            isPlayPending = false;
            if (err?.name === 'NotAllowedError') {
              autoplayBlocked = true;
              console.warn('[VSL] Autoplay bloqueado pelo navegador:', err.message);
            } else if (err?.name !== 'AbortError') {
              console.warn('[VSL] Falha ao iniciar autoplay:', err?.name, err?.message);
            }
          });
      } else {
        isPlayPending = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        autoplayBlocked = false;
        attemptMutedPlay();
      }
    };

    let started = false;
    let fallbackTimer: number | undefined;
    const heroImg = document.querySelector<HTMLImageElement>('header img');

    const startAutoplay = () => {
      if (cancelled || started || hasActivatedSoundRef.current) return;
      started = true;
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = undefined;
      }
      el.preload = 'auto';
      attemptMutedPlay();
    };

    if (!heroImg || heroImg.complete) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(startAutoplay);
      });
    } else {
      heroImg.addEventListener('load', startAutoplay, { once: true });
      heroImg.addEventListener('error', startAutoplay, { once: true });
      fallbackTimer = window.setTimeout(startAutoplay, 450);
    }

    el.addEventListener('canplay', attemptMutedPlay);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      heroImg?.removeEventListener('load', startAutoplay);
      heroImg?.removeEventListener('error', startAutoplay);
      el.removeEventListener('canplay', attemptMutedPlay);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [videoUrl]);

  const scrollPlayerIntoViewIfNeeded = () => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const edgeMargin = 8;

    const isAlreadyFramed =
      rect.top >= edgeMargin && rect.bottom <= viewportHeight - edgeMargin;

    if (isAlreadyFramed) return;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

    const targetTop =
      rect.height + edgeMargin * 2 <= viewportHeight
        ? window.scrollY + rect.top - (viewportHeight - rect.height) / 2
        : window.scrollY + rect.top - 12;

    window.scrollTo({ top: Math.max(0, targetTop), behavior });
  };

  const startWithSoundFromBeginning = () => {
    const el = videoRef.current;
    if (!el) return;

    scrollPlayerIntoViewIfNeeded();

    hasActivatedSoundRef.current = true;
    setHasActivatedSound(true);
    setHasError(false);
    setHasEnded(false);
    setCurrentTime(0);
    setProgress(0);
    setIsBuffering(true);

    el.removeAttribute('muted');
    el.defaultMuted = false;
    el.muted = false;
    el.volume = 1;
    el.loop = false;
    el.currentTime = 0;

    el.play()
      .then(() => {
        setIsPlaying(true);
        setIsBuffering(false);
      })
      .catch((err: DOMException | Error) => {
        setIsPlaying(false);
        setIsBuffering(false);
        if (err.name === 'NotSupportedError') {
          setHasError(true);
        }
      });
  };

  const handleTogglePlayback = () => {
    const el = videoRef.current;
    if (!el || hasError) return;

    if (!hasActivatedSoundRef.current || hasEnded) {
      startWithSoundFromBeginning();
      return;
    }

    if (el.paused || el.ended) {
      scrollPlayerIntoViewIfNeeded();
      setIsBuffering(true);
      el.play()
        .then(() => {
          setIsPlaying(true);
          setIsBuffering(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsBuffering(false);
        });
    } else {
      el.pause();
    }
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || !hasActivatedSoundRef.current) return;
    setCurrentTime(el.currentTime);
    if (el.duration && Number.isFinite(el.duration)) {
      setProgress(Math.min(100, (el.currentTime / el.duration) * 100));
    }
  };

  const handleEnded = () => {
    if (!hasActivatedSoundRef.current) return;
    setIsPlaying(false);
    setIsBuffering(false);
    setProgress(100);
    setHasEnded(true);
  };

  const handleRetryLoad = () => {
    const el = videoRef.current;
    setHasError(false);
    setIsPlaying(false);
    setIsBuffering(true);
    if (el) {
      el.load();
      startWithSoundFromBeginning();
    }
  };

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-[330px]">
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-lg bg-black">
        {!hasError && !hasEnded && (
          <div
            aria-live="off"
            className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#E50914]/90 px-2.5 py-1 text-[11px] font-bold leading-none text-white shadow-[0_2px_8px_rgba(0,0,0,0.35)] tabular-nums"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/90 animate-pulse"
            />
            <span>{viewerCount} assistindo</span>
          </div>
        )}
        <video
          ref={videoRef}
          src={videoUrl}
          poster={posterUrl}
          autoPlay
          muted={!hasActivatedSound}
          loop={!hasActivatedSound}
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate nofullscreen"
          onCanPlay={() => setIsBuffering(false)}
          onPlay={() => {
            setIsPlaying(true);
            if (hasActivatedSoundRef.current) setHasEnded(false);
          }}
          onPlaying={() => {
            setIsPlaying(true);
            setIsBuffering(false);
          }}
          onPause={() => {
            setIsPlaying(false);
            setIsBuffering(false);
          }}
          onWaiting={() => {
            if (hasActivatedSoundRef.current && isPlaying) {
              setIsBuffering(true);
            }
          }}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          onError={() => {
            setIsBuffering(false);
            setIsPlaying(false);
            setHasError(true);
          }}
          onContextMenu={(e) => e.preventDefault()}
          className={`h-full w-full bg-black object-contain ${hasError ? 'invisible' : ''}`}
          aria-label="Prévia do dorama"
        />

        {/* Estado de erro */}
        {hasError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#1c1c1c] px-6 text-center">
            <Film className="h-9 w-9 text-[#a3a3a3]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[#d4d4d4]">
              Não foi possível reproduzir o vídeo agora.
            </p>
            <button
              type="button"
              onClick={handleRetryLoad}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#E50914] px-4 text-xs font-bold text-white hover:bg-[#f6121d]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Tentar novamente
            </button>
          </div>
        )}

        {/* Overlay inicial no autoplay silencioso (sem barra de progresso) */}
        {!hasError && !hasActivatedSound && !hasEnded && (
          <button
            type="button"
            onClick={startWithSoundFromBeginning}
            aria-label="Seu vídeo já começou. Clique para ouvir desde o início"
            className="group absolute inset-0 z-20 flex cursor-pointer items-center justify-center bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
          >
            <span className="flex w-[76%] max-w-[240px] flex-col items-center justify-center gap-2.5 rounded-md border border-white/85 bg-[#E50914]/82 px-5 py-4 text-center text-white shadow-[0_14px_38px_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:scale-[1.03] group-active:scale-[0.98]">
              <span className="text-[15px] font-bold leading-tight tracking-tight">
                Seu vídeo já começou
              </span>
              <VolumeX className="h-11 w-11 stroke-[1.75]" aria-hidden="true" />
              <span className="text-[15px] font-bold leading-tight tracking-tight">
                Clique para ouvir
              </span>
            </span>
          </button>
        )}

        {/* Área clicável para pausar / retomar após ativar o som */}
        {!hasError && hasActivatedSound && !hasEnded && (
          <button
            type="button"
            onClick={handleTogglePlayback}
            aria-label={isPlaying ? 'Pausar prévia' : 'Continuar prévia'}
            className={`group absolute inset-0 z-10 flex cursor-pointer items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white ${
              isPlaying ? 'bg-transparent' : 'bg-black/25 hover:bg-black/15'
            }`}
          >
            {isBuffering ? (
              <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-black/60 text-white">
                <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
              </span>
            ) : (
              !isPlaying && (
                <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#E50914] text-white shadow-[0_10px_30px_rgba(229,9,20,0.45)] transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                </span>
              )
            )}
          </button>
        )}

        {/* Controles e barra de progresso vermelha estilo VTurb (sem velocidade) */}
        {!hasError && hasActivatedSound && !hasEnded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent pt-10">
            <div className="flex items-center gap-1 px-1.5 pb-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTogglePlayback();
                }}
                aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                className="pointer-events-auto flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded text-white transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                )}
              </button>

              <span className="text-[13px] font-semibold leading-none text-white tabular-nums">
                {formatTime(currentTime)}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Progresso da prévia"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              className="pointer-events-none h-[5px] w-full bg-white/25"
            >
              <div
                className="h-full bg-[#E50914] transition-[width] duration-150 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* CTA ao finalizar o vídeo */}
        {hasEnded && (
          <div className="animate-fade-in absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/88 px-6 text-center backdrop-blur-[2px]">
            <h3 className="text-xl font-bold leading-snug text-white">
              Quer ver como essa história continua?
            </h3>
            <p className="mt-2 text-sm text-[#a3a3a3]">
              Desbloqueie todos os episódios por pagamento único.
            </p>
            {checkoutUrl && buildCheckoutUrl(checkoutUrl) ? (
              <a
                href={buildCheckoutUrl(checkoutUrl)}
                onClick={(e) => {
                  e.currentTarget.href = buildCheckoutUrl(checkoutUrl);
                  triggerLowTrackIC();
                }}
                className="mt-6 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#E50914] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#f6121d] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
                <span>Assistir completo · {priceDisplay}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onUnlockClick}
                className="mt-6 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#E50914] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#f6121d] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
                <span>Assistir completo · {priceDisplay}</span>
              </button>
            )}
            <button
              type="button"
              onClick={startWithSoundFromBeginning}
              className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-3 text-xs font-medium text-[#a3a3a3] transition-colors hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Assistir prévia novamente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
