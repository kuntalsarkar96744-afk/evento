const express = require('express');
const mongoose = require('mongoose');
const { PORT, MONGODB_URL } = require('./config/env');
const connectDB = require('./connection/connectdb');
const { securityHeaders, corsMiddleware, sanitizeRequest } = require('./middleware/security');
const routes = require('./routes/route');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(sanitizeRequest);

app.get('/', (_req, res) => {
  res.status(200).json({
    service: 'Evento API',
    status: 'ok',
    dbConnected: mongoose.connection.readyState === 1,
  });
});

app.get('/api/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? 'healthy' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/', routes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request payload.' });
  }
  console.error('[server error]', err);
  return res.status(err.statusCode || 500).json({
    error: err.message || 'Internal server error',
  });
});

const start = async () => {
  try {
    await connectDB(MONGODB_URL);
    console.log('[db] Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`[server] Running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[startup] Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
