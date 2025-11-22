require('dotenv').config();
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const cors = require('cors');
const db = require('./config/db');

const app = express();
const server = http.createServer(app); // Create an HTTP server from the Express app

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// --- WebSocket Server Setup ---
const wss = new WebSocketServer({ server }); // Attach WebSocket server to the HTTP server

// In-memory map to store connections: { userId: WebSocket }
const clients = new Map();

wss.on('connection', (ws) => {
  console.log('Client connected to WebSocket');

  // Handle messages from clients
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      // When a client connects, it should send a 'register' message with its userId
      if (data.type === 'register' && data.userId) {
        const userId = data.userId.toString();
        clients.set(userId, ws);
        console.log(`Client registered with userId: ${userId}`);
        ws.userId = userId; // Associate userId with the connection
      }
    } catch (e) {
      console.error('Failed to parse WebSocket message:', e);
    }
  });

  ws.on('close', () => {
    // If the connection had an associated userId, remove it from the map
    if (ws.userId) {
      clients.delete(ws.userId);
      console.log(`Client disconnected: ${ws.userId}`);
    } else {
      console.log('An unregistered client disconnected');
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// Make the WebSocket server and clients map accessible to our controllers
app.set('wss', wss);
app.set('clients', clients);

// --- API Routes ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/me', require('./routes/me'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/assignments', require('./routes/assignments'));
app.use('/api/attendances', require('./routes/attendances'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/leaves', require('./routes/leaves'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/emergency', require('./routes/emergency'));


// Simple error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

const PORT = process.env.API_PORT || 3001;

// Use server.listen instead of app.listen
server.listen(PORT, () => {
  console.log(`Server with WebSocket support running on port ${PORT}`);
});
