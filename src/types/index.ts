export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MODERATOR' | 'EDITOR' | 'USER';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  role: UserRole;
  birthDate: string; // ISO date format YYYY-MM-DD for 18+ verification
  isVerifiedAdult: boolean;
  createdAt: string;
  isBanned?: boolean;
  status?: string;
  mustChangePassword?: boolean;
}

export type VideoResolution = '4K' | '1440p' | '1080p' | '720p' | '480p' | '360p' | 'Auto';

export interface VideoSourceVariant {
  resolution: VideoResolution;
  url: string;
  bitrateKbps: number;
}

export interface Video {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  tags: string[];
  creatorId: string;
  thumbnail: string;
  previewUrl: string; // short looping preview or clip
  videoUrl: string; // default playback stream
  variants: VideoSourceVariant[];
  duration: number; // in seconds
  durationFormatted: string; // e.g. "14:20"
  resolution: VideoResolution;
  views: number;
  likes: number;
  dislikes: number;
  createdAt: string;
  status: 'ready' | 'processing' | 'draft' | 'unlisted';
  featured?: boolean;
  allowComments?: boolean;
  isPrivate?: boolean;
  retentionStats: {
    start: number;
    p25: number;
    p50: number;
    p75: number;
    completed: number;
  };
  seoTitle?: string;
  seoDescription?: string;
}

export interface ShortVideo {
  id: string;
  slug: string;
  title: string;
  videoUrl: string;
  thumbnail: string;
  creatorId: string;
  views: number;
  likes: number;
  commentsCount: number;
  musicTrack?: string;
  tags: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  videoCount: number;
  seoTitle: string;
  seoDescription: string;
  order: number;
  status: 'active' | 'inactive';
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  videoCount: number;
}

export interface CreatorProfile {
  id: string;
  slug: string;
  name: string;
  avatar: string;
  banner: string;
  bio: string;
  subscribersCount: number;
  totalViews: number;
  videoCount: number;
  isVerified: boolean;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    website?: string;
  };
}

export interface Comment {
  id: string;
  videoId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  likes: number;
  isApproved: boolean;
  isHidden?: boolean;
  replies?: Comment[];
}

export interface Report {
  id: string;
  targetType: 'video' | 'comment' | 'profile';
  targetId: string;
  targetTitle: string;
  reporterName: string;
  reporterEmail: string;
  reason: 'menores_proibido' | 'sem_consentimento' | 'direitos_autorais' | 'violencia_ilegal' | 'outro';
  reasonLabel: string;
  details: string;
  date: string;
  status: 'pendente' | 'analisando' | 'resolvido' | 'rejeitado';
  notes?: string;
}

export interface RemovalRequest {
  id: string;
  name: string;
  email: string;
  url: string;
  reason: string;
  documentationUrl?: string;
  message: string;
  date: string;
  status: 'aberta' | 'analisando' | 'removida' | 'rejeitada';
}

export interface DMCARequest {
  id: string;
  claimantName: string;
  claimantEmail: string;
  copyrightOwner: string;
  originalWorkUrl: string;
  infringingUrl: string;
  swornStatement: boolean;
  date: string;
  status: 'aberta' | 'analisando' | 'aprovada' | 'rejeitada';
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
  videoIds: string[];
  coverUrl: string;
  createdAt: string;
  userId: string;
}

export interface AdCampaign {
  id: string;
  name: string;
  position: 'header' | 'home' | 'between_videos' | 'sidebar' | 'player_bottom' | 'footer';
  type: 'banner' | 'link' | 'html';
  imageUrl?: string;
  targetUrl: string;
  text?: string;
  desktop: boolean;
  mobile: boolean;
  impressions: number;
  clicks: number;
  status: 'active' | 'paused';
}

export interface PlatformSettings {
  siteName: string;
  siteDescription: string;
  logoText: string;
  logoImageUrl?: string;
  contactEmail: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  cardColor: string;
  headerColor: string;
  defaultQuality: VideoResolution;
  autoplay: boolean;
  hoverPreview: boolean;
  allowRegistrations: boolean;
  allowComments: boolean;
  storageProvider: 'r2' | 's3' | 'b2' | 'bunny';
  storageBucket: string;
  storageEndpoint: string;
  cdnUrl: string;
  hlsEnabled: boolean;
}

export interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export interface AIVideoTask {
  id: string;
  userId?: string;
  title: string;
  prompt: string;
  format: string;
  duration: number;
  resolution: string;
  provider: string;
  model: string;
  status: 'Aguardando' | 'Enviando solicitação' | 'Processando' | 'Finalizando' | 'Concluído' | 'Falhou';
  progressPercent: number;
  statusMessage?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIGeneratedImage {
  id: string;
  userId?: string;
  name: string;
  prompt: string;
  format: string;
  resolution: string;
  style?: string;
  provider?: string;
  model?: string;
  imageUrl: string;
  status: string;
  createdAt: string;
}

export interface AIProviderConfigItem {
  id: string;
  configType: string;
  provider: string;
  name: string;
  apiKey: string;
  baseUrl?: string;
  selectedModel?: string;
  isDefault: boolean;
  status: 'ativo' | 'inativo';
  settingsJson?: Record<string, any>;
  updatedAt?: string;
}

export interface AdminMetrics {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  totalVideos: number;
  publishedVideos: number;
  totalAiVideos: number;
  totalImagesGenerated: number;
  tasksInProgress: number;
  tasksCompleted: number;
  tasksFailed: number;
}

export interface WatchProgress {
  videoId: string;
  currentTime: number;
  duration: number;
  percentage: number;
  updatedAt: string;
}

export type AdminSubTab =
  | 'dashboard'
  | 'users'
  | 'videos'
  | 'upload'
  | 'ai_videos'
  | 'ai_images'
  | 'image_library'
  | 'video_library'
  | 'categories'
  | 'integrations'
  | 'settings'
  | 'logs'
  | 'creators'
  | 'comments'
  | 'reports'
  | 'removal'
  | 'dmca'
  | 'ads'
  | 'analytics'
  | 'seo';

export type ActivePage =
  | { type: 'home' }
  | { type: 'video'; slug: string }
  | { type: 'shorts'; currentId?: string }
  | { type: 'categories' }
  | { type: 'category'; slug: string }
  | { type: 'creators' }
  | { type: 'creator'; slug: string }
  | { type: 'search'; query: string; filter?: string }
  | { type: 'account'; tab?: 'profile' | 'history' | 'favorites' | 'watch_later' | 'playlists' | 'following' }
  | { type: 'admin'; subTab?: AdminSubTab }
  | { type: 'admin_login' }
  | { type: 'institutional'; page: 'termos' | 'privacidade' | 'cookies' | 'dmca' | 'remocao' | 'contato' | 'suporte' };
