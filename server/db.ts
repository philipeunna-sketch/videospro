import pg from 'pg';
import dotenv from 'dotenv';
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
} from '../src/data/seedData.ts';

dotenv.config();

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://neondb_owner:npg_oPOGcLIjr7x9@ep-muddy-frost-b6vgxybu-pooler.c-2.sa-east-1.aws.neon.tech/neondb?sslmode=require';

export const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

export async function initDatabase() {
  const client = await pool.connect();
  try {
    console.log('[DB] Connecting to Neon PostgreSQL...');

    // 1. Create Tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS vortex_categories (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        image TEXT,
        video_count INT DEFAULT 0,
        seo_title TEXT,
        seo_description TEXT,
        display_order INT DEFAULT 0,
        status VARCHAR(50) DEFAULT 'active'
      );

      CREATE TABLE IF NOT EXISTS vortex_creators (
        id VARCHAR(100) PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        avatar TEXT,
        banner TEXT,
        bio TEXT,
        subscribers_count BIGINT DEFAULT 0,
        total_views BIGINT DEFAULT 0,
        video_count INT DEFAULT 0,
        is_verified BOOLEAN DEFAULT FALSE,
        social_links JSONB DEFAULT '{}'::jsonb
      );

      CREATE TABLE IF NOT EXISTS vortex_users (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        avatar TEXT,
        role VARCHAR(50) DEFAULT 'USER',
        birth_date VARCHAR(50) NOT NULL,
        is_verified_adult BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        is_banned BOOLEAN DEFAULT FALSE
      );

      CREATE TABLE IF NOT EXISTS vortex_videos (
        id VARCHAR(100) PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category_id VARCHAR(100) REFERENCES vortex_categories(id) ON DELETE SET NULL,
        creator_id VARCHAR(100) REFERENCES vortex_creators(id) ON DELETE CASCADE,
        tags JSONB DEFAULT '[]'::jsonb,
        thumbnail TEXT,
        preview_url TEXT,
        video_url TEXT NOT NULL,
        variants JSONB DEFAULT '[]'::jsonb,
        duration INT NOT NULL,
        duration_formatted VARCHAR(50) NOT NULL,
        resolution VARCHAR(20) DEFAULT '1080p',
        views BIGINT DEFAULT 0,
        likes BIGINT DEFAULT 0,
        dislikes BIGINT DEFAULT 0,
        status VARCHAR(50) DEFAULT 'ready',
        featured BOOLEAN DEFAULT FALSE,
        allow_comments BOOLEAN DEFAULT TRUE,
        is_private BOOLEAN DEFAULT FALSE,
        retention_stats JSONB DEFAULT '{"start": 0, "p25": 0, "p50": 0, "p75": 0, "completed": 0}'::jsonb,
        seo_title TEXT,
        seo_description TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS vortex_shorts (
        id VARCHAR(100) PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        video_url TEXT NOT NULL,
        thumbnail TEXT,
        creator_id VARCHAR(100) REFERENCES vortex_creators(id) ON DELETE CASCADE,
        views BIGINT DEFAULT 0,
        likes BIGINT DEFAULT 0,
        comments_count INT DEFAULT 0,
        music_track TEXT,
        tags JSONB DEFAULT '[]'::jsonb
      );

      CREATE TABLE IF NOT EXISTS vortex_comments (
        id VARCHAR(100) PRIMARY KEY,
        video_id VARCHAR(100) REFERENCES vortex_videos(id) ON DELETE CASCADE,
        user_id VARCHAR(100),
        user_name VARCHAR(255) NOT NULL,
        user_avatar TEXT,
        content TEXT NOT NULL,
        likes INT DEFAULT 0,
        is_approved BOOLEAN DEFAULT TRUE,
        is_hidden BOOLEAN DEFAULT FALSE,
        replies JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS vortex_reports (
        id VARCHAR(100) PRIMARY KEY,
        target_type VARCHAR(50) NOT NULL,
        target_id VARCHAR(100) NOT NULL,
        target_title VARCHAR(255) NOT NULL,
        reporter_name VARCHAR(255),
        reporter_email VARCHAR(255) NOT NULL,
        reason VARCHAR(100) NOT NULL,
        reason_label VARCHAR(255) NOT NULL,
        details TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'pendente',
        notes TEXT,
        date TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS vortex_removals (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        url TEXT NOT NULL,
        reason TEXT NOT NULL,
        documentation_url TEXT,
        message TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'aberta',
        date TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS vortex_dmca (
        id VARCHAR(100) PRIMARY KEY,
        claimant_name VARCHAR(255) NOT NULL,
        claimant_email VARCHAR(255) NOT NULL,
        copyright_owner VARCHAR(255) NOT NULL,
        original_work_url TEXT NOT NULL,
        infringing_url TEXT NOT NULL,
        sworn_statement BOOLEAN DEFAULT FALSE,
        status VARCHAR(50) DEFAULT 'aberta',
        date TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS vortex_ads (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        position VARCHAR(50) NOT NULL,
        type VARCHAR(50) NOT NULL,
        image_url TEXT,
        target_url TEXT NOT NULL,
        text TEXT,
        desktop BOOLEAN DEFAULT TRUE,
        mobile BOOLEAN DEFAULT TRUE,
        impressions BIGINT DEFAULT 0,
        clicks BIGINT DEFAULT 0,
        status VARCHAR(50) DEFAULT 'active'
      );

      CREATE TABLE IF NOT EXISTS vortex_settings (
        id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
        data JSONB NOT NULL
      );

      CREATE TABLE IF NOT EXISTS vortex_audit_logs (
        id VARCHAR(100) PRIMARY KEY,
        action VARCHAR(100) NOT NULL,
        performed_by VARCHAR(255) NOT NULL,
        details TEXT NOT NULL,
        timestamp TIMESTAMPTZ DEFAULT NOW(),
        ip_address VARCHAR(50)
      );

      -- New AI & Session tables
      CREATE TABLE IF NOT EXISTS vortex_admin_sessions (
        token VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(100) REFERENCES vortex_users(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        expires_at TIMESTAMPTZ NOT NULL
      );

      CREATE TABLE IF NOT EXISTS vortex_ai_configs (
        id VARCHAR(100) PRIMARY KEY,
        config_type VARCHAR(50) NOT NULL,
        provider VARCHAR(100) NOT NULL,
        name VARCHAR(255) NOT NULL,
        api_key TEXT,
        base_url TEXT,
        selected_model VARCHAR(255),
        is_default BOOLEAN DEFAULT FALSE,
        status VARCHAR(50) DEFAULT 'ativo',
        supported_durations JSONB DEFAULT '["15s", "30s", "60s"]'::jsonb,
        supported_resolutions JSONB DEFAULT '["1080p", "720p", "4K"]'::jsonb,
        supported_aspect_ratios JSONB DEFAULT '["16:9", "9:16", "1:1"]'::jsonb,
        settings_json JSONB DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS vortex_generated_images (
        id VARCHAR(100) PRIMARY KEY,
        user_id VARCHAR(100),
        name VARCHAR(255) NOT NULL,
        prompt TEXT NOT NULL,
        format VARCHAR(50) NOT NULL,
        resolution VARCHAR(50) NOT NULL,
        style VARCHAR(50),
        provider VARCHAR(100),
        model VARCHAR(100),
        image_url TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'concluido',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS vortex_ai_video_tasks (
        id VARCHAR(100) PRIMARY KEY,
        user_id VARCHAR(100),
        title VARCHAR(255) NOT NULL,
        prompt TEXT NOT NULL,
        format VARCHAR(50) NOT NULL,
        duration INT NOT NULL,
        resolution VARCHAR(50) DEFAULT '1080p',
        provider VARCHAR(100),
        model VARCHAR(100),
        status VARCHAR(50) DEFAULT 'Aguardando',
        progress_percent INT DEFAULT 0,
        status_message TEXT,
        video_url TEXT,
        thumbnail_url TEXT,
        error_message TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Incremental column migrations (preserve existing data)
      ALTER TABLE vortex_users ADD COLUMN IF NOT EXISTS password_hash TEXT;
      ALTER TABLE vortex_users ADD COLUMN IF NOT EXISTS salt TEXT;
      ALTER TABLE vortex_users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE;
      ALTER TABLE vortex_users ADD COLUMN IF NOT EXISTS website_url TEXT;
      ALTER TABLE vortex_users ADD COLUMN IF NOT EXISTS notes TEXT;
      ALTER TABLE vortex_users ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Ativo';
      ALTER TABLE vortex_users ADD COLUMN IF NOT EXISTS last_access_at TIMESTAMPTZ;

      ALTER TABLE vortex_videos ADD COLUMN IF NOT EXISTS origin VARCHAR(50) DEFAULT 'upload';
      ALTER TABLE vortex_videos ADD COLUMN IF NOT EXISTS video_type VARCHAR(50) DEFAULT 'normal';
      ALTER TABLE vortex_videos ADD COLUMN IF NOT EXISTS youtube_id VARCHAR(100);
    `);

    // Ensure default initial admin has password hash
    const adminEmail = process.env.ADMIN_INITIAL_EMAIL || 'admin@vortexstream.internal';
    const adminInitPass = process.env.ADMIN_INITIAL_PASSWORD || 'Admin@Vortex2026!';
    const { rows: adminRows } = await client.query('SELECT id, password_hash FROM vortex_users WHERE email = $1', [adminEmail]);

    // Simple PBKDF2 hash
    const crypto = await import('crypto');
    const salt = 'vortex_salt_' + adminEmail;
    const initialHash = crypto.pbkdf2Sync(adminInitPass, salt, 1000, 64, 'sha512').toString('hex');

    if (adminRows.length === 0) {
      await client.query(
        `INSERT INTO vortex_users (id, name, username, email, avatar, role, birth_date, is_verified_adult, password_hash, salt, must_change_password, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          'user-admin', 'Administrador Chefe', 'superadmin', adminEmail,
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
          'SUPER_ADMIN', '1990-01-01', true, initialHash, salt, true, 'Ativo'
        ]
      );
      console.log(`[DB] Initial admin account provisioned: ${adminEmail}`);
    } else if (!adminRows[0].password_hash) {
      await client.query(
        `UPDATE vortex_users SET password_hash = $1, salt = $2, must_change_password = true, status = 'Ativo' WHERE email = $3`,
        [initialHash, salt, adminEmail]
      );
      console.log(`[DB] Admin account password hash updated for: ${adminEmail}`);
    }

    // Seed default AI configurations if empty
    const { rows: aiCount } = await client.query('SELECT COUNT(*) FROM vortex_ai_configs');
    if (parseInt(aiCount[0].count, 10) === 0) {
      console.log('[DB] Seeding AI provider configurations...');
      await client.query(`
        INSERT INTO vortex_ai_configs (id, config_type, provider, name, api_key, base_url, selected_model, is_default, status)
        VALUES 
          ('ai-text-openrouter', 'openai_openrouter', 'openrouter', 'OpenRouter IA Principal', '', 'https://openrouter.ai/api/v1', 'openai/gpt-4o-mini', true, 'ativo'),
          ('ai-text-openai', 'chatgpt', 'openai', 'OpenAI ChatGPT Oficial', '', 'https://api.openai.com/v1', 'gpt-4o', false, 'ativo'),
          ('ai-img-dalle', 'images', 'openai', 'DALL-E 3 Imagens', '', 'https://api.openai.com/v1', 'dall-e-3', true, 'ativo'),
          ('ai-vid-gen', 'videos', 'openrouter', 'Gerador de Vídeos IA', '', 'https://openrouter.ai/api/v1', 'luma/ray-2', true, 'ativo'),
          ('ai-yt-api', 'youtube', 'google', 'YouTube Data API v3', '', '', '', true, 'ativo')
        ON CONFLICT (id) DO NOTHING
      `);
    }

    console.log('[DB] Tables verified successfully.');

    // 2. Check if seeding is needed
    const { rows: catCount } = await client.query('SELECT COUNT(*) FROM vortex_categories');
    if (parseInt(catCount[0].count, 10) === 0) {
      console.log('[DB] Seeding categories...');
      for (const cat of INITIAL_CATEGORIES) {
        await client.query(
          `INSERT INTO vortex_categories (id, name, slug, description, image, video_count, seo_title, seo_description, display_order, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [cat.id, cat.name, cat.slug, cat.description, cat.image, cat.videoCount, cat.seoTitle, cat.seoDescription, cat.order, cat.status]
        );
      }
    }

    const { rows: creatorCount } = await client.query('SELECT COUNT(*) FROM vortex_creators');
    if (parseInt(creatorCount[0].count, 10) === 0) {
      console.log('[DB] Seeding creators...');
      for (const cr of INITIAL_CREATORS) {
        await client.query(
          `INSERT INTO vortex_creators (id, slug, name, avatar, banner, bio, subscribers_count, total_views, video_count, is_verified, social_links)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO NOTHING`,
          [cr.id, cr.slug, cr.name, cr.avatar, cr.banner, cr.bio, cr.subscribersCount, cr.totalViews, cr.videoCount, cr.isVerified, JSON.stringify(cr.socialLinks || {})]
        );
      }
    }

    const { rows: userCount } = await client.query('SELECT COUNT(*) FROM vortex_users');
    if (parseInt(userCount[0].count, 10) === 0) {
      console.log('[DB] Seeding users...');
      for (const u of INITIAL_USERS) {
        await client.query(
          `INSERT INTO vortex_users (id, name, username, email, avatar, role, birth_date, is_verified_adult)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [u.id, u.name, u.username, u.email, u.avatar, u.role, u.birthDate, u.isVerifiedAdult]
        );
      }
    }

    const { rows: vidCount } = await client.query('SELECT COUNT(*) FROM vortex_videos');
    if (parseInt(vidCount[0].count, 10) === 0) {
      console.log('[DB] Seeding videos...');
      for (const v of INITIAL_VIDEOS) {
        await client.query(
          `INSERT INTO vortex_videos (id, slug, title, description, category_id, creator_id, tags, thumbnail, preview_url, video_url, variants, duration, duration_formatted, resolution, views, likes, dislikes, status, featured, allow_comments, retention_stats, seo_title, seo_description)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
           ON CONFLICT (id) DO NOTHING`,
          [
            v.id, v.slug, v.title, v.description, v.categoryId, v.creatorId,
            JSON.stringify(v.tags), v.thumbnail, v.previewUrl, v.videoUrl,
            JSON.stringify(v.variants || []), v.duration, v.durationFormatted,
            v.resolution, v.views, v.likes, v.dislikes, v.status,
            v.featured || false, v.allowComments !== false,
            JSON.stringify(v.retentionStats || {}),
            v.seoTitle || v.title, v.seoDescription || v.description
          ]
        );
      }
    }

    const { rows: shortCount } = await client.query('SELECT COUNT(*) FROM vortex_shorts');
    if (parseInt(shortCount[0].count, 10) === 0) {
      console.log('[DB] Seeding shorts...');
      for (const s of INITIAL_SHORTS) {
        await client.query(
          `INSERT INTO vortex_shorts (id, slug, title, video_url, thumbnail, creator_id, views, likes, comments_count, music_track, tags)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO NOTHING`,
          [s.id, s.slug, s.title, s.videoUrl, s.thumbnail, s.creatorId, s.views, s.likes, s.commentsCount, s.musicTrack, JSON.stringify(s.tags)]
        );
      }
    }

    const { rows: commCount } = await client.query('SELECT COUNT(*) FROM vortex_comments');
    if (parseInt(commCount[0].count, 10) === 0) {
      console.log('[DB] Seeding comments...');
      for (const c of INITIAL_COMMENTS) {
        await client.query(
          `INSERT INTO vortex_comments (id, video_id, user_id, user_name, user_avatar, content, likes, is_approved, replies)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (id) DO NOTHING`,
          [c.id, c.videoId, c.userId, c.userName, c.userAvatar, c.content, c.likes, c.isApproved, JSON.stringify(c.replies || [])]
        );
      }
    }

    const { rows: repCount } = await client.query('SELECT COUNT(*) FROM vortex_reports');
    if (parseInt(repCount[0].count, 10) === 0) {
      console.log('[DB] Seeding reports...');
      for (const r of INITIAL_REPORTS) {
        await client.query(
          `INSERT INTO vortex_reports (id, target_type, target_id, target_title, reporter_name, reporter_email, reason, reason_label, details, status, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO NOTHING`,
          [r.id, r.targetType, r.targetId, r.targetTitle, r.reporterName, r.reporterEmail, r.reason, r.reasonLabel, r.details, r.status, r.notes || null]
        );
      }
    }

    const { rows: remCount } = await client.query('SELECT COUNT(*) FROM vortex_removals');
    if (parseInt(remCount[0].count, 10) === 0) {
      console.log('[DB] Seeding removals...');
      for (const rm of INITIAL_REMOVALS) {
        await client.query(
          `INSERT INTO vortex_removals (id, name, email, url, reason, documentation_url, message, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [rm.id, rm.name, rm.email, rm.url, rm.reason, rm.documentationUrl || null, rm.message, rm.status]
        );
      }
    }

    const { rows: dmcaCount } = await client.query('SELECT COUNT(*) FROM vortex_dmca');
    if (parseInt(dmcaCount[0].count, 10) === 0) {
      console.log('[DB] Seeding DMCA...');
      for (const d of INITIAL_DMCA) {
        await client.query(
          `INSERT INTO vortex_dmca (id, claimant_name, claimant_email, copyright_owner, original_work_url, infringing_url, sworn_statement, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [d.id, d.claimantName, d.claimantEmail, d.copyrightOwner, d.originalWorkUrl, d.infringingUrl, d.swornStatement, d.status]
        );
      }
    }

    const { rows: adCount } = await client.query('SELECT COUNT(*) FROM vortex_ads');
    if (parseInt(adCount[0].count, 10) === 0) {
      console.log('[DB] Seeding ads...');
      for (const a of INITIAL_ADS) {
        await client.query(
          `INSERT INTO vortex_ads (id, name, position, type, image_url, target_url, text, desktop, mobile, impressions, clicks, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           ON CONFLICT (id) DO NOTHING`,
          [a.id, a.name, a.position, a.type, a.imageUrl || null, a.targetUrl, a.text || null, a.desktop, a.mobile, a.impressions, a.clicks, a.status]
        );
      }
    }

    const { rows: logCount } = await client.query('SELECT COUNT(*) FROM vortex_audit_logs');
    if (parseInt(logCount[0].count, 10) === 0) {
      console.log('[DB] Seeding audit logs...');
      for (const l of INITIAL_AUDIT_LOGS) {
        await client.query(
          `INSERT INTO vortex_audit_logs (id, action, performed_by, details, ip_address)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (id) DO NOTHING`,
          [l.id, l.action, l.performedBy, l.details, l.ipAddress || '127.0.0.1']
        );
      }
    }

    await client.query(
      `INSERT INTO vortex_settings (id, data) VALUES ('default', $1)
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(INITIAL_SETTINGS)]
    );

    console.log('[DB] Neon PostgreSQL initialization and seeding complete!');
  } catch (err) {
    console.error('[DB] Database initialization error:', err);
  } finally {
    client.release();
  }
}
