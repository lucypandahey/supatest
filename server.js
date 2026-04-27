import cors from 'cors';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8787);
const adminKey = process.env.ADMIN_KEY || 'change-me';
const dataDir = join(__dirname, 'data');
const dbPath = join(dataDir, 'connections.json');

if (!existsSync(dataDir)) mkdirSync(dataDir);
if (!existsSync(dbPath)) writeFileSync(dbPath, '[]\n', 'utf8');

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '128kb' }));

function readEvents() {
  try {
    return JSON.parse(readFileSync(dbPath, 'utf8'));
  } catch {
    return [];
  }
}

function writeEvents(events) {
  writeFileSync(dbPath, `${JSON.stringify(events, null, 2)}\n`, 'utf8');
}

function clean(value, max = 180) {
  return String(value || '').slice(0, max);
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/connections', (req, res) => {
  const event = {
    id: randomUUID(),
    address: clean(req.body.address, 64),
    chainId: clean(req.body.chainId, 24),
    chains: Array.isArray(req.body.chains) ? req.body.chains.map((item) => clean(item, 48)).slice(0, 12) : [],
    action: clean(req.body.action, 48),
    status: clean(req.body.status, 48),
    txHash: clean(req.body.txHash, 80),
    authorization: req.body.authorization ? JSON.stringify(req.body.authorization).slice(0, 2000) : '',
    userAgent: clean(req.get('user-agent'), 240),
    ip: clean(req.ip || req.socket.remoteAddress, 64),
    createdAt: new Date().toISOString()
  };

  const events = readEvents();
  events.unshift(event);
  writeEvents(events.slice(0, 500));
  res.status(201).json({ ok: true, event });
});

app.get('/api/admin/connections', (req, res) => {
  if ((req.get('x-admin-key') || req.query.key) !== adminKey) {
    res.status(401).json({ ok: false, error: 'Unauthorized' });
    return;
  }
  res.json({ ok: true, events: readEvents() });
});

app.listen(port, () => {
  console.log(`API listening on http://127.0.0.1:${port}`);
});
