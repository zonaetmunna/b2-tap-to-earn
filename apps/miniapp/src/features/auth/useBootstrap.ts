import { useEffect, useState } from 'react';
import { api, setToken } from '@/shared/api/client';
import { getDevUser, getInitData, getStartParam, initTelegram } from '@/shared/lib/telegram';
import { useGame } from '@/shared/store/game.store';

export type BootStatus = 'loading' | 'ready' | 'error';

export function useBootstrap(): BootStatus {
  const setState = useGame((s) => s.setState);
  const setOffline = useGame((s) => s.setOffline);
  const [status, setStatus] = useState<BootStatus>('loading');

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        initTelegram();
        const initData = getInitData();
        const startParam = getStartParam();
        const res = initData
          ? await api.authTelegram({ initData, startParam })
          : await api.authTelegram({ devUser: getDevUser(), startParam });
        if (!alive) return;
        setToken(res.token);
        setState(res.state);
        setOffline(res.offlineEarned ?? 0);
        setStatus('ready');
      } catch (err) {
        console.error('Bootstrap failed:', err);
        if (alive) setStatus('error');
      }
    })();
    return () => {
      alive = false;
    };
  }, [setState, setOffline]);

  return status;
}
