require('dotenv').config();
const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const { registerSocketHandlers } = require('./sockets/socketHandler');
const { getRoom, roomExists, getStats } = require('./controllers/roomController');
const { requestLogger } = require('./middleware/logger');

const PORT = process.env.PORT || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// ─── App setup ────────────────────────────────────────────────────────────────
const app = express();
const httpServer = createServer(app);

// ─── Socket.io ────────────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 10000,
  pingInterval: 5000,
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());
app.use(requestLogger);

// ─── REST Routes ─────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: Date.now() }));
app.get('/api/stats', getStats);
app.get('/api/rooms/:id', getRoom);
app.get('/api/rooms/:id/exists', roomExists);

// ─── Socket connections ───────────────────────────────────────────────────────
io.on('connection', (socket) => {
  registerSocketHandlers(socket, io);
});

// ─── Start ────────────────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket ready`);
  console.log(`🌐 Accepting connections from: ${CLIENT_ORIGIN}\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  httpServer.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});
