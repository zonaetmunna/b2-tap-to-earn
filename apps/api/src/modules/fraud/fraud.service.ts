import { User, type UserDoc } from '../user/user.model.js';

const MAX_ACCOUNTS_PER_IP_24H = 5;

/** Loopback / private IPs only show up in local dev — skip IP checks for them so
 *  referral testing still works. In production (trust proxy on) req.ip is public. */
function isLocalIp(ip?: string): boolean {
  if (!ip) return true;
  return (
    ip === '::1' ||
    ip.startsWith('127.') ||
    ip.startsWith('::ffff:127.') ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('172.')
  );
}

export interface ReferralVerdict {
  grant: boolean;
  reason?: string;
}

/** Decide whether a referral bonus is legitimate (anti multi-account / self-referral). */
export async function evaluateReferral(
  referrer: UserDoc,
  ip: string | undefined,
): Promise<ReferralVerdict> {
  if (isLocalIp(ip)) return { grant: true };

  // Same IP as the referrer → almost certainly a self-referral.
  if (referrer.signupIp && referrer.signupIp === ip) {
    return { grant: false, reason: 'same-ip-as-referrer' };
  }

  // Too many signups from this IP recently → farm.
  const dayAgo = new Date(Date.now() - 86_400_000);
  const count = await User.countDocuments({ signupIp: ip, createdAt: { $gte: dayAgo } });
  if (count > MAX_ACCOUNTS_PER_IP_24H) {
    return { grant: false, reason: 'ip-velocity' };
  }

  return { grant: true };
}

/** Flag a user for admin review (idempotent per reason). */
export function flagUser(user: UserDoc, reason: string): void {
  user.flagged = true;
  user.flagReasons = [...new Set([...(user.flagReasons ?? []), reason])];
}
