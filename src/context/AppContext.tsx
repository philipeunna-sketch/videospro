import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Video,
  Category,
  CreatorProfile,
  ShortVideo,
  Comment,
  Report,
  RemovalRequest,
  DMCARequest,
  Playlist,
  AdCampaign,
  PlatformSettings,
  AuditLog,
  WatchProgress,
  ActivePage,
  AdminMetrics
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_CREATORS,
  INITIAL_VIDEOS,
  INITIAL_SHORTS,
  INITIAL_USERS,
  INITIAL_COMMENTS,
  INITIAL_REPORTS,
  INITIAL_REMOVALS,
  INITIAL_DMCA,
  INITIAL_ADS,
  INITIAL_SETTINGS,
  INITIAL_AUDIT_LOGS
} from '../data/seedData';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  videos: Video[];
  categories: Category[];
  creators: CreatorProfile[];
  shorts: ShortVideo[];
  comments: Comment[];
  reports: Report[];
  removals: RemovalRequest[];
  dmca: DMCARequest[];
  ads: AdCampaign[];
  settings: PlatformSettings;
  auditLogs: AuditLog[];
  users: User[];
  ageVerified: boolean;
  setAgeVerified: (verified: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  watchHistory: WatchProgress[];
  updateWatchProgress: (videoId: string, currentTime: number, duration: number) => void;
  clearWatchHistory: () => void;
  favorites: string[];
  toggleFavorite: (videoId: string) => void;
  watchLater: string[];
  toggleWatchLater: (videoId: string) => void;
  likedVideos: string[];
  dislikedVideos: string[];
  likeVideo: (videoId: string) => void;
  dislikeVideo: (videoId: string) => void;
  playlists: Playlist[];
  createPlaylist: (name: string, description: string, isPrivate: boolean) => void;
  addVideoToPlaylist: (playlistId: string, videoId: string) => void;
  removeVideoFromPlaylist: (playlistId: string, videoId: string) => void;
  followingCreators: string[];
  toggleFollowCreator: (creatorId: string) => void;
  addComment: (videoId: string, content: string, parentCommentId?: string) => void;
  submitReport: (data: Omit<Report, 'id' | 'date' | 'status'>) => void;
  submitRemovalRequest: (data: Omit<RemovalRequest, 'id' | 'date' | 'status'>) => void;
  submitDMCARequest: (data: Omit<DMCARequest, 'id' | 'date' | 'status'>) => void;
  
  // Admin actions
  addVideo: (video: Omit<Video, 'id' | 'views' | 'likes' | 'dislikes' | 'createdAt' | 'retentionStats'>) => void;
  updateVideo: (id: string, updates: Partial<Video>) => void;
  deleteVideo: (id: string) => void;
  addCategory: (category: Omit<Category, 'id' | 'videoCount'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  updateReportStatus: (id: string, status: Report['status'], notes?: string) => void;
  updateRemovalStatus: (id: string, status: RemovalRequest['status']) => void;
  updateDMCAStatus: (id: string, status: DMCARequest['status']) => void;
  updateSettings: (updates: Partial<PlatformSettings>) => void;
  addAuditLog: (action: string, details: string) => void;
  recordAdImpression: (adId: string) => void;
  recordAdClick: (adId: string) => void;
  moderateComment: (id: string, action: 'approve' | 'hide' | 'delete') => void;
  manageUser: (userId: string, action: 'ban' | 'unban' | 'promote' | 'demote') => void;
  recordRetention: (videoId: string, checkpoint: 'start' | 'p25' | 'p50' | 'p75' | 'completed') => void;

  // Real Admin Authentication & Metrics
  adminUser: (User & { mustChangePassword?: boolean }) | null;
  adminToken: string | null;
  isAdminAuthenticated: boolean;
  adminMetrics: AdminMetrics | null;
  refreshAdminMetrics: () => Promise<AdminMetrics | null>;
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: any }>;
  logoutAdmin: () => Promise<void>;
  changeAdminPassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;

  // Modals
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
  isShareModalOpen: boolean;
  setIsShareModalOpen: (open: boolean) => void;
  shareTarget: { title: string; url: string } | null;
  openShareModal: (title: string, url: string) => void;
  isReportModalOpen: boolean;
  reportTarget: { type: 'video' | 'comment' | 'profile'; id: string; title: string } | null;
  openReportModal: (type: 'video' | 'comment' | 'profile', id: string, title: string) => void;
  closeReportModal: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(`vortex_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`vortex_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving to localStorage ${key}:`, e);
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation & Page routing
  const [activePage, setActivePage] = useState<ActivePage>({ type: 'home' });

  // Age Gate verification check (18+)
  const [ageVerified, setAgeVerifiedState] = useState<boolean>(() => {
    return loadFromStorage<boolean>('age_verified', false);
  });

  const setAgeVerified = (val: boolean) => {
    setAgeVerifiedState(val);
    saveToStorage('age_verified', val);
    if (val) {
      addAuditLog('AGE_CONSENT_CONFIRMED', 'Usuário confirmou ter 18 anos ou mais e aceitou as diretrizes de maioridade.');
    }
  };

  // Auth User
  const [currentUser, setCurrentUserState] = useState<User | null>(() => {
    return loadFromStorage<User | null>('current_user', INITIAL_USERS[0]);
  });

  const setCurrentUser = (user: User | null) => {
    setCurrentUserState(user);
    saveToStorage('current_user', user);
  };

  // Real Admin Authentication & Session State
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem('vortex_admin_token') || null;
  });
  const [adminUser, setAdminUser] = useState<(User & { mustChangePassword?: boolean }) | null>(() => {
    return loadFromStorage<any>('admin_user', null);
  });
  const [adminMetrics, setAdminMetrics] = useState<AdminMetrics | null>(null);

  const isAdminAuthenticated = Boolean(
    adminToken && adminUser && (adminUser.role === 'ADMIN' || adminUser.role === 'SUPER_ADMIN')
  );

  const refreshAdminMetrics = async (): Promise<AdminMetrics | null> => {
    try {
      const res = await fetch('/api/admin/metrics');
      if (res.ok) {
        const data = await res.json();
        setAdminMetrics(data);
        return data;
      }
    } catch {}
    return null;
  };

  const loginAdmin = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Credenciais inválidas.' };
      }
      setAdminToken(data.token);
      localStorage.setItem('vortex_admin_token', data.token);
      setAdminUser(data.user);
      saveToStorage('admin_user', data.user);
      refreshAdminMetrics();
      return { success: true, user: data.user };
    } catch (err: any) {
      return { success: false, error: err.message || 'Erro de conexão com o servidor.' };
    }
  };

  const logoutAdmin = async () => {
    try {
      if (adminToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
          },
          body: JSON.stringify({ token: adminToken })
        });
      }
    } catch {}
    setAdminToken(null);
    setAdminUser(null);
    localStorage.removeItem('vortex_admin_token');
    localStorage.removeItem('vortex_admin_user');
    setActivePage({ type: 'home' });
  };

  const changeAdminPassword = async (newPassword: string) => {
    try {
      if (!adminToken) {
        return { success: false, error: 'Sessão não autenticada.' };
      }
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ newPassword, token: adminToken })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Erro ao alterar senha.' };
      }
      if (adminUser) {
        const updated = { ...adminUser, mustChangePassword: false };
        setAdminUser(updated);
        saveToStorage('admin_user', updated);
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Falha na comunicação com o servidor.' };
    }
  };

  // Verify persistent admin session on mount
  useEffect(() => {
    const token = localStorage.getItem('vortex_admin_token');
    if (token) {
      fetch(`/api/auth/me?token=${token}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data?.user) {
            setAdminUser(data.user);
            saveToStorage('admin_user', data.user);
            refreshAdminMetrics();
          } else {
            setAdminToken(null);
            setAdminUser(null);
            localStorage.removeItem('vortex_admin_token');
            localStorage.removeItem('vortex_admin_user');
          }
        })
        .catch(() => {});
    }
  }, []);

  // Core Data
  const [videos, setVideos] = useState<Video[]>(() => loadFromStorage<Video[]>('videos', INITIAL_VIDEOS));
  const [categories, setCategories] = useState<Category[]>(() => loadFromStorage<Category[]>('categories', INITIAL_CATEGORIES));
  const [creators, setCreators] = useState<CreatorProfile[]>(() => loadFromStorage<CreatorProfile[]>('creators', INITIAL_CREATORS));
  const [shorts, setShorts] = useState<ShortVideo[]>(() => loadFromStorage<ShortVideo[]>('shorts', INITIAL_SHORTS));
  const [users, setUsers] = useState<User[]>(() => loadFromStorage<User[]>('users', INITIAL_USERS));
  const [comments, setComments] = useState<Comment[]>(() => loadFromStorage<Comment[]>('comments', INITIAL_COMMENTS));
  const [reports, setReports] = useState<Report[]>(() => loadFromStorage<Report[]>('reports', INITIAL_REPORTS));
  const [removals, setRemovals] = useState<RemovalRequest[]>(() => loadFromStorage<RemovalRequest[]>('removals', INITIAL_REMOVALS));
  const [dmca, setDmca] = useState<DMCARequest[]>(() => loadFromStorage<DMCARequest[]>('dmca', INITIAL_DMCA));
  const [ads, setAds] = useState<AdCampaign[]>(() => loadFromStorage<AdCampaign[]>('ads', INITIAL_ADS));
  const [settings, setSettings] = useState<PlatformSettings>(() => loadFromStorage<PlatformSettings>('settings', INITIAL_SETTINGS));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => loadFromStorage<AuditLog[]>('audit_logs', INITIAL_AUDIT_LOGS));

  // User interactions
  const [searchQuery, setSearchQuery] = useState('');
  const [watchHistory, setWatchHistory] = useState<WatchProgress[]>(() => loadFromStorage<WatchProgress[]>('watch_history', []));
  const [favorites, setFavorites] = useState<string[]>(() => loadFromStorage<string[]>('favorites', ['vid-1', 'vid-4']));
  const [watchLater, setWatchLater] = useState<string[]>(() => loadFromStorage<string[]>('watch_later', ['vid-2']));
  const [likedVideos, setLikedVideos] = useState<string[]>(() => loadFromStorage<string[]>('liked_videos', ['vid-1']));
  const [dislikedVideos, setDislikedVideos] = useState<string[]>(() => loadFromStorage<string[]>('disliked_videos', []));
  const [playlists, setPlaylists] = useState<Playlist[]>(() => loadFromStorage<Playlist[]>('playlists', [
    {
      id: 'pl-1',
      name: 'Favoritos em 4K',
      description: 'Minha seleção pessoal de ensaios em resolução Ultra HD',
      isPrivate: false,
      videoIds: ['vid-1', 'vid-2', 'vid-4'],
      coverUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=80',
      createdAt: '2026-09-30T10:00:00Z',
      userId: 'user-admin'
    }
  ]));
  const [followingCreators, setFollowingCreators] = useState<string[]>(() => loadFromStorage<string[]>('following_creators', ['creator-1', 'creator-3']));

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareTarget, setShareTarget] = useState<{ title: string; url: string } | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ type: 'video' | 'comment' | 'profile'; id: string; title: string } | null>(null);

  // Initial Hydration from Neon PostgreSQL API (with graceful offline/local fallback)
  useEffect(() => {
    fetch('/api/videos')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setVideos(data);
        }
      })
      .catch(() => {});

    fetch('/api/categories')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {});

    fetch('/api/creators')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCreators(data);
        }
      })
      .catch(() => {});

    fetch('/api/reports')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setReports(data);
        }
      })
      .catch(() => {});

    fetch('/api/settings')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && typeof data === 'object') {
          setSettings(prev => ({ ...prev, ...data }));
        }
      })
      .catch(() => {});
  }, []);

  // Sync to local storage
  useEffect(() => { saveToStorage('videos', videos); }, [videos]);
  useEffect(() => { saveToStorage('categories', categories); }, [categories]);
  useEffect(() => { saveToStorage('creators', creators); }, [creators]);
  useEffect(() => { saveToStorage('shorts', shorts); }, [shorts]);
  useEffect(() => { saveToStorage('users', users); }, [users]);
  useEffect(() => { saveToStorage('comments', comments); }, [comments]);
  useEffect(() => { saveToStorage('reports', reports); }, [reports]);
  useEffect(() => { saveToStorage('removals', removals); }, [removals]);
  useEffect(() => { saveToStorage('dmca', dmca); }, [dmca]);
  useEffect(() => { saveToStorage('ads', ads); }, [ads]);
  useEffect(() => { saveToStorage('settings', settings); }, [settings]);
  useEffect(() => { saveToStorage('audit_logs', auditLogs); }, [auditLogs]);
  useEffect(() => { saveToStorage('watch_history', watchHistory); }, [watchHistory]);
  useEffect(() => { saveToStorage('favorites', favorites); }, [favorites]);
  useEffect(() => { saveToStorage('watch_later', watchLater); }, [watchLater]);
  useEffect(() => { saveToStorage('liked_videos', likedVideos); }, [likedVideos]);
  useEffect(() => { saveToStorage('disliked_videos', dislikedVideos); }, [dislikedVideos]);
  useEffect(() => { saveToStorage('playlists', playlists); }, [playlists]);
  useEffect(() => { saveToStorage('following_creators', followingCreators); }, [followingCreators]);

  // Apply custom platform CSS variables for customizable appearance
  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', settings.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', settings.secondaryColor);
    document.documentElement.style.setProperty('--bg-color', settings.backgroundColor);
    document.documentElement.style.setProperty('--card-color', settings.cardColor);
    document.documentElement.style.setProperty('--header-color', settings.headerColor);
  }, [settings]);

  const addAuditLog = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      action,
      performedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'VISITANTE',
      details,
      timestamp: new Date().toISOString(),
      ipAddress: '192.168.1.' + Math.floor(Math.random() * 250 + 1)
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const updateWatchProgress = (videoId: string, currentTime: number, duration: number) => {
    const percentage = duration > 0 ? Math.round((currentTime / duration) * 100) : 0;
    setWatchHistory(prev => {
      const filtered = prev.filter(p => p.videoId !== videoId);
      return [{ videoId, currentTime, duration, percentage, updatedAt: new Date().toISOString() }, ...filtered];
    });
  };

  const clearWatchHistory = () => {
    setWatchHistory([]);
    addAuditLog('CLEAR_HISTORY', 'Histórico de visualizações do usuário foi limpo.');
  };

  const toggleFavorite = (videoId: string) => {
    setFavorites(prev => {
      const exists = prev.includes(videoId);
      return exists ? prev.filter(id => id !== videoId) : [...prev, videoId];
    });
  };

  const toggleWatchLater = (videoId: string) => {
    setWatchLater(prev => {
      const exists = prev.includes(videoId);
      return exists ? prev.filter(id => id !== videoId) : [...prev, videoId];
    });
  };

  const likeVideo = (videoId: string) => {
    const isLiked = likedVideos.includes(videoId);
    if (isLiked) {
      setLikedVideos(prev => prev.filter(id => id !== videoId));
      setVideos(prev => prev.map(v => v.id === videoId ? { ...v, likes: Math.max(0, v.likes - 1) } : v));
    } else {
      setLikedVideos(prev => [...prev, videoId]);
      setDislikedVideos(prev => prev.filter(id => id !== videoId));
      setVideos(prev => prev.map(v => v.id === videoId ? { ...v, likes: v.likes + 1 } : v));
    }
  };

  const dislikeVideo = (videoId: string) => {
    const isDisliked = dislikedVideos.includes(videoId);
    if (isDisliked) {
      setDislikedVideos(prev => prev.filter(id => id !== videoId));
      setVideos(prev => prev.map(v => v.id === videoId ? { ...v, dislikes: Math.max(0, v.dislikes - 1) } : v));
    } else {
      setDislikedVideos(prev => [...prev, videoId]);
      setLikedVideos(prev => prev.filter(id => id !== videoId));
      setVideos(prev => prev.map(v => v.id === videoId ? { ...v, dislikes: v.dislikes + 1 } : v));
    }
  };

  const createPlaylist = (name: string, description: string, isPrivate: boolean) => {
    const newPlaylist: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      description,
      isPrivate,
      videoIds: [],
      coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=80',
      createdAt: new Date().toISOString(),
      userId: currentUser?.id || 'guest'
    };
    setPlaylists(prev => [newPlaylist, ...prev]);
    addAuditLog('PLAYLIST_CREATED', `Playlist "${name}" criada pelo usuário.`);
  };

  const addVideoToPlaylist = (playlistId: string, videoId: string) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id === playlistId && !p.videoIds.includes(videoId)) {
        return { ...p, videoIds: [...p.videoIds, videoId] };
      }
      return p;
    }));
  };

  const removeVideoFromPlaylist = (playlistId: string, videoId: string) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        return { ...p, videoIds: p.videoIds.filter(id => id !== videoId) };
      }
      return p;
    }));
  };

  const toggleFollowCreator = (creatorId: string) => {
    setFollowingCreators(prev => {
      const isFollowing = prev.includes(creatorId);
      const newFollowing = isFollowing ? prev.filter(id => id !== creatorId) : [...prev, creatorId];
      // update creator follower count
      setCreators(clist => clist.map(c => {
        if (c.id === creatorId) {
          return { ...c, subscribersCount: isFollowing ? c.subscribersCount - 1 : c.subscribersCount + 1 };
        }
        return c;
      }));
      return newFollowing;
    });
  };

  const addComment = (videoId: string, content: string, parentCommentId?: string) => {
    const user = currentUser || {
      id: 'guest-' + Date.now(),
      name: 'Visitante Registrado',
      username: 'visitante',
      email: 'guest@vortex.internal',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      role: 'USER' as const,
      birthDate: '1995-01-01',
      isVerifiedAdult: true,
      createdAt: new Date().toISOString()
    };

    if (parentCommentId) {
      setComments(prev => prev.map(c => {
        if (c.id === parentCommentId) {
          const newReply: Comment = {
            id: `reply-${Date.now()}`,
            videoId,
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatar,
            content,
            createdAt: new Date().toISOString(),
            likes: 0,
            isApproved: true
          };
          return { ...c, replies: [...(c.replies || []), newReply] };
        }
        return c;
      }));
    } else {
      const newComment: Comment = {
        id: `comm-${Date.now()}`,
        videoId,
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        content,
        createdAt: new Date().toISOString(),
        likes: 0,
        isApproved: true,
        replies: []
      };
      setComments(prev => [newComment, ...prev]);
    }
    addAuditLog('COMMENT_POSTED', `Comentário publicado no vídeo ID ${videoId}.`);
  };

  const submitReport = (data: Omit<Report, 'id' | 'date' | 'status'>) => {
    const newReport: Report = {
      ...data,
      id: `rep-${Date.now()}`,
      date: new Date().toISOString(),
      status: 'pendente'
    };
    setReports(prev => [newReport, ...prev]);
    fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch(() => {});
    addAuditLog('REPORT_SUBMITTED', `Nova denúncia recebida: ${data.reasonLabel} para ${data.targetTitle}`);
  };

  const submitRemovalRequest = (data: Omit<RemovalRequest, 'id' | 'date' | 'status'>) => {
    const newRemoval: RemovalRequest = {
      ...data,
      id: `rem-${Date.now()}`,
      date: new Date().toISOString(),
      status: 'aberta'
    };
    setRemovals(prev => [newRemoval, ...prev]);
    fetch('/api/removals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch(() => {});
    addAuditLog('REMOVAL_REQUEST', `Solicitação de remoção de conteúdo recebida de ${data.name}`);
  };

  const submitDMCARequest = (data: Omit<DMCARequest, 'id' | 'date' | 'status'>) => {
    const newDMCA: DMCARequest = {
      ...data,
      id: `dmca-${Date.now()}`,
      date: new Date().toISOString(),
      status: 'aberta'
    };
    setDmca(prev => [newDMCA, ...prev]);
    fetch('/api/dmca', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch(() => {});
    addAuditLog('DMCA_NOTICE', `Notificação de direitos autorais DMCA recebida para ${data.infringingUrl}`);
  };

  // Video Management
  const addVideo = (newVideoData: Omit<Video, 'id' | 'views' | 'likes' | 'dislikes' | 'createdAt' | 'retentionStats'>) => {
    const newVideo: Video = {
      ...newVideoData,
      id: `vid-${Date.now()}`,
      views: 0,
      likes: 0,
      dislikes: 0,
      createdAt: new Date().toISOString(),
      retentionStats: { start: 0, p25: 0, p50: 0, p75: 0, completed: 0 }
    };
    setVideos(prev => [newVideo, ...prev]);
    // Increment category counter
    setCategories(prev => prev.map(c => c.id === newVideo.categoryId ? { ...c, videoCount: c.videoCount + 1 } : c));
    fetch('/api/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVideo)
    }).catch(() => {});
    addAuditLog('VIDEO_PUBLISHED', `Vídeo "${newVideo.title}" publicado na plataforma.`);
  };

  const updateVideo = (id: string, updates: Partial<Video>) => {
    setVideos(prev => prev.map(v => v.id === id ? { ...v, ...updates } : v));
    fetch(`/api/videos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }).catch(() => {});
    addAuditLog('VIDEO_UPDATED', `Vídeo ID ${id} atualizado.`);
  };

  const deleteVideo = (id: string) => {
    const video = videos.find(v => v.id === id);
    setVideos(prev => prev.filter(v => v.id !== id));
    if (video) {
      setCategories(prev => prev.map(c => c.id === video.categoryId ? { ...c, videoCount: Math.max(0, c.videoCount - 1) } : c));
    }
    fetch(`/api/videos/${id}`, { method: 'DELETE' }).catch(() => {});
    addAuditLog('VIDEO_DELETED', `Vídeo ID ${id} excluído permanentemente.`);
  };

  const addCategory = (categoryData: Omit<Category, 'id' | 'videoCount'>) => {
    const newCat: Category = {
      ...categoryData,
      id: `cat-${Date.now()}`,
      videoCount: 0
    };
    setCategories(prev => [...prev, newCat]);
    fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCat)
    }).catch(() => {});
    addAuditLog('CATEGORY_CREATED', `Categoria "${newCat.name}" criada.`);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    addAuditLog('CATEGORY_UPDATED', `Categoria ID ${id} atualizada.`);
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    fetch(`/api/categories/${id}`, { method: 'DELETE' }).catch(() => {});
    addAuditLog('CATEGORY_DELETED', `Categoria ID ${id} excluída.`);
  };

  const updateReportStatus = (id: string, status: Report['status'], notes?: string) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status, notes: notes || r.notes } : r));
    addAuditLog('REPORT_STATUS_CHANGED', `Denúncia ID ${id} alterada para ${status}.`);
  };

  const updateRemovalStatus = (id: string, status: RemovalRequest['status']) => {
    setRemovals(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    addAuditLog('REMOVAL_STATUS_CHANGED', `Solicitação de remoção ID ${id} alterada para ${status}.`);
  };

  const updateDMCAStatus = (id: string, status: DMCARequest['status']) => {
    setDmca(prev => prev.map(d => d.id === id ? { ...d, status } : d));
    addAuditLog('DMCA_STATUS_CHANGED', `Reivindicação DMCA ID ${id} alterada para ${status}.`);
  };

  const updateSettings = (updates: Partial<PlatformSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...updates };
      fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      }).catch(err => console.error('Failed to sync settings to server:', err));
      return updated;
    });
    addAuditLog('SETTINGS_UPDATED', 'Configurações globais da plataforma foram modificadas.');
  };

  const recordAdImpression = (adId: string) => {
    setAds(prev => prev.map(a => a.id === adId ? { ...a, impressions: a.impressions + 1 } : a));
  };

  const recordAdClick = (adId: string) => {
    setAds(prev => prev.map(a => a.id === adId ? { ...a, clicks: a.clicks + 1 } : a));
  };

  const moderateComment = (id: string, action: 'approve' | 'hide' | 'delete') => {
    if (action === 'delete') {
      setComments(prev => prev.filter(c => c.id !== id));
      addAuditLog('COMMENT_DELETED', `Comentário ID ${id} excluído pela moderação.`);
    } else if (action === 'hide') {
      setComments(prev => prev.map(c => c.id === id ? { ...c, isHidden: true } : c));
      addAuditLog('COMMENT_HIDDEN', `Comentário ID ${id} ocultado.`);
    } else {
      setComments(prev => prev.map(c => c.id === id ? { ...c, isApproved: true, isHidden: false } : c));
      addAuditLog('COMMENT_APPROVED', `Comentário ID ${id} aprovado.`);
    }
  };

  const manageUser = (userId: string, action: 'ban' | 'unban' | 'promote' | 'demote') => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        if (action === 'ban') return { ...u, isBanned: true };
        if (action === 'unban') return { ...u, isBanned: false };
        if (action === 'promote') return { ...u, role: 'ADMIN' as const };
        if (action === 'demote') return { ...u, role: 'USER' as const };
      }
      return u;
    }));
    addAuditLog('USER_MANAGEMENT', `Ação "${action}" executada para o usuário ID ${userId}.`);
  };

  const recordRetention = (videoId: string, checkpoint: 'start' | 'p25' | 'p50' | 'p75' | 'completed') => {
    setVideos(prev => prev.map(v => {
      if (v.id === videoId) {
        const stats = { ...v.retentionStats };
        stats[checkpoint] = (stats[checkpoint] || 0) + 1;
        const newViews = checkpoint === 'start' ? v.views + 1 : v.views;
        return { ...v, views: newViews, retentionStats: stats };
      }
      return v;
    }));
  };

  const openShareModal = (title: string, url: string) => {
    setShareTarget({ title, url });
    setIsShareModalOpen(true);
  };

  const openReportModal = (type: 'video' | 'comment' | 'profile', id: string, title: string) => {
    setReportTarget({ type, id, title });
    setIsReportModalOpen(true);
  };

  const closeReportModal = () => {
    setReportTarget(null);
    setIsReportModalOpen(false);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        activePage,
        setActivePage,
        videos,
        categories,
        creators,
        shorts,
        comments,
        reports,
        removals,
        dmca,
        ads,
        settings,
        auditLogs,
        users,
        ageVerified,
        setAgeVerified,
        searchQuery,
        setSearchQuery,
        watchHistory,
        updateWatchProgress,
        clearWatchHistory,
        favorites,
        toggleFavorite,
        watchLater,
        toggleWatchLater,
        likedVideos,
        dislikedVideos,
        likeVideo,
        dislikeVideo,
        playlists,
        createPlaylist,
        addVideoToPlaylist,
        removeVideoFromPlaylist,
        followingCreators,
        toggleFollowCreator,
        addComment,
        submitReport,
        submitRemovalRequest,
        submitDMCARequest,
        addVideo,
        updateVideo,
        deleteVideo,
        addCategory,
        updateCategory,
        deleteCategory,
        updateReportStatus,
        updateRemovalStatus,
        updateDMCAStatus,
        updateSettings,
        addAuditLog,
        recordAdImpression,
        recordAdClick,
        moderateComment,
        manageUser,
        recordRetention,
        adminUser,
        adminToken,
        isAdminAuthenticated,
        adminMetrics,
        refreshAdminMetrics,
        loginAdmin,
        logoutAdmin,
        changeAdminPassword,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isUploadModalOpen,
        setIsUploadModalOpen,
        isShareModalOpen,
        setIsShareModalOpen,
        shareTarget,
        openShareModal,
        isReportModalOpen,
        reportTarget,
        openReportModal,
        closeReportModal
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
