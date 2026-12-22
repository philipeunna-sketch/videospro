# VORTEX STREAM - Plataforma de Streaming de Alta Performance

VORTEX STREAM é uma plataforma de streaming audiovisual profissional, escalável e administrável, com reprodução adaptativa 4K, perfis autorais de criadores, vídeos curtos (formato 9:16), sistema rigoroso de moderação e conformidade 18+, e painel administrativo completo.

---

## 1. Arquitetura e Desacoplamento

A arquitetura foi projetada para total independência de infraestrutura:
- **Aplicação Web (Frontend & Interface):** React 19, TypeScript, Tailwind CSS, Motion, componentes sem dependência de templates proprietários.
- **Player de Alta Fidelidade (ProPlayer):** Reprodução contínua com suporte a MP4 e HLS, seleção multi-bitrate (4K, 1440p, 1080p, 720p, 480p, 360p, Auto), controle de velocidade, picture-in-picture e rastreamento de retenção (25%, 50%, 75%, 100%).
- **Armazenamento de Mídia Desacoplado:** Compatibilidade total com provedores S3 (Cloudflare R2 com zero egress fees, AWS S3, Backblaze B2, Bunny Storage). Os arquivos de vídeo e master nunca são salvos no sistema de arquivos local da aplicação web.
- **Rede de Entrega (CDN):** Suporte nativo a CDN externa para entrega otimizada de manifestos `.m3u8` e segmentos de vídeo `.ts`.

---

## 2. Estrutura do Banco de Dados (Schema SQL PostgreSQL)

O modelo relacional suporta mais de 25 entidades integradas:

```sql
-- Extensões para UUID e busca textual
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enum de Papéis de Usuário (RBAC)
CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'EDITOR', 'USER');
CREATE TYPE video_status AS ENUM ('draft', 'uploading', 'processing', 'ready', 'failed', 'unlisted');
CREATE TYPE report_status AS ENUM ('pendente', 'analisando', 'resolvido', 'rejeitado');

-- 1. Usuários
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    role user_role DEFAULT 'USER',
    birth_date DATE NOT NULL,
    is_verified_adult BOOLEAN DEFAULT FALSE,
    is_banned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Perfis de Criadores
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    slug VARCHAR(150) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT NOT NULL,
    banner_url TEXT NOT NULL,
    bio TEXT,
    subscribers_count BIGINT DEFAULT 0,
    total_views BIGINT DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Categorias
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    seo_title VARCHAR(255),
    seo_description TEXT,
    display_order INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active'
);

-- 4. Vídeos
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url TEXT NOT NULL,
    preview_url TEXT,
    master_video_url TEXT NOT NULL,
    duration INT NOT NULL,
    duration_formatted VARCHAR(20) NOT NULL,
    resolution VARCHAR(20) DEFAULT '1080p',
    views BIGINT DEFAULT 0,
    likes BIGINT DEFAULT 0,
    dislikes BIGINT DEFAULT 0,
    status video_status DEFAULT 'ready',
    featured BOOLEAN DEFAULT FALSE,
    allow_comments BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Variantes de Transcodificação HLS
CREATE TABLE video_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    resolution VARCHAR(20) NOT NULL,
    stream_url TEXT NOT NULL,
    bitrate_kbps INT NOT NULL
);

-- 6. Rastreamento de Progresso e Histórico
CREATE TABLE watch_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    current_time_seconds FLOAT NOT NULL,
    duration_seconds FLOAT NOT NULL,
    percentage INT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, video_id)
);

-- 7. Comentários
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    likes INT DEFAULT 0,
    is_approved BOOLEAN DEFAULT TRUE,
    is_hidden BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Denúncias & Moderação
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id VARCHAR(100) NOT NULL,
    target_title VARCHAR(255) NOT NULL,
    reporter_name VARCHAR(150),
    reporter_email VARCHAR(255) NOT NULL,
    reason VARCHAR(100) NOT NULL,
    reason_label VARCHAR(255) NOT NULL,
    details TEXT NOT NULL,
    status report_status DEFAULT 'pendente',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Solicitações de Remoção e Notificações DMCA
CREATE TABLE removal_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    reason TEXT NOT NULL,
    documentation_url TEXT,
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'aberta',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE dmca_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    claimant_name VARCHAR(255) NOT NULL,
    claimant_email VARCHAR(255) NOT NULL,
    copyright_owner VARCHAR(255) NOT NULL,
    original_work_url TEXT NOT NULL,
    infringing_url TEXT NOT NULL,
    sworn_statement BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'aberta',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Campanhas de Publicidade
CREATE TABLE ad_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    position VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL,
    image_url TEXT,
    target_url TEXT NOT NULL,
    impressions BIGINT DEFAULT 0,
    clicks BIGINT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active'
);

-- 11. Auditoria Imutável de Conformidade
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action VARCHAR(100) NOT NULL,
    performed_by VARCHAR(255) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. Funcionalidades Implementadas

### Experiência do Visitante & Usuário
- **Gate 18+ Obrigatório:** Bloqueio inicial com verificação de maioridade legal, aviso de conteúdo adulto e gravação de consentimento auditável.
- **Busca Global em Tempo Real:** Campo de busca com AJAX instantâneo no cabeçalho sugerindo vídeos, canais, categorias e tags.
- **Shorts (Formato Vertical 9:16):** Visualizador de vídeos curtos com navegação por teclado (Setas Cima / Baixo), suporte a gestos/swipe, like, comentários e inscrição em criadores.
- **Biblioteca Completa:** Histórico de visualização com barra de progresso, botão "Continuar Assistindo", favoritos, salvar para ver mais tarde e gerenciador de playlists públicas/privadas.
- **Filtros Avançados:** Filtro por categoria, criador, duração (<10m, 10-25m, >25m), qualidade (4K, 1080p, 720p) e ordenação por relevância, views, likes ou algoritmo de tendência.

### Painel Administrativo (/admin)
- **Visão Geral & KPIs:** Total de vídeos, visualizações do mês, novos membros, armazenamento em disco S3, denúncias abertas, funil de retenção de reprodução (início, 25%, 50%, 75%, 100%) e gráfico dos últimos 7 dias.
- **Gestão de Vídeos:** Tabela interativa com busca, filtros de status, ações para destacar na página inicial, alternar comentários e exclusão com atualização dinâmica de contadores.
- **Transcodificação:** Simulação de pipeline assíncrono (Upload Master → FFmpeg Transcode → Geração de Variantes HLS Multi-bitrate → Publicação).
- **Moderação & Denúncias:** Fila de auditoria para infrações de direitos de imagem, ausência de consentimento ou violação de termos.
- **Canais Legais:** Processamento direto de requerimentos de remoção (/remocao) e notificações DMCA (/dmca).
- **Customização em Tempo Real:** Mudança de cor primária, secundária, fundo, nome do portal e configurações de endpoints S3/CDN.

---

## 4. Instruções de Execução e Build

```bash
# Instalação de dependências
npm install

# Verificação de tipos TypeScript
npm run lint

# Build de produção
npm run build

# Execução em ambiente de desenvolvimento
npm run dev
```

---

## 5. Compliance & Diretrizes 18+

- Conformidade com requisitos do **18 U.S.C. § 2257 Record-Keeping**.
- Proibição absoluta e tolerância zero a conteúdo envolvendo menores de idade.
- Processamento obrigatório e prioritário de notificações DMCA e solicitações de exclusão de dados ou imagem.
