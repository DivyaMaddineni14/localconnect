import { createApp } from './app';
import { closePool } from './db';
import { env } from './env';
import { createTables } from './services/catlogdb';

async function start(): Promise<void> {
  await createTables();

  const app = createApp();
  const server = app.listen(env.port, env.host, () => {
    console.log(`[api] LocalConnect API listening on http://${env.host}:${env.port}`);
  });

  async function shutdown(signal: string): Promise<void> {
    console.log(`[api] ${signal} received, shutting down...`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  }

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

start().catch(async (error) => {
  console.error('[api] failed to start', error);
  await closePool().catch(() => undefined);
  process.exit(1);
});
