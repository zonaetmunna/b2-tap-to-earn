import { bot } from './bot.js';
import { User } from '../user/user.model.js';

/** Send a message to every non-banned player via the bot.
 *  If the bot is disabled (no BOT_TOKEN), returns the intended recipient count. */
export async function broadcast(message: string): Promise<number> {
  if (!message.trim()) return 0;
  const users = await User.find({ isBanned: false }).select('telegramId').lean();
  if (!bot) return users.length;

  let sent = 0;
  for (const u of users) {
    try {
      await bot.api.sendMessage(u.telegramId, message);
      sent++;
    } catch {
      /* user blocked the bot, etc. — skip */
    }
  }
  return sent;
}
