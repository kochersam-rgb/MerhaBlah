// MerhaBlah Language Registry (16-Sprachen-Architektur)
// Läuft sowohl auf GitHub Pages als auch lokal per Doppelklick (file://)
window.MERHABLAH_REGISTRY = {
  version: "14.3",
  languages: [
    // --- 6 aktive Kernsprachen ---
    { code: "de",  label: "Deutsch",                  native: "Deutsch",                   dir: "ltr", mm: "de", lt: "de", speech: "de-DE", status: "ready",   geminiName: "Deutsch" },
    { code: "tr",  label: "Türkisch",                 native: "Türkçe",                    dir: "ltr", mm: "tr", lt: "tr", speech: "tr-TR", status: "ready",   geminiName: "Türkisch" },
    { code: "fr",  label: "Französisch",              native: "Français",                  dir: "ltr", mm: "fr", lt: "fr", speech: "fr-FR", status: "ready",   geminiName: "Französisch" },
    { code: "en",  label: "Englisch",                 native: "English",                   dir: "ltr", mm: "en", lt: "en", speech: "en-US", status: "ready",   geminiName: "Englisch" },
    { code: "ku",  label: "Kurdisch (Kurmancî)",      native: "Kurdî (Kurmancî)",          dir: "ltr", mm: "ku", lt: "ku", speech: "ku",    status: "ready",   geminiName: "Kurdisch (Kurmancî)" },
    { code: "ary", label: "Marokkanisch (Darija)",    native: "العربية المغربية (Darija)", dir: "rtl", mm: "ar", lt: "ar", speech: "ar-MA", status: "ready",   geminiName: "Marokkanisches Arabisch (Darija, authentisch wie in Marokko gesprochen)" },
    // --- 10 geplante Erweiterungssprachen (modular nachladbar über langs/<code>.js) ---
    { code: "it",  label: "Italienisch",              native: "Italiano",                  dir: "ltr", mm: "it", lt: "it", speech: "it-IT", status: "planned", geminiName: "Italienisch" },
    { code: "es",  label: "Spanisch",                 native: "Español",                   dir: "ltr", mm: "es", lt: "es", speech: "es-ES", status: "planned", geminiName: "Spanisch" },
    { code: "pt",  label: "Portugiesisch",            native: "Português",                 dir: "ltr", mm: "pt", lt: "pt", speech: "pt-PT", status: "planned", geminiName: "Portugiesisch" },
    { code: "sq",  label: "Albanisch",                native: "Shqip",                     dir: "ltr", mm: "sq", lt: "sq", speech: "sq-AL", status: "planned", geminiName: "Albanisch" },
    { code: "bks", label: "Bosnisch/Kroatisch/Serb.", native: "Bosanski / Hrvatski / Srpski", dir: "ltr", mm: "hr", lt: "hr", speech: "hr-HR", status: "planned", geminiName: "Bosnisch/Kroatisch/Serbisch (lateinische Schrift)" },
    { code: "pl",  label: "Polnisch",                 native: "Polski",                    dir: "ltr", mm: "pl", lt: "pl", speech: "pl-PL", status: "planned", geminiName: "Polnisch" },
    { code: "ta",  label: "Tamil",                    native: "தமிழ்",                      dir: "ltr", mm: "ta", lt: "ta", speech: "ta-IN", status: "planned", geminiName: "Tamil" },
    { code: "ti",  label: "Tigrinya",                 native: "ትግርኛ",                      dir: "ltr", mm: "ti", lt: "ti", speech: "ti-ER", status: "planned", geminiName: "Tigrinya" },
    { code: "uk",  label: "Ukrainisch",               native: "Українська",                dir: "ltr", mm: "uk", lt: "uk", speech: "uk-UA", status: "planned", geminiName: "Ukrainisch" },
    { code: "ru",  label: "Russisch",                 native: "Русский",                   dir: "ltr", mm: "ru", lt: "ru", speech: "ru-RU", status: "planned", geminiName: "Russisch" }
  ]
};
window.MERHABLAH_LANGS = window.MERHABLAH_LANGS || {};
