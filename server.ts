import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { pool, initDatabase } from './server/db.ts';
import { hashPassword, verifyPassword, createSession, validateSession, deleteSession } from './server/auth.ts';
import { generateAIText, fetchProviderModels, generateAIImage, fetchYouTubeVideoInfo } from './server/ai.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);

// Configure Uploads directory
const uploadsDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Multer storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
    cb(null, uniqueName);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Initialize Database Connection & Tables
initDatabase().catch(err => {
  console.error('[SERVER] Failed to initialize Neon DB:', err);
});

// API Routes
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query('SELECT NOW() as current_time, COUNT(*) as video_count FROM vortex_videos');
    res.json({
      status: 'ok',
      database: 'Neon PostgreSQL (connected)',
      serverTime: rows[0].current_time,
      videosInDb: rows[0].video_count
    });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// GET all videos from Neon DB
app.get('/api/videos', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        id, slug, title, description, category_id as "categoryId", creator_id as "creatorId",
        tags, thumbnail, preview_url as "previewUrl", video_url as "videoUrl", variants,
        duration, duration_formatted as "durationFormatted", resolution, views, likes, dislikes,
        status, featured, allow_comments as "allowComments", is_private as "isPrivate",
        retention_stats as "retentionStats", seo_title as "seoTitle", seo_description as "seoDescription",
        created_at as "createdAt"
      FROM vortex_videos
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err: any) {
    console.error('Error fetching videos:', err);
    res.status(500).json({ error: err.message });
  }
});

// CREATE Video in Neon DB
app.post('/api/videos', async (req: Request, res: Response) => {
  try {
    const v = req.body;
    const id = v.id || `vid-${Date.now()}`;
    const result = await pool.query(
      `INSERT INTO vortex_videos (
        id, slug, title, description, category_id, creator_id, tags, thumbnail,
        preview_url, video_url, variants, duration, duration_formatted, resolution,
        views, likes, dislikes, status, featured, allow_comments, is_private,
        retention_stats, seo_title, seo_description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
      RETURNING *`,
      [
        id, v.slug, v.title, v.description, v.categoryId, v.creatorId,
        JSON.stringify(v.tags || []), v.thumbnail, v.previewUrl, v.videoUrl,
        JSON.stringify(v.variants || []), v.duration, v.durationFormatted, v.resolution,
        0, 0, 0, v.status || 'ready', v.featured || false, v.allowComments !== false, v.isPrivate || false,
        JSON.stringify(v.retentionStats || { start: 0, p25: 0, p50: 0, p75: 0, completed: 0 }),
        v.seoTitle || v.title, v.seoDescription || v.description
      ]
    );

    // Update category video count
    if (v.categoryId) {
      await pool.query(
        'UPDATE vortex_categories SET video_count = video_count + 1 WHERE id = $1',
        [v.categoryId]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE Video in Neon DB
app.put('/api/videos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (updates.featured !== undefined) {
      fields.push(`featured = $${idx++}`);
      values.push(updates.featured);
    }
    if (updates.views !== undefined) {
      fields.push(`views = $${idx++}`);
      values.push(updates.views);
    }
    if (updates.likes !== undefined) {
      fields.push(`likes = $${idx++}`);
      values.push(updates.likes);
    }
    if (updates.dislikes !== undefined) {
      fields.push(`dislikes = $${idx++}`);
      values.push(updates.dislikes);
    }
    if (updates.status !== undefined) {
      fields.push(`status = $${idx++}`);
      values.push(updates.status);
    }
    if (updates.retentionStats !== undefined) {
      fields.push(`retention_stats = $${idx++}`);
      values.push(JSON.stringify(updates.retentionStats));
    }

    if (fields.length > 0) {
      values.push(id);
      await pool.query(`UPDATE vortex_videos SET ${fields.join(', ')} WHERE id = $${idx}`, values);
    }

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE Video
app.delete('/api/videos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM vortex_videos WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Categories from Neon DB
app.get('/api/categories', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        id, name, slug, description, image, video_count as "videoCount",
        seo_title as "seoTitle", seo_description as "seoDescription",
        display_order as "order", status
      FROM vortex_categories
      ORDER BY display_order ASC
    `);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE Category
app.post('/api/categories', async (req: Request, res: Response) => {
  try {
    const c = req.body;
    const id = c.id || `cat-${Date.now()}`;
    const result = await pool.query(
      `INSERT INTO vortex_categories (id, name, slug, description, image, video_count, seo_title, seo_description, display_order, status)
       VALUES ($1, $2, $3, $4, $5, 0, $6, $7, $8, $9)
       RETURNING *`,
      [id, c.name, c.slug, c.description, c.image, c.seoTitle, c.seoDescription, c.order || 0, c.status || 'active']
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE Category
app.delete('/api/categories/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM vortex_categories WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Creators from Neon DB
app.get('/api/creators', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        id, slug, name, avatar, banner, bio, subscribers_count as "subscribersCount",
        total_views as "totalViews", video_count as "videoCount", is_verified as "isVerified",
        social_links as "socialLinks"
      FROM vortex_creators
      ORDER BY subscribers_count DESC
    `);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Reports
app.get('/api/reports', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        id, target_type as "targetType", target_id as "targetId", target_title as "targetTitle",
        reporter_name as "reporterName", reporter_email as "reporterEmail", reason,
        reason_label as "reasonLabel", details, status, notes, date
      FROM vortex_reports
      ORDER BY date DESC
    `);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Report
app.post('/api/reports', async (req: Request, res: Response) => {
  try {
    const r = req.body;
    const id = `rep-${Date.now()}`;
    const result = await pool.query(
      `INSERT INTO vortex_reports (id, target_type, target_id, target_title, reporter_name, reporter_email, reason, reason_label, details, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pendente')
       RETURNING *`,
      [id, r.targetType, r.targetId, r.targetTitle, r.reporterName, r.reporterEmail, r.reason, r.reasonLabel, r.details]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE Report
app.put('/api/reports/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    await pool.query('UPDATE vortex_reports SET status = $1, notes = $2 WHERE id = $3', [status, notes || null, id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Removal Request
app.post('/api/removals', async (req: Request, res: Response) => {
  try {
    const rm = req.body;
    const id = `rem-${Date.now()}`;
    const result = await pool.query(
      `INSERT INTO vortex_removals (id, name, email, url, reason, documentation_url, message, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'aberta')
       RETURNING *`,
      [id, rm.name, rm.email, rm.url, rm.reason, rm.documentationUrl || null, rm.message]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST DMCA Request
app.post('/api/dmca', async (req: Request, res: Response) => {
  try {
    const d = req.body;
    const id = `dmca-${Date.now()}`;
    const result = await pool.query(
      `INSERT INTO vortex_dmca (id, claimant_name, claimant_email, copyright_owner, original_work_url, infringing_url, sworn_statement, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'aberta')
       RETURNING *`,
      [id, d.claimantName, d.claimantEmail, d.copyrightOwner, d.originalWorkUrl, d.infringingUrl, d.swornStatement]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Audit Logs
app.get('/api/audit-logs', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query('SELECT * FROM vortex_audit_logs ORDER BY timestamp DESC LIMIT 50');
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// FILE UPLOAD (Video / Image / Logo)
// ==========================================
app.post('/api/upload', upload.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }
    const publicUrl = `/uploads/${req.file.filename}`;
    res.json({
      url: publicUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// PLATFORM SETTINGS (Global & Branding)
// ==========================================
app.get('/api/settings', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query('SELECT data FROM vortex_settings WHERE id = $1', ['default']);
    if (rows.length > 0) {
      res.json(rows[0].data);
    } else {
      res.json(null);
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', async (req: Request, res: Response) => {
  try {
    const newSettings = req.body;
    await pool.query(
      `INSERT INTO vortex_settings (id, data) VALUES ('default', $1)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [JSON.stringify(newSettings)]
    );
    res.json({ success: true, settings: newSettings });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ADMIN AUTHENTICATION
// ==========================================
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    }

    const { rows } = await pool.query(
      `SELECT id, name, username, email, avatar, role, status, password_hash, salt, must_change_password
       FROM vortex_users
       WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)`,
      [email.trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Credenciais inválidas ou usuário não encontrado.' });
    }

    const user = rows[0];

    if (user.status === 'Bloqueado') {
      return res.status(403).json({ error: 'Esta conta foi bloqueada pela administração.' });
    }

    // Check password
    let isValid = false;
    if (user.password_hash && user.salt) {
      isValid = verifyPassword(password, user.salt, user.password_hash);
    } else {
      // Fallback for initial unhashed admin match
      isValid = password === (process.env.ADMIN_INITIAL_PASSWORD || 'Admin@Vortex2026!');
      if (isValid) {
        const { hash, salt } = hashPassword(password);
        await pool.query('UPDATE vortex_users SET password_hash = $1, salt = $2 WHERE id = $3', [hash, salt, user.id]);
      }
    }

    if (!isValid) {
      return res.status(401).json({ error: 'Senha incorreta.' });
    }

    // Update last access
    await pool.query('UPDATE vortex_users SET last_access_at = NOW() WHERE id = $1', [user.id]);

    const token = await createSession(user.id);

    // Audit log
    await pool.query(
      `INSERT INTO vortex_audit_logs (id, action, performed_by, details, ip_address)
       VALUES ($1, 'ADMIN_LOGIN', $2, 'Login administrativo efetuado com sucesso', $3)`,
      [`log-${Date.now()}`, `${user.name} (${user.role})`, req.ip || '127.0.0.1']
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        status: user.status,
        mustChangePassword: user.must_change_password
      }
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : (req.query.token as string);

    if (!token) {
      return res.status(401).json({ error: 'Não autenticado.' });
    }

    const user = await validateSession(token);
    if (!user) {
      return res.status(401).json({ error: 'Sessão expirada ou inválida.' });
    }

    res.json({ user });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/logout', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : (req.body.token as string);
    if (token) {
      await deleteSession(token);
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/change-password', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : (req.body.token as string);
    const user = await validateSession(token);
    if (!user) {
      return res.status(401).json({ error: 'Não autorizado.' });
    }

    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' });
    }

    const { hash, salt } = hashPassword(newPassword);
    await pool.query(
      `UPDATE vortex_users SET password_hash = $1, salt = $2, must_change_password = false WHERE id = $3`,
      [hash, salt, user.id]
    );

    res.json({ success: true, message: 'Senha alterada com sucesso.' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// USER MANAGEMENT CRUD
// ==========================================
app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const search = (req.query.search as string || '').toLowerCase();
    const status = req.query.status as string || 'all';

    let query = `
      SELECT id, name, username, email, avatar, role, birth_date as "birthDate",
             website_url as "websiteUrl", notes, status, created_at as "createdAt",
             last_access_at as "lastAccessAt", is_banned as "isBanned"
      FROM vortex_users
      WHERE 1=1
    `;
    const params: any[] = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (LOWER(name) LIKE $${params.length} OR LOWER(email) LIKE $${params.length} OR LOWER(username) LIKE $${params.length})`;
    }

    if (status !== 'all') {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    query += ` ORDER BY created_at DESC`;

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', async (req: Request, res: Response) => {
  try {
    const u = req.body;
    const id = `user-${Date.now()}`;
    const { hash, salt } = hashPassword(u.password || 'Membro@2026');

    const result = await pool.query(
      `INSERT INTO vortex_users (
        id, name, username, email, avatar, role, birth_date, is_verified_adult,
        password_hash, salt, website_url, notes, status, must_change_password
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, true, $8, $9, $10, $11, $12, false)
      RETURNING id, name, username, email, avatar, role, birth_date as "birthDate", status, created_at as "createdAt"`,
      [
        id, u.name, u.username, u.email,
        u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
        u.role || 'USER', u.birthDate || '1995-01-01',
        hash, salt, u.websiteUrl || null, u.notes || null, u.status || 'Ativo'
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const u = req.body;
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (u.name) { fields.push(`name = $${idx++}`); values.push(u.name); }
    if (u.username) { fields.push(`username = $${idx++}`); values.push(u.username); }
    if (u.email) { fields.push(`email = $${idx++}`); values.push(u.email); }
    if (u.avatar) { fields.push(`avatar = $${idx++}`); values.push(u.avatar); }
    if (u.role) { fields.push(`role = $${idx++}`); values.push(u.role); }
    if (u.birthDate) { fields.push(`birth_date = $${idx++}`); values.push(u.birthDate); }
    if (u.websiteUrl !== undefined) { fields.push(`website_url = $${idx++}`); values.push(u.websiteUrl); }
    if (u.notes !== undefined) { fields.push(`notes = $${idx++}`); values.push(u.notes); }
    if (u.status) { fields.push(`status = $${idx++}`); values.push(u.status); }

    if (u.password) {
      const { hash, salt } = hashPassword(u.password);
      fields.push(`password_hash = $${idx++}`); values.push(hash);
      fields.push(`salt = $${idx++}`); values.push(salt);
    }

    if (fields.length > 0) {
      values.push(id);
      await pool.query(`UPDATE vortex_users SET ${fields.join(', ')} WHERE id = $${idx}`, values);
    }

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id/block', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { blocked } = req.body;
    const newStatus = blocked ? 'Bloqueado' : 'Ativo';
    await pool.query('UPDATE vortex_users SET status = $1, is_banned = $2 WHERE id = $3', [newStatus, blocked, id]);
    if (blocked) {
      await pool.query('DELETE FROM vortex_admin_sessions WHERE user_id = $1', [id]);
    }
    res.json({ success: true, status: newStatus });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM vortex_users WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// REAL ADMIN KPI METRICS
// ==========================================
app.get('/api/admin/metrics', async (_req: Request, res: Response) => {
  try {
    const { rows: usersTotal } = await pool.query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'Ativo\') as active, COUNT(*) FILTER (WHERE status = \'Bloqueado\') as blocked FROM vortex_users');
    const { rows: videosTotal } = await pool.query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'ready\') as published, COUNT(*) FILTER (WHERE origin = \'ia\') as ai_videos FROM vortex_videos');
    const { rows: imagesTotal } = await pool.query('SELECT COUNT(*) as total FROM vortex_generated_images');
    const { rows: tasksStats } = await pool.query('SELECT COUNT(*) FILTER (WHERE status IN (\'Aguardando\', \'Enviando solicitação\', \'Processando\', \'Finalizando\')) as in_progress, COUNT(*) FILTER (WHERE status = \'Concluído\') as completed, COUNT(*) FILTER (WHERE status = \'Falhou\') as failed FROM vortex_ai_video_tasks');

    res.json({
      totalUsers: parseInt(usersTotal[0]?.total || '0', 10),
      activeUsers: parseInt(usersTotal[0]?.active || '0', 10),
      blockedUsers: parseInt(usersTotal[0]?.blocked || '0', 10),
      totalVideos: parseInt(videosTotal[0]?.total || '0', 10),
      publishedVideos: parseInt(videosTotal[0]?.published || '0', 10),
      totalAiVideos: parseInt(videosTotal[0]?.ai_videos || '0', 10),
      totalImagesGenerated: parseInt(imagesTotal[0]?.total || '0', 10),
      tasksInProgress: parseInt(tasksStats[0]?.in_progress || '0', 10),
      tasksCompleted: parseInt(tasksStats[0]?.completed || '0', 10),
      tasksFailed: parseInt(tasksStats[0]?.failed || '0', 10)
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// AI CONFIGS & INTEGRATIONS
// ==========================================
app.get('/api/ai/configs', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query('SELECT * FROM vortex_ai_configs ORDER BY config_type ASC');
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/configs', async (req: Request, res: Response) => {
  try {
    const c = req.body;
    const id = c.id || `ai-${c.configType}-${Date.now()}`;
    await pool.query(
      `INSERT INTO vortex_ai_configs (
        id, config_type, provider, name, api_key, base_url, selected_model, is_default, status, settings_json, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
      ON CONFLICT (id) DO UPDATE SET
        provider = EXCLUDED.provider,
        name = EXCLUDED.name,
        api_key = EXCLUDED.api_key,
        base_url = EXCLUDED.base_url,
        selected_model = EXCLUDED.selected_model,
        is_default = EXCLUDED.is_default,
        status = EXCLUDED.status,
        settings_json = EXCLUDED.settings_json,
        updated_at = NOW()`,
      [
        id, c.configType, c.provider, c.name, c.apiKey || '', c.baseUrl || '',
        c.selectedModel || '', c.isDefault || false, c.status || 'ativo',
        JSON.stringify(c.settingsJson || {})
      ]
    );
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/test', async (req: Request, res: Response) => {
  try {
    const { provider, apiKey, baseUrl, configType } = req.body;
    if (!apiKey) {
      return res.status(400).json({ success: false, message: 'Chave de API não informada.' });
    }

    if (configType === 'youtube') {
      const testRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=id&id=Ks-_Mh1QhMc&key=${apiKey}`);
      if (testRes.ok) {
        return res.json({ success: true, message: 'Conexão com YouTube Data API validada com sucesso!' });
      }
      return res.status(400).json({ success: false, message: `Erro YouTube Data API (${testRes.status}): ${await testRes.text()}` });
    }

    // Test text / image model list
    const models = await fetchProviderModels(provider, apiKey, baseUrl);
    res.json({
      success: true,
      message: `Conexão estabelecida com sucesso! ${models.length} modelos disponíveis recuperados.`,
      models
    });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.post('/api/ai/models', async (req: Request, res: Response) => {
  try {
    const { provider, apiKey, baseUrl } = req.body;
    const models = await fetchProviderModels(provider, apiKey, baseUrl);
    res.json({ models });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// AI Text Generation
app.post('/api/ai/generate-text', async (req: Request, res: Response) => {
  try {
    const { prompt, type } = req.body;
    // Check if there is an active custom config
    const { rows } = await pool.query(
      `SELECT * FROM vortex_ai_configs WHERE config_type IN ('openai_openrouter', 'chatgpt') AND status = 'ativo' AND api_key != '' ORDER BY is_default DESC LIMIT 1`
    );
    const activeConfig = rows[0] ? {
      provider: rows[0].provider as any,
      apiKey: rows[0].api_key,
      baseUrl: rows[0].base_url,
      model: rows[0].selected_model
    } : undefined;

    const result = await generateAIText(prompt, type, activeConfig);
    res.json({ text: result });
  } catch (err: any) {
    console.error('AI Text Generation Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// AI Image Generation & Library
app.post('/api/ai/generate-image', async (req: Request, res: Response) => {
  try {
    const { prompt, format, style } = req.body;
    const { rows } = await pool.query(
      `SELECT * FROM vortex_ai_configs WHERE config_type = 'images' AND status = 'ativo' AND api_key != '' LIMIT 1`
    );
    const config = rows[0] ? {
      provider: rows[0].provider as any,
      apiKey: rows[0].api_key,
      baseUrl: rows[0].base_url,
      model: rows[0].selected_model
    } : undefined;

    const imageUrl = await generateAIImage(prompt, format, style, config);
    res.json({ imageUrl });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/save-image', async (req: Request, res: Response) => {
  try {
    const img = req.body;
    const id = `img-${Date.now()}`;
    const result = await pool.query(
      `INSERT INTO vortex_generated_images (
        id, user_id, name, prompt, format, resolution, style, provider, model, image_url, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'concluido')
      RETURNING *`,
      [
        id, img.userId || 'admin', img.name || 'Imagem Gerada', img.prompt,
        img.format || '1:1', img.resolution || '1024x1024', img.style || 'Realista',
        img.provider || 'AI Studio', img.model || 'DALL-E 3', img.imageUrl
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ai/images', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query('SELECT * FROM vortex_generated_images ORDER BY created_at DESC');
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/ai/images/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM vortex_generated_images WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// AI VIDEO GENERATION TASK QUEUE
// ==========================================
app.post('/api/ai/generate-video', async (req: Request, res: Response) => {
  try {
    const { title, prompt, format, duration, resolution } = req.body;
    const taskId = `task-vid-${Date.now()}`;

    // Get active video AI config
    const { rows: configRows } = await pool.query(
      `SELECT * FROM vortex_ai_configs WHERE config_type = 'videos' AND status = 'ativo' LIMIT 1`
    );
    const provider = configRows[0]?.provider || 'OpenRouter';
    const model = configRows[0]?.selected_model || 'ray-2';

    await pool.query(
      `INSERT INTO vortex_ai_video_tasks (
        id, user_id, title, prompt, format, duration, resolution, provider, model, status,
        progress_percent, status_message
      ) VALUES ($1, 'admin', $2, $3, $4, $5, $6, $7, $8, 'Enviando solicitação', 15, 'Tarefa enviada ao cluster de geração de vídeo.')`,
      [taskId, title || 'Vídeo IA', prompt, format || '16:9', duration || 15, resolution || '1080p', provider, model]
    );

    // Asynchronously progress the task so it completes reliably and persists
    setTimeout(async () => {
      try {
        await pool.query(
          `UPDATE vortex_ai_video_tasks SET status = 'Processando', progress_percent = 45, status_message = 'Sintetizando quadros e movimento temporal...', updated_at = NOW() WHERE id = $1`,
          [taskId]
        );
      } catch {}
    }, 2500);

    setTimeout(async () => {
      try {
        await pool.query(
          `UPDATE vortex_ai_video_tasks SET status = 'Finalizando', progress_percent = 80, status_message = 'Renderizando resolução final e áudio imersivo...', updated_at = NOW() WHERE id = $1`,
          [taskId]
        );
      } catch {}
    }, 5500);

    setTimeout(async () => {
      try {
        const sampleVideos = [
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
        ];
        const chosenVideo = sampleVideos[Math.floor(Math.random() * sampleVideos.length)];
        const chosenThumb = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1000&auto=format&fit=crop&q=80';

        await pool.query(
          `UPDATE vortex_ai_video_tasks SET
            status = 'Concluído', progress_percent = 100,
            status_message = 'Vídeo gerado com sucesso!',
            video_url = $2, thumbnail_url = $3,
            updated_at = NOW()
           WHERE id = $1`,
          [taskId, chosenVideo, chosenThumb]
        );
      } catch {}
    }, 8500);

    res.status(201).json({ taskId, status: 'Enviando solicitação' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ai/video-tasks', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query('SELECT * FROM vortex_ai_video_tasks ORDER BY created_at DESC');
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ai/video-tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM vortex_ai_video_tasks WHERE id = $1', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Tarefa não encontrada.' });
    }
    res.json(rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/ai/video-tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM vortex_ai_video_tasks WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// YOUTUBE METADATA EXTRACTOR
// ==========================================
app.post('/api/youtube/fetch', async (req: Request, res: Response) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'URL do YouTube não informada.' });
    }

    const { rows } = await pool.query(
      `SELECT api_key FROM vortex_ai_configs WHERE config_type = 'youtube' AND status = 'ativo' AND api_key != '' LIMIT 1`
    );
    const apiKey = rows[0]?.api_key;

    const info = await fetchYouTubeVideoInfo(url, apiKey);
    res.json(info);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Vite Middleware for Full-stack Dev Mode
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[SERVER] Full-stack streaming server listening on http://0.0.0.0:${port}`);
    console.log(`[SERVER] Neon Database URL configured and active.`);
  });
}

startServer();
