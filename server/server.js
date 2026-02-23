import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Where to persist config (mounted volume in Docker)
const DATA_DIR = process.env.DATA_DIR || (fs.existsSync('/data') || process.platform === 'win32' ? '/data' : path.join(__dirname, '../data'));
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');

app.use(express.json({ limit: '5mb' })); // Increased limit for base64 icons

// Ensure data dir exists
try {
  fs.mkdirSync(DATA_DIR, { recursive: true });
} catch (e) {
  console.error(`Warning: Could not create DATA_DIR at ${DATA_DIR}. Persistence might fail.`, e);
}

// Initialize config.json if not present
function readConfig() {
  const initial = {
    defaultUrl: null,
    websites: [
      { name: 'Jellyfin', url: 'https://jellyfin.wonderaliceserver.uk', icon: 'https://cdn.worldvectorlogo.com/logos/jellyfin.svg' },
      { name: 'Nextcloud', url: 'https://nextcloud.wonderaliceserver.uk', icon: 'https://cdn.worldvectorlogo.com/logos/nextcloud-1.svg' },
      { name: 'Radarr', url: 'https://radarr.wonderaliceserver.uk', icon: 'https://cdn.worldvectorlogo.com/logos/radarr.svg' }
    ]
  };

  try {
    if (!fs.existsSync(CONFIG_PATH)) {
      console.log('Config file missing, creating default at:', CONFIG_PATH);
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to read config.json:', e);
    return initial; // Return initial instead of empty if reading fails
  }
}

function writeConfig(cfg) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
    return true;
  } catch (e) {
    console.error('Failed to write config.json:', e);
    return false;
  }
}

// API endpoints
app.get('/api/config', (req, res) => {
  const cfg = readConfig();
  res.json(cfg);
});

app.put('/api/config', (req, res) => {
  const { websites, defaultUrl } = req.body || {};
  if (!Array.isArray(websites)) {
    return res.status(400).json({ error: 'Invalid payload: websites must be an array' });
  }
  const cfg = { websites, defaultUrl: defaultUrl || null };
  const ok = writeConfig(cfg);
  if (!ok) return res.status(500).json({ error: 'Failed to persist config' });
  res.json({ ok: true });
});

// Serve static built app
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Dashboard server listening on http://0.0.0.0:${PORT}`);
  console.log(`Config path: ${CONFIG_PATH}`);
});
