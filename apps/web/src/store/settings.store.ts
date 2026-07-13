import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../i18n';

interface SettingsState {
  language: 'ru' | 'en';
  setLanguage: (lang: 'ru' | 'en') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'ru',
      setLanguage: (lang) => {
        i18n.changeLanguage(lang);
        set({ language: lang });
      },
    }),
    {
      name: 'settings',
      onRehydrateStorage: () => (state) => {
        if (state?.language) {
          i18n.changeLanguage(state.language);
        }
      },
    }
  )
);
