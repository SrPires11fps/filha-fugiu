export interface RealTestimonial {
  id: string;
  author: string;
  cityOrLabel?: string;
  quote: string;
  dateLabel?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface OfferConfig {
  /** Nome exato do dorama exibido na página e no checkout */
  title: string;
  /** Metadados curtos e diretos, estilo catálogo de streaming */
  metaItems: string[];
  /** Sinopse curta fiel à história mostrada na capa */
  subtitle: string;
  /** Capa oficial limpa */
  coverImage: string;
  coverImageSrcSet?: string;
  coverAlt: string;
  /** Título da seção de prévia */
  previewSectionTitle: string;
  /** Arquivo MP4 vertical 9:16 oficial otimizado (faststart) */
  previewVideoUrl: string;
  /** Poster extraído do primeiro segundo do vídeo oficial */
  previewPosterUrl: string;
  /** Oferta principal */
  priceDisplay: string;
  originalPriceDisplay: string;
  priceLabel: string;
  offerCardTitle: string;
  ctaLabel: string;
  /**
   * URL real de checkout (ex.: https://pay.sua-plataforma.com.br/...).
   * Deixe vazio enquanto estiver configurando para abrir o resumo informativo de checkout.
   */
  checkoutUrl: string;
  /** Benefícios diretos e sem redundância */
  benefits: string[];
  /** Prova social real e autorizada (oculta enquanto vazia) */
  testimonials: RealTestimonial[];
  /** Prints de depoimentos exibidos no slide automático */
  testimonialImages: { id: string; src: string; alt: string }[];
  /** Perguntas frequentes enxutas */
  faq: FaqItem[];
  /**
   * Pop-up opcional de recuperação (downsell de R$ 5,00).
   * Inicialmente desativado. Use ?preview_downsell=1 para visualizar.
   */
  downsell: {
    enabled: boolean;
    dwellSeconds: number;
    headline: string;
    description: string;
    priceDisplay: string;
    originalPriceDisplay: string;
    ctaLabel: string;
    dismissLabel: string;
    checkoutUrl: string;
  };
  /** Dados de rodapé */
  footer: {
    brandLine: string;
    supportEmail: string;
    termsUrl: string;
    privacyUrl: string;
    copyrightYear: string;
  };
}

export const OFFER_CONFIG: OfferConfig = {
  title: 'A Filha Fugiu e se Casou com o Mafioso',
  metaItems: ['Acesso ao dorama completo abaixo'],
  subtitle:
    'Desprezada e usada pela própria família, ela decide fugir para sempre e se apaixona por um mafioso perigoso.',
  coverImage: '/assets/cover_hero_860.webp',
  coverImageSrcSet:
    '/assets/cover_hero_640.webp 640w, /assets/cover_hero_860.webp 860w',
  coverAlt: 'Capa oficial do dorama A Filha Fugiu e se Casou com o Mafioso',
  previewSectionTitle: 'Assista a uma prévia',
  previewVideoUrl: '/assets/preview_vsl.mp4',
  previewPosterUrl: '/assets/preview_poster.webp',
  priceDisplay: 'R$7,50',
  originalPriceDisplay: 'R$24,90',
  priceLabel: 'Apenas',
  offerCardTitle: 'O que você vai receber:',
  ctaLabel: 'QUERO ASSISTIR AGORA',
  checkoutUrl: 'https://checkout.lowify.com.br/checkout.php?product_id=oEVghs',
  benefits: [
    'Filme completo (1h de duração)',
    'Acesso Vitalício e Imediato',
    'Sem Mensalidades (pagamento único)',
  ],
  testimonials: [],
  testimonialImages: [
    {
      id: 'beatriz',
      src: '/assets/depoimento_1.webp',
      alt: 'Depoimento de Beatriz no WhatsApp elogiando o dorama',
    },
    {
      id: 'julia',
      src: '/assets/depoimento_2.webp',
      alt: 'Depoimento de Júlia Mendes no WhatsApp dizendo que adorou o filme',
    },
    {
      id: 'amanda',
      src: '/assets/depoimento_3.webp',
      alt: 'Depoimento de Amanda no WhatsApp elogiando o filme',
    },
    {
      id: 'maria-luiza',
      src: '/assets/depoimento_4.webp',
      alt: 'Depoimento de Maria Luiza no WhatsApp confirmando acesso pela TV',
    },
    {
      id: 'matheus',
      src: '/assets/depoimento_5.webp',
      alt: 'Depoimento de Matheus no WhatsApp confirmando que deu tudo certo e gostou do filme',
    },
    {
      id: 'fernanda',
      src: '/assets/depoimento_6.webp',
      alt: 'Depoimento de Fernanda no WhatsApp elogiando o filme',
    },
  ],
  faq: [
    {
      id: 'acesso',
      question: 'Como recebo o acesso?',
      answer:
        'Após o pagamento, você recebe o dorama completo no seu WhatsApp e Email.',
    },
    {
      id: 'mensalidade',
      question: 'Tem mensalidade?',
      answer: 'Não. É um pagamento único de R$7,50',
    },
    {
      id: 'reassistir',
      question: 'Posso reassistir o dorama?',
      answer:
        'Sim! O seu acesso é vitalício e você poderá assistir quantas vezes quiser',
    },
    {
      id: 'celular',
      question: 'Funciona no celular? E na TV?',
      answer:
        'Sim. Você pode assistir no celular, tablet, computador, e televisão.',
    },
  ],
  downsell: {
    enabled: false,
    dwellSeconds: 10,
    headline: 'Espere antes de sair',
    description:
      'Assista ao mesmo dorama completo por apenas R$ 5,00 em pagamento único, sem mensalidades.',
    priceDisplay: 'R$ 5,00',
    originalPriceDisplay: 'R$7,50',
    ctaLabel: 'ASSISTIR POR R$ 5,00',
    dismissLabel: 'Agora não',
    checkoutUrl: '',
  },
  footer: {
    brandLine: 'A Filha Fugiu e se Casou com o Mafioso',
    supportEmail: '',
    termsUrl: '',
    privacyUrl: '',
    copyrightYear: '2026',
  },
};
