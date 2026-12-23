import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const IMAGES_DIR = path.resolve(__dirname, 'src/assets/images');
const DIST_DIR = path.resolve(__dirname, 'dist');

const ALLOWED_PHOTO_FILES = new Set([
  'samila_mermaid_real.jpg',
  'old_town_real.jpg',
  'tang_kuan_real.jpg',
  'naga_fountain_real.jpg',
  'chalatat_beach_real.jpg',
  'khao_yam_real.jpg',
  'food_khao_stu_real.jpg',
  'food_tao_kua_real.jpg',
  'food_khai_krop_real.jpg',
  'food_kanom_boak_real.jpg',
  'food_coconut_icecream_real.jpg',
  'food_khanom_khai_real.jpg',
  'culture_lak_phra_real.jpg',
  'culture_shrine_real.jpg',
  'culture_lake_real.jpg',
  'culture_nora_real.jpg',
]);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  if (!IS_PROD) {
    // Ensure updated photos in src/assets/images always display fresh in dev preview.
    app.use('/src/assets/images', (_req, res, next) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      next();
    });

    app.get('/api/photo-status', (_req, res) => {
      res.json({ mode: 'workspace' });
    });

    app.post('/api/replace-photo', (req, res) => {
      const filename = typeof req.body?.filename === 'string' ? req.body.filename.trim() : '';
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';

      if (!ALLOWED_PHOTO_FILES.has(filename)) {
        res.status(400).json({ error: 'Invalid image slot filename.' });
        return;
      }

      const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Invalid image data format.' });
        return;
      }

      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
        res.status(400).json({ error: 'Image size must be under 6 MB.' });
        return;
      }

      const targetPath = path.resolve(IMAGES_DIR, filename);
      if (!targetPath.startsWith(IMAGES_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid target path.' });
        return;
      }

      try {
        fs.mkdirSync(IMAGES_DIR, { recursive: true });
        fs.writeFileSync(targetPath, buffer);
        res.json({
          ok: true,
          filename,
          path: `/src/assets/images/${filename}`,
          updatedAt: Date.now(),
        });
      } catch (err) {
        console.error('Failed to write image:', err);
        res.status(500).json({ error: 'Failed to save image to project files.' });
      }
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.get('/api/photo-status', (_req, res) => {
      res.json({ mode: 'static' });
    });

    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
