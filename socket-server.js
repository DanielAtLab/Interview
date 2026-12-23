const net = require('net');

const PORT = 3000;
const HOST = '127.0.0.1';

// Map of connected clients: key = "address:port", value = socket
const clients = new Map();

const server = net.createServer((socket) => {
  const clientId = `${socket.remoteAddress}:${socket.remotePort}`;
  console.log(`[${new Date().toISOString()}] Client connected: ${clientId}`);

  // Register the client
  clients.set(clientId, socket);

  // Send a welcome message
  socket.write(`Welcome to the Node.js Socket Server! Your ID is ${clientId}\n`);

  // Handle incoming data from this client
  socket.on('data', (data) => {
    const message = data.toString().trim();
    if (!message) return;

    console.log(`[${clientId}] ${message}`);

    // Broadcast to all other connected clients
    broadcast(message, clientId);
  });

  // Handle client disconnection
  socket.on('end', () => {
    console.log(`[${new Date().toISOString()}] Client disconnected: ${clientId}`);
    clients.delete(clientId);
  });

  // Handle socket errors
  socket.on('error', (err) => {
    console.error(`[${clientId}] Socket error:`, err.message);
    clients.delete(clientId);
  });
});

/**
 * Send a message to all connected clients except the sender
 * @param {string} message
 * @param {string} senderId
 */
function broadcast(message, senderId) {
  const broadcastMsg = `[${senderId}] ${message}\n`;
  for (const [id, client] of clients) {
    if (id !== senderId && client.writable) {
      client.write(broadcastMsg);
    }
  }
}

// Start the server
server.listen(PORT, HOST, () => {
  console.log(`TCP Socket Server listening on ${HOST}:${PORT}`);
});

// Graceful shutdown on Ctrl+C
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  for (const [id, client] of clients) {
    if (client.writable) {
      client.end('Server is shutting down\n');
    }
  }
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
