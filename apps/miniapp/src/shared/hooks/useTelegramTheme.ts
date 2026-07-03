import { useEffect } from 'react';
import { tg } from '@/shared/lib/telegram';
import { applyTheme } from '@/shared/lib/theme';

/** Keep the app theme in sync with the chosen mode (system follows Telegram/OS). */
export function useTelegramTheme(): void {
  useEffect(() => {
    applyTheme();
    tg?.onEvent?.('themeChanged', applyTheme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => {
      tg?.offEvent?.('themeChanged', applyTheme);
      mq.removeEventListener('change', applyTheme);
    };
  }, []);
}
