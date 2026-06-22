import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

type Language = "FR" | "AR" | "EN";

interface SettingsContextType {
  darkMode: boolean;
  notifications: boolean;
  language: Language;

  toggleDarkMode: () => void;
  toggleNotifications: () => void;
  setLanguage: (lang: Language) => void;
}

const SettingsContext =
  createContext<SettingsContextType | null>(null);

export const SettingsProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [darkMode, setDarkMode] = useState(true);

  const [notifications, setNotifications] =
    useState(true);

  const [language, setLanguageState] =
    useState<Language>(() => {
      const saved = localStorage.getItem("language");
      return (saved as Language) || "EN";
    });

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const toggleNotifications = () => {
    setNotifications((prev) => !prev);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    // Set document direction based on language
    if (language === "AR") {
      document.documentElement.dir = "rtl";
      document.documentElement.lang = "ar";
    } else if (language === "EN") {
      document.documentElement.dir = "ltr";
      document.documentElement.lang = "en";
    } else {
      document.documentElement.dir = "ltr";
      document.documentElement.lang = "fr";
    }
  }, [language]);

  return (
    <SettingsContext.Provider
      value={{
        darkMode,
        notifications,
        language,
        toggleDarkMode,
        toggleNotifications,
        setLanguage,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error(
      "useSettings must be used inside SettingsProvider"
    );
  }

  return context;
};