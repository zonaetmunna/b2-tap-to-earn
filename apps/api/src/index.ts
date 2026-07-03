import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDb } from './infra/db.js';
import { connectRedis } from './infra/redis.js';
import { startBot } from './modules/bot/bot.js';
import { startReengagementJob } from './modules/notifications/notifications.service.js';

async function main(): Promise<void> {
  await connectDb();
  await connectRedis();
  await startBot();
  startReengagementJob();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`🚀 API on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
