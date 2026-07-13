import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotificationStore } from '../../store/notification.store';
import { playNotificationSound } from '../../utils/sounds';

export default function NotificationSettings() {
  const { t } = useTranslation();
  const permission = useNotificationStore((state) => state.permission);
  const soundEnabled = useNotificationStore((state) => state.soundEnabled);
  const desktopEnabled = useNotificationStore((state) => state.desktopEnabled);
  const requestPermission = useNotificationStore((state) => state.requestPermission);
  const setSoundEnabled = useNotificationStore((state) => state.setSoundEnabled);
  const setDesktopEnabled = useNotificationStore((state) => state.setDesktopEnabled);

  useEffect(() => {
    if (typeof Notification !== 'undefined') {
      useNotificationStore.setState({ permission: Notification.permission });
    }
  }, []);

  const handleRequestPermission = async () => {
    await requestPermission();
    if (Notification.permission === 'granted') {
      playNotificationSound();
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{t('notifications.title')}</h3>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('notifications.desktop')}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('notifications.desktopDesc')}</p>
        </div>
        {permission === 'granted' ? (
          <button
            onClick={() => setDesktopEnabled(!desktopEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              desktopEnabled ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              desktopEnabled ? 'translate-x-6' : 'translate-x-1'
            }`} />
          </button>
        ) : (
          <button
            onClick={handleRequestPermission}
            className="px-3 py-1 text-sm bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            {t('notifications.enable')}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('notifications.sound')}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('notifications.soundDesc')}</p>
        </div>
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            soundEnabled ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            soundEnabled ? 'translate-x-6' : 'translate-x-1'
          }`} />
        </button>
      </div>

      <button
        onClick={playNotificationSound}
        className="w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
      >
        {t('notifications.testSound')}
      </button>
    </div>
  );
}
