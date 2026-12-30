import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./locales/en";
import { id } from "./locales/id";

const LANG_KEY = "turulab-lang";

function getInitialLang(): "id" | "en" {
  if (typeof window === "undefined") return "id";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "id") return saved;
  } catch {
    return "id";
  }
  return "id";
}

const initialLang = getInitialLang();

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    id: { translation: id },
  },
  lng: initialLang,
  fallbackLng: "id",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lng) => {
  const normalized = lng === "en" ? "en" : "id";
  if (typeof document !== "undefined") {
    document.documentElement.lang = normalized;
  }
  try {
    localStorage.setItem(LANG_KEY, normalized);
  } catch {
    return;
  }
});

if (typeof document !== "undefined") {
  document.documentElement.lang = initialLang;
}

export default i18n;
