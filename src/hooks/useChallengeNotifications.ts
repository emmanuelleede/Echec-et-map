import { useCallback, useEffect, useState } from 'react';

const NOTIF_PREF_KEY = 'echec_et_map_notif_enabled_v1';

export type NotifSupportState = 'unsupported' | NotificationPermission;

export function useChallengeNotifications() {
  const isSupported =
    typeof window !== 'undefined' && 'Notification' in window;

  const [permission, setPermission] = useState<NotifSupportState>(() =>
    isSupported ? Notification.permission : 'unsupported'
  );

  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem(NOTIF_PREF_KEY);
    return saved === null ? true : saved === 'true';
  });

  useEffect(() => {
    if (isSupported) {
      setPermission(Notification.permission);
    }
  }, [isSupported]);

  const requestEnable = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;
    let perm = Notification.permission;
    if (perm === 'default') {
      perm = await Notification.requestPermission();
    }
    setPermission(perm);
    if (perm === 'granted') {
      setEnabled(true);
      window.localStorage.setItem(NOTIF_PREF_KEY, 'true');
      return true;
    }
    return false;
  }, [isSupported]);

  const toggleEnabled = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;
    if (Notification.permission !== 'granted') {
      return requestEnable();
    }
    const next = !enabled;
    setEnabled(next);
    window.localStorage.setItem(NOTIF_PREF_KEY, String(next));
    return next;
  }, [isSupported, enabled, requestEnable]);

  const notify = useCallback(
    async (title: string, body: string, tag?: string) => {
      if (!isSupported || !enabled || Notification.permission !== 'granted') {
        return;
      }
      const options: NotificationOptions = {
        body,
        icon: './pwa-192x192.png',
        badge: './pwa-192x192.png',
        tag,
      };
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.showNotification(title, options);
            return;
          }
        }
        new Notification(title, options);
      } catch {
        // Ignore if browser blocks background notification in current context
      }
    },
    [isSupported, enabled]
  );

  return {
    isSupported,
    permission,
    isActive: isSupported && permission === 'granted' && enabled,
    requestEnable,
    toggleEnabled,
    notify,
  };
}
