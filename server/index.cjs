'use strict';
/**
 * Axionis Builder Console — Express API Server
 *
 * Port: 3001 (Vite dev server runs on 5173)
 *
 * Routes:
 *   POST /api/namespace/encode   — encode namespace
 *   GET  /api/namespace/random   — random namespace
 *   POST /api/namespace/decode   — decode namespace hex
 *   POST /api/blob/submit        — submit blob (demo or live)
 *   POST /api/config/generate    — generate DA config
 *
 * Environment variables:
 *   PORT               — override default 3001
 *   DEMO_MODE          — 'false' to enable live Celestia node calls (default: true)
 *   CELESTIA_AUTH_TOKEN — JWT auth token for the Celestia light node
 *   CORS_ORIGIN        — override allowed origin (default: localhost:5173)
 */

const express = require('express');
const cors = require('cors');

const namespaceRoutes = require('./routes/namespace.cjs');
const blobRoutes = require('./routes/blob.cjs');
const configRoutes = require('./routes/config.cjs');
const rollupsRoutes = require('./routes/rollups.cjs');
const pricesRoutes = require('./routes/prices.cjs');

const PORT = process.env.PORT || 3001;
const DEMO_MODE = process.env.DEMO_MODE !== 'false';
const app = express();

// ── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({
  origin: [
    process.env.CORS_ORIGIN || 'http://localhost:5173',
    'http://localhost:4173', // Vite preview
    /^http:\/\/localhost:\d+$/,
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '2mb' }));

// ── Request logging ──────────────────────────────────────────────────────────

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ── Routes ───────────────────────────────────────────────────────────────────

// Health check (legacy path kept for compatibility)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Health check (new canonical path)
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'Axionis Builder Console API',
    version: '1.0.0',
    demoMode: DEMO_MODE,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/namespace', namespaceRoutes);
app.use('/api/blob', blobRoutes);
app.use('/api/config', configRoutes);
app.use('/api/rollups', rollupsRoutes);
app.use('/api/prices', pricesRoutes);

// ── 404 handler ──────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ error: `No route matched ${req.method} ${req.path}` });
});

// ── Error handler ─────────────────────────────────────────────────────────────

app.use((err, _req, res, _next) => {
  console.error('[error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\nAxionis Builder Console API`);
  console.log(`  Listening on  : http://localhost:${PORT}`);
  console.log(`  Demo mode     : ${DEMO_MODE}`);
  console.log(`  Endpoints:`);
  console.log(`    POST /api/namespace/encode`);
  console.log(`    GET  /api/namespace/random`);
  console.log(`    POST /api/namespace/decode`);
  console.log(`    POST /api/blob/submit`);
  console.log(`    POST /api/config/generate`);
  console.log(`    GET  /api/rollups/namespaces`);
  console.log(`    GET  /api/rollups/head`);
  console.log(`    GET  /api/rollups/blocks/top`);
  console.log(`    GET  /api/rollups/stats`);
  console.log(`    GET  /api/health\n`);
});
