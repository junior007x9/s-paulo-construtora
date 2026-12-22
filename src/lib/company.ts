export const COMPANY = {
  name: "S.Paulo Construtora",
  shortName: "S.Paulo",
  tagline: "Construindo sonhos com segurança",
  secondaryTagline: "Qualidade, transparência e segurança!",
  heroSubtitle:
    "Do projeto arquitetônico e estrutural à entrega das chaves — com financiamento Caixa (terreno + construção) e acompanhamento de engenheiro em cada etapa.",
  category: "Construtora · Serviço de Engenharia",
  experienceYears: "+15",
  leadEngineer: "Marcos Vinícius",
  leadEngineerRole: "Responsável Técnico",
  leadEngineerRegistration: "Engenheiro Civil",
  serviceArea: "Teresina - PI e região",
  address: {
    building: "Ed. Gurupi",
    street: "Av. Mirtes Melão",
    number: "Nº 6667",
    neighborhood: "Gurupi",
    city: "Teresina",
    state: "PI",
    cep: "64090-095",
    cepInstagramNote: "64090-096",
    plusCode: "W776+X8 Gurupi, Teresina - PI",
    formatted: "Ed. Gurupi · Av. Mirtes Melão, Nº 6667 — Gurupi, Teresina - PI",
    full: "Ed. Gurupi · Av. Mirtes Melão, Nº 6667 — Gurupi, Teresina - PI, 64090-095",
  },
  coordinates: {
    lat: -5.0850404,
    lng: -42.7392203,
  },
  phoneDisplay: "(86) 99821-8088",
  phoneDigits: "5586998218088",
  phoneHref: "tel:+5586998218088",
  instagramHandle: "@s.paulo_construtora",
  instagramUrl: "https://www.instagram.com/s.paulo_construtora/",
  instagramEngineeringHandle: "@s.pauloengenharia",
  googlePlaceId: "ChIJdS-3RmafskART_jkYlvXsOo",
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJdS-3RmafskART_jkYlvXsOo",
  googleMapsUrl:
    "https://www.google.com/maps/place/S.Paulo+Construtora/@-5.0850404,-42.7392203,17z/data=!3m1!4b1!4m6!3m5!1s0x40b29f6646b72f75:0xeab0d75b62e4f84f!8m2!3d-5.0850404!4d-42.7392203!16s%2Fg%2F11z1wv6jr6",
  googleMapsEmbedUrl:
    "https://www.google.com/maps?q=-5.0850404,-42.7392203&z=16&hl=pt-BR&output=embed",
  rating: {
    score: "5,0",
    count: 6,
  },
  social: {
    instagramFollowers: "4.975",
    instagramPosts: "68",
  },
  attributes: [
    "Estimativas on-line",
    "Engenheiro em Teresina",
  ],
  hours: [
    { days: "Segunda a Sexta", time: "08:00 – 18:00" },
    { days: "Sábado", time: "09:00 – 14:00" },
    { days: "Domingo", time: "Fechado" },
  ],
} as const;

export const GOOGLE_REVIEWS = [
  {
    id: "rev-jessica",
    author: "Jessica Freitas",
    rating: 5,
    meta: "Avaliação no Google · 5 meses atrás",
    text: "Empresa confiável e com excelentes profissionais.",
  },
  {
    id: "rev-marcia",
    author: "Marcia Cristina Paulo",
    rating: 5,
    meta: "Avaliação no Google · 5 meses atrás",
    text: "A construtora é feita por profissionais qualificados. O engenheiro Marcos Vinícius Paulo é um profissional de excelência. Muito comprometido com o trabalho, dando todo suporte necessário ao cliente. Fiquei muito satisfeita com o trabalho desenvolvido pela construtora.",
  },
  {
    id: "rev-isis",
    author: "Ísis Marielly Borja",
    rating: 5,
    meta: "Avaliação no Google · 5 meses atrás",
    text: "Empresa competente, responsável, projetos realizados com qualidade e compromisso.",
  },
] as const;

export const SERVICES = [
  {
    id: "terreno_construcao_caixa",
    number: "01",
    title: "Terreno + Construção (Caixa)",
    short: "Financiamento completo em um único contrato.",
    description:
      "Assessoria completa para aquisição de terreno e construção pela Caixa Econômica Federal — inclusive quando o lote ainda está financiado diretamente com a loteadora.",
    bullets: [
      "Análise de renda e margem",
      "Cronograma físico-financeiro Caixa",
      "Acompanhamento até a liberação final",
    ],
  },
  {
    id: "construcao_terreno_proprio",
    number: "02",
    title: "Construção em Terreno Próprio",
    short: "Obra completa com recursos próprios ou financiados.",
    description:
      "Já possui o lote em condomínio fechado ou bairro de Teresina e região? Cuidamos de toda a execução da fundação ao acabamento fino, com cronograma transparente.",
    bullets: [
      "Execução chave na mão",
      "Padrões Ouro, Confort e Diamante",
      "Relatórios e diário de obra",
    ],
  },
  {
    id: "projeto_arquitetonico_estrutural",
    number: "03",
    title: "Projeto Arquitetônico & Estrutural",
    short: "Estética contemporânea com precisão de engenharia.",
    description:
      "Elaboração de fachadas modernas, plantas funcionais, projeto estrutural seguro e estável, além de levantamento aéreo com drone para leitura fiel do terreno.",
    bullets: [
      "Levantamento aéreo com drone",
      "Maquete eletrônica e fachada 3D",
      "Cálculo estrutural e compatibilização",
    ],
  },
  {
    id: "administracao_obra",
    number: "04",
    title: "Gestão & Administração de Obras",
    short: "Engenheiro acompanhando cada etapa no canteiro.",
    description:
      "Supervisão técnica presencial, controle de qualidade de materiais e mão de obra, evitando retrabalhos, desperdícios e desvios de orçamento.",
    bullets: [
      "Engenheiro dedicado na cidade",
      "Controle de etapas e prazos",
      "Transparência na compra e execução",
    ],
  },
  {
    id: "consultoria",
    number: "05",
    title: "Consultoria & Estimativas On-line",
    short: "Clareza técnica antes de tomar a decisão.",
    description:
      "Reuniões de alinhamento no nosso escritório no Gurupi ou atendimento on-line para validar viabilidade de terreno, estimativa de investimento e melhor linha de crédito.",
    bullets: [
      "Estimativa orientativa on-line",
      "Atendimento personalizado",
      "Planejamento antes de comprar o lote",
    ],
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Alinhamento & Crédito",
    description:
      "Entendemos seu objetivo, padrão desejado e analisamos a viabilidade com recursos próprios ou financiamento Caixa.",
  },
  {
    step: "02",
    title: "Levantamento com Drone",
    description:
      "Inspeção no local, medições precisas e imagens aéreas do terreno para orientar implantação, insolação e níveis.",
  },
  {
    step: "03",
    title: "Projeto 3D & Estrutural",
    description:
      "Arquitetura contemporânea, fachada personalizada, cálculo estrutural, aprovações e cronograma físico-financeiro.",
  },
  {
    step: "04",
    title: "Execução & Diário de Obra",
    description:
      "Canteiro organizado com engenheiro acompanhando fundação, pilares, alvenaria, instalações e acabamentos.",
  },
  {
    step: "05",
    title: "Entrega das Chaves",
    description:
      "Vistoria final criteriosa, documentação regularizada e sua residência pronta para morar com segurança.",
  },
] as const;

export const MODEL_SPECS = [
  {
    id: "ouro-100",
    slug: "casa-terrea-ouro-100",
    name: "Padrão Ouro",
    area: 100,
    areaLabel: "100 m²",
    type: "Térrea · Pé-direito Duplo",
    location: "Terras Alphaville Teresina",
    summary:
      "Projeto inteligente de 100 m² com presença de casa de alto padrão: volume vertical revestido em pedra natural, sala e cozinha integradas com pé-direito duplo.",
    specs: [
      { label: "Área construída", value: "100 m²" },
      { label: "Pavimentos", value: "Térreo (1 pav.)" },
      { label: "Dormitórios", value: "1 suíte + 2 dormitórios" },
      { label: "Destaque", value: "Sala e jantar pé-direito duplo" },
      { label: "Social", value: "Cozinha integrada ao jantar" },
      { label: "Garagem", value: "2 vagas cobertas" },
      { label: "Ideal para", value: "Terreno + construção Caixa" },
      { label: "Padrão", value: "Casa Ouro" },
    ],
  },
  {
    id: "terrea-200",
    slug: "casa-terrea-200",
    name: "Padrão Confort",
    area: 200,
    areaLabel: "200 m²",
    type: "Residência Térrea",
    location: "Terras Alphaville Teresina",
    summary:
      "Planta térrea ampla com pórtico inclinado marcante em branco fosco, pilar em madeira ripada, integração total entre sala, cozinha e área gourmet com piscina.",
    specs: [
      { label: "Área construída", value: "200 m²" },
      { label: "Pavimentos", value: "Térreo (1 pav.)" },
      { label: "Suítes", value: "1 suíte master + 2 suítes" },
      { label: "Home office", value: "Escritório + closet" },
      { label: "Banheiros", value: "4 banhos + 1 lavabo" },
      { label: "Lazer", value: "Área gourmet + piscina" },
      { label: "Garagem", value: "2 vagas cobertas" },
      { label: "Financiamento", value: "Compatível com Caixa" },
    ],
  },
  {
    id: "diamante-250",
    slug: "casa-padrao-diamante-250",
    name: "Padrão Diamante",
    area: 250,
    areaLabel: "250 m²",
    type: "Sobrado · Térreo + 1 Pav.",
    location: "Terras Alphaville Teresina",
    summary:
      "Residência de dois pavimentos com platibanda grafite em balanço, madeira ripada, revestimento em pedra natural, pé-direito duplo e lazer completo com piscina e prainha.",
    specs: [
      { label: "Área construída", value: "250 m²" },
      { label: "Pavimentos", value: "Térreo + 1º pav." },
      { label: "Suítes", value: "3 suítes + closet" },
      { label: "Home office", value: "Escritório privativo" },
      { label: "Destaque", value: "Pé-direito duplo" },
      { label: "Lazer", value: "Área gourmet + piscina e prainha" },
      { label: "Garagem", value: "2 vagas cobertas" },
      { label: "Financiamento", value: "Compatível com Caixa" },
    ],
  },
] as const;

export const BUILTIN_IMAGES = [
  {
    label: "Fachada Oficial — Frontal Aberta (real)",
    url: "/images/fachadas/fachada-oficial-04-frontal.jpg",
  },
  {
    label: "Fachada Oficial — Com Muro & Portão (real)",
    url: "/images/fachadas/fachada-oficial-01-portao.jpg",
  },
  {
    label: "Fachada Oficial — Garagem & Pedra (real)",
    url: "/images/fachadas/fachada-oficial-03-aberta-dir.jpg",
  },
  {
    label: "Fachada Oficial — Perspectiva Jardim (real)",
    url: "/images/fachadas/fachada-oficial-02-aberta-esq.jpg",
  },
  {
    label: "Fachada Oficial — Perspectiva Portão & Vidro (real)",
    url: "/images/fachadas/fachada-oficial-05-portao-persp.jpg",
  },
  {
    label: "Fachada Oficial — Minimalista Pórtico LED (real)",
    url: "/images/fachadas/fachada-oficial-06-minimalista.jpg",
  },
  {
    label: "Fachada Cinema Crepúsculo (ilustrativo)",
    url: "/images/panorama-fachada-cinema.jpg",
  },
  {
    label: "Sala Pé-Direito Duplo Panorama (ilustrativo)",
    url: "/images/panorama-sala-pe-direito.jpg",
  },
  {
    label: "Cozinha Gourmet & Piscina Panorama (ilustrativo)",
    url: "/images/panorama-cozinha-gourmet.jpg",
  },
  {
    label: "Casa Padrão Ouro 100 m² (ilustrativo)",
    url: "/images/casa-ouro-100.jpg",
  },
  {
    label: "Casa Padrão Confort 200 m² (ilustrativo)",
    url: "/images/casa-terrea-200.jpg",
  },
  {
    label: "Casa Padrão Diamante 250 m² (ilustrativo)",
    url: "/images/casa-diamante-250.jpg",
  },
  {
    label: "Fachada Contemporânea Madeira & Pedra (ilustrativo)",
    url: "/images/residencia-fachada-madeira.jpg",
  },
  {
    label: "Interiores — Cozinha & Gourmet (ilustrativo)",
    url: "/images/interiores-cozinha-gourmet.jpg",
  },
  {
    label: "Levantamento com Drone / Obra (ilustrativo)",
    url: "/images/obra-drone-terreno.jpg",
  },
  {
    label: "Sócios-Fundadores — Apresentação (foto real)",
    url: "/images/equipe/socios-apresentacao.jpg",
  },
  {
    label: "Sócios-Fundadores — Projetos (foto real)",
    url: "/images/equipe/socios-projetos.jpg",
  },
  {
    label: "Escritório S.Paulo (foto real)",
    url: "/images/escritorio-real.jpg",
  },
  {
    label: "Ed. Gurupi — Fachada (foto real)",
    url: "/images/edificio-gurupi.jpg",
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: "Posso financiar a construção pela Caixa se o meu terreno ainda está financiado na loteadora?",
    answer:
      "Sim! A modalidade Aquisição de Terreno + Construção da Caixa permite quitar o saldo devedor junto à loteadora e unificar o financiamento da obra em um único contrato, sujeito à análise de crédito e documentação do lote.",
  },
  {
    question: "Quais são os requisitos básicos para financiar terreno e construção pela Caixa?",
    answer:
      "Os três pilares iniciais são: renda familiar formal ou comprovada compatível com a parcela (geralmente comprometendo até 30% da renda), margem disponível para financiamento e CPF sem restrições no momento da aprovação.",
  },
  {
    question: "Qual a diferença entre os padrões Ouro, Confort e Diamante?",
    answer:
      "Todos seguem o mesmo rigor estrutural e acompanhamento de engenharia. O Padrão Ouro (90–130 m²) foca em ótimo custo-benefício com pé-direito duplo; o Padrão Confort (140–210 m²) amplia suítes, esquadrias e área gourmet com piscina; e o Padrão Diamante (220–350+ m²) entrega arquitetura de alto padrão em sobrado ou térrea monumental com acabamentos selecionados.",
  },
  {
    question: "Quanto tempo leva para construir uma residência em Teresina?",
    answer:
      "O prazo médio varia conforme a metragem e o padrão escolhido: cerca de 6 a 8 meses para casas Padrão Ouro, 8 a 11 meses para Padrão Confort e 11 a 15 meses para residências Padrão Diamante, seguindo cronograma físico-financeiro definido antes do início da obra.",
  },
  {
    question: "Vocês cuidam do projeto arquitetônico, estrutural e aprovações?",
    answer:
      "Sim. Entregamos o pacote completo: levantamento do terreno, fachada e maquete 3D, cálculo estrutural, projetos complementares, aprovação na Prefeitura/condomínio e montagem da pasta técnica exigida pela Caixa.",
  },
  {
    question: "Como funciona a liberação de recursos da Caixa durante a obra?",
    answer:
      "Na construção financiada, a Caixa libera as parcelas conforme o avanço físico medido em vistorias periódicas de engenharia no canteiro. Nossa equipe planeja o cronograma e acompanha cada medição até a entrega final das chaves.",
  },
  {
    question: "Posso fazer uma primeira reunião on-line ou presencial no escritório?",
    answer:
      "Sim! Atendemos tanto on-line (com estimativa orientativa inicial) quanto presencialmente em nosso escritório no Ed. Gurupi — Av. Mirtes Melão, Nº 6667 (Gurupi, Teresina - PI), de segunda a sexta (08h–18h) e aos sábados (09h–14h).",
  },
] as const;
