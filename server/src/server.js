import http from 'node:http';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { initSockets } from './sockets/index.js';
import { startCronJobs } from './jobs/cronJobs.js';

async function start() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);
  const io = initSockets(server, app);
  startCronJobs(io);

  server.listen(env.port, () => {
    console.log(`[server] SharePlate API + Socket.io listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
