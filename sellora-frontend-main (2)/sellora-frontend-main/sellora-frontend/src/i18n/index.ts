import { useSettings } from "../context/SettingsContext";
import { translations, type TranslationKey } from "../translations";

export const useTranslation = () => {
  const { language } = useSettings();

  const t = (key: TranslationKey): string => {
    return translations[language]?.[key] ?? translations.FR[key] ?? key;
  };

  return { t, language };
};

export default useTranslation;
