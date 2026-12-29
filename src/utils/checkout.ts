const TRACKING_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
  'gclid',
  'gbraid',
  'wbraid',
  'ttclid',
  'tbclid',
  'src',
  'xcod',
  'sck',
  'click_id',
];

declare global {
  interface Window {
    LowTrack?: {
      trackIC?: () => void;
    };
  }
}

function readCookie(name: string): string | null {
  try {
    const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
  } catch {
    return null;
  }
}

function readStoredLowTrackUtm(key: string): string {
  try {
    const value = window.localStorage.getItem(`lt_fwd_${key}`);
    if (!value) return '';
    const exp = window.localStorage.getItem(`lt_fwd_${key}_exp`);
    if (exp && new Date(exp) < new Date()) return '';
    return value;
  } catch {
    return '';
  }
}

/**
 * Monta a URL final de checkout preservando os parâmetros originais (ex.: product_id)
 * e repassando UTMs / IDs de clique da URL atual, cookie _lt_utms ou localStorage lt_fwd_*.
 */
export function buildCheckoutUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return '';
  if (typeof window === 'undefined') return trimmed;

  try {
    const target = new URL(trimmed);
    const currentParams = new URLSearchParams(window.location.search);

    // 1. Repassa todos os parâmetros da URL atual (sem sobrescrever os do checkout)
    currentParams.forEach((value, key) => {
      if (value && value !== 'null' && value !== 'undefined' && !target.searchParams.has(key)) {
        target.searchParams.set(key, value);
      }
    });

    // 2. Complementa com o cookie _lt_utms gravado pela Lowtrack
    const cookieRaw = readCookie('_lt_utms');
    if (cookieRaw) {
      try {
        const parsed = JSON.parse(cookieRaw) as Record<string, string>;
        Object.entries(parsed).forEach(([key, value]) => {
          if (value && !target.searchParams.has(key)) {
            target.searchParams.set(key, String(value));
          }
        });
      } catch {
        // Ignora cookie malformado
      }
    }

    // 3. Complementa com o localStorage lt_fwd_* gravado pela Lowtrack (7 dias)
    for (const key of TRACKING_KEYS) {
      if (!target.searchParams.has(key)) {
        const stored = readStoredLowTrackUtm(key);
        if (stored && stored !== 'null' && stored !== 'undefined') {
          target.searchParams.set(key, stored);
        }
      }
    }

    return target.toString();
  } catch {
    return trimmed;
  }
}

/**
 * Disparo de segurança do IC na Lowtrack (o próprio pixel já possui deduplicação de 700ms).
 */
export function triggerLowTrackIC(): void {
  try {
    window.LowTrack?.trackIC?.();
  } catch {
    // Silencioso caso bloqueador de anúncios impeça o script
  }
}
