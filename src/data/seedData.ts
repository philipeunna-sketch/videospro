import { Video, Category, CreatorProfile, ShortVideo, User, Comment, Report, RemovalRequest, DMCARequest, AdCampaign, PlatformSettings, AuditLog } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Cinema & Arte',
    slug: 'cinema-arte',
    description: 'Produções autorais em alta definição com cinematografia refinada e iluminação dramática.',
    image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80',
    videoCount: 14,
    seoTitle: 'Cinema & Arte - Vídeos Autorais em 4K',
    seoDescription: 'Assista a curtas e produções cinematográficas com iluminação premium e direção artística.',
    order: 1,
    status: 'active'
  },
  {
    id: 'cat-2',
    name: 'Performance 4K',
    slug: 'performance-4k',
    description: 'Apresentações gravadas em Ultra HD 60fps com detalhes cristalinos e sonorização imersiva.',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
    videoCount: 22,
    seoTitle: 'Performance 4K Ultra HD',
    seoDescription: 'Performances exclusivas gravadas nas mais altas taxas de quadro e resolução 4K.',
    order: 2,
    status: 'active'
  },
  {
    id: 'cat-3',
    name: 'Studio Glamour',
    slug: 'studio-glamour',
    description: 'Ensaios em estúdio com estética fashion, veludo, contrastes sofisticados e close-ups.',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&auto=format&fit=crop&q=80',
    videoCount: 18,
    seoTitle: 'Studio Glamour - Sessões Fashion e Estúdio',
    seoDescription: 'Ensaios em estúdio com modelos e iluminação intimista de alta costura.',
    order: 3,
    status: 'active'
  },
  {
    id: 'cat-4',
    name: 'Sunset Sessions',
    slug: 'sunset-sessions',
    description: 'Cenas ao ar livre durante o pôr do sol, praias douradas e iluminação natural deslumbrante.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
    videoCount: 12,
    seoTitle: 'Sunset Sessions - Vídeos ao Pôr do Sol',
    seoDescription: 'Luz natural, praias tropicais e ambientes paradisíacos capturados em alta resolução.',
    order: 4,
    status: 'active'
  },
  {
    id: 'cat-5',
    name: 'Urban Style & Neon',
    slug: 'urban-neon',
    description: 'Estética noturna cyberpunk, luzes de neon na metrópole e atmosferas futuristas.',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80',
    videoCount: 15,
    seoTitle: 'Urban Style & Neon - Noite Urbana',
    seoDescription: 'Atmosfera urbana com estética de néon, estilo moderno e batidas envolventes.',
    order: 5,
    status: 'active'
  },
  {
    id: 'cat-6',
    name: 'Fitness & Motion',
    slug: 'fitness-motion',
    description: 'Flexibilidade, treinos atléticos, poses dinâmicas e movimentos com precisão anatômica.',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
    videoCount: 19,
    seoTitle: 'Fitness & Motion - Movimento e Dinamismo',
    seoDescription: 'Treinos corporais, dinamismo, força e graça com foco na estética atlética.',
    order: 6,
    status: 'active'
  },
  {
    id: 'cat-7',
    name: 'Backstage & Real',
    slug: 'backstage-real',
    description: 'Bastidores descontraídos, gravações espontâneas e momentos sem filtro com os criadores.',
    image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&auto=format&fit=crop&q=80',
    videoCount: 11,
    seoTitle: 'Backstage & Real - Bastidores Exclusivos',
    seoDescription: 'Acompanhe os bastidores e os momentos espontâneos de gravações profissionais.',
    order: 7,
    status: 'active'
  },
  {
    id: 'cat-8',
    name: 'Duo Spotlight',
    slug: 'duo-spotlight',
    description: 'Colaborações dinâmicas entre dois criadores com sincronia, carisma e química no set.',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&auto=format&fit=crop&q=80',
    videoCount: 16,
    seoTitle: 'Duo Spotlight - Parcerias e Colaborações',
    seoDescription: 'Ensaios em dupla com colaborações especiais entre os principais criadores.',
    order: 8,
    status: 'active'
  }
];

export const INITIAL_CREATORS: CreatorProfile[] = [
  {
    id: 'creator-1',
    slug: 'valeria-noir',
    name: 'Valéria Noir',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80',
    bio: 'Diretora artística e modelo independente. Especialista em cinematografia noir, contraste luz-sombra e trilhas sonoras orquestrais.',
    subscribersCount: 248000,
    totalViews: 4120000,
    videoCount: 28,
    isVerified: true,
    socialLinks: { twitter: '@valerianoirstudio', instagram: '@valeria.noir' }
  },
  {
    id: 'creator-2',
    slug: 'enzo-vance',
    name: 'Enzo Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1600&auto=format&fit=crop&q=80',
    bio: 'Produtor audiovisual focado em 4K HDR e ritmo urbano contemporâneo. Equipamentos cinema line e captação binaural 3D.',
    subscribersCount: 189500,
    totalViews: 3290000,
    videoCount: 19,
    isVerified: true,
    socialLinks: { twitter: '@enzovance', instagram: '@enzo_vance_cam' }
  },
  {
    id: 'creator-3',
    slug: 'camila-sol',
    name: 'Camila Sol',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?w=1600&auto=format&fit=crop&q=80',
    bio: 'Atleta, dançarina contemporânea e criadora visual. Trazendo energia solar, ensaios litorâneos e pura expressão corporal.',
    subscribersCount: 312000,
    totalViews: 5890000,
    videoCount: 34,
    isVerified: true,
    socialLinks: { instagram: '@camilasol_official' }
  },
  {
    id: 'creator-4',
    slug: 'studio-lumina',
    name: 'Studio Lumina',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1600&auto=format&fit=crop&q=80',
    bio: 'Coletivo de produção internacional. Cenografia de alto luxo, figurinos autorais e edição no padrão Hollywoodiano.',
    subscribersCount: 420000,
    totalViews: 9450000,
    videoCount: 45,
    isVerified: true,
    socialLinks: { website: 'https://studio-lumina.example.com' }
  },
  {
    id: 'creator-5',
    slug: 'dante-kruger',
    name: 'Dante Krüger',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80',
    bio: 'Fotógrafo berlinense e videógrafo conceitual. Projetos minimalistas com foco em textura, fumaça, neon e intensidade.',
    subscribersCount: 165000,
    totalViews: 2780000,
    videoCount: 16,
    isVerified: true
  },
  {
    id: 'creator-6',
    slug: 'isabella-rossi',
    name: 'Isabella Rossi',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1600&auto=format&fit=crop&q=80',
    bio: 'Criadora independente premiada. Ensaios íntimos, diálogos francos e estética retrô anos 90 remasterizada.',
    subscribersCount: 295000,
    totalViews: 4900000,
    videoCount: 24,
    isVerified: true
  }
];

// Sample reliable public stream URLs for testing player
const SAMPLE_STREAM_1 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
const SAMPLE_STREAM_2 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4';
const SAMPLE_STREAM_3 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
const SAMPLE_STREAM_4 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4';
const SAMPLE_STREAM_5 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4';

export const INITIAL_VIDEOS: Video[] = [
  {
    id: 'vid-1',
    slug: 'midnight-neon-velocity-4k',
    title: 'Midnight Neon Velocity - Experiência Visual 4K',
    description: 'Uma jornada sensorial imersiva através de luzes estroboscópicas, sombras e ritmo noturno gravado com lentes anamórficas de cinema.',
    categoryId: 'cat-5',
    tags: ['4k', 'neon', 'cinema', 'noturno', 'urbano'],
    creatorId: 'creator-2',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_3,
    videoUrl: SAMPLE_STREAM_4,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_4, bitrateKbps: 18000 },
      { resolution: '1080p', url: SAMPLE_STREAM_3, bitrateKbps: 6000 },
      { resolution: '720p', url: SAMPLE_STREAM_1, bitrateKbps: 3000 },
      { resolution: '480p', url: SAMPLE_STREAM_2, bitrateKbps: 1200 }
    ],
    duration: 1142,
    durationFormatted: '19:02',
    resolution: '4K',
    views: 489200,
    likes: 31200,
    dislikes: 420,
    createdAt: '2026-09-28T14:30:00Z',
    status: 'ready',
    featured: true,
    allowComments: true,
    retentionStats: { start: 489200, p25: 410000, p50: 345000, p75: 290000, completed: 245000 },
    seoTitle: 'Midnight Neon Velocity 4K - Sessão Urbana',
    seoDescription: 'Assista Midnight Neon Velocity em 4K Ultra HD com iluminação de néon e trilha envolvente.'
  },
  {
    id: 'vid-2',
    slug: 'sensual-noir-cinema-sombras',
    title: 'Sensual Noir: Cinema, Veludo & Sombras 4K',
    description: 'Direção artística de Valéria Noir explorando contrastes monocromáticos e iluminação vintage com textura analógica de 35mm.',
    categoryId: 'cat-1',
    tags: ['noir', 'monocromatico', 'arte', 'vintage', 'elegancia'],
    creatorId: 'creator-1',
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_1,
    videoUrl: SAMPLE_STREAM_1,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_1, bitrateKbps: 16000 },
      { resolution: '1080p', url: SAMPLE_STREAM_3, bitrateKbps: 5500 },
      { resolution: '720p', url: SAMPLE_STREAM_2, bitrateKbps: 2800 }
    ],
    duration: 1385,
    durationFormatted: '23:05',
    resolution: '4K',
    views: 892300,
    likes: 67100,
    dislikes: 850,
    createdAt: '2026-09-29T10:15:00Z',
    status: 'ready',
    featured: true,
    allowComments: true,
    retentionStats: { start: 892300, p25: 780000, p50: 670000, p75: 590000, completed: 510000 },
    seoTitle: 'Sensual Noir: Veludo & Sombras em 4K',
    seoDescription: 'Obra autoral de Valéria Noir com iluminação artística e atmosfera noir sofisticada.'
  },
  {
    id: 'vid-3',
    slug: 'sunset-silhouette-session-praia',
    title: 'Sunset Beach Session: Dourado & Silhuetas ao Ar Livre',
    description: 'Camila Sol apresenta uma performance harmônica gravada durante os últimos 30 minutos de luz solar em uma praia isolada.',
    categoryId: 'cat-4',
    tags: ['sunset', 'praia', 'luz-natural', 'verao', 'outdoor'],
    creatorId: 'creator-3',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_5,
    videoUrl: SAMPLE_STREAM_5,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_5, bitrateKbps: 6000 },
      { resolution: '720p', url: SAMPLE_STREAM_1, bitrateKbps: 3000 }
    ],
    duration: 864,
    durationFormatted: '14:24',
    resolution: '1080p',
    views: 642100,
    likes: 49800,
    dislikes: 610,
    createdAt: '2026-09-30T17:40:00Z',
    status: 'ready',
    featured: true,
    allowComments: true,
    retentionStats: { start: 642100, p25: 560000, p50: 480000, p75: 410000, completed: 360000 }
  },
  {
    id: 'vid-4',
    slug: 'studio-glamour-veludo-ouro',
    title: 'Studio Glamour: Ouro Líquido & Veludo Vermelho',
    description: 'Produção executiva do Studio Lumina com cenografia suntuosa, jóias refinadas e paleta cromática calorosa.',
    categoryId: 'cat-3',
    tags: ['glamour', 'estudio', 'luxo', 'veludo', '4k'],
    creatorId: 'creator-4',
    thumbnail: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_4,
    videoUrl: SAMPLE_STREAM_4,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_4, bitrateKbps: 20000 },
      { resolution: '1080p', url: SAMPLE_STREAM_3, bitrateKbps: 6500 }
    ],
    duration: 1620,
    durationFormatted: '27:00',
    resolution: '4K',
    views: 1250000,
    likes: 98400,
    dislikes: 1200,
    createdAt: '2026-09-25T19:00:00Z',
    status: 'ready',
    featured: true,
    allowComments: true,
    retentionStats: { start: 1250000, p25: 1100000, p50: 950000, p75: 820000, completed: 710000 }
  },
  {
    id: 'vid-5',
    slug: 'fitness-flexibility-motion-vol3',
    title: 'Fitness & Motion Vol. 3: Anatomia em Movimento',
    description: 'Ensaio corporal dinâmico evidenciando definição muscular, flexibilidade atlética e ritmo respiratório compassado.',
    categoryId: 'cat-6',
    tags: ['fitness', 'atletismo', 'movimento', 'corpo', 'performance'],
    creatorId: 'creator-3',
    thumbnail: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_2,
    videoUrl: SAMPLE_STREAM_2,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_2, bitrateKbps: 5800 },
      { resolution: '720p', url: SAMPLE_STREAM_1, bitrateKbps: 2900 }
    ],
    duration: 980,
    durationFormatted: '16:20',
    resolution: '1080p',
    views: 382400,
    likes: 27500,
    dislikes: 390,
    createdAt: '2026-10-01T08:20:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 382400, p25: 320000, p50: 270000, p75: 230000, completed: 195000 }
  },
  {
    id: 'vid-6',
    slug: 'duo-harmony-spotlight-intimidade',
    title: 'Duo Spotlight: Encontro Intimista no Sotão',
    description: 'Colaboração entre Isabella Rossi e Valéria Noir. Cenas aconchegantes com luz suave de velas e trilha acústica.',
    categoryId: 'cat-8',
    tags: ['duo', 'parceria', 'intimo', 'luz-velas', 'cinema'],
    creatorId: 'creator-6',
    thumbnail: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_3,
    videoUrl: SAMPLE_STREAM_3,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_3, bitrateKbps: 17000 },
      { resolution: '1080p', url: SAMPLE_STREAM_1, bitrateKbps: 5500 }
    ],
    duration: 1740,
    durationFormatted: '29:00',
    resolution: '4K',
    views: 940000,
    likes: 74200,
    dislikes: 910,
    createdAt: '2026-09-27T21:10:00Z',
    status: 'ready',
    featured: true,
    allowComments: true,
    retentionStats: { start: 940000, p25: 830000, p50: 710000, p75: 620000, completed: 540000 }
  },
  {
    id: 'vid-7',
    slug: 'backstage-sem-filtro-bastidores',
    title: 'Backstage Sem Filtro: Bastidores do Festival',
    description: 'Câmera portátil na mão documentando os momentos reais de preparação, maquiagem e descontração da equipe.',
    categoryId: 'cat-7',
    tags: ['bastidores', 'real', 'espontaneo', 'lifestyle'],
    creatorId: 'creator-5',
    thumbnail: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_1,
    videoUrl: SAMPLE_STREAM_1,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_1, bitrateKbps: 5000 }
    ],
    duration: 720,
    durationFormatted: '12:00',
    resolution: '1080p',
    views: 215000,
    likes: 16400,
    dislikes: 180,
    createdAt: '2026-10-01T14:45:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 215000, p25: 180000, p50: 150000, p75: 120000, completed: 95000 }
  },
  {
    id: 'vid-8',
    slug: 'berlin-underground-smoke-mirrors',
    title: 'Berlin Underground: Fumaça, Vidro & Estética Industrial',
    description: 'Dante Krüger explora galpões abandonados com iluminação fria, neblina e atmosfera eletrizante.',
    categoryId: 'cat-5',
    tags: ['industrial', 'underground', 'berlim', 'frio', 'conceitual'],
    creatorId: 'creator-5',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_4,
    videoUrl: SAMPLE_STREAM_4,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_4, bitrateKbps: 18500 },
      { resolution: '1080p', url: SAMPLE_STREAM_2, bitrateKbps: 6000 }
    ],
    duration: 1215,
    durationFormatted: '20:15',
    resolution: '4K',
    views: 410000,
    likes: 33100,
    dislikes: 470,
    createdAt: '2026-09-24T22:30:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 410000, p25: 350000, p50: 295000, p75: 250000, completed: 210000 }
  },
  {
    id: 'vid-9',
    slug: 'coastal-breeze-golden-hour-4k',
    title: 'Brisa Costeira & Golden Hour: Mar Aberto em 4K',
    description: 'Ensaio fotográfico e em vídeo em alto mar a bordo de um veleiro, com tons dourados e reflexos na água.',
    categoryId: 'cat-4',
    tags: ['mar', 'veleiro', 'golden-hour', '4k', 'natural'],
    creatorId: 'creator-3',
    thumbnail: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_5,
    videoUrl: SAMPLE_STREAM_5,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_5, bitrateKbps: 19000 },
      { resolution: '1080p', url: SAMPLE_STREAM_3, bitrateKbps: 6200 }
    ],
    duration: 1450,
    durationFormatted: '24:10',
    resolution: '4K',
    views: 780000,
    likes: 62000,
    dislikes: 720,
    createdAt: '2026-09-26T16:00:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 780000, p25: 690000, p50: 590000, p75: 505000, completed: 430000 }
  },
  {
    id: 'vid-10',
    slug: 'penthouse-night-tokyo-lights',
    title: 'Penthouse Skyline: As Luzes Noturnas da Metrópole',
    description: 'Gravação em uma cobertura no 48º andar com vista panorâmica para a cidade iluminada. Estilo refinado e minimalista.',
    categoryId: 'cat-2',
    tags: ['penthouse', 'skyline', 'luxo', 'noturno', 'cidade'],
    creatorId: 'creator-2',
    thumbnail: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_3,
    videoUrl: SAMPLE_STREAM_3,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_3, bitrateKbps: 18000 },
      { resolution: '1080p', url: SAMPLE_STREAM_1, bitrateKbps: 5800 }
    ],
    duration: 1530,
    durationFormatted: '25:30',
    resolution: '4K',
    views: 654000,
    likes: 51900,
    dislikes: 630,
    createdAt: '2026-09-23T20:15:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 654000, p25: 570000, p50: 490000, p75: 410000, completed: 350000 }
  },
  {
    id: 'vid-11',
    slug: 'monochrome-portrait-sessions-retro',
    title: 'Retratos Monocromáticos: Contraste & Respiração',
    description: 'Estudo visual em preto e branco com foco em expressões sutis, respiração compassada e textura da pele.',
    categoryId: 'cat-1',
    tags: ['preto-e-branco', 'retrato', 'cinema', 'arte'],
    creatorId: 'creator-1',
    thumbnail: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_1,
    videoUrl: SAMPLE_STREAM_1,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_1, bitrateKbps: 5400 }
    ],
    duration: 1090,
    durationFormatted: '18:10',
    resolution: '1080p',
    views: 340000,
    likes: 29000,
    dislikes: 310,
    createdAt: '2026-09-22T11:00:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 340000, p25: 290000, p50: 250000, p75: 215000, completed: 180000 }
  },
  {
    id: 'vid-12',
    slug: 'silk-sheets-morning-intimacy',
    title: 'Manhã em Seda: Despertar Suave & Conforto',
    description: 'Ensaio matinal gravado com luz difusa de janelas francesas, tecidos leves e atmosfera relaxante.',
    categoryId: 'cat-3',
    tags: ['manha', 'seda', 'conforto', 'luz-suave', 'estudio'],
    creatorId: 'creator-6',
    thumbnail: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_2,
    videoUrl: SAMPLE_STREAM_2,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_2, bitrateKbps: 5600 }
    ],
    duration: 1180,
    durationFormatted: '19:40',
    resolution: '1080p',
    views: 520000,
    likes: 43200,
    dislikes: 490,
    createdAt: '2026-09-21T07:30:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 520000, p25: 450000, p50: 380000, p75: 320000, completed: 270000 }
  },
  {
    id: 'vid-13',
    slug: 'dynamic-duo-sunset-choreo',
    title: 'Duo Choreo: Dança & Sintonia no Mirante',
    description: 'Dois performers realizam coreografia contemporânea no topo de um mirante com vento e visão panorâmica.',
    categoryId: 'cat-8',
    tags: ['danca', 'duo', 'mirante', 'coreografia', 'movimento'],
    creatorId: 'creator-3',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_4,
    videoUrl: SAMPLE_STREAM_4,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_4, bitrateKbps: 18000 },
      { resolution: '1080p', url: SAMPLE_STREAM_5, bitrateKbps: 5900 }
    ],
    duration: 1320,
    durationFormatted: '22:00',
    resolution: '4K',
    views: 480000,
    likes: 38500,
    dislikes: 410,
    createdAt: '2026-09-20T18:00:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 480000, p25: 410000, p50: 350000, p75: 300000, completed: 250000 }
  },
  {
    id: 'vid-14',
    slug: 'cyber-lounge-synthesizer-pulse',
    title: 'Cyber Lounge: Frequência Eletrônica & Neon Roxo',
    description: 'Cenário cyberpunk com sintetizadores analógicos, iluminação de neon roxo e rosa e transições dinâmicas.',
    categoryId: 'cat-5',
    tags: ['cyberpunk', 'sintetizador', 'neon', 'musica', 'futuro'],
    creatorId: 'creator-2',
    thumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_3,
    videoUrl: SAMPLE_STREAM_3,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_3, bitrateKbps: 6000 }
    ],
    duration: 940,
    durationFormatted: '15:40',
    resolution: '1080p',
    views: 310000,
    likes: 24700,
    dislikes: 290,
    createdAt: '2026-09-19T23:15:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 310000, p25: 260000, p50: 220000, p75: 185000, completed: 150000 }
  },
  {
    id: 'vid-15',
    slug: 'aerial-silk-gymnastics-4k',
    title: 'Acrobacias Aéreas em Tecido: Força & Elegância 4K',
    description: 'Apresentação em tecido acrobático suspensa a 6 metros do solo, capturada com câmera em trilho motorizado 4K.',
    categoryId: 'cat-6',
    tags: ['acrobacia', 'tecido-aereo', 'forca', '4k', 'atletismo'],
    creatorId: 'creator-3',
    thumbnail: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_5,
    videoUrl: SAMPLE_STREAM_5,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_5, bitrateKbps: 19500 },
      { resolution: '1080p', url: SAMPLE_STREAM_1, bitrateKbps: 6100 }
    ],
    duration: 1050,
    durationFormatted: '17:30',
    resolution: '4K',
    views: 710000,
    likes: 56900,
    dislikes: 670,
    createdAt: '2026-09-18T15:20:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 710000, p25: 620000, p50: 530000, p75: 450000, completed: 380000 }
  },
  {
    id: 'vid-16',
    slug: 'q-and-a-creative-secrets-unfiltered',
    title: 'Papo Aberto: Segredos de Produção & Rotina de Gravação',
    description: 'Valéria Noir e Isabella Rossi respondem dúvidas dos assinantes e discutem limites criativos e direção artística.',
    categoryId: 'cat-7',
    tags: ['entrevista', 'bate-papo', 'perguntas', 'bastidores'],
    creatorId: 'creator-1',
    thumbnail: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_2,
    videoUrl: SAMPLE_STREAM_2,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_2, bitrateKbps: 5200 }
    ],
    duration: 1860,
    durationFormatted: '31:00',
    resolution: '1080p',
    views: 190000,
    likes: 18200,
    dislikes: 190,
    createdAt: '2026-09-17T13:00:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 190000, p25: 160000, p50: 135000, p75: 110000, completed: 85000 }
  },
  {
    id: 'vid-17',
    slug: 'prism-refraction-light-play-4k',
    title: 'Prisma & Luz: Refratação Experimental 4K',
    description: 'Ensaio fotográfico utilizando prismas de cristal na frente da lente para produzir arcos-íris e distorções orgânicas.',
    categoryId: 'cat-2',
    tags: ['experimental', 'prisma', 'cores', '4k', 'luz'],
    creatorId: 'creator-4',
    thumbnail: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_4,
    videoUrl: SAMPLE_STREAM_4,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_4, bitrateKbps: 18200 }
    ],
    duration: 890,
    durationFormatted: '14:50',
    resolution: '4K',
    views: 420000,
    likes: 35100,
    dislikes: 380,
    createdAt: '2026-09-16T19:30:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 420000, p25: 360000, p50: 310000, p75: 260000, completed: 220000 }
  },
  {
    id: 'vid-18',
    slug: 'golden-glaze-body-paint-studio',
    title: 'Body Paint Dourado: Escultura Viva & Texturas',
    description: 'Pintura corporal artesanal com pigmentos minerais dourados, destacada por luzes pontuais de alta definição.',
    categoryId: 'cat-3',
    tags: ['body-paint', 'dourado', 'arte-corporal', 'estudio'],
    creatorId: 'creator-4',
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_1,
    videoUrl: SAMPLE_STREAM_1,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_1, bitrateKbps: 19000 },
      { resolution: '1080p', url: SAMPLE_STREAM_3, bitrateKbps: 6000 }
    ],
    duration: 1490,
    durationFormatted: '24:50',
    resolution: '4K',
    views: 870000,
    likes: 71200,
    dislikes: 820,
    createdAt: '2026-09-15T20:00:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 870000, p25: 760000, p50: 650000, p75: 560000, completed: 480000 }
  },
  {
    id: 'vid-19',
    slug: 'midnight-pool-reflections-underwater',
    title: 'Piscina Noturna: Reflexos Aquáticos & Flutuação',
    description: 'Filmagem subaquática em piscina iluminada com LED azul marinho, capturando lentidão e suavidade aquática.',
    categoryId: 'cat-2',
    tags: ['subaquatico', 'agua', 'piscina', 'noturno', 'azul'],
    creatorId: 'creator-5',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_5,
    videoUrl: SAMPLE_STREAM_5,
    variants: [
      { resolution: '1080p', url: SAMPLE_STREAM_5, bitrateKbps: 5700 }
    ],
    duration: 1120,
    durationFormatted: '18:40',
    resolution: '1080p',
    views: 590000,
    likes: 47000,
    dislikes: 510,
    createdAt: '2026-09-14T21:40:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 590000, p25: 510000, p50: 440000, p75: 375000, completed: 310000 }
  },
  {
    id: 'vid-20',
    slug: 'duo-passion-dance-tango-noir',
    title: 'Tango Noir em Dupla: Paixão & Ritmo Dramático',
    description: 'Interpretação moderna de tango com passos dramáticos, silhuetas afiadas e iluminação focada em palco de madeira nobre.',
    categoryId: 'cat-8',
    tags: ['tango', 'danca', 'duo', 'drama', 'noir'],
    creatorId: 'creator-6',
    thumbnail: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000&auto=format&fit=crop&q=80',
    previewUrl: SAMPLE_STREAM_4,
    videoUrl: SAMPLE_STREAM_4,
    variants: [
      { resolution: '4K', url: SAMPLE_STREAM_4, bitrateKbps: 18800 },
      { resolution: '1080p', url: SAMPLE_STREAM_2, bitrateKbps: 5900 }
    ],
    duration: 1260,
    durationFormatted: '21:00',
    resolution: '4K',
    views: 685000,
    likes: 58200,
    dislikes: 640,
    createdAt: '2026-09-13T18:15:00Z',
    status: 'ready',
    featured: false,
    allowComments: true,
    retentionStats: { start: 685000, p25: 600000, p50: 520000, p75: 440000, completed: 370000 }
  }
];

export const INITIAL_SHORTS: ShortVideo[] = [
  {
    id: 'short-1',
    slug: 'short-neon-pose-camila',
    title: 'Luz de néon & transição rápida 🔥 #urban #motion',
    videoUrl: SAMPLE_STREAM_3,
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    creatorId: 'creator-3',
    views: 124000,
    likes: 18200,
    commentsCount: 340,
    musicTrack: 'Vortex Night Pulse (Bass Edit)',
    tags: ['neon', 'urban', 'motion']
  },
  {
    id: 'short-2',
    slug: 'short-glamour-look-valeria',
    title: 'Look final para a sessão noir 🖤 #cinema #noir',
    videoUrl: SAMPLE_STREAM_1,
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    creatorId: 'creator-1',
    views: 298000,
    likes: 42100,
    commentsCount: 890,
    musicTrack: 'Midnight Velvet Theme',
    tags: ['cinema', 'noir', 'aesthetic']
  },
  {
    id: 'short-3',
    slug: 'short-fitness-core-enzo',
    title: 'Aquecimento rápido antes do set de filmagem ⚡',
    videoUrl: SAMPLE_STREAM_2,
    thumbnail: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
    creatorId: 'creator-2',
    views: 89000,
    likes: 9800,
    commentsCount: 145,
    musicTrack: 'Industrial Kick 130 BPM',
    tags: ['fitness', 'workout', 'motion']
  },
  {
    id: 'short-4',
    slug: 'short-sunset-breeze-isabella',
    title: 'Aquele pôr do sol inesquecível na praia 🌅 #sunset',
    videoUrl: SAMPLE_STREAM_5,
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
    creatorId: 'creator-6',
    views: 178000,
    likes: 27400,
    commentsCount: 512,
    musicTrack: 'Golden Hour Acoustic',
    tags: ['sunset', 'goldenhour', 'summer']
  },
  {
    id: 'short-5',
    slug: 'short-studio-reflection-lumina',
    title: 'Espelhos, reflexos e luz dourada no set ✨',
    videoUrl: SAMPLE_STREAM_4,
    thumbnail: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&auto=format&fit=crop&q=80',
    creatorId: 'creator-4',
    views: 215000,
    likes: 31000,
    commentsCount: 620,
    musicTrack: 'Silk & Gold Ambient',
    tags: ['glamour', 'studio', 'luxo']
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Admin Supervisor',
    username: 'superadmin',
    email: 'admin@vortexstream.internal',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    role: 'SUPER_ADMIN',
    birthDate: '1992-05-14',
    isVerifiedAdult: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'user-mod',
    name: 'Helena Moderação',
    username: 'helenamod',
    email: 'moderacao@vortexstream.internal',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
    role: 'MODERATOR',
    birthDate: '1995-11-20',
    isVerifiedAdult: true,
    createdAt: '2026-02-15T00:00:00Z'
  },
  {
    id: 'user-demo',
    name: 'Alexandre Costa',
    username: 'alexandre_c',
    email: 'alexandre@example.com',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
    role: 'USER',
    birthDate: '1998-03-12',
    isVerifiedAdult: true,
    createdAt: '2026-03-10T12:00:00Z'
  },
  {
    id: 'user-4',
    name: 'Mariana Lima',
    username: 'marianalima',
    email: 'mariana.l@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    role: 'USER',
    birthDate: '2000-08-25',
    isVerifiedAdult: true,
    createdAt: '2026-04-01T15:20:00Z'
  },
  {
    id: 'user-5',
    name: 'Rodrigo Fontes',
    username: 'rodrigof',
    email: 'rodrigo.f@example.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    role: 'USER',
    birthDate: '1994-09-04',
    isVerifiedAdult: true,
    createdAt: '2026-04-12T09:40:00Z'
  }
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'comm-1',
    videoId: 'vid-1',
    userId: 'user-4',
    userName: 'Mariana Lima',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    content: 'A cinematografia desse vídeo está em outro patamar! As cores no monitor OLED ficaram incríveis.',
    createdAt: '2026-09-29T15:20:00Z',
    likes: 42,
    isApproved: true,
    replies: [
      {
        id: 'comm-1-1',
        videoId: 'vid-1',
        userId: 'creator-2',
        userName: 'Enzo Vance',
        userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
        content: 'Muito obrigado Mariana! Usamos iluminação Asteras em tubo e lente Cooke anamórfica.',
        createdAt: '2026-09-29T16:05:00Z',
        likes: 18,
        isApproved: true
      }
    ]
  },
  {
    id: 'comm-2',
    videoId: 'vid-1',
    userId: 'user-5',
    userName: 'Rodrigo Fontes',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    content: 'A trilha sonora casou perfeitamente com os cortes rápidos. Qual o nome da música do minuto 12?',
    createdAt: '2026-09-30T11:15:00Z',
    likes: 15,
    isApproved: true
  },
  {
    id: 'comm-3',
    videoId: 'vid-2',
    userId: 'user-demo',
    userName: 'Alexandre Costa',
    userAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
    content: 'Valéria Noir nunca decepciona. A iluminação de recorte e o contraste são pura arte.',
    createdAt: '2026-09-30T18:40:00Z',
    likes: 29,
    isApproved: true
  }
];

export const INITIAL_REPORTS: Report[] = [
  {
    id: 'rep-1',
    targetType: 'video',
    targetId: 'vid-14',
    targetTitle: 'Cyber Lounge: Frequência Eletrônica & Neon Roxo',
    reporterName: 'Carlos M.',
    reporterEmail: 'carlos.m@example.com',
    reason: 'direitos_autorais',
    reasonLabel: 'Suposta reivindicação de música protegida',
    details: 'A faixa instrumental aos 04:20 pode ter trecho similar a uma composição de terceiros.',
    date: '2026-10-01T09:15:00Z',
    status: 'pendente'
  },
  {
    id: 'rep-2',
    targetType: 'comment',
    targetId: 'comm-spam',
    targetTitle: 'Comentário com link suspeito',
    reporterName: 'Helena Moderação',
    reporterEmail: 'moderacao@vortexstream.internal',
    reason: 'outro',
    reasonLabel: 'Spam comercial em comentários',
    details: 'Usuário enviando repetidamente URLs encurtadas de apostas.',
    date: '2026-09-28T14:00:00Z',
    status: 'resolvido',
    notes: 'Comentário ocultado e usuário avisado formalmente.'
  }
];

export const INITIAL_REMOVALS: RemovalRequest[] = [
  {
    id: 'rem-1',
    name: 'Agência Star Talent',
    email: 'legal@startalent.example',
    url: 'https://vortexstream.com/video/ensaio-antigo-expirado',
    reason: 'Contrato de exclusividade de imagem expirado em 31/08/2026',
    documentationUrl: 'https://drive.google.com/contract-proof.pdf',
    message: 'Solicitamos a retirada preventiva deste vídeo conforme termo de rescisão anexo.',
    date: '2026-09-27T16:20:00Z',
    status: 'analisando'
  }
];

export const INITIAL_DMCA: DMCARequest[] = [
  {
    id: 'dmca-1',
    claimantName: 'Victor Ramos',
    claimantEmail: 'victor.ramos@sounddesign.com',
    copyrightOwner: 'Victor Ramos Audio Works Ltd.',
    originalWorkUrl: 'https://audioworks.example/track/neon-pulse-original',
    infringingUrl: 'https://vortexstream.com/video/midnight-neon-velocity-4k',
    swornStatement: true,
    date: '2026-09-29T10:00:00Z',
    status: 'aberta'
  }
];

export const INITIAL_ADS: AdCampaign[] = [
  {
    id: 'ad-1',
    name: 'Vortex Pass VIP - Experiência 4K Ilimitada',
    position: 'home',
    type: 'banner',
    imageUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
    targetUrl: '#vip-promo',
    text: 'Assista sem anúncios em resolução 4K HDR e baixe para reprodução offline.',
    desktop: true,
    mobile: true,
    impressions: 48920,
    clicks: 1840,
    status: 'active'
  },
  {
    id: 'ad-2',
    name: 'Hardware de Som Binaural Pro',
    position: 'player_bottom',
    type: 'link',
    targetUrl: '#audio-sponsor',
    text: 'Sons tridimensionais em alta fidelidade. Conheça fones com cancelamento ativo de ruído.',
    desktop: true,
    mobile: true,
    impressions: 29400,
    clicks: 980,
    status: 'active'
  }
];

export const INITIAL_SETTINGS: PlatformSettings = {
  siteName: 'VORTEX STREAM',
  siteDescription: 'Plataforma premium de streaming de vídeo com streaming adaptativo 4K, perfis autorais e conformidade 18+ rigorosa.',
  logoText: 'VORTEX',
  logoImageUrl: '',
  contactEmail: 'compliance@vortexstream.internal',
  primaryColor: '#FF2E56',
  secondaryColor: '#F59E0B',
  backgroundColor: '#111111',
  cardColor: '#1A1A1A',
  headerColor: '#0B0B0B',
  defaultQuality: '1080p',
  autoplay: true,
  hoverPreview: true,
  allowRegistrations: true,
  allowComments: true,
  storageProvider: 'r2',
  storageBucket: 'vortex-media-production',
  storageEndpoint: 'https://r2.cloudflare.com/vortex-storage',
  cdnUrl: 'https://cdn.vortexstream.net',
  hlsEnabled: true
};

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    action: 'PLATFORM_INITIALIZATION',
    performedBy: 'SYSTEM',
    details: 'Plataforma inicializada com sucesso em modo seguro com criptografia de sessão e verificação 18+ ativa.',
    timestamp: '2026-10-01T00:00:00Z',
    ipAddress: '127.0.0.1'
  },
  {
    id: 'log-2',
    action: 'AGE_VERIFICATION_GATEWAY_ACTIVE',
    performedBy: 'SYSTEM',
    details: 'Gate de conformidade de maioridade e consentimento 18+ ativado e auditável.',
    timestamp: '2026-10-01T00:01:00Z',
    ipAddress: '127.0.0.1'
  },
  {
    id: 'log-3',
    action: 'MODERATION_REPORT_RESOLVED',
    performedBy: 'Helena Moderação (MODERATOR)',
    details: 'Denúncia #rep-2 resolvida com aplicação de penalidade ao comentário violador.',
    timestamp: '2026-10-01T14:15:00Z',
    ipAddress: '192.168.1.42'
  }
];
