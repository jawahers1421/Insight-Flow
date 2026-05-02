import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ar from "./locales/ar.json";

const savedLang = localStorage.getItem("datapath-lang") || "en";

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: savedLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lang) => {
  localStorage.setItem("datapath-lang", lang);
  const html = document.documentElement;
  html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
  html.setAttribute("lang", lang);
});

// Apply on init
const html = document.documentElement;
html.setAttribute("dir", savedLang === "ar" ? "rtl" : "ltr");
html.setAttribute("lang", savedLang);

export default i18n;
