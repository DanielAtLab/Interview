//git repo
const net = require('net');
const readline = require('readline');

const PORT = 3000;
const HOST = '127.0.0.1';

const client = net.createConnection({ host: HOST, port: PORT }, () => {
  console.log(`Connected to ${HOST}:${PORT}`);
  console.log('Type messages and press Enter to send. Type "quit" to exit.\n');
});

// Display data received from the server
client.on('data', (data) => {
  process.stdout.write(data.toString());
});

// Handle server disconnect
client.on('end', () => {
  console.log('\nDisconnected from server');
  process.exit(0);
});

// Handle connection errors
client.on('error', (err) => {
  console.error('Connection error:', err.message);
  process.exit(1);
});

// Read user input from stdin and send to server
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.on('line', (input) => {
  const trimmed = input.trim();
  if (trimmed.toLowerCase() === 'quit') {
    client.end();
    rl.close();
    return;
  }
  if (trimmed) {
    client.write(`${trimmed}\n`);
  }
});
