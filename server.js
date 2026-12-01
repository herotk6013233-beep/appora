const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, 'apps.json');
const UP = path.join(__dirname, 'uploads');

if (!fs.existsSync(UP)) fs.mkdirSync(UP);
if (!fs.existsSync(DATA)) fs.writeFileSync(DATA, '[]');

app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));

app.get('/healthz', (req, res) =>
  res.json({ ok: true, service: 'Appora' })
);

const key = process.env.APPORA_ADMIN_KEY;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UP),
  filename: (req, file, cb) => cb(
    null,
    Date.now() + '-' + Math.random().toString(36).slice(2) +
    '-' + file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
  )
});

const upload = multer({
  storage,
  limits: { fileSize: 300 * 1024 * 1024, files: 2 }
});

const read = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
const write = x => fs.writeFileSync(DATA, JSON.stringify(x, null, 2));

function auth(req, res, next) {
  if (!key || req.headers['x-admin-key'] !== key) {
    return res.status(401).json({
      error: 'Admin key incorrect or not configured'
    });
  }
  next();
}

app.get('/api/apps', (req, res) => res.json(read()));

app.post(
  '/api/apps',
  auth,
  upload.fields([
    { name: 'apk', maxCount: 1 },
    { name: 'icon', maxCount: 1 }
  ]),
  (req, res) => {
    const { name, category, description, version, downloadUrl } = req.body;

    if (!name || !category || !description) {
      return res.status(400).json({
        error: 'Name, category and description required'
      });
    }

    const apk = req.files?.apk?.[0];
    const icon = req.files?.icon?.[0];

    if (apk && !apk.originalname.toLowerCase().endsWith('.apk')) {
      return res.status(400).json({ error: 'APK filename required' });
    }

    let externalUrl = (downloadUrl || '').trim();

    if (externalUrl) {
      try {
        const parsed = new URL(externalUrl);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          throw new Error();
        }
      } catch {
        return res.status(400).json({ error: 'Invalid download URL' });
      }
    }

    if (!apk && !externalUrl) {
      return res.status(400).json({
        error: 'Upload an APK or enter an external download link'
      });
    }

    const item = {
      id: Date.now().toString(),
      name: name.slice(0, 100),
      category: category.slice(0, 40),
      description: description.slice(0, 2000),
      version: (version || '1.0').slice(0, 30),
      icon: icon ? '/uploads/' + icon.filename : '',
      apk: apk ? '/uploads/' + apk.filename : '',
      downloadUrl: externalUrl,
      downloads: 0,
      createdAt: new Date().toISOString()
    };

    const apps = read();
    apps.unshift(item);
    write(apps);
    res.json(item);
  }
);

// GET is required because the download button opens this address directly.
app.get('/api/apps/:id/download', (req, res) => {
  const apps = read();
  const a = apps.find(x => x.id === req.params.id);

  if (!a || (!a.apk && !a.downloadUrl)) {
    return res.status(404).json({ error: 'Download not found' });
  }

  a.downloads = (a.downloads || 0) + 1;
  write(apps);

  if (a.downloadUrl) return res.redirect(a.downloadUrl);
  return res.redirect(a.apk);
});

app.delete('/api/apps/:id', auth, (req, res) => {
  const apps = read();
  const a = apps.find(x => x.id === req.params.id);

  if (!a) return res.sendStatus(404);

  for (const f of [a.apk, a.icon]) {
    if (f && f.startsWith('/uploads/')) {
      const p = path.join(__dirname, f);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  }

  write(apps.filter(x => x.id !== req.params.id));
  res.json({ ok: true });
});

app.use('/uploads', express.static(UP));

app.listen(PORT, () => console.log('Appora on port ' + PORT));
