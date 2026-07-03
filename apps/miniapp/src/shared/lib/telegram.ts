export interface TgWebApp {
  initData: string;
  initDataUnsafe: {
    user?: {
      id: number;
      username?: string;
      first_name?: string;
      last_name?: string;
      photo_url?: string;
    };
    start_param?: string;
  };
  colorScheme: 'light' | 'dark';
  themeParams: Record<string, string>;
  ready: () => void;
  expand: () => void;
  onEvent?: (event: string, handler: () => void) => void;
  offEvent?: (event: string, handler: () => void) => void;
  openInvoice?: (url: string, callback?: (status: string) => void) => void;
  HapticFeedback?: {
    impactOccurred: (style: string) => void;
    notificationOccurred: (type: string) => void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

export const tg: TgWebApp | undefined =
  typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

export function initTelegram(): void {
  try {
    tg?.ready();
    tg?.expand();
  } catch {
    /* not running inside Telegram */
  }
}

export function getInitData(): string | null {
  return tg?.initData && tg.initData.length > 0 ? tg.initData : null;
}

export function getStartParam(): string | undefined {
  if (tg?.initDataUnsafe?.start_param) return tg.initDataUnsafe.start_param;
  const p = new URLSearchParams(window.location.search);
  return p.get('startapp') ?? p.get('ref') ?? undefined;
}

export function haptic(style: 'light' | 'medium' | 'heavy' = 'light'): void {
  try {
    tg?.HapticFeedback?.impactOccurred(style);
  } catch {
    /* ignore */
  }
}

export function isDark(): boolean {
  return tg?.colorScheme === 'dark';
}

/** Stable dev identity so the app runs in a normal browser (outside Telegram). */
export function getDevUser(): { id: number; username: string; first_name: string } {
  const KEY = 'tap_dev_uid';
  let id = Number(localStorage.getItem(KEY));
  if (!id) {
    id = 900_000_000 + Math.floor(Math.random() * 90_000_000);
    localStorage.setItem(KEY, String(id));
  }
  return { id, username: 'devplayer', first_name: 'Dev' };
}
