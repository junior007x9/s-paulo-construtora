export interface PanoramaHotspot {
  id: string;
  label: string;
  category: string;
  /** Posição horizontal na imagem panorâmica (0 a 100%) */
  x: number;
  /** Posição vertical na imagem panorâmica (0 a 100%) */
  y: number;
  /** Zoom alvo quando o visitante clica neste ponto (1.6 a 2.8) */
  zoom: number;
  summary: string;
  spec: string;
}

export interface PanoramaEnvironment {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  areaTag: string;
  imageUrl: string;
  /** Opcional: adicione um vídeo MP4 em public/videos/ para ativar modo vídeo cinema */
  videoUrl?: string;
  isIllustrative: boolean;
  description: string;
  hotspots: PanoramaHotspot[];
}

export interface FacadeAngle {
  label: string;
  imageUrl: string;
  objectPosition?: string;
}

export interface FacadeChapterItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  location: string;
  areaLabel: string;
  imageUrl: string;
  objectPosition?: string;
  angles?: FacadeAngle[];
  videoUrl?: string;
  isIllustrative: boolean;
  /** Define se é um slot pronto para foto futura do cliente */
  readyForRealPhoto?: boolean;
  specs: string[];
  description: string;
  /** Velocidade relativa de parallax no scroll (-1 a 1) */
  parallaxSpeed: number;
}

export interface TeamLeaderProfile {
  id: string;
  code: string;
  name: string;
  role: string;
  credentials: string;
  /** Coloque a foto real em public/images/equipe/<arquivo>.jpg e informe o caminho aqui */
  photoUrl: string | null;
  fallbackBackdropUrl: string;
  quote: string;
  bio: string;
  highlights: string[];
}

/**
 * =========================================================================
 * MANIFESTO CENTRAL DE MÍDIA — S.PAULO CONSTRUTORA
 * =========================================================================
 * Para atualizar fotos futuras dos responsáveis, novas fachadas, panoramas
 * 360° ou vídeos arquitetônicos (.mp4), basta salvar o arquivo em:
 *   src/public/images/   (ou src/public/videos/)
 * e ajustar o caminho correspondente abaixo.
 */

export const HERO_CINEMA_MEDIA = {
  imageUrl: "/images/panorama-fachada-cinema.jpg",
  /** Opcional: para usar um vídeo drone/fachada em loop no Hero, coloque em public/videos/hero.mp4 */
  videoUrl: null as string | null,
  alt: "Residência contemporânea de alto padrão ao crepúsculo — S.Paulo Construtora",
};

export const PANORAMA_ENVIRONMENTS: PanoramaEnvironment[] = [
  {
    id: "sala-pe-direito",
    code: "AMB 01",
    title: "Sala Pé-Direito Duplo",
    subtitle: "Amplitude de 6 metros com integração total ao lazer",
    areaTag: "Padrão Diamante · 250 m²",
    imageUrl: "/images/panorama-sala-pe-direito.jpg",
    isIllustrative: true,
    description:
      "Navegue arrastando a tela, dê zoom nos revestimentos ou clique nos pontos iluminados para inspecionar pé-direito duplo, iluminação linear e esquadrias piso-teto.",
    hotspots: [
      {
        id: "hs-painel-pedra",
        label: "Pedra Natural & Ripado Freijó",
        category: "Acabamento",
        x: 24,
        y: 42,
        zoom: 2.35,
        summary:
          "Composição de pedra natural e ripado de madeira com iluminação rasante em perfil LED embutido que valoriza toda a altura do pé-direito.",
        spec: "Revestimento nobre · Perfis LED 3000K embutidos",
      },
      {
        id: "hs-escada",
        label: "Escada Escultural em Balanço",
        category: "Estrutura",
        x: 52,
        y: 48,
        zoom: 2.4,
        summary:
          "Degraus em balanço dimensionados com precisão estrutural e guarda-corpo em vidro para leveza visual entre o térreo e o pavimento íntimo.",
        spec: "Engaste calculado · Guarda-corpo em vidro",
      },
      {
        id: "hs-pe-direito",
        label: "Pé-Direito Duplo 6,0 m",
        category: "Volumetria",
        x: 72,
        y: 18,
        zoom: 2.15,
        summary:
          "Vão livre com cálculo estrutural dedicado para amplitude térmica, iluminação natural generosa e presença arquitetônica imediata.",
        spec: "Concreto armado · Vão limpo sem pilares aparentes",
      },
      {
        id: "hs-esquadrias",
        label: "Esquadrias Piso-Teto & Piscina",
        category: "Integração",
        x: 82,
        y: 52,
        zoom: 2.3,
        summary:
          "Portas panorâmicas em alumínio preto fosco com vidro temperado que abrem toda a sala para o deck e a piscina.",
        spec: "Linha Gold/Suprema · Vedação acústica e solar",
      },
    ],
  },
  {
    id: "cozinha-gourmet",
    code: "AMB 02",
    title: "Cozinha Gourmet & Piscina",
    subtitle: "Ilha monolítica conectada à área de lazer e prainha",
    areaTag: "Lazer Integrado · Crepúsculo",
    imageUrl: "/images/panorama-cozinha-gourmet.jpg",
    isIllustrative: true,
    description:
      "Explore o coração social da residência: ilha em quartzito natural, área gourmet completa e transição contínua para o deck da piscina iluminada.",
    hotspots: [
      {
        id: "hs-churrasqueira",
        label: "Espaço Gourmet & Exaustão",
        category: "Infraestrutura",
        x: 32,
        y: 40,
        zoom: 2.35,
        summary:
          "Churrasqueira inox e coifa minimalista com duto de exaustão planejado ainda na fase de projeto estrutural — zero fumaça no ambiente.",
        spec: "Infra hidráulica, gás e exaustão compatibilizados",
      },
      {
        id: "hs-ilha",
        label: "Ilha em Quartzito",
        category: "Superfície",
        x: 42,
        y: 66,
        zoom: 2.4,
        summary:
          "Bancada central monolítica com calha úmida, torre de tomadas oculta e espaço amplo para receber família e amigos.",
        spec: "Quartzito natural · Cuba inox gourmet",
      },
      {
        id: "hs-iluminacao",
        label: "Luminotécnico Cênico",
        category: "Iluminação",
        x: 68,
        y: 16,
        zoom: 2.2,
        summary:
          "Cenas independentes de iluminação quente em forro de gesso acartonado com rasgos lineares e spots anti-ofuscantes.",
        spec: "Automação preparada · Temperatura 3000K",
      },
      {
        id: "hs-piscina",
        label: "Piscina com Prainha",
        category: "Lazer",
        x: 84,
        y: 60,
        zoom: 2.35,
        summary:
          "Impermeabilização estrutural certificada, prainha para espreguiçadeiras, hidromassagem e LED subaquático.",
        spec: "Alvenaria armada · Impermeabilização dupla",
      },
    ],
  },
  {
    id: "fachada-crepusculo",
    code: "AMB 03",
    title: "Fachada Contemporânea",
    subtitle: "Volumetria em balanço, madeira ripada e iluminação arquitetônica",
    areaTag: "Terras Alphaville · Teresina",
    imageUrl: "/images/panorama-fachada-cinema.jpg",
    isIllustrative: true,
    description:
      "Aproxime a câmera nos volumes superiores em balanço, no ripado iluminado e no espelho d'água frontal para sentir o padrão executivo S.Paulo.",
    hotspots: [
      {
        id: "hs-ripado",
        label: "Ripado & Forro Amadeirado",
        category: "Fachada",
        x: 48,
        y: 42,
        zoom: 2.4,
        summary:
          "Contraste térmico e visual entre platibanda grafite fosco e brise/ripado amadeirado com iluminação quente direcionada.",
        spec: "Materiais resistentes ao clima quente do Piauí",
      },
      {
        id: "hs-entrada",
        label: "Pórtico Duplo Iluminado",
        category: "Acesso",
        x: 65,
        y: 48,
        zoom: 2.35,
        summary:
          "Entrada monumental em pé-direito duplo com pele de vidro translúcida revelando a escada interna iluminada ao anoitecer.",
        spec: "Porta pivotante alto padrão · Fechadura digital",
      },
      {
        id: "hs-balanco",
        label: "Volume Superior em Balanço",
        category: "Engenharia",
        x: 74,
        y: 26,
        zoom: 2.3,
        summary:
          "Vigas de transição calculadas pelo engenheiro responsável garantindo balanços arquitetônicos marcantes com total rigidez.",
        spec: "Cálculo estrutural próprio · Acompanhamento técnico",
      },
      {
        id: "hs-piscina-fachada",
        label: "Piscina Borda Infinita",
        category: "Lazer",
        x: 42,
        y: 80,
        zoom: 2.2,
        summary:
          "Espelho d'água frontal refletindo toda a volumetria iluminada da residência, com prainha e estar rebaixado.",
        spec: "Alvenaria armada · Iluminação cênica noturna",
      },
    ],
  },
];

export const CINEMA_FACADES: FacadeChapterItem[] = [
  {
    id: "fac-oficial-contemporanea",
    code: "PROJETO OFICIAL · 01",
    title: "Residência Contemporânea Platibanda & Ripado",
    subtitle: "Fachada térrea autoral com platibanda grafite, pedra rústica e porta amadeirada",
    location: "Teresina - PI · Projeto S.Paulo",
    areaLabel: "Padrão Confort · Térrea",
    imageUrl: "/images/fachadas/fachada-oficial-04-frontal.jpg",
    objectPosition: "50% 82%",
    angles: [
      {
        label: "Frontal aberta",
        imageUrl: "/images/fachadas/fachada-oficial-04-frontal.jpg",
        objectPosition: "50% 82%",
      },
      {
        label: "Garagem & pedra",
        imageUrl: "/images/fachadas/fachada-oficial-03-aberta-dir.jpg",
        objectPosition: "50% 82%",
      },
      {
        label: "Perspectiva jardim",
        imageUrl: "/images/fachadas/fachada-oficial-02-aberta-esq.jpg",
        objectPosition: "50% 82%",
      },
      {
        label: "Com muro & portão",
        imageUrl: "/images/fachadas/fachada-oficial-01-portao.jpg",
        objectPosition: "50% 82%",
      },
      {
        label: "Ângulo vidro refletivo",
        imageUrl: "/images/fachadas/fachada-oficial-05-portao-persp.jpg",
        objectPosition: "50% 82%",
      },
    ],
    isIllustrative: false,
    specs: ["Platibanda grafite", "Parede rústica com spots", "Garagem coberta"],
    description:
      "Projeto autoral S.Paulo Construtora combinando volumes escalonados em cinza arquitetônico, revestimento rústico iluminado na garagem, porta pivotante em painel ripado e jardim frontal com arandelas. Alterne entre os 5 ângulos acima ou abra em Zoom HD.",
    parallaxSpeed: -0.16,
  },
  {
    id: "fac-oficial-portao",
    code: "PROJETO OFICIAL · 02",
    title: "Fachada Fechada · Portão Ripado & Vidro",
    subtitle: "Segurança frontal aliada a acabamento contemporâneo e vidro espelhado",
    location: "Teresina - PI · Projeto S.Paulo",
    areaLabel: "Muro & Paisagismo Integrado",
    imageUrl: "/images/fachadas/fachada-oficial-01-portao.jpg",
    objectPosition: "50% 82%",
    angles: [
      {
        label: "Elevação frontal",
        imageUrl: "/images/fachadas/fachada-oficial-01-portao.jpg",
        objectPosition: "50% 82%",
      },
      {
        label: "Perspectiva lateral",
        imageUrl: "/images/fachadas/fachada-oficial-05-portao-persp.jpg",
        objectPosition: "50% 82%",
      },
    ],
    isIllustrative: false,
    specs: ["Portão ripado preto", "Vidro refletivo no jardim", "Acesso social independente"],
    description:
      "Estudo completo de fechamento frontal com textura grafite, portão basculante e social em perfil metálico linear e fechamento lateral em vidro espelhado que valoriza o paisagismo interno.",
    parallaxSpeed: 0.14,
  },
  {
    id: "fac-oficial-minimalista",
    code: "PROJETO OFICIAL · 03",
    title: "Casa Minimalista · Pórtico em L & LED",
    subtitle: "Linhas puras, pórtico em concreto aparente com fita LED e pergolado lateral",
    location: "Teresina - PI · Projeto S.Paulo",
    areaLabel: "Padrão Ouro · Financiamento Caixa",
    imageUrl: "/images/fachadas/fachada-oficial-06-minimalista.jpg",
    objectPosition: "50% 76%",
    isIllustrative: false,
    specs: ["Pórtico com LED embutido", "Pergolado iluminado", "Ideal para Caixa"],
    description:
      "Fachada contemporânea minimalista em tons neutros quentes, pórtico assimétrico em cimento queimado com rasgo de LED, acesso lateral coberto com spots e iluminação em arandelas no muro.",
    parallaxSpeed: -0.15,
  },
  {
    id: "fac-diamante",
    code: "MODELO DIAMANTE · 250 M²",
    title: "Casa Padrão Diamante 250 m²",
    subtitle: "Sobrado contemporâneo com platibanda em balanço e lazer completo",
    location: "Terras Alphaville · Teresina - PI",
    areaLabel: "250 m² · 2 Pavimentos",
    imageUrl: "/images/casa-diamante-250.jpg",
    objectPosition: "50% 50%",
    isIllustrative: true,
    specs: ["3 suítes + closet", "Pé-direito duplo", "Piscina com prainha"],
    description:
      "Referência de dois pavimentos com jogo de volumes em grafite, madeira ripada, pedra natural e iluminação cênica planejada desde a estrutura.",
    parallaxSpeed: 0.14,
  },
];

export const TEAM_LEADERS: TeamLeaderProfile[] = [
  {
    id: "diretoria-spaulo",
    code: "DIRETORIA · 01",
    name: "Diretoria S.Paulo Construtora",
    role: "Gestão, Projetos & Atendimento Personalizado",
    credentials: "+15 anos · Ed. Gurupi · Teresina - PI",
    photoUrl: "/images/equipe/socios-apresentacao.jpg",
    fallbackBackdropUrl: "/images/edificio-gurupi.jpg",
    quote:
      "Qualidade, transparência e segurança do primeiro rascunho no escritório até o recebimento das chaves.",
    bio: "Recebemos cada família de forma próxima e acolhedora em nosso escritório no Ed. Gurupi (Av. Mirtes Melão, Nº 6667) para alinhar padrão construtivo, orçamento realista, financiamento Caixa e cronograma completo.",
    highlights: [
      "Atendimento próximo e humanizado",
      "Transparência na compra e execução",
      "Avaliação 5,0 ★ no Google",
      "Teresina - PI e região",
    ],
  },
  {
    id: "marcos-vinicius",
    code: "ENGENHARIA & PROJETOS · 02",
    name: "Marcos Vinícius",
    role: "Engenheiro Civil · Responsável Técnico",
    credentials: "Engenheiro Civil · Teresina - PI",
    photoUrl: "/images/equipe/socios-projetos.jpg",
    fallbackBackdropUrl: "/images/escritorio-real.jpg",
    quote:
      "Cada fundação, viga e acabamento carrega nossa assinatura técnica — obra bem planejada é sonho entregue sem surpresas.",
    bio: "À frente do acompanhamento técnico da S.Paulo Construtora em Teresina - PI, conduz desde o estudo de viabilidade e cálculo estrutural até o diário de obra presencial e vistoria final de entrega das chaves.",
    highlights: [
      "Engenheiro Civil dedicado",
      "Acompanhamento técnico completo",
      "Supervisão presencial em canteiro",
      "Aprovação e cronograma Caixa",
    ],
  },
];

export const SITE_CHAPTERS = [
  { id: "inicio", code: "01", label: "Início" },
  { id: "panorama", code: "02", label: "Panorama" },
  { id: "fachadas", code: "03", label: "Fachadas" },
  { id: "maquete", code: "04", label: "Maquete 3D" },
  { id: "projetos", code: "05", label: "Projetos" },
  { id: "equipe", code: "06", label: "Equipe" },
  { id: "servicos", code: "07", label: "Serviços" },
  { id: "financiamento", code: "08", label: "Caixa" },
  { id: "orcamento", code: "09", label: "Contato" },
] as const;
