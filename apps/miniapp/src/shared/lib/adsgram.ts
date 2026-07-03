interface AdController {
  show: () => Promise<void>;
}

declare global {
  interface Window {
    Adsgram?: { init: (opts: { blockId: string }) => AdController };
  }
}

const BLOCK_ID = import.meta.env.VITE_ADSGRAM_BLOCK_ID as string | undefined;
let controller: AdController | null = null;

/** Show a rewarded ad; resolves when the user finishes it. Falls back to a
 *  short simulated delay in dev / outside Telegram (no block id, no SDK). */
export async function showRewardedAd(): Promise<void> {
  if (!BLOCK_ID || !window.Adsgram) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return;
  }
  if (!controller) controller = window.Adsgram.init({ blockId: BLOCK_ID });
  await controller.show();
}
