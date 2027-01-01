// =========================================================================
// MERHABLAH v14.32 — js/app-core.js
// Grundzustand (AppState/settings), 16-Sprachen-UI, Datenschutz-Schalter,
// Navigation, Einstellungen, Backup/Import, Kontakt-Alias & Audio/Web Speech
// =========================================================================

 const LANG_META = (() => {
 const reg = window.MERHABLAH_REGISTRY?.languages || [];
 if (reg.length) {
 const out = {};
 reg.forEach((l) => {
 out[l.code] = {
 name: l.native || l.label || l.code,
 label: l.label || l.native || l.code,
 dir: l.dir || "ltr",
 mm: l.mm || l.code,
 lt: l.lt || l.code,
 speech: l.speech || l.code,
 geminiName: l.geminiName || l.label || l.code
 };
 });
 return out;
 }
 return {
 de: { name: "Deutsch", label: "Deutsch", dir: "ltr", mm: "de", lt: "de", speech: "de-DE", geminiName: "Deutsch" },
 tr: { name: "Türkçe", label: "Türkisch", dir: "ltr", mm: "tr", lt: "tr", speech: "tr-TR", geminiName: "Türkisch" },
 fr: { name: "Français", label: "Französisch", dir: "ltr", mm: "fr", lt: "fr", speech: "fr-FR", geminiName: "Französisch" },
 en: { name: "English", label: "Englisch", dir: "ltr", mm: "en", lt: "en", speech: "en-US", geminiName: "Englisch" },
 ku: { name: "Kurdî (Kurmancî)", label: "Kurdisch (Kurmancî)", dir: "ltr", mm: "ku", lt: "ku", speech: "ku", geminiName: "Kurdisch (Kurmancî)" },
 ar: { name: "العربية الفصحى (Standard)", label: "Hocharabisch (Standard)", dir: "rtl", mm: "ar", lt: "ar", speech: "ar-SA", geminiName: "Hocharabisch / Modernes Standardarabisch (MSA / Fusha)" },
 ary: { name: "العربية المغربية (Darija)", label: "Marokkanisch (Darija)", dir: "rtl", mm: "ar", lt: "ar", speech: "ar-MA", geminiName: "Marokkanisches Arabisch (Darija, authentisch wie in Marokko gesprochen)" },
 it: { name: "Italiano", label: "Italienisch", dir: "ltr", mm: "it", lt: "it", speech: "it-IT", geminiName: "Italienisch" },
 es: { name: "Español", label: "Spanisch", dir: "ltr", mm: "es", lt: "es", speech: "es-ES", geminiName: "Spanisch" },
 pt: { name: "Português", label: "Portugiesisch", dir: "ltr", mm: "pt", lt: "pt", speech: "pt-PT", geminiName: "Portugiesisch" },
 sq: { name: "Shqip", label: "Albanisch", dir: "ltr", mm: "sq", lt: "sq", speech: "sq-AL", geminiName: "Albanisch" },
 bks: { name: "Bosanski / Hrvatski / Srpski", label: "Bosnisch/Kroatisch/Serb.", dir: "ltr", mm: "hr", lt: "hr", speech: "hr-HR", geminiName: "Bosnisch/Kroatisch/Serbisch (lateinische Schrift)" },
 pl: { name: "Polski", label: "Polnisch", dir: "ltr", mm: "pl", lt: "pl", speech: "pl-PL", geminiName: "Polnisch" },
 ta: { name: "தமிழ்", label: "Tamil", dir: "ltr", mm: "ta", lt: "ta", speech: "ta-IN", geminiName: "Tamil" },
 ti: { name: "ትግርኛ", label: "Tigrinya", dir: "ltr", mm: "ti", lt: "ti", speech: "ti-ER", geminiName: "Tigrinya" },
 uk: { name: "Українська", label: "Ukrainisch", dir: "ltr", mm: "uk", lt: "uk", speech: "uk-UA", geminiName: "Ukrainisch" },
 ru: { name: "Русский", label: "Russisch", dir: "ltr", mm: "ru", lt: "ru", speech: "ru-RU", geminiName: "Russisch" }
 };
 })();

 const UI_I18N = {
 de: {
 badgeLangs: "6 Sprachen",
 navHome: "Start",
 navTranslate: "Übersetzer",
 navTandem: "180° Tandem",
 navGuidelines: "Guidelines",
 nativePrompt: "Deine Muttersprache (App-Sprache):",
 badgeReady: "⚡ Plug & Play · Sofort bereit",
 badgeGemini: "✨ Smart-Modus: Gemini API aktiv",
 heroTitle: "Sprachen verbinden mit <span>MerhaBlah</span>",
 heroSub: "Dein kostenloser Begleiter für 17 Sprachen – einfach öffnen, offline nutzen, im Tandem reden oder gemeinsam in der Gruppe.",
 btnStartTranslate: "✨ Jetzt übersetzen",
 btnStartTandem: "🔄 180° Tandem öffnen",
 btnOptions: "⚙️ API & Optionen",
 card1Title: "🚀 Ohne Hürden starten",
 card1Text: "Funktioniert direkt nach dem Öffnen ohne Anmeldung oder API-Key für alle 6 Sprachen inkl. Kurmancî & Marokkanisch-Darija.",
 card2Title: "🔄 180° Gesprächs-Modus",
 card2Text: "Handy auf den Tisch legen: Die obere Hälfte dreht sich um 180° zu deinem Gegenüber – mit Gemini-Key sogar mit 3 smarten Antwortvorschlägen.",
 card3Title: "⭐ Deine Offline-Merkliste",
 card3Text: "Wichtige Sätze und Aussprache-Hilfen lassen sich mit einem Klick speichern und bleiben auch ohne Netz griffbereit.",
 inputHint: "Eingabe (Enter = Übersetzen, Shift+Enter = Neue Zeile)",
 inputPlaceholder: "Schreib etwas auf Deutsch, Türkisch, Kurdisch oder Darija…",
 btnClear: "Leeren",
 statusReady: "Bereit.",
 statusTranslating: "Übersetze…",
 statusDone: "Fertig.",
 statusCopied: "📋 In Zwischenablage kopiert.",
 statusSaved: "⭐ Für Offline-Nutzung gespeichert.",
 btnTranslateNow: "Übersetzen ✨",
 btnCopy: "📋 Kopieren",
 btnSaveOffline: "⭐ Offline merken",
 outputPlaceholder: "Hier erscheint deine Übersetzung…",
 tandemHintText: "💡 Smart-Tipp: Tandem läuft sofort ohne Key. Mit einem Gemini API-Key in ⚙️ erhältst du zusätzlich 3 passende Antwortvorschläge pro Zug!",
 btnEnterKey: "Key eintragen",
 badgePartner: "Gegenüber (180°)",
 badgeMe: "Deine Seite",
 partnerWaiting: "Bereit für euer Gespräch…",
 meWaiting: "Tippe unten deinen Satz ein…",
 tandemInputPlaceholder: "Text eingeben + Enter…",
 btnSend: "Senden",
 meLabel: "Ich",
 partnerLabel: "Partner",
 pronunciation: "Aussprache",
 guideTitle: "Schnittstellen, Dienste & Datenschutz",
 guides: [
 "<strong>1. MyMemory (Standard-Übersetzer · Italien):</strong> Sendet Text + IP-Adresse; laut AGB werden Texte langfristig im Archiv gespeichert. Limit: ca. 5.000 Zeichen/Tag pro WLAN/Anschluss (Mobilfunk zählt separat; mit E-Mail ca. 50.000). <strong>Keine sensiblen Daten eingeben.</strong><div class=\"privacy-service-links\"><a href=\"https://mymemory.translated.net/terms-and-conditions\" target=\"_blank\" rel=\"noopener noreferrer\">MyMemory AGB &amp; Datenschutz</a><a href=\"https://translated.com/confidentiality\" target=\"_blank\" rel=\"noopener noreferrer\">Translated Datenschutz</a></div>",
 "<strong>2. Supabase (Online-Gruppenchat · EU-Server Frankfurt, US-Anbieter):</strong> Nur bei Online-Gruppenräumen aktiv. Nachrichten &amp; Traktanden werden nach <strong>24 Stunden automatisch gelöscht</strong>. Technisch werden IP-Adressen erfasst; keine Ende-zu-Ende-Verschlüsselung.<div class=\"privacy-service-links\"><a href=\"https://supabase.com/terms\" target=\"_blank\" rel=\"noopener noreferrer\">Supabase AGB</a><a href=\"https://supabase.com/privacy\" target=\"_blank\" rel=\"noopener noreferrer\">Supabase Datenschutz</a></div>",
 "<strong>3. GitHub Pages (Webseiten-Hosting · Microsoft/USA):</strong> Nur beim Online-Öffnen der Webseite (technische IP-Protokolle). Lokal als Datei auf dem Gerät komplett ohne Server.<div class=\"privacy-service-links\"><a href=\"https://docs.github.com/en/site-policy/github-terms/github-terms-of-service\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub AGB</a><a href=\"https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub Datenschutz</a></div>",
 "<strong>4. Google Gemini API &amp; LibreTranslate (optional):</strong> Nur aktiv, wenn du selbst einen Schlüssel bzw. eine eigene Server-URL in den Einstellungen einträgst (Gemini ab 18 Jahren).<div class=\"privacy-service-links\"><a href=\"https://ai.google.dev/gemini-api/terms\" target=\"_blank\" rel=\"noopener noreferrer\">Gemini API AGB</a><a href=\"https://policies.google.com/privacy\" target=\"_blank\" rel=\"noopener noreferrer\">Google Datenschutz</a><a href=\"https://portal.libretranslate.com/privacy.html\" target=\"_blank\" rel=\"noopener noreferrer\">LibreTranslate Datenschutz</a></div>",
 "<strong>5. Mikrofon-Diktat &amp; 100 % Offline-Funktionen:</strong> Beim Diktieren verarbeitet dein Browser (Google/Apple/Microsoft) das Audio — jederzeit abschaltbar. Alle 17-Sprachen-Alltagssätze, Zahlenblock, Lernkarten, Vorlesen (Geräte-Stimmen) und Tandem-Spiel funktionieren komplett offline."
 ],
 settingsTitle: "⚙️ Einstellungen",
 labelUiLang: "Muttersprache / App-Sprache",
 labelEngine: "Übersetzungs-Engine",
 optMyMemory: "MyMemory (Plug & Play · Kein Key nötig · inkl. Kurdisch & Darija)",
 optGemini: "Google Gemini API (Smart-Modus + Tandem-Antwortvorschläge)",
 optLibre: "LibreTranslate / Eigene Server-URL",
 labelMmEmail: "Optional: E-Mail für 10× höheres Tageslimit bei MyMemory",
 hintMmEmail: "Ohne E-Mail ca. 5.000 Zeichen/Tag frei (im gemeinsamen WLAN pro Router geteilt; Mobilfunk zählt separat). Mit einer eigenen, echten E-Mail-Adresse (z. B. einer separaten Zweit- oder Newsletter-Adresse) erhöht sich das Limit für dieses Gerät auf ca. 50.000 Zeichen/Tag. Wichtig: Bitte keine erfundenen Fake-Adressen eintragen — MyMemory kann ungültige Adressen blockieren und damit im schlimmsten Fall Anfragen auf dem Gerät oder im gemeinsamen Netzwerk sperren.",
 labelGmKey: "Google Gemini API-Key",
 hintGmKey: "Schaltet besonders echtes Marokkanisches Darija & 3 Antwortvorschläge im 180°-Tandem frei.",
 labelLtUrl: "LibreTranslate Endpunkt-URL",
 labelLtKey: "API-Key (optional)",
 btnResetList: "Merkliste leeren",
 btnSave: "Speichern",
 alertCleared: "Eigene Offline-Merkliste geleert."
 },
 tr: {
 badgeLangs: "6 Dil",
 navHome: "Başlangıç",
 navTranslate: "Çevirmen",
 navTandem: "180° Tandem",
 navGuidelines: "Kurallar",
 nativePrompt: "Ana dilin (Uygulama dili):",
 badgeReady: "⚡ Tak & Çalıştır · Hazır",
 badgeGemini: "✨ Akıllı Mod: Gemini API aktif",
 heroTitle: "<span>MerhaBlah</span> ile dilleri birleştir",
 heroSub: "16 dil için ücretsiz yardımcın – hemen aç, çevrimdışı kullan, Tandem veya grup sohbetinde konuş.",
 btnStartTranslate: "✨ Şimdi çevir",
 btnStartTandem: "🔄 180° Tandem aç",
 btnOptions: "⚙️ API & Seçenekler",
 card1Title: "🚀 Engelsiz başla",
 card1Text: "Kayıt veya API anahtarı olmadan açılır açılmaz 6 dilde (Kurmancî ve Fas Darija dahil) çalışır.",
 card2Title: "🔄 180° Konuşma Modu",
 card2Text: "Telefonu masaya koy: Üst ekran karşındaki kişi için 180° döner – Gemini anahtarıyla 3 akıllı cevap önerisi sunar.",
 card3Title: "⭐ Çevrimdışı Listem",
 card3Text: "Önemli cümleleri ve okunuş ipuçlarını tek tıkla kaydet, internet olmadan da kullan.",
 inputHint: "Giriş (Enter = Çevir, Shift+Enter = Yeni satır)",
 inputPlaceholder: "Türkçe, Almanca, Kürtçe veya Darija bir şeyler yaz…",
 btnClear: "Temizle",
 statusReady: "Hazır.",
 statusTranslating: "Çevriliyor…",
 statusDone: "Tamamlandı.",
 statusCopied: "📋 Panoya kopyalandı.",
 statusSaved: "⭐ Çevrimdışı kullanım için kaydedildi.",
 btnTranslateNow: "Çevir ✨",
 btnCopy: "📋 Kopyala",
 btnSaveOffline: "⭐ Çevrimdışı kaydet",
 outputPlaceholder: "Çevirin burada görünecek…",
 tandemHintText: "💡 İpucu: Tandem anahtarsız hemen çalışır. ⚙️ kısmına Gemini API anahtarı eklersen her turda 3 akıllı cevap önerisi alırsın!",
 btnEnterKey: "Anahtar gir",
 badgePartner: "Karşı taraf (180°)",
 badgeMe: "Senin tarafın",
 partnerWaiting: "Sohbete hazır…",
 meWaiting: "Aşağıya cümleni yaz…",
 tandemInputPlaceholder: "Metin yaz + Enter…",
 btnSend: "Gönder",
 meLabel: "Ben",
 partnerLabel: "Partner",
 pronunciation: "Okunuş",
 guideTitle: "API ve Kullanım Kuralları",
 guides: [
 "<strong>1. Anahtarsız Tak & Çalıştır:</strong> 6 dilde (Kurmancî ve Fas Darija dahil) anında çalışır. HTML dosyasını arkadaşlarınla doğrudan paylaşabilirsin.",
 "<strong>2. Çevrimdışı Sözlük & Liste:</strong> Sık kullanılan kalıplar (okunuşlarıyla) ve kaydettiğin cümleler (<strong>⭐ Çevrimdışı kaydet</strong>) tarayıcıda saklanır.",
 "<strong>3. Gemini API ile Akıllı Mod:</strong> ⚙️ menüsüne kendi Gemini anahtarını girersen doğal Fas Darija çevirileri ve 180° Tandem'de <strong>3 cevap önerisi</strong> açılır.",
 "<strong>4. Gizlilik:</strong> Çevrimiçi çevirilerde metin seçilen servise gönderilir. Şifre girme ve dosyayı paylaşmadan önce API anahtarını koda gömme."
 ],
 settingsTitle: "⚙️ Ayarlar",
 labelUiLang: "Ana dil / Uygulama dili",
 labelEngine: "Çeviri Motoru",
 optMyMemory: "MyMemory (Tak & Çalıştır · Anahtarsız · Kürtçe & Darija dahil)",
 optGemini: "Google Gemini API (Akıllı Mod + Tandem Cevap Önerileri)",
 optLibre: "LibreTranslate / Özel Sunucu URL",
 labelMmEmail: "İsteğe bağlı: MyMemory günlük limitini 10× artırmak için e-posta",
 hintMmEmail: "E-postasız günde ~5.000 karakter, e-posta ile ~50.000 karakter ücretsiz.",
 labelGmKey: "Google Gemini API Anahtarı",
 hintGmKey: "Doğal Fas Darija çevirisi ve 180° Tandem'de 3 cevap önerisini etkinleştirir.",
 labelLtUrl: "LibreTranslate URL",
 labelLtKey: "API Anahtarı (isteğe bağlı)",
 btnResetList: "Listeyi temizle",
 btnSave: "Kaydet",
 alertCleared: "Çevrimdışı liste temizlendi."
 },
 fr: {
 badgeLangs: "6 Langues",
 navHome: "Accueil",
 navTranslate: "Traducteur",
 navTandem: "Tandem 180°",
 navGuidelines: "Infos & API",
 nativePrompt: "Ta langue maternelle (langue de l'app) :",
 badgeReady: "⚡ Plug & Play · Prêt",
 badgeGemini: "✨ Mode Smart : API Gemini active",
 heroTitle: "Relier les langues avec <span>MerhaBlah</span>",
 heroSub: "Ton compagnon gratuit en 16 langues – ouvre, utilise hors-ligne, échange en tandem ou en groupe.",
 btnStartTranslate: "✨ Traduire maintenant",
 btnStartTandem: "🔄 Ouvrir Tandem 180°",
 btnOptions: "⚙️ API & Options",
 card1Title: "🚀 Démarrage immédiat",
 card1Text: "Fonctionne dès l'ouverture sans inscription ni clé API pour les 6 langues, dont le kurmandji et la darija marocaine.",
 card2Title: "🔄 Mode Conversation 180°",
 card2Text: "Pose le téléphone sur la table : la moitié supérieure pivote à 180° pour ton interlocuteur – avec 3 suggestions de réponses via Gemini.",
 card3Title: "⭐ Favoris hors-ligne",
 card3Text: "Enregistre tes phrases clés et leur prononciation en un clic pour les garder accessibles même sans réseau.",
 inputHint: "Saisie (Entrée = Traduire, Maj+Entrée = Nouvelle ligne)",
 inputPlaceholder: "Écris en français, darija, turc, kurde…",
 btnClear: "Effacer",
 statusReady: "Prêt.",
 statusTranslating: "Traduction…",
 statusDone: "Terminé.",
 statusCopied: "📋 Copié dans le presse-papiers.",
 statusSaved: "⭐ Enregistré hors-ligne.",
 btnTranslateNow: "Traduire ✨",
 btnCopy: "📋 Copier",
 btnSaveOffline: "⭐ Mémoriser",
 outputPlaceholder: "Ta traduction apparaîtra ici…",
 tandemHintText: "💡 Astuce : Le Tandem fonctionne sans clé. Ajoute une clé API Gemini dans ⚙️ pour obtenir 3 suggestions de réponses à chaque tour !",
 btnEnterKey: "Entrer une clé",
 badgePartner: "Interlocuteur (180°)",
 badgeMe: "Ton côté",
 partnerWaiting: "Prêt pour la discussion…",
 meWaiting: "Écris ta phrase ci-dessous…",
 tandemInputPlaceholder: "Écrire + Entrée…",
 btnSend: "Envoyer",
 meLabel: "Moi",
 partnerLabel: "Partenaire",
 pronunciation: "Prononciation",
 guideTitle: "Guide API & Confidentialité",
 guides: [
 "<strong>1. Plug & Play sans clé API :</strong> Fonctionne immédiatement pour les 6 langues, y compris la darija marocaine et le kurmandji. Partage simplement le fichier HTML avec tes amis.",
 "<strong>2. Guide hors-ligne :</strong> Les phrases courantes (avec prononciation) et tes favoris (<strong>⭐ Mémoriser</strong>) restent stockés localement dans ton navigateur.",
 "<strong>3. Mode Smart avec clé Gemini :</strong> En ajoutant ta clé Gemini dans ⚙️, tu obtiens une darija marocaine encore plus naturelle et <strong>3 suggestions de réponses</strong> en Tandem 180°.",
 "<strong>4. Confidentialité :</strong> Les textes traduits en ligne sont envoyés au service choisi. N'inscris jamais ta clé API dans le code avant de partager le fichier."
 ],
 settingsTitle: "⚙️ Paramètres",
 labelUiLang: "Langue maternelle / Interface",
 labelEngine: "Moteur de traduction",
 optMyMemory: "MyMemory (Plug & Play · Sans clé · Kurde & Darija inclus)",
 optGemini: "Google Gemini API (Mode Smart + Suggestions Tandem)",
 optLibre: "LibreTranslate / Serveur personnalisé",
 labelMmEmail: "Optionnel : E-mail pour 10× plus de quota quotidien sur MyMemory",
 hintMmEmail: "Sans e-mail ~5 000 caractères/jour gratuits, avec e-mail ~50 000 caractères/jour.",
 labelGmKey: "Clé API Google Gemini",
 hintGmKey: "Active une darija marocaine authentique et 3 suggestions de réponses dans le Tandem 180°.",
 labelLtUrl: "URL LibreTranslate",
 labelLtKey: "Clé API (optionnel)",
 btnResetList: "Vider les favoris",
 btnSave: "Enregistrer",
 alertCleared: "Liste hors-ligne vidée."
 },
 en: {
 badgeLangs: "6 Languages",
 navHome: "Home",
 navTranslate: "Translator",
 navTandem: "180° Tandem",
 navGuidelines: "Guidelines",
 nativePrompt: "Your native language (App language):",
 badgeReady: "⚡ Plug & Play · Ready",
 badgeGemini: "✨ Smart Mode: Gemini API active",
 heroTitle: "Connect languages with <span>MerhaBlah</span>",
 heroSub: "Your free companion for 16 languages – open, use offline, chat in Tandem or with a group.",
 btnStartTranslate: "✨ Translate now",
 btnStartTandem: "🔄 Open 180° Tandem",
 btnOptions: "⚙️ API & Options",
 card1Title: "🚀 Zero-friction start",
 card1Text: "Works right out of the box with no sign-up or API key across all 6 languages including Kurmanji & Moroccan Darija.",
 card2Title: "🔄 180° Face-to-Face Mode",
 card2Text: "Place your phone on the table: the top half flips 180° for your partner – with 3 smart reply suggestions when using a Gemini key.",
 card3Title: "⭐ Offline Phrasebook",
 card3Text: "Save useful phrases and pronunciation guides in one tap so they stay available even offline.",
 inputHint: "Input (Enter = Translate, Shift+Enter = New line)",
 inputPlaceholder: "Type something in English, Darija, Turkish, Kurdish…",
 btnClear: "Clear",
 statusReady: "Ready.",
 statusTranslating: "Translating…",
 statusDone: "Done.",
 statusCopied: "📋 Copied to clipboard.",
 statusSaved: "⭐ Saved for offline use.",
 btnTranslateNow: "Translate ✨",
 btnCopy: "📋 Copy",
 btnSaveOffline: "⭐ Save offline",
 outputPlaceholder: "Your translation will appear here…",
 tandemHintText: "💡 Smart Tip: Tandem works without a key. Add a Gemini API key in ⚙️ to unlock 3 contextual reply suggestions per turn!",
 btnEnterKey: "Add key",
 badgePartner: "Partner (180°)",
 badgeMe: "Your side",
 partnerWaiting: "Ready for conversation…",
 meWaiting: "Type your message below…",
 tandemInputPlaceholder: "Type message + Enter…",
 btnSend: "Send",
 meLabel: "Me",
 partnerLabel: "Partner",
 pronunciation: "Pronunciation",
 guideTitle: "API & Usage Guidelines",
 guides: [
 "<strong>1. Plug & Play without API Key:</strong> Works immediately for all 6 languages including Kurdish (Kurmanji) & Moroccan Darija. Just share the HTML file with friends.",
 "<strong>2. Offline Phrasebook & Saved List:</strong> Common greetings (with pronunciation hints) and saved phrases (<strong>⭐ Save offline</strong>) stay stored locally in your browser.",
 "<strong>3. Smart Mode with Gemini Key:</strong> Adding your own Gemini key in ⚙️ unlocks natural Moroccan Darija nuances and <strong>3 smart reply suggestions</strong> in 180° Tandem.",
 "<strong>4. Privacy:</strong> Online translations are sent to the selected service. Never hardcode your API key into the file before sharing it."
 ],
 settingsTitle: "⚙️ Settings",
 labelUiLang: "Native language / App language",
 labelEngine: "Translation Engine",
 optMyMemory: "MyMemory (Plug & Play · No key needed · incl. Kurdish & Darija)",
 optGemini: "Google Gemini API (Smart Mode + Tandem Reply Suggestions)",
 optLibre: "LibreTranslate / Custom Server URL",
 labelMmEmail: "Optional: Email for 10× higher daily limit on MyMemory",
 hintMmEmail: "Without email ~5,000 chars/day free; with email ~50,000 chars/day.",
 labelGmKey: "Google Gemini API Key",
 hintGmKey: "Unlocks authentic Moroccan Darija & 3 reply suggestions per turn in 180° Tandem.",
 labelLtUrl: "LibreTranslate Endpoint URL",
 labelLtKey: "API Key (optional)",
 btnResetList: "Clear saved list",
 btnSave: "Save",
 alertCleared: "Custom offline list cleared."
 },
 ku: {
 badgeLangs: "6 Ziman",
 navHome: "Destpêk",
 navTranslate: "Wergêr",
 navTandem: "180° Tandem",
 navGuidelines: "Rêbername",
 nativePrompt: "Zimanê te yê dayikê (Zimanê sepanê):",
 badgeReady: "⚡ Amade ye · Bê mifte",
 badgeGemini: "✨ Moda Zîrek: Gemini API çalak e",
 heroTitle: "Bi <span>MerhaBlah</span> zimanan bigihîne hev",
 heroSub: "Hevalê te yê belaş ji bo 16 zimanan – veke, bê înternet bi kar bîne, di Tandem an komê de biaxive.",
 btnStartTranslate: "✨ Niha wergerîne",
 btnStartTandem: "🔄 180° Tandem veke",
 btnOptions: "⚙️ API & Vebijêrk",
 card1Title: "🚀 Bê asteng dest pê bike",
 card1Text: "Bê tomar û bê mifteya API ji bo her 6 zimanan (Kurmancî û Darija jî tê de) yekser dixebite.",
 card2Title: "🔄 Moda Axaftinê ya 180°",
 card2Text: "Telefonê deyne ser masê: Nîvê jorîn 180° dizivire – bi mifteya Gemini 3 pêşniyarên bersivê jî dide.",
 card3Title: "⭐ Lîsteya Offlîne",
 card3Text: "Hevokên girîng û bilêvkirinê bi klîkekê tomar bike û bê înternet jî bi kar bîne.",
 inputHint: "Nivîsandin (Enter = Wergerîne, Shift+Enter = Rêza nû)",
 inputPlaceholder: "Bi Kurdî, Almanî, Tirkî an Darija binivîse…",
 btnClear: "Paqij bike",
 statusReady: "Amade ye.",
 statusTranslating: "Tê wergerandin…",
 statusDone: "Qediya.",
 statusCopied: "📋 Hat kopîkirin.",
 statusSaved: "⭐ Ji bo offlîne hat tomarkirin.",
 btnTranslateNow: "Wergerîne ✨",
 btnCopy: "📋 Kopî bike",
 btnSaveOffline: "⭐ Offlîne tomar bike",
 outputPlaceholder: "Wergera te dê li vir xuya bibe…",
 tandemHintText: "💡 Pêşniyar: Tandem bê mifte dixebite. Ger tu di ⚙️ de mifteya Gemini binivîsî, dê 3 pêşniyarên bersivê jî derkevin!",
 btnEnterKey: "Mifte binivîse",
 badgePartner: "Hevalê te (180°)",
 badgeMe: "Aliyê te",
 partnerWaiting: "Ji bo axaftinê amade ye…",
 meWaiting: "Hevoka xwe li jêr binivîse…",
 tandemInputPlaceholder: "Binivîse + Enter…",
 btnSend: "Bişîne",
 meLabel: "Ez",
 partnerLabel: "Heval",
 pronunciation: "Bilêvkirin",
 guideTitle: "Rêbernameya API û Bikaranînê",
 guides: [
 "<strong>1. Bê mifteya API dixebite:</strong> Ji bo her 6 zimanan (Kurmancî û Darija jî tê de) yekser amade ye. Pelê HTML bi hevalên xwe re parve bike.",
 "<strong>2. Ferhenga Offlîne:</strong> Hevokên rojane û yên ku te tomar kirine (<strong>⭐ Offlîne tomar bike</strong>) di geroka te de dimînin.",
 "<strong>3. Moda Zîrek bi Gemini:</strong> Bi mifteya xwe ya Gemini di ⚙️ de wergerên xwezayîtir û <strong>3 pêşniyarên bersivê</strong> di 180° Tandem de bi dest bixe.",
 "<strong>4. Nepenî:</strong> Nivîsên serhêl ji servîsa hilbijartî re tên şandin. Berî parvekirinê mifteya xwe nexîne nav kodê."
 ],
 settingsTitle: "⚙️ Mîheng",
 labelUiLang: "Zimanê dayikê / Zimanê sepanê",
 labelEngine: "Motora Wergerê",
 optMyMemory: "MyMemory (Yekser amade · Bê mifte · Kurdî & Darija)",
 optGemini: "Google Gemini API (Moda Zîrek + Pêşniyarên Bersivê)",
 optLibre: "LibreTranslate / URL-ya taybet",
 labelMmEmail: "Vebijêrkî: E-name ji bo 10× zêdetir sînorê rojane li MyMemory",
 hintMmEmail: "Bê e-name ~5.000 tîp/roj belaş, bi e-name ~50.000 tîp/roj.",
 labelGmKey: "Mifteya Google Gemini API",
 hintGmKey: "Wergera xwezayî ya Darija û 3 pêşniyarên bersivê di 180° Tandem de çalak dike.",
 labelLtUrl: "URL-ya LibreTranslate",
 labelLtKey: "Mifteya API (vebijêrkî)",
 btnResetList: "Lîsteyê vala bike",
 btnSave: "Tomar bike",
 alertCleared: "Lîsteya offlîne hat valakirin."
 },
 ary: {
 badgeLangs: "6 لغات",
 navHome: "الرئيسية",
 navTranslate: "المترجم",
 navTandem: "حوار 180°",
 navGuidelines: "معلومات",
 nativePrompt: "لغتك الأم (لغة التطبيق):",
 badgeReady: "⚡ خدام مباشرة · بلا كود",
 badgeGemini: "✨ الوضع الذكي: Gemini مفعل",
 heroTitle: "تواصل باللغات مع <span>MerhaBlah</span>",
 heroSub: "رفيقك المجاني لـ 16 لغة – حلّ التطبيق، استعملو بلا أنترنت، هضر فالتانديم ولا مع المجموعة.",
 btnStartTranslate: "✨ ترجم دابا",
 btnStartTandem: "🔄 حلّ حوار 180°",
 btnOptions: "⚙️ الإعدادات و API",
 card1Title: "🚀 بدا بلا تعقيد",
 card1Text: "خدام مباشرة بلا تسجيل وبلا مفتاح API لجميع اللغات الستة بما فيها الدارجة المغربية والكردية.",
 card2Title: "🔄 وضع الحوار 180°",
 card2Text: "حط التليفون فوق الطبلة: النص الفوقاني كيتقلب 180° لصاحبك – ومع مفتاح Gemini كيعطيك 3 اقتراحات ذكية للرد.",
 card3Title: "⭐ المفضلة بلا أنترنت",
 card3Text: "سجّل الجمل المهمة وطريقة النطق بضغطة وحدة باش يبقاو عندك ديما واخا بلا كونيكسيون.",
 inputHint: "الكتابة (Enter = ترجم، Shift+Enter = سطر جديد)",
 inputPlaceholder: "كتب بالدارجة، الألمانية، الفرنسية، التركية…",
 btnClear: "مسح",
 statusReady: "واجد.",
 statusTranslating: "كيترجم…",
 statusDone: "صافي.",
 statusCopied: "📋 تّنسخ.",
 statusSaved: "⭐ تسجّل باش يخدم بلا أنترنت.",
 btnTranslateNow: "ترجم ✨",
 btnCopy: "📋 نسخ",
 btnSaveOffline: "⭐ سجّل",
 outputPlaceholder: "الترجمة غادي تبان هنا…",
 tandemHintText: "💡 نصيحة: وضع الحوار خدام بلا كود. إلا زدت مفتاح Gemini فـ ⚙️ غادي يبانو 3 اقتراحات للرد فكل مرة!",
 btnEnterKey: "دخل المفتاح",
 badgePartner: "الطرف الآخر (180°)",
 badgeMe: "الجهة ديالك",
 partnerWaiting: "واجدين للهضرة…",
 meWaiting: "كتب الجملة ديالك لتحت…",
 tandemInputPlaceholder: "كتب هنا + Enter…",
 btnSend: "صيفط",
 meLabel: "أنا",
 partnerLabel: "صاحبي",
 pronunciation: "النطق",
 guideTitle: "دليل الاستعمال والخصوصية",
 guides: [
 "<strong>1. خدام مباشرة بلا مفتاح API:</strong> كيترجم 6 لغات منها الدارجة المغربية والكردية. تقدر تصيفط ملف HTML لصحابك ويخدم عندهم دغيا.",
 "<strong>2. قاموس بلا أنترنت:</strong> الجمل اليومية (مع النطق بالحروف) والجمل اللي سجلتي (<strong>⭐ سجّل</strong>) كيبقاو محفوظين فالمتصفح ديالك.",
 "<strong>3. الوضع الذكي مع Gemini:</strong> إلا دخلتي مفتاح Gemini فـ ⚙️ كيعطيك دارجة مغربية طبيعية بزاف و<strong>3 اقتراحات للرد</strong> فوضع 180°.",
 "<strong>4. الخصوصية:</strong> النصوص المترجمة أونلاين كتصيفط للخدمة المختارة. ما تكتبش كلمات السر وما تحطش المفتاح ديالك فالكود قبل ما تشارك الملف."
 ],
 settingsTitle: "⚙️ الإعدادات",
 labelUiLang: "لغتك الأم / لغة التطبيق",
 labelEngine: "محرك الترجمة",
 optMyMemory: "MyMemory (مباشر · بلا كود · كيدعم الدارجة والكردية)",
 optGemini: "Google Gemini API (الوضع الذكي + اقتراحات الرد)",
 optLibre: "LibreTranslate / سيرفر خاص",
 labelMmEmail: "اختياري: إيميل باش تضاعف الحد اليومي 10 مرات فـ MyMemory",
 hintMmEmail: "بلا إيميل ~5.000 حرف فاليوم فابور، بالإيميل ~50.000 حرف فاليوم.",
 labelGmKey: "مفتاح Google Gemini API",
 hintGmKey: "كيفعّل الدارجة المغربية الحقيقية و 3 اقتراحات ذكية للرد فوضع الحوار 180°.",
 labelLtUrl: "رابط LibreTranslate",
 labelLtKey: "مفتاح API (اختياري)",
 btnResetList: "مسح المفضلة",
 btnSave: "حفظ",
 alertCleared: "تم مسح القائمة المحفوظة."
 }
 };

 
const EXTRA_I18N = {
 de: {
 navGame: "Tandem-Spiel",
 gameTitle: "Geführter Dialog-Trainer",
 gameLabelCat: "Oberthema",
 gameLabelLevel: "Niveau",
 gameAnswerHint: "Passende Antwort / Gegenzug:",
 backupTitle: "💾 Backup & Wiederherstellung (JSON)",
 backupHint: "Sichert Einstellungen, Doom-Learning-Karten, Lernstatus, eigene Schnellwahl (⚡) und Raum-Verläufe in einer portablen JSON-Datei (Supabase-kompatibel).",
 btnExportBackup: "⬇️ Backup exportieren",
 btnImportBackup: "⬆️ Backup importieren",
 menuTabLabel: "Menü",
 navTandem: "Tandem Talk",
 navRoom: "Gruppengespräch",
 navLearn: "Doom-Learning",
 navInfo: "Info",
 navSettings: "⚙️ Einstellungen & Schnittstellen",
 btnCloudStd: "Standardvorschläge",
 btnCloudOwn: "Eigene Schnellwahl",
 btnAddQuick: "⚡ Schnellwahl",
 btnSaveOffline: "⭐ Doom-Learning",
 statusAddedQuick: "⚡ Zur eigenen Schnellwahl hinzugefügt.",
 statusAddedLearn: "⭐ Zu Doom-Learning hinzugefügt.",
 tandemInfoDiscrete: "ℹ️ Tandem Talk nutzt standardmäßig MyMemory (ohne Key) oder optional deinen eigenen LibreTranslate-Server bzw. einen Google Gemini API-Key in ⚙️ (für 3 kontextbezogene Antwortvorschläge).",
 mode180: "180° Gegenüber",
 modeFlip: "Nebeneinander",
 btnIcebreaker: "🎲 Icebreaker",
 btnCloudIce: "🎲 Icebreaker-Mix",
 icebreakerPicked: "🎲 Icebreaker gezogen (übernommen ins Gespräch)",
 btnRevealAnswer: "👁️ Antwort aufdecken",
 btnHideAnswer: "🙈 Antwort verdecken",
 btnContinueTandem: "🔄 Im 180°-Tandem",
 roomTitle: "Gruppengespräch & Meeting",
 labelTargetLang: "Fremdsprache:",
 btnDeckAgain: "Wieder lernen",
 btnDeckKnown: "Sitzt / kann ich",
 btnFlipCard: "↻ Umdrehen",
 btnEditCard: "✏️ Bearbeiten",
 editCardTitle: "✏️ Lernkarte bearbeiten",
 btnDeleteCard: "Löschen",
 kbdHint: "Tasten: ← Wieder · → Sitzt · Space/↑ Drehen · ↓ Bearbeiten",
 sideFront: "Vorderseite (Tippen/Space zum Drehen)",
 sideBack: "Rückseite (Übersetzung)",
 stabGeneral: "Allgemein",
 stabApi: "Schnittstellen & Datenschutz",
 examplesTitle: "So nutzt du MerhaBlah im Alltag",
 scenarios: [
 { title: "🍽️ Ganze Runde am Tisch redet mit", text: "Alle sitzen zusammen, jeder liest und schreibt auf dem eigenen Gerät in der eigenen Sprache – das Gruppengespräch übersetzt live für alle." },
 { title: "🔄 Gegenüber im Café oder beim Amt", text: "Lege das Smartphone im Tandem Talk (180°) zwischen euch auf den Tisch: Beide tippen auf ihrer Seite und lesen sofort die Übersetzung." },
 { title: "🃏 Spielerisch Konversation üben", text: "Speichere spannende Sätze per ⭐ aus dem Übersetzer oder Tandem Talk und trainiere sie im Doom-Learning per Karteikarten und Tastatur." },
 { title: "⚡ Eigene Schnellwahl für Termine", text: "Lege wichtige Sätze für Arzt, Schule oder Einkauf per ⚡ in deine eigene Schnellwahlwolke und sende sie mit einem Tipp." }
 ]
 },
 tr: {
 menuTabLabel: "Menü",
 navGame: "Tandem Oyunu",
 gameTitle: "Rehberli Diyalog Eğitmeni",
 gameLabelCat: "Ana Konu",
 gameLabelLevel: "Seviye",
 gameAnswerHint: "Uygun cevap / karşılık:",
 backupTitle: "💾 Yedekleme & Geri Yükleme (JSON)",
 backupHint: "Ayarları, Doom-Learning kartlarını, öğrenme durumunu, hızlı seçimleri (⚡) ve oda geçmişini taşınabilir JSON olarak kaydeder.",
 btnExportBackup: "⬇️ Yedeği dışa aktar",
 btnImportBackup: "⬆️ Yedeği içe aktar",
 navTandem: "Tandem Talk",
 navRoom: "Grup Sohbeti",
 navLearn: "Doom-Learning",
 navInfo: "Bilgi",
 navSettings: "⚙️ Ayarlar & Bağlantılar",
 btnCloudStd: "Standart öneriler",
 btnCloudOwn: "Kendi hızlı seçimim",
 btnAddQuick: "⚡ Hızlı seçim",
 btnSaveOffline: "⭐ Doom-Learning",
 statusAddedQuick: "⚡ Hızlı seçime eklendi.",
 statusAddedLearn: "⭐ Doom-Learning'e eklendi.",
 tandemInfoDiscrete: "ℹ️ Tandem Talk varsayılan olarak MyMemory (anahtarsız) veya isteğe bağlı kendi LibreTranslate sunucun ya da ⚙️ içindeki Google Gemini API anahtarıyla (3 akıllı cevap önerisi) çalışır.",
 mode180: "180° Karşılıklı",
 modeFlip: "Yan yana",
 btnIcebreaker: "🎲 Buzkıran",
 btnCloudIce: "🎲 Buzkıran karışımı",
 icebreakerPicked: "🎲 Buzkıran sorusu sohbete aktarıldı",
 btnRevealAnswer: "👁️ Cevabı göster",
 btnHideAnswer: "🙈 Cevabı gizle",
 btnContinueTandem: "🔄 180° Tandem'de devam",
 roomTitle: "Grup Sohbeti & Toplantı",
 labelTargetLang: "Yabancı dil:",
 btnDeckAgain: "Tekrar çalış",
 btnDeckKnown: "Biliyorum / Tamam",
 btnFlipCard: "↻ Çevir",
 btnEditCard: "✏️ Düzenle",
 editCardTitle: "✏️ Kartı düzenle",
 btnDeleteCard: "Sil",
 kbdHint: "Tuşlar: ← Tekrar · → Tamam · Boşluk/↑ Çevir · ↓ Düzenle",
 sideFront: "Ön yüz (Çevirmek için dokun/Boşluk)",
 sideBack: "Arka yüz (Çeviri)",
 stabGeneral: "Genel",
 stabApi: "Bağlantılar & Gizlilik",
 examplesTitle: "MerhaBlah günlük hayatta nasıl kullanılır?",
 scenarios: [
 { title: "🍽️ Masadaki herkes sohbete katılır", text: "Herkes kendi telefonundan kendi dilinde yazar ve okur – Grup Sohbeti herkes için anında çevirir." },
 { title: "🔄 Kafede veya resmi dairede yüz yüze", text: "Tandem Talk (180°) modunda telefonu masaya koyun: İki taraf kendi dilinde yazar, karşı taraf çeviriyi anında görür." },
 { title: "🃏 Oyun gibi konuşma pratiği", text: "Beğendiğin cümleleri ⭐ ile kaydet ve Doom-Learning kartlarıyla klavye veya dokunmatik olarak pekiştir." },
 { title: "⚡ Randevular için hızlı seçim", text: "Doktor, okul veya alışveriş cümlelerini ⚡ ile kendi bulutuna ekle ve tek dokunuşla kullan." }
 ]
 },
 fr: {
 menuTabLabel: "Menu",
 navGame: "Jeu Tandem",
 gameTitle: "Entraîneur de dialogue guidé",
 gameLabelCat: "Thème principal",
 gameLabelLevel: "Niveau",
 gameAnswerHint: "Réponse adaptée :",
 backupTitle: "💾 Sauvegarde & Restauration (JSON)",
 backupHint: "Exporte ou restaure paramètres, cartes Doom-Learning, progression, raccourcis (⚡) et historique des salons.",
 btnExportBackup: "⬇️ Exporter la sauvegarde",
 btnImportBackup: "⬆️ Importer une sauvegarde",
 navTandem: "Tandem Talk",
 navRoom: "Discussion de groupe",
 navLearn: "Doom-Learning",
 navInfo: "Infos",
 navSettings: "⚙️ Paramètres & API",
 btnCloudStd: "Suggestions standard",
 btnCloudOwn: "Mes raccourcis",
 btnAddQuick: "⚡ Raccourci",
 btnSaveOffline: "⭐ Doom-Learning",
 statusAddedQuick: "⚡ Ajouté à mes raccourcis.",
 statusAddedLearn: "⭐ Ajouté à Doom-Learning.",
 tandemInfoDiscrete: "ℹ️ Tandem Talk fonctionne avec MyMemory (sans clé) ou en option avec votre serveur LibreTranslate ou une clé Google Gemini dans ⚙️ (3 suggestions de réponses).",
 mode180: "Face à face 180°",
 modeFlip: "Côte à côte",
 btnIcebreaker: "🎲 Brise-glace",
 btnCloudIce: "🎲 Mix brise-glace",
 icebreakerPicked: "🎲 Question brise-glace ajoutée",
 btnRevealAnswer: "👁️ Révéler la réponse",
 btnHideAnswer: "🙈 Masquer la réponse",
 btnContinueTandem: "🔄 Continuer en Tandem 180°",
 roomTitle: "Discussion de groupe & Réunion",
 labelTargetLang: "Langue étrangère :",
 btnDeckAgain: "À revoir",
 btnDeckKnown: "Acquis / Je sais",
 btnFlipCard: "↻ Retourner",
 btnEditCard: "✏️ Modifier",
 editCardTitle: "✏️ Modifier la carte",
 btnDeleteCard: "Supprimer",
 kbdHint: "Touches : ← À revoir · → Acquis · Espace/↑ Retourner · ↓ Modifier",
 sideFront: "Recto (Toucher/Espace pour retourner)",
 sideBack: "Verso (Traduction)",
 stabGeneral: "Général",
 stabApi: "Interfaces & Confidentialité",
 examplesTitle: "Comment utiliser MerhaBlah au quotidien",
 scenarios: [
 { title: "🍽️ Toute la table participe", text: "Chacun écrit et lit dans sa langue sur son téléphone – la discussion de groupe traduit en direct pour tous." },
 { title: "🔄 Face à face au café ou à la commune", text: "Posez le téléphone entre vous en Tandem Talk (180°) : chacun écrit de son côté et lit la traduction immédiate." },
 { title: "🃏 Apprendre les bases en s'amusant", text: "Enregistrez vos phrases favorites avec ⭐ et révisez-les dans Doom-Learning avec les cartes ou le clavier." },
 { title: "⚡ Nuage rapide pour vos rendez-vous", text: "Ajoutez vos phrases utiles (médecin, école, courses) avec ⚡ pour les envoyer en un clic." }
 ]
 },
 en: {
 menuTabLabel: "Menu",
 navGame: "Tandem Game",
 gameTitle: "Guided Dialogue Trainer",
 gameLabelCat: "Main Topic",
 gameLabelLevel: "Level",
 gameAnswerHint: "Suggested reply / counter-move:",
 backupTitle: "💾 Backup & Restore (JSON)",
 backupHint: "Saves settings, Doom-Learning cards, progress, custom quick-picks (⚡), and room history in a portable JSON file.",
 btnExportBackup: "⬇️ Export backup",
 btnImportBackup: "⬆️ Import backup",
 navTandem: "Tandem Talk",
 navRoom: "Group Chat",
 navLearn: "Doom-Learning",
 navInfo: "Info",
 navSettings: "⚙️ Settings & API",
 btnCloudStd: "Standard phrases",
 btnCloudOwn: "My quick-picks",
 btnAddQuick: "⚡ Quick-pick",
 btnSaveOffline: "⭐ Doom-Learning",
 statusAddedQuick: "⚡ Added to your quick-picks.",
 statusAddedLearn: "⭐ Added to Doom-Learning.",
 tandemInfoDiscrete: "ℹ️ Tandem Talk works via MyMemory (no key needed) or optionally your own LibreTranslate server or a Google Gemini API key in ⚙️ (for 3 smart reply suggestions).",
 mode180: "180° Face-to-Face",
 modeFlip: "Side-by-Side",
 btnIcebreaker: "🎲 Icebreaker",
 btnCloudIce: "🎲 Icebreaker mix",
 icebreakerPicked: "🎲 Icebreaker question loaded",
 btnRevealAnswer: "👁️ Reveal answer",
 btnHideAnswer: "🙈 Hide answer",
 btnContinueTandem: "🔄 Continue in 180° Tandem",
 roomTitle: "Group Chat & Meeting",
 labelTargetLang: "Target language:",
 btnDeckAgain: "Learn again",
 btnDeckKnown: "Got it / Known",
 btnFlipCard: "↻ Flip card",
 btnEditCard: "✏️ Edit",
 editCardTitle: "✏️ Edit flashcard",
 btnDeleteCard: "Delete",
 kbdHint: "Keys: ← Again · → Got it · Space/↑ Flip · ↓ Edit",
 sideFront: "Front (Tap/Space to flip)",
 sideBack: "Back (Translation)",
 stabGeneral: "General",
 stabApi: "Interfaces & Privacy",
 examplesTitle: "How to use MerhaBlah in everyday life",
 scenarios: [
 { title: "🍽️ Everyone at the table joins in", text: "Everyone reads and types in their own language on their own device – Group Chat translates live for all." },
 { title: "🔄 Face-to-face at a café or office", text: "Place your phone on the table in Tandem Talk (180°): both sides type in their language and see instant translations." },
 { title: "🃏 Practice conversation playfully", text: "Save useful phrases with ⭐ from Translator or Tandem Talk and review them in Doom-Learning with cards or keyboard." },
 { title: "⚡ Personal quick-pick cloud", text: "Save key phrases for appointments or shopping with ⚡ and insert them with a single tap." }
 ]
 },
 ku: {
 menuTabLabel: "Menû",
 navGame: "Lîstika Tandem",
 gameTitle: "Rahênerê Diyalogê",
 gameLabelCat: "Mijara Sereke",
 gameLabelLevel: "Ast",
 gameAnswerHint: "Bersiva guncan:",
 backupTitle: "💾 Hilanîn & Vegerandin (JSON)",
 backupHint: "Mîheng, kartên Doom-Learning, rewşa fêrbûnê û bijarteyên bilez (⚡) di pelê JSON de tomar dike.",
 btnExportBackup: "⬇️ Yedek derxîne",
 btnImportBackup: "⬆️ Yedek bîne hundir",
 navTandem: "Tandem Talk",
 navRoom: "Axaftina Komê",
 navLearn: "Doom-Learning",
 navInfo: "Agahî",
 navSettings: "⚙️ Mîheng & API",
 btnCloudStd: "Pêşniyarên standard",
 btnCloudOwn: "Hilbijartina min",
 btnAddQuick: "⚡ Hilbijartina bilez",
 btnSaveOffline: "⭐ Doom-Learning",
 statusAddedQuick: "⚡ Li hilbijartina bilez hat zêdekirin.",
 statusAddedLearn: "⭐ Li Doom-Learning hat zêdekirin.",
 tandemInfoDiscrete: "ℹ️ Tandem Talk bi MyMemory (bê mifte) an jî vebijêrkî bi servera LibreTranslate an mifteya Google Gemini di ⚙️ de (ji bo 3 pêşniyarên bersivê) dixebite.",
 mode180: "180° Rû bi rû",
 modeFlip: "Li kêleka hev",
 btnIcebreaker: "🎲 Pirsa Nasînê",
 btnCloudIce: "🎲 Pirsên Nasînê",
 icebreakerPicked: "🎲 Pirsa nasînê hat hilbijartin",
 btnRevealAnswer: "👁️ Bersivê nîşan bide",
 btnHideAnswer: "🙈 Bersivê veşêre",
 btnContinueTandem: "🔄 Di 180° Tandem de bidomîne",
 roomTitle: "Axaftina Komê & Civîn",
 labelTargetLang: "Zimanê biyanî:",
 btnDeckAgain: "Dîsa fêr bibe",
 btnDeckKnown: "Dizanim / Baş e",
 btnFlipCard: "↻ Bizivirîne",
 btnEditCard: "✏️ Biguherîne",
 editCardTitle: "✏️ Kartê biguherîne",
 btnDeleteCard: "Jê bibe",
 kbdHint: "Bişkojk: ← Dîsa · → Dizanim · Space/↑ Bizivirîne · ↓ Biguherîne",
 sideFront: "Rûyê pêş (Ji bo zivirandinê bitikîne/Space)",
 sideBack: "Rûyê paş (Werger)",
 stabGeneral: "Giştî",
 stabApi: "Navrû & Nepenî",
 examplesTitle: "MerhaBlah di jiyana rojane de çawa tê bikaranîn",
 scenarios: [
 { title: "🍽️ Hemû kom li ser masê diaxive", text: "Her kes bi zimanê xwe li ser telefona xwe dinivîse û dixwîne – Axaftina Komê zindî werdigerîne." },
 { title: "🔄 Rû bi rû li qehwexaneyê an daîreyê", text: "Telefonê di Tandem Talk (180°) de deyne ser masê: Her du alî bi zimanê xwe dinivîsin û wergerê dibînin." },
 { title: "🃏 Bi lîstikê axaftinê fêr bibe", text: "Hevokên girîng bi ⭐ tomar bike û di Doom-Learning de bi kartan û klavyeyê dubare bike." },
 { title: "⚡ Ewrê bilez ji bo randevûyan", text: "Hevokên bijîşk an kirînê bi ⚡ têxe nav hilbijartina xwe ya bilez." }
 ]
 },
 ary: {
 menuTabLabel: "القائمة",
 navGame: "لعبة Tandem",
 gameTitle: "مدرب الحوار التفاعلي",
 gameLabelCat: "الموضوع الرئيسي",
 gameLabelLevel: "المستوى",
 gameAnswerHint: "الرد المناسب:",
 backupTitle: "💾 النسخ الاحتياطي والاسترجاع (JSON)",
 backupHint: "كيحفظ الإعدادات، بطاقات Doom-Learning، التقدم، الاختيارات السريعة (⚡) وسجل الغرف فملف JSON.",
 btnExportBackup: "⬇️ تصدير النسخة",
 btnImportBackup: "⬆️ استيراد النسخة",
 navTandem: "Tandem Talk",
 navRoom: "دردشة جماعية",
 navLearn: "Doom-Learning",
 navInfo: "معلومات",
 navSettings: "⚙️ الإعدادات و API",
 btnCloudStd: "اقتراحات جاهزة",
 btnCloudOwn: "اختياراتي السريعة",
 btnAddQuick: "⚡ اختيار سريع",
 btnSaveOffline: "⭐ Doom-Learning",
 statusAddedQuick: "⚡ تزادت فاختياراتك السريعة.",
 statusAddedLearn: "⭐ تزادت فـ Doom-Learning.",
 tandemInfoDiscrete: "ℹ️ Tandem Talk خدام بـ MyMemory (بلا مفتاح) ولا اختيارياً بسيرفر LibreTranslate ولا مفتاح Google Gemini فـ ⚙️ (باش يعطيك 3 اقتراحات للرد).",
 mode180: "180° وجه لوجه",
 modeFlip: "جنباً لجنب",
 btnIcebreaker: "🎲 سؤال تعارف",
 btnCloudIce: "🎲 أسئلة تعارف",
 icebreakerPicked: "🎲 تم اختيار سؤال تعارف",
 btnRevealAnswer: "👁️ إظهار الجواب",
 btnHideAnswer: "🙈 إخفاء الجواب",
 btnContinueTandem: "🔄 كمل فحوار 180°",
 roomTitle: "دردشة جماعية واجتماع",
 labelTargetLang: "اللغة الأجنبية:",
 btnDeckAgain: "نعاود نحفظها",
 btnDeckKnown: "حافظها / صافي",
 btnFlipCard: "↻ قلب البطاقة",
 btnEditCard: "✏️ تعديل",
 editCardTitle: "✏️ تعديل البطاقة",
 btnDeleteCard: "مسح",
 kbdHint: "الأزرار: ← نعاود · → حافظها · Space/↑ قلب · ↓ تعديل",
 sideFront: "الوجه الأمامي (ضغط/Space للقلب)",
 sideBack: "الظهر (الترجمة)",
 stabGeneral: "عام",
 stabApi: "الخدمات والخصوصية",
 examplesTitle: "كيفاش تستعمل MerhaBlah فحياتك اليومية",
 scenarios: [
 { title: "🍽️ الجماعة كاملة فوق الطبلة تهضر", text: "كل واحد كيكتب ويقرا بلغتو فتليفونو – الدردشة الجماعية كتترجم مباشرة للجميع." },
 { title: "🔄 وجه لوجه فالقهوة ولا الإدارة", text: "حط التليفون بيناتكم فـ Tandem Talk (180°): كل واحد كيكتب من جهتو ويشوف الترجمة دغيا." },
 { title: "🃏 تعلم المحادثة بطريقة ممتعة", text: "سجّل الجمل المهمة بـ ⭐ وراجعها فـ Doom-Learning بالبطاقات ولا الكلافيي." },
 { title: "⚡ سحابة سريعة للمواعيد", text: "زيد جمل الطبيب ولا التقدية بـ ⚡ فاختياراتك السريعة وصيفطها بضغطة وحدة." }
 ]
 }
 };
 const V14_I18N = {
 de: {
 labelDefaultTargetLang: "Standard-Zielsprache / Fremdsprache",
 btnExitGame180: "✓ 180°-Ansicht beenden",
 pullDownCue: "↓ Nach unten ziehen für alle Schnellwahl-Kategorien & Dialogpfade",
 roomSubHint: "Für 30+ Teilnehmende und mehrsprachige Sitzungen: Raum-Code erstellen oder beitreten. Lokal im Browser (Tab-Sync) ohne Teilnehmenden-Limit aktiv; geräteübergreifender Live-Sync über mehrere Geräte erfordert optionales Supabase-Setup.",
 replayOnboardingLabel: "Kurze Einführung erneut ansehen:",
 btnReplayOnboarding: "👋 Einführung starten",
 aboutTitle: "ℹ️ About the App · Über MerhaBlah",
 aboutOriginTitle: "Entstehung & Zweck:",
 aboutOriginText: "Entstanden aus dem persönlichen Bedarf nach barrierefreiem, mehrsprachigem Austausch in vielfältigen Freundeskreisen und alltäglichen Begegnungen ohne gemeinsame Sprache.",
 aboutVibeTitle: "Entwicklungstransparenz (Vibecoding):",
 aboutVibeText: "Mit KI-gestützter Entwicklung („Vibecoding“) aufgebaut – nicht perfekt, aber kontinuierlich weiterentwickelt. Rückmeldungen, Korrekturen und Ideen sind ausdrücklich willkommen.",
 aboutLangReqTitle: "Weitere Sprachen:",
 aboutLangReqText: "Zusätzliche Sprachen oder Dialekte können auf Wunsch jederzeit ergänzt werden.",
 aboutCostTitle: "Kosten & API-Transparenz:",
 aboutCostText: "Nicht-kommerzielle Privatinitiative, 100 % kostenlos und ohne versteckte Gebühren. Kostenfreie Übersetzungs-APIs haben tägliche Limits (z. B. MyMemory: ca. 5.000 Zeichen/Tag ohne E-Mail bzw. ca. 50.000 mit E-Mail — im gemeinsamen WLAN teilen sich alle Geräte ein Limit, Mobilfunk zählt separat). Bei Eingabe eines eigenen Google Gemini API-Keys können je nach persönlichem Google-Kontingent nutzerseitige API-Kosten entstehen."
 },
 tr: {
 labelDefaultTargetLang: "Varsayılan hedef dil / Yabancı dil",
 btnExitGame180: "✓ 180° görünümü kapat",
 pullDownCue: "↓ Tüm hızlı seçim kategorileri ve diyalog yolları için aşağı çek",
 roomSubHint: "30+ katılımcı ve çok dilli oturumlar için: Oda kodu oluştur veya katıl. Tarayıcı içi sekme senkronizasyonu katılımcı sınırı olmadan aktiftir; cihazlar arası canlı senkronizasyon isteğe bağlı Supabase kurulumu gerektirir.",
 replayOnboardingLabel: "Kısa tanıtımı tekrar izle:",
 btnReplayOnboarding: "👋 Tanıtımı başlat",
 aboutTitle: "ℹ️ Uygulama Hakkında · MerhaBlah",
 aboutOriginTitle: "Köken ve Amaç:",
 aboutOriginText: "Ortak bir dili olmayan arkadaş gruplarında ve günlük karşılaşmalarda engelsiz, çok dilli iletişim ihtiyacından doğdu.",
 aboutVibeTitle: "Geliştirme Şeffaflığı (Vibecoding):",
 aboutVibeText: "Yapay zekâ destekli geliştirme („Vibecoding“) ile oluşturuldu – kusursuz değil, sürekli gelişiyor. Geri bildirim ve öneriler her zaman memnuniyetle karşılanır.",
 aboutLangReqTitle: "Ek Diller:",
 aboutLangReqText: "Talep üzerine yeni diller veya lehçeler eklenebilir.",
 aboutCostTitle: "Maliyet ve API Şeffaflığı:",
 aboutCostText: "Ticari olmayan kişisel bir girişimdir, %100 ücretsizdir ve gizli maliyet yoktur. Ücretsiz API'lerin günlük limitleri vardır (ör. MyMemory: e-postasız ~5.000 karakter/gün, e-posta ile ~50.000 karakter/gün). Kendi Google Gemini API anahtarını girersen Google kullanım kotana bağlı olarak kullanıcı tarafında ücret oluşabilir."
 },
 fr: {
 labelDefaultTargetLang: "Langue cible par défaut / Langue étrangère",
 btnExitGame180: "✓ Quitter la vue 180°",
 pullDownCue: "↓ Tire vers le bas pour toutes les catégories rapides et parcours de dialogue",
 roomSubHint: "Pour 30+ personnes et réunions multilingues : créez ou rejoignez un code de salon. Synchronisation locale par onglets active sans limite de participation ; la synchro multi-appareils nécessite une configuration Supabase optionnelle.",
 replayOnboardingLabel: "Revoir la courte introduction :",
 btnReplayOnboarding: "👋 Lancer l'introduction",
 aboutTitle: "ℹ️ À propos de l'application · MerhaBlah",
 aboutOriginTitle: "Origine & objectif :",
 aboutOriginText: "Créée à partir d'un besoin personnel d'échanges multilingues sans barrières dans des groupes d'amis diversifiés et des rencontres du quotidien sans langue commune.",
 aboutVibeTitle: "Transparence de développement (Vibecoding) :",
 aboutVibeText: "Développée avec assistance IA (« vibecoding ») – pas parfaite, en évolution continue. Les retours et suggestions sont les bienvenus.",
 aboutLangReqTitle: "Demandes de langues :",
 aboutLangReqText: "D'autres langues ou dialectes peuvent être ajoutés sur demande.",
 aboutCostTitle: "Coûts & transparence des API :",
 aboutCostText: "Initiative personnelle non commerciale, 100 % gratuite et sans frais cachés. Les API gratuites ont des limites quotidiennes (ex. MyMemory : ~5 000 caractères/jour sans e-mail, ~50 000 avec e-mail). L'utilisation d'une clé personnelle Google Gemini API peut entraîner des frais côté utilisateur selon votre forfait Google."
 },
 en: {
 labelDefaultTargetLang: "Default target language / Foreign language",
 btnExitGame180: "✓ Exit 180° view",
 pullDownCue: "↓ Pull down for all quick-phrase categories & dialog paths",
 roomSubHint: "For 30+ participants and multilingual sessions: create or join a room code. Local browser tab sync is active with no participant cap; cross-device live sync requires optional Supabase setup.",
 replayOnboardingLabel: "Watch the quick intro again:",
 btnReplayOnboarding: "👋 Start intro",
 aboutTitle: "ℹ️ About the App · MerhaBlah",
 aboutOriginTitle: "Origin & Purpose:",
 aboutOriginText: "Created out of a personal need for barrier-free multilingual exchange in diverse friend groups and everyday encounters without a shared language.",
 aboutVibeTitle: "Development Transparency (Vibecoding):",
 aboutVibeText: "Built via AI-assisted development (“vibecoding”) — not perfect, continuously evolving, and feedback is always welcome.",
 aboutLangReqTitle: "Language Requests:",
 aboutLangReqText: "Additional languages or dialects can be added upon request.",
 aboutCostTitle: "Cost & API Transparency:",
 aboutCostText: "Non-commercial personal initiative, 100% free with no hidden costs. Free translation APIs have daily limits (e.g., MyMemory ~5,000 chars/day without email, ~50,000 with email). Entering a personal Google Gemini API key may incur user-side API charges depending on your Google account quota."
 },
 ku: {
 labelDefaultTargetLang: "Zimanê armancê yê standard / Zimanê biyanî",
 btnExitGame180: "✓ Dîtina 180° bigire",
 pullDownCue: "↓ Ji bo hemû kategoriyên bilez û rêyên diyalogê ber bi jêr ve bikişîne",
 roomSubHint: "Ji bo 30+ beşdarvanan û civînên pirzimanî: Koda odeyê çêke an tevlî bibe. Senkronîzasyona herêmî di gerokê de bê sînorê beşdaran çalak e; senkronîzasyona di navbera cîhazan de sazkirina Supabase ya vebijêrkî hewce dike.",
 replayOnboardingLabel: "Danasîna kurt dîsa bibîne:",
 btnReplayOnboarding: "👋 Danasînê dest pê bike",
 aboutTitle: "ℹ️ Derbarê Sepanê de · MerhaBlah",
 aboutOriginTitle: "Çavkanî û Armanc:",
 aboutOriginText: "Ji pêdiviya kesane ya ji bo ragihandina pirzimanî ya bê asteng di komên hevalan û hevdîtinên rojane de çêbû.",
 aboutVibeTitle: "Zelaliya Pêşvebirinê (Vibecoding):",
 aboutVibeText: "Bi alîkariya AI („Vibecoding“) hatiye çêkirin – ne bêkêmasî ye, her tim tê pêşxistin. Pêşniyar û nirxandin bi kêfxweşî tên pêşwazîkirin.",
 aboutLangReqTitle: "Daxwazên Zimanan:",
 aboutLangReqText: "Li ser daxwazê ziman an zaravayên nû dikarin werin zêdekirin.",
 aboutCostTitle: "Mesref û Zelaliya API:",
 aboutCostText: "Destpêşxeriyek kesane ya ne-bazirganî ye, 100 % belaş e. API-yên belaş sînorên rojane hene (mînak MyMemory: bê e-name ~5.000 tîp/roj, bi e-name ~50.000 tîp/roj). Heke tu mifteya xwe ya Google Gemini API binivîsî, li gorî hesabê te yê Google dibe ku mesrefên bikarhêner çêbibin."
 },
 ary: {
 labelDefaultTargetLang: "اللغة المستهدفة الافتراضية / اللغة الأجنبية",
 btnExitGame180: "✓ خروج من وضع 180°",
 pullDownCue: "↓ جر لتحت باش تفتح جميع فئات الجمل السريعة ومسارات الحوار",
 roomSubHint: "لأكثر من 30 مشارك ومشاركة والاجتماعات متعددة اللغات: أنشئ كود غرفة أو انضم إليه. المزامنة المحلية داخل المتصفح خدامة بلا حد للمشاركين؛ المزامنة المباشرة بين أجهزة مختلفة كتحتاج إعداد Supabase اختياري.",
 replayOnboardingLabel: "عاود شوف التقديم القصير:",
 btnReplayOnboarding: "👋 بدا التقديم",
 aboutTitle: "ℹ️ حول التطبيق · MerhaBlah",
 aboutOriginTitle: "الأصل والهدف:",
 aboutOriginText: "تدار هاد التطبيق من حاجة شخصية للتواصل المتعدد اللغات بلا حواجز وسط مجموعات الأصدقاء واللقاءات اليومية بلا لغة مشتركة.",
 aboutVibeTitle: "شفافية التطوير (Vibecoding):",
 aboutVibeText: "تّبنى باستعمال التطوير بمساعدة الذكاء الاصطناعي («Vibecoding») – ماشي مثالي وكيتطور باستمرار، وأي ملاحظة ولا اقتراح مرحب به.",
 aboutLangReqTitle: "طلب لغات إضافية:",
 aboutLangReqText: "يمكن نزيدو لغات ولا لهجات أخرى حسب الطلب.",
 aboutCostTitle: "التكلفة وشفافية API:",
 aboutCostText: "مبادرة شخصية غير ربحية ومجانية 100% بلا مصاريف مخفية. خدمات الترجمة المجانية عندها حدود يومية (مثلاً MyMemory: حوالي 5.000 حرف/يوم بلا إيميل و50.000 بالإيميل). إلا دخلتي مفتاح Google Gemini API خاص بيك، تقدر تكون تكاليف حسب استهلاكك وحسابك في Google."
 }
 };
 Object.keys(EXTRA_I18N).forEach((k) => {
 if (UI_I18N[k]) {
 const extUi = window.MERHABLAH_LANGS?.[k]?.ui || {};
 Object.assign(UI_I18N[k], EXTRA_I18N[k], V14_I18N[k] || {}, extUi);
 }
 });

 // Alle weiteren modularen Sprachpakete aus window.MERHABLAH_LANGS in UI_I18N registrieren
 Object.keys(window.MERHABLAH_LANGS || {}).forEach((code) => {
 const extUi = window.MERHABLAH_LANGS[code]?.ui;
 if (!extUi) return;
 if (!UI_I18N[code]) {
 UI_I18N[code] = { ...UI_I18N.en, ...extUi };
 } else {
 Object.assign(UI_I18N[code], extUi);
 }
 });

 const SEND_WORD_BY_LANG = {};
 Object.keys(LANG_META).forEach((code) => {
 SEND_WORD_BY_LANG[code] = UI_I18N[code]?.btnSend || "Send";
 });

 const STORAGE_KEY = "merhablah_v10_settings";
 const APP_STATE_KEY = "merhablah_app_state";
 const CUSTOM_PHRASES_KEY = "merhablah_v6_custom_phrases";
 const QUICK_OWN_KEY = "merhablah_v10_quick_own";
 const SEEN_NATIVE_KEY = "merhablah_v9_seen_native";
 const LEARN_STATUS_KEY = "merhablah_v9_learn_status";
 const VALID_LANGS = Object.keys(LANG_META);

 const DEFAULT_SB_URL = "https://uikgwehszvzlxtkqiepj.supabase.co";
 const DEFAULT_SB_KEY = "sb_publishable_G8S_0sAyfnvGDsXgV7PRbA_guh4scqc";

 let settings = {
 uiLang: "de",
 theme: "dark",
 provider: "mymemory",
 mmEmail: "",
 gmKey: "",
 ltUrl: "",
 ltKey: "",
 sbUrl: "",
 sbAnonKey: "",
 sbCleared: false,
 quickCardLangs: [],
 userName: "",
 userPronouns: "",
 preferredMicId: "",
 preferredSpeakerId: "",
 useCases: [],
 pullDownEnabled: true,
 numpadLeftHanded: false,
 uiScale: 1,
 motionMode: "auto",
 autoLiteDetected: false,
 autoLiteNoticeShown: false,
 offlineOnlyMode: false,
 allowOnlineTranslate: true,
 allowSupabaseSync: true,
 allowVoiceInput: true,
 privacyAcknowledged: false,
 roomAutoFocus: true
 };

 function isSystemReducedMotion() {
 return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
 }

 function isLiteModeActive() {
 const mode = settings.motionMode || "auto";
 if (mode === "lite") return true;
 if (mode === "full") return false;
 return settings.autoLiteDetected === true || isSystemReducedMotion();
 }
 window.isLiteModeActive = isLiteModeActive;

 function syncMotionModeUI() {
 const mode = settings.motionMode || "auto";
 const lite = isLiteModeActive();
 document.querySelectorAll(".motion-mode-btn").forEach((b) => {
 b.classList.toggle("active", b.dataset.motion === mode);
 });
 const stEl = document.getElementById("motionModeStatus");
 if (!stEl) return;
 if (mode === "lite") {
 stEl.textContent = t("motionStatusLite");
 } else if (mode === "full") {
 stEl.textContent = t("motionStatusFull");
 } else if (settings.autoLiteDetected === true) {
 stEl.textContent = t("motionStatusAutoLite");
 } else if (isSystemReducedMotion()) {
 stEl.textContent = t("motionStatusSys");
 } else {
 stEl.textContent = t("motionStatusAutoFull");
 }
 stEl.style.color = lite ? "var(--teal)" : "var(--muted)";
 }

 function applyMotionMode(nextMode) {
 if (nextMode === "auto" || nextMode === "lite" || nextMode === "full") {
 settings.motionMode = nextMode;
 }
 const lite = isLiteModeActive();
 document.body.classList.toggle("lite-mode", lite);
 syncMotionModeUI();
 if (typeof window.onLiteModeChanged === "function") {
 window.onLiteModeChanged(lite);
 }
 }
 window.applyMotionMode = applyMotionMode;

 function triggerAutoLiteMode() {
 if ((settings.motionMode || "auto") !== "auto") return false;
 if (settings.autoLiteDetected === true) return false;
 settings.autoLiteDetected = true;
 const shouldToast = settings.autoLiteNoticeShown !== true;
 settings.autoLiteNoticeShown = true;
 persistSettings();
 applyMotionMode("auto");
 if (shouldToast && typeof showAppToast === "function") {
 showAppToast("Leichtmodus aktiviert (damit die App auf diesem Gerät flüssiger läuft). Jederzeit in den Einstellungen änderbar.");
 }
 return true;
 }
 window.triggerAutoLiteMode = triggerAutoLiteMode;

 function isOnlineTranslateAllowed() {
 return !settings.offlineOnlyMode && settings.allowOnlineTranslate !== false;
 }
 function isSupabaseSyncAllowed() {
 return !settings.offlineOnlyMode && settings.allowSupabaseSync !== false;
 }
 function isVoiceInputAllowed() {
 return !settings.offlineOnlyMode && settings.allowVoiceInput !== false;
 }
 function syncPrivacyControlUI() {
 const offEl = document.getElementById("privacyOfflineOnlyToggle");
 const trEl = document.getElementById("privacyAllowTranslateToggle");
 const sbEl = document.getElementById("privacyAllowSupabaseToggle");
 const vcEl = document.getElementById("privacyAllowVoiceToggle");
 const subBox = document.getElementById("privacyServiceTogglesBox");
 const pill = document.getElementById("privacyModeStatusPill");
 const isOff = !!settings.offlineOnlyMode;
 if (offEl) offEl.checked = isOff;
 if (trEl) trEl.checked = settings.allowOnlineTranslate !== false;
 if (sbEl) sbEl.checked = settings.allowSupabaseSync !== false;
 if (vcEl) vcEl.checked = settings.allowVoiceInput !== false;
 if (subBox) subBox.classList.toggle("is-disabled", isOff);
 if (pill) {
 if (isOff) {
 pill.textContent = t("privPillOff");
 pill.className = "badge ok";
 } else if (!isOnlineTranslateAllowed() || !isSupabaseSyncAllowed() || !isVoiceInputAllowed()) {
 pill.textContent = t("privPillPart");
 pill.className = "badge";
 } else {
 pill.textContent = t("privPillOn");
 pill.className = "badge ok";
 }
 }
 const sbPill = document.getElementById("supabaseStatusPill");
 if (sbPill) {
 const cfg = typeof getEffectiveSupabaseConfig === "function" ? getEffectiveSupabaseConfig() : null;
 if (!isSupabaseSyncAllowed()) {
 sbPill.textContent = t("sbPillOff");
 sbPill.className = "badge";
 } else if (cfg && cfg.url && cfg.key) {
 sbPill.textContent = cfg.isDefault ? t("sbPillDefault") : t("sbPillCustom");
 sbPill.className = "badge ok";
 } else {
 sbPill.textContent = t("sbPillLocal");
 sbPill.className = "badge";
 }
 }
 }
 function applyPrivacyModeEffects() {
 syncPrivacyControlUI();
 if (typeof updateEngineUI === "function") updateEngineUI();
 if (typeof updateAudioControlsVisibility === "function") updateAudioControlsVisibility();
 if (!isVoiceInputAllowed() && typeof stopVoiceInput === "function") stopVoiceInput();
 if (!isSupabaseSyncAllowed() && typeof roomPollTimer !== "undefined" && roomPollTimer) {
 clearInterval(roomPollTimer);
 roomPollTimer = null;
 if (activeRoomCode && typeof setRoomSyncStatus === "function") {
 setRoomSyncStatus("local", "Online-Gruppenchat ist in den Datenschutz-Einstellungen ausgeschaltet.");
 }
 } else if (isSupabaseSyncAllowed() && activeRoomCode && typeof restartRoomPollingIfNeeded === "function") {
 restartRoomPollingIfNeeded();
 }
 }

 // Globaler reaktiver Sprach-State (Single Source of Truth -> behebt Darija-Reset-Bug)
 const AppState = {
 appLang: "de",
 sourceLang: "de",
 defaultTargetLang: "en",
 _listeners: new Set(),

 isValidLang(code) {
 return typeof code === "string" && VALID_LANGS.includes(code);
 },

 fallbackOtherLang(lang) {
 return lang === "de" ? "en" : "de";
 },

 load() {
 let persisted = null;
 try {
 persisted = JSON.parse(localStorage.getItem(APP_STATE_KEY) || "null");
 } catch (_) {}

 const initialApp = this.isValidLang(persisted?.appLang)
 ? persisted.appLang
 : (this.isValidLang(settings.uiLang) ? settings.uiLang : "de");

 const initialSrc = this.isValidLang(persisted?.sourceLang)
 ? persisted.sourceLang
 : initialApp;

 let initialTgt = this.isValidLang(persisted?.defaultTargetLang)
 ? persisted.defaultTargetLang
 : this.fallbackOtherLang(initialSrc);

 if (initialTgt === initialSrc) {
 initialTgt = this.fallbackOtherLang(initialSrc);
 }

 this.appLang = initialApp;
 this.sourceLang = initialSrc;
 this.defaultTargetLang = initialTgt;
 settings.uiLang = this.appLang;
 this.save();
 },

 save() {
 settings.uiLang = this.appLang;
 try {
 localStorage.setItem(APP_STATE_KEY, JSON.stringify({
 appLang: this.appLang,
 sourceLang: this.sourceLang,
 defaultTargetLang: this.defaultTargetLang
 }));
 } catch (_) {}
 persistSettings();
 },

 subscribe(fn) {
 if (typeof fn === "function") this._listeners.add(fn);
 return () => this._listeners.delete(fn);
 },

 set(patch = {}, meta = {}) {
 const prev = {
 appLang: this.appLang,
 sourceLang: this.sourceLang,
 defaultTargetLang: this.defaultTargetLang
 };

 const nextApp = this.isValidLang(patch.appLang) ? patch.appLang : this.appLang;
 let nextSrc = this.isValidLang(patch.sourceLang) ? patch.sourceLang : this.sourceLang;
 let nextTgt = this.isValidLang(patch.defaultTargetLang) ? patch.defaultTargetLang : this.defaultTargetLang;

 if (patch.appLang && !patch.sourceLang && meta.syncSourceWithApp !== false) {
 if (nextTgt === nextApp) {
 nextTgt = prev.sourceLang !== nextApp ? prev.sourceLang : this.fallbackOtherLang(nextApp);
 }
 nextSrc = nextApp;
 }

 if (nextSrc === nextTgt) {
 if (patch.sourceLang && !patch.defaultTargetLang) {
 nextTgt = prev.sourceLang !== nextSrc ? prev.sourceLang : this.fallbackOtherLang(nextSrc);
 } else if (patch.defaultTargetLang && !patch.sourceLang) {
 nextSrc = prev.defaultTargetLang !== nextTgt ? prev.defaultTargetLang : this.fallbackOtherLang(nextTgt);
 } else {
 nextTgt = this.fallbackOtherLang(nextSrc);
 }
 }

 const changed =
 nextApp !== prev.appLang ||
 nextSrc !== prev.sourceLang ||
 nextTgt !== prev.defaultTargetLang;

 this.appLang = nextApp;
 this.sourceLang = nextSrc;
 this.defaultTargetLang = nextTgt;
 this.save();

 if (changed || meta.force) {
 this._listeners.forEach((fn) => {
 try { fn({ ...this }, prev, meta); } catch (_) {}
 });
 }
 },

 swapSourceAndTarget() {
 this.set({
 sourceLang: this.defaultTargetLang,
 defaultTargetLang: this.sourceLang
 }, { origin: "swap" });
 }
 };

 function syncAllLanguageControls() {
 const bindings = [
 ["headerNativeSelect", AppState.appLang],
 ["menuNativeSelect", AppState.appLang],
 ["modalNativeLang", AppState.appLang],
 ["modalDefaultTargetLang", AppState.defaultTargetLang],
 ["srcLang", AppState.sourceLang],
 ["tgtLang", AppState.defaultTargetLang],
 ["learnTargetLang", AppState.defaultTargetLang],
 ["gameLangSelect", AppState.defaultTargetLang],
 ["roomLangSelect", AppState.sourceLang],
 ["roomQuickLangSelect", AppState.sourceLang]
 ];
 bindings.forEach(([id, val]) => {
 const el = document.getElementById(id);
 if (el && el.value !== val) el.value = val;
 });
 }

 let lastTranslation = "";
 let activeCloudMode = null; // null | 'std' | 'own'
 let tandemMode = "flip";
 let tandemSwapped = false;
 let tandemActiveTurn = "me";
 let lastActiveTandemPair = null;
 let lastMePair = null;
 let lastPartnerPair = null;
 let deckFilter = "again";
 let deckIndex = 0;
 let cardShowingBack = false;
 let editingCardId = null;
 let activeRoomCode = "";
 let roomChannel = null;

 const UI_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;
 function cleanUiText(str) {
 if (typeof str !== "string") return str;
 return str.replace(UI_EMOJI_RE, "").replace(/\s{2,}/g, " ").trim();
 }

 function t(key) {
 const pack = UI_I18N[AppState.appLang] || UI_I18N.de;
 const val = pack[key] || UI_I18N.de[key] || key;
 return typeof val === "string" ? cleanUiText(val) : val;
 }

 function toggleBookmarkMenu(forceOpen) {
 const panel = document.getElementById("bookmarkPanel");
 const btn = document.getElementById("bookmarkToggleBtn");
 const arrow = document.getElementById("bookmarkArrow");
 if (!panel) return;
 const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : panel.classList.contains("hidden");
 panel.classList.toggle("hidden", !shouldOpen);
 if (btn) btn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
 document.getElementById("bottomMenuBtn")?.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
 if (arrow) arrow.textContent = shouldOpen ? "▴" : "▾";
 if (shouldOpen) {
 setTimeout(() => {
 document.getElementById("closeLauncherBtn")?.focus({ preventScroll: true });
 }, 20);
 }
 }

 function populateAllLanguageSelects() {
 const rawLangs = window.MERHABLAH_REGISTRY?.languages || Object.entries(LANG_META).map(([code, m]) => ({
 code, native: m.name, label: m.label || m.name
 }));
 const langs = [...rawLangs].sort((a, b) =>
 String(a.label || a.native || a.code).localeCompare(String(b.label || b.native || b.code), "de", { sensitivity: "base" })
 );
 const selectIds = [
 "headerNativeSelect",
 "menuNativeSelect",
 "modalNativeLang",
 "modalDefaultTargetLang",
 "srcLang",
 "tgtLang",
 "roomLangSelect",
 "learnTargetLang",
 "gameLangSelect"
 ];
 selectIds.forEach((id) => {
 const sel = document.getElementById(id);
 if (!sel) return;
 sel.innerHTML = "";
 langs.forEach((l) => {
 const opt = document.createElement("option");
 opt.value = l.code;
 opt.textContent = `${l.native} (${l.code.toUpperCase()})`;
 sel.appendChild(opt);
 });
 });

 const quickRoomSel = document.getElementById("roomQuickLangSelect");
 if (quickRoomSel) {
 quickRoomSel.innerHTML = "";
 langs.forEach((l) => {
 const opt = document.createElement("option");
 opt.value = l.code;
 const shortWord = String(l.native || l.label || l.code).split(/[(\s/]/)[0] || l.code.toUpperCase();
 opt.textContent = shortWord;
 opt.title = `${l.native} (${l.code.toUpperCase()})`;
 quickRoomSel.appendChild(opt);
 });
 }

 const pillsBox = document.getElementById("nativePills");
 if (pillsBox) {
 pillsBox.innerHTML = "";
 langs.forEach((l) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "native-pill";
 btn.dataset.uiLang = l.code;
 btn.textContent = l.native;
 pillsBox.appendChild(btn);
 });
 }
 }

 function init() {
 try {
 const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
 if (saved) settings = { ...settings, ...saved };
 } catch (_) {}

 populateAllLanguageSelects();
 AppState.load();
 syncAllLanguageControls();

 AppState.subscribe((state, prev) => {
 syncAllLanguageControls();
 if (state.appLang !== prev.appLang) {
 applyUILanguage(state.appLang, false);
 }
 onLangChange();
 if (document.getElementById("view-learn")?.classList.contains("active")) {
 deckIndex = 0;
 renderFlashcard();
 }
 if (document.getElementById("view-game")?.classList.contains("active")) {
 renderGameTurn();
 }
 if (document.getElementById("view-room")?.classList.contains("active")) {
 renderRoomFeed();
 }
 if (document.getElementById("view-home")?.classList.contains("active")) {
 renderDashboard();
 }
 });

 applyTheme(settings.theme || "dark");
 document.documentElement.setAttribute("data-design-look", settings.designLook === "direct" ? "direct" : "pop");
 document.documentElement.setAttribute("data-accent", ["lime", "mint", "coral", "blue", "yellow", "pink"].includes(settings.accentColor) ? settings.accentColor : "lime");
 document.querySelectorAll(".design-look-btn").forEach((b) => b.classList.toggle("active", b.dataset.look === (settings.designLook === "direct" ? "direct" : "pop")));
 document.querySelectorAll(".accent-swatch-btn").forEach((b) => b.classList.toggle("active", b.dataset.accent === (settings.accentColor || "lime")));
 applyUILanguage(AppState.appLang, false);
 syncAllLanguageControls();
 updateTandemLabels();

 // Full-Screen Launcher Overlay
 document.getElementById("bookmarkToggleBtn")?.addEventListener("click", (e) => {
 e.stopPropagation();
 toggleBookmarkMenu();
 });
 document.getElementById("closeLauncherBtn")?.addEventListener("click", () => toggleBookmarkMenu(false));
 document.getElementById("menuFastBubblesBtn")?.addEventListener("click", () => {
 toggleBookmarkMenu(false);
 resetToDialogCategories();
 openDialogGraphOverlay();
 });
 document.getElementById("bookmarkPanel")?.addEventListener("click", (e) => {
 if (e.target.id === "bookmarkPanel") toggleBookmarkMenu(false);
 });

 // Muttersprache direkt oben wählen
 document.querySelectorAll(".native-pill[data-ui-lang]").forEach((btn) => {
 btn.addEventListener("click", () => setNativeLanguage(btn.dataset.uiLang));
 });

 // firstVisitNativeBanner wird durch Schritt 1 des personalisierten Onboardings abgelöst
 if (settings.userName) {
 const rs = document.getElementById("roomSenderInput");
 if (rs && !rs.value.trim()) rs.value = settings.userName;
 }
 ["headerNativeSelect", "menuNativeSelect"].forEach((id) => {
 const sel = document.getElementById(id);
 if (sel) {
 sel.value = AppState.appLang;
 sel.addEventListener("change", () => setNativeLanguage(sel.value));
 }
 });

 window.addEventListener("scroll", () => {
 document.getElementById("mainHeader")?.classList.toggle("scrolled", window.scrollY > 24);
 }, { passive: true });

 // Navigation
 document.getElementById("brandHomeBtn")?.addEventListener("click", () => {
 toggleBookmarkMenu(false);
 switchTab("home");
 });
 document.querySelectorAll(".drawer-nav-btn[data-tab]").forEach((btn) => {
 btn.addEventListener("click", () => {
 switchTab(btn.dataset.tab);
 toggleBookmarkMenu(false);
 });
 });
 document.querySelectorAll("button[data-jump]").forEach((btn) => {
 btn.addEventListener("click", () => switchTab(btn.dataset.jump));
 });

 // Theme Toggle (Header + Menü synchron)
 ["themeToggleBtn", "menuThemeToggleBtn"].forEach((id) => {
 document.getElementById(id)?.addEventListener("click", () => {
 settings.theme = settings.theme === "light" ? "dark" : "light";
 applyTheme(settings.theme);
 persistSettings();
 });
 });

 // Sprachwahl Übersetzer & Tandem -> zentral über AppState
 document.getElementById("srcLang").addEventListener("change", (e) => {
 AppState.set({ sourceLang: e.target.value }, { origin: "srcLang" });
 });
 document.getElementById("tgtLang").addEventListener("change", (e) => {
 AppState.set({ defaultTargetLang: e.target.value }, { origin: "tgtLang" });
 });
 document.getElementById("swapLangBtn").addEventListener("click", swapLangs);

 // Schwebende Schnellwahl-Buttons (Standard vs. Eigene)
 document.getElementById("cloudStdBtn").addEventListener("click", () => toggleQuickCloud("std"));
 document.getElementById("cloudOwnBtn").addEventListener("click", () => toggleQuickCloud("own"));

 // Live-Übersetzer
 const inputEl = document.getElementById("inputText");
 inputEl.addEventListener("keydown", (e) => {
 if (e.isComposing) return;
 if (e.key === "Enter" && !e.shiftKey) {
 e.preventDefault();
 handleTranslate();
 }
 });
 document.getElementById("btnTranslate").addEventListener("click", handleTranslate);
 document.getElementById("clearLiveBtn").addEventListener("click", clearLive);
 document.getElementById("copyBtn").addEventListener("click", copyTranslation);
 document.getElementById("saveQuickBtn").addEventListener("click", saveCurrentToQuickOwn);
 document.getElementById("savePhraseBtn").addEventListener("click", saveCurrentToLocal);

 // Tandem Talk
 document.getElementById("mode180Btn").addEventListener("click", () => setTandemMode("180"));
 document.getElementById("modeFlipBtn").addEventListener("click", () => setTandemMode("flip"));
 document.getElementById("tandemInfoToggleBtn").addEventListener("click", () => {
 document.getElementById("tandemInfoBox").classList.toggle("hidden");
 });
 document.getElementById("sendMeBtn").addEventListener("click", () => sendTandemText("me"));
 document.getElementById("sendPartnerBtn").addEventListener("click", () => sendTandemText("partner"));
 document.getElementById("meInput").addEventListener("keydown", (e) => {
 if (e.key === "Enter") sendTandemText("me");
 });
 document.getElementById("partnerInput").addEventListener("keydown", (e) => {
 if (e.key === "Enter") sendTandemText("partner");
 });
 document.getElementById("starMeBtn").addEventListener("click", () => starTandemTurn("me"));
 document.getElementById("starPartnerBtn").addEventListener("click", () => starTandemTurn("partner"));

 // Gruppengespräch (v14.26 · Supabase Live-Sync + QR-Dock)
 document.getElementById("roomCreateBtn").addEventListener("click", () => joinRoom(generateSecureRoomCode(), { isCreator: true }));
 document.getElementById("roomJoinBtn").addEventListener("click", () => joinRoom(document.getElementById("roomCodeInput").value));
 document.getElementById("roomCodeInput")?.addEventListener("keydown", (e) => {
 if (e.key === "Enter") joinRoom(e.target.value);
 });
 document.getElementById("roomRefreshBtn")?.addEventListener("click", () => manualRefreshRoom());
 document.getElementById("roomSyncRetryBtn")?.addEventListener("click", () => manualRefreshRoom());
 document.getElementById("roomSyncDismissBtn")?.addEventListener("click", () => {
 document.getElementById("roomSyncErrorBar")?.classList.add("hidden");
 });
 document.getElementById("roomStatusBadge")?.addEventListener("click", () => showRoomSyncStatusInfo());
 document.getElementById("roomActiveCodePill")?.addEventListener("click", () => toggleRoomQrView());
 document.getElementById("roomShareBtn")?.addEventListener("click", () => toggleRoomQrView());
 document.getElementById("closeRoomQrModalBtn")?.addEventListener("click", closeRoomQrModal);
 document.getElementById("roomQrModal")?.addEventListener("click", (e) => {
 if (e.target.id === "roomQrModal") closeRoomQrModal();
 });
 document.getElementById("roomQrCopyLinkBtn")?.addEventListener("click", () => copyRoomShareLink());
 document.getElementById("roomQrCopyCodeBtn")?.addEventListener("click", () => copyRoomShareCode());
 document.getElementById("roomQrNativeShareBtn")?.addEventListener("click", () => shareActiveRoomNative());
 document.getElementById("roomQrPinToggleBtn")?.addEventListener("click", () => {
 toggleRoomQrDock(!roomQrDockPinned);
 if (roomQrDockPinned) closeRoomQrModal();
 });
 document.getElementById("roomQrDockCopyLinkBtn")?.addEventListener("click", () => copyRoomShareLink());
 document.getElementById("roomQrDockCopyCodeBtn")?.addEventListener("click", () => copyRoomShareCode());
 document.getElementById("roomQrDockExpandBtn")?.addEventListener("click", () => openRoomQrModal());
 document.getElementById("roomQrDockCloseBtn")?.addEventListener("click", () => toggleRoomQrDock(false));
 document.getElementById("sbUseDefaultBtn")?.addEventListener("click", () => {
 draftSbCleared = false;
 const u = document.getElementById("sbUrlInput");
 const k = document.getElementById("sbAnonInput");
 if (u) u.value = "";
 if (k) k.value = "";
 updateSettingsSbPillDraft();
 updateSettingsDirtyUI();
 });
 document.getElementById("sbClearBtn")?.addEventListener("click", () => {
 draftSbCleared = true;
 const u = document.getElementById("sbUrlInput");
 const k = document.getElementById("sbAnonInput");
 if (u) u.value = "";
 if (k) k.value = "";
 updateSettingsSbPillDraft();
 updateSettingsDirtyUI();
 });
 document.getElementById("roomLeaveBtn")?.addEventListener("click", leaveRoom);
 document.getElementById("roomSetupToggleBtn")?.addEventListener("click", () => toggleRoomSetupPanel());
 document.getElementById("roomRecoverBtn")?.addEventListener("click", recoverLastRoomSession);
 document.getElementById("roomRecoverDismissBtn")?.addEventListener("click", dismissRoomRecoveryBanner);
 document.getElementById("roomWlanHintCloseBtn")?.addEventListener("click", () => {
 roomWlanHintDismissed = true;
 document.getElementById("roomWlanHint")?.classList.add("hidden");
 });
 document.getElementById("roomNewMsgsBtn")?.addEventListener("click", () => {
 const feed = document.getElementById("roomFeed");
 if (feed) feed.scrollTop = feed.scrollHeight;
 document.getElementById("roomNewMsgsBtn")?.classList.add("hidden");
 });
 document.getElementById("roomFeed")?.addEventListener("scroll", () => {
 const feed = document.getElementById("roomFeed");
 if (!feed) return;
 const nearBottom = (feed.scrollHeight - feed.scrollTop - feed.clientHeight) < 56;
 if (nearBottom) document.getElementById("roomNewMsgsBtn")?.classList.add("hidden");
 }, { passive: true });
 document.querySelectorAll("#roomFilterPills .room-filter-pill").forEach((pill) => {
 pill.addEventListener("click", () => {
 roomActiveFilter = pill.dataset.roomFilter || "all";
 const sel = document.getElementById("roomFilterLangSelect");
 if (sel) sel.value = roomActiveFilter;
 document.querySelectorAll("#roomFilterPills .room-filter-pill").forEach((p) => {
 p.classList.toggle("active", p.dataset.roomFilter === roomActiveFilter);
 });
 renderRoomFeed({ force: true });
 });
 });
 document.getElementById("roomRoleQuickBtn")?.addEventListener("click", () => {
 setRoomComposerRole(roomComposerRole === "interpreter" ? "participant" : "interpreter");
 });
 document.getElementById("roomSenderInput")?.addEventListener("input", () => {
 if (activeRoomCode) broadcastRoomPresence(false);
 });
 document.getElementById("roomPronounsInput")?.addEventListener("input", (e) => {
 settings.userPronouns = e.target.value.trim().slice(0, 28);
 persistSettings();
 if (activeRoomCode) broadcastRoomPresence(false);
 });
 document.getElementById("roomAudioInfoBtn")?.addEventListener("click", openAudioHelpModal);
 document.getElementById("liveAudioInfoBtn")?.addEventListener("click", openAudioHelpModal);
 document.getElementById("tandemAudioInfoBtn")?.addEventListener("click", openAudioHelpModal);
 document.getElementById("roomTemplateBtn")?.addEventListener("click", openRoomTemplateModal);
 document.getElementById("roomInfoPopCloseBtn")?.addEventListener("click", () => toggleRoomInfoPopover(false));
 document.getElementById("roomInfoPopRefreshBtn")?.addEventListener("click", () => {
 toggleRoomInfoPopover(false);
 manualRefreshRoom();
 });
 document.getElementById("roomInfoPopQrBtn")?.addEventListener("click", () => {
 toggleRoomInfoPopover(false);
 openRoomQrModal();
 });
 document.querySelectorAll(".proto-studio-tab[data-proto-tab]").forEach((btn) => {
 btn.addEventListener("click", () => switchProtoStudioTab(btn.dataset.protoTab));
 });
 document.getElementById("protoGoToExportBtn")?.addEventListener("click", () => {
 saveRoomTemplateFromUI();
 switchProtoStudioTab("export");
 });
 document.getElementById("protoWsSyncFromRoomBtn")?.addEventListener("click", () => {
 syncProtocolDraftWithRoomMessages(true);
 renderProtoWorkspaceList();
 updateProtoCharEstimate();
 showAppToast("Beiträge aus dem Raum aktualisiert ✓");
 });
 document.getElementById("roomExportFilterSelect")?.addEventListener("change", () => {
 applyProtoFilterQuickSelect();
 });
 document.getElementById("protoQuickAgendaAddBtn")?.addEventListener("click", addQuickAgendaFromStudio);
 document.getElementById("protoQuickAgendaInput")?.addEventListener("keydown", (e) => {
 if (e.key === "Enter") { e.preventDefault(); addQuickAgendaFromStudio(); }
 });
 document.getElementById("protoAddItemBtn")?.addEventListener("click", addManualProtocolItem);
 document.querySelectorAll("#protoLayoutModeGrid .proto-mode-card").forEach((btn) => {
 btn.addEventListener("click", () => {
 const tpl = saveRoomTemplateFromUI();
 tpl.layoutMode = btn.dataset.layoutMode === "B" ? "B" : "A";
 saveRoomTemplateDirect(tpl);
 updateProtoStudioDesignUI(tpl);
 });
 });
 ["protoModTldrToggle", "protoModPictoToggle", "roomTplColTime", "roomTplColRole", "roomTplColSender", "roomTplColLang", "roomTplIncludeAgenda"].forEach((id) => {
 document.getElementById(id)?.addEventListener("change", () => {
 saveRoomTemplateFromUI();
 updateProtoCharEstimate();
 });
 });
 document.getElementById("roomTplApplyBtn")?.addEventListener("click", () => {
 saveRoomTemplateFromUI();
 showAppToast("Protokoll-Entwurf gespeichert ✓");
 });
 document.getElementById("roomTplResetBtn")?.addEventListener("click", resetRoomTemplateToDefault);
 document.getElementById("roomTplFillAttendeesBtn")?.addEventListener("click", fillRoomTemplateAttendees);
 document.getElementById("roomTplSavePresetBtn")?.addEventListener("click", saveCurrentRoomTemplateAsPreset);
 document.getElementById("roomTplDeletePresetBtn")?.addEventListener("click", deleteSelectedRoomTemplatePreset);
 document.getElementById("roomTplPresetSelect")?.addEventListener("change", (e) => loadRoomTemplatePresetByName(e.target.value));
 document.getElementById("roomTplExportJsonBtn")?.addEventListener("click", exportRoomTemplateJson);
 document.getElementById("roomTplImportJsonBtn")?.addEventListener("click", () => document.getElementById("roomTplImportFileInput")?.click());
 document.getElementById("roomTplImportFileInput")?.addEventListener("change", importRoomTemplateJson);

 document.getElementById("roomAgendaTopBtn")?.addEventListener("click", () => toggleRoomAgendaPanel());
 document.getElementById("roomAgendaToggleBtn")?.addEventListener("click", () => toggleRoomAgendaPanel(false));
 document.getElementById("roomAgendaToggleBtn")?.addEventListener("keydown", (e) => {
 if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleRoomAgendaPanel(false); }
 });
 document.getElementById("roomFocusExitBtn")?.addEventListener("click", () => exitRoomFocusMode(false));
 document.getElementById("roomFocusBackdrop")?.addEventListener("click", () => exitRoomFocusMode(false));
 document.getElementById("roomFocusPrefBtn")?.addEventListener("click", () => enterRoomFocusMode());
 document.getElementById("roomFocusHeaderToggleBtn")?.addEventListener("click", () => {
 exitRoomFocusMode(false);
 setTimeout(() => {
 const inp = document.getElementById("roomMsgInput");
 if (inp) {
 inp.focus();
 try { inp.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (_) {}
 }
 }, 60);
 });
 document.getElementById("roomMsgInput")?.addEventListener("focus", () => {
 setTimeout(() => {
 try {
 document.getElementById("roomMsgInput")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
 } catch (_) {}
 }, 260);
 });
 syncRoomFocusPrefUI();
 initRoomFocusViewportSync();
 document.getElementById("roomAgendaAddBtn")?.addEventListener("click", addRoomAgendaItem);
 document.getElementById("roomAgendaInput")?.addEventListener("keydown", (e) => {
 if (e.key === "Enter") { e.preventDefault(); addRoomAgendaItem(); }
 });

 document.getElementById("roomFormatToggleBtn")?.addEventListener("click", () => {
 const bar = document.getElementById("roomFormatBar");
 if (!bar) return;
 const hidden = bar.classList.toggle("hidden");
 document.getElementById("roomFormatToggleBtn")?.classList.toggle("active", !hidden);
 updateRoomComposerPreview();
 });
 document.querySelectorAll("#roomFormatBar .room-fmt-btn").forEach((btn) => {
 btn.addEventListener("click", () => applyRoomTextFormat(document.getElementById("roomMsgInput"), btn.dataset.fmt));
 });
 document.querySelectorAll("#roomEditFormatBar .room-fmt-btn").forEach((btn) => {
 btn.addEventListener("click", () => applyRoomTextFormat(document.getElementById("roomEditMsgTextarea"), btn.dataset.fmt));
 });
 document.getElementById("roomEditMsgTextarea")?.addEventListener("input", updateRoomEditPreview);
 document.getElementById("roomEditMsgTextarea")?.addEventListener("keydown", (e) => {
 if (e.isComposing) return;
 if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
 e.preventDefault();
 saveEditedRoomMessage();
 return;
 }
 if (e.key === "Enter") {
 handleSmartListEnter(e.target, e);
 }
 });
 document.getElementById("closeRoomEditMsgModalBtn")?.addEventListener("click", closeRoomEditMsgModal);
 document.getElementById("roomEditMsgModal")?.addEventListener("click", (e) => {
 if (e.target.id === "roomEditMsgModal") closeRoomEditMsgModal();
 });
 document.getElementById("roomEditMsgSaveBtn")?.addEventListener("click", saveEditedRoomMessage);
 document.getElementById("closeRoomTableBuilderBtn")?.addEventListener("click", closeRoomTableBuilder);
 document.getElementById("cancelRoomTableBuilderBtn")?.addEventListener("click", closeRoomTableBuilder);
 document.getElementById("roomTableBuilderModal")?.addEventListener("click", (e) => {
 if (e.target.id === "roomTableBuilderModal") closeRoomTableBuilder();
 });
 document.getElementById("roomTbAddColBtn")?.addEventListener("click", () => resizeRoomTableBuilder(0, 1));
 document.getElementById("roomTbDelColBtn")?.addEventListener("click", () => resizeRoomTableBuilder(0, -1));
 document.getElementById("roomTbAddRowBtn")?.addEventListener("click", () => resizeRoomTableBuilder(1, 0));
 document.getElementById("roomTbDelRowBtn")?.addEventListener("click", () => resizeRoomTableBuilder(-1, 0));
 document.getElementById("insertRoomTableBuilderBtn")?.addEventListener("click", insertRoomTableFromBuilder);
 document.querySelectorAll(".contact-reveal-btn").forEach((btn) => {
 btn.addEventListener("click", () => toggleProtectedContactEmail(btn.closest("[data-contact-slot]"), btn));
 });
 document.getElementById("settingsOpenAudioHelpBtn")?.addEventListener("click", () => {
 closeSettings(false);
 openAudioHelpModal();
 });
 document.getElementById("closeAudioHelpModalBtn")?.addEventListener("click", closeAudioHelpModal);
 document.getElementById("audioHelpModal")?.addEventListener("click", (e) => {
 if (e.target.id === "audioHelpModal") closeAudioHelpModal();
 });
 document.getElementById("audioDetectDevicesBtn")?.addEventListener("click", () => refreshAudioDeviceLists(true));
 document.getElementById("audioTestSpeakBtn")?.addEventListener("click", runAudioSpeakTest);
 document.getElementById("audioTestMicBtn")?.addEventListener("click", toggleAudioMicTest);
 document.getElementById("audioInputDeviceSelect")?.addEventListener("change", (e) => {
 settings.preferredMicId = e.target.value || "";
 persistSettings();
 showAppToast("Bevorzugtes Mikrofon gespeichert.");
 });
 document.getElementById("audioOutputDeviceSelect")?.addEventListener("change", (e) => {
 settings.preferredSpeakerId = e.target.value || "";
 persistSettings();
 showAppToast("Bevorzugter Lautsprecher gespeichert.");
 });
 document.getElementById("closeRoomExportModalBtn")?.addEventListener("click", closeRoomExportModal);
 document.getElementById("roomExportModal")?.addEventListener("click", (e) => {
 if (e.target.id === "roomExportModal") closeRoomExportModal();
 });
 document.getElementById("roomExportRunPdfBtn")?.addEventListener("click", () => runRoomExport("pdf"));
 document.getElementById("roomExportRunTxtBtn")?.addEventListener("click", () => runRoomExport("txt"));
 document.getElementById("roomExportRunMdBtn")?.addEventListener("click", () => runRoomExport("md"));
 document.getElementById("roomExportRunCsvBtn")?.addEventListener("click", () => runRoomExport("csv"));
 const onRoomLangSelected = (langVal, origin) => {
 AppState.set({ sourceLang: langVal }, { origin });
 if (activeRoomCode) {
 broadcastRoomPresence(false, true);
 renderRoomFeed({ force: true });
 }
 };
 document.getElementById("roomLangSelect")?.addEventListener("change", (e) => onRoomLangSelected(e.target.value, "roomLangSelect"));
 document.getElementById("roomQuickLangSelect")?.addEventListener("change", (e) => onRoomLangSelected(e.target.value, "roomQuickLangSelect"));
 document.getElementById("cloudIceBtn")?.addEventListener("click", () => toggleQuickCloud("ice"));
 document.getElementById("tandemIcebreakerBtn")?.addEventListener("click", triggerTandemIcebreaker);
 document.getElementById("closeIcebreakerModalBtn")?.addEventListener("click", closeIcebreakerModal);
 document.getElementById("icebreakerModal")?.addEventListener("click", (e) => {
 if (e.target.id === "icebreakerModal") closeIcebreakerModal();
 });
 document.getElementById("icebreakerRerollBtn")?.addEventListener("click", () => triggerTandemIcebreaker());
 document.getElementById("icebreakerSaveLearnBtn")?.addEventListener("click", saveCurrentIcebreakerToLearn);
 document.getElementById("tandemSwapSidesBtn")?.addEventListener("click", () => toggleTandemSideSwap());
 initTandemSideDragSwap();
 setTandemMode("flip");

 document.getElementById("roomMeetingToggleBtn")?.addEventListener("click", () => {
 roomMeetingMode = !roomMeetingMode;
 const btn = document.getElementById("roomMeetingToggleBtn");
 btn.classList.toggle("active", roomMeetingMode);
 btn.textContent = roomMeetingMode ? t("roomMeetingOn") : t("roomMeetingOff");
 setRoomComposerRole(roomMeetingMode ? "interpreter" : "participant");
 saveLastRoomSessionMeta();
 renderRoomFeed({ force: true });
 });
 document.getElementById("roomFilterLangSelect")?.addEventListener("change", (e) => {
 roomActiveFilter = e.target.value || "all";
 renderRoomFeed({ force: true });
 });
 document.getElementById("roomExportPdfBtn")?.addEventListener("click", openRoomExportModal);

 let roomTypingStopTimer = null;
 document.getElementById("roomMsgInput")?.addEventListener("input", () => {
 if (!activeRoomCode) return;
 broadcastRoomPresence(true);
 clearTimeout(roomTypingStopTimer);
 roomTypingStopTimer = setTimeout(() => broadcastRoomPresence(false), 2400);
 });

 const sendRoomMessage = async () => {
 if (!activeRoomCode) {
 showAppToast("Bitte zuerst einem Raum beitreten oder einen neuen Raum erstellen.");
 toggleRoomSetupPanel(true);
 return;
 }
 const inp = document.getElementById("roomMsgInput");
 const txt = inp.value.trim();
 if (!txt) return;
 const isProtoRole = roomComposerRole === "interpreter";
 if (!isProtoRole) {
 const waitMs = getRoomChatCooldownRemainingMs();
 if (waitMs > 0) {
 updateRoomSendCooldownUI();
 showAppToast(`Kurz durchatmen: max. 3 Chat-Nachrichten pro Minute (noch ${Math.ceil(waitMs / 1000)} Sek.) — so bleibt der Feed ruhig.`);
 return;
 }
 recordRoomChatSendTimestamp();
 }
 inp.value = "";
 inp.style.height = "auto";
 updateRoomComposerPreview();
 clearTimeout(roomTypingStopTimer);
 broadcastRoomPresence(false);

 const msgObj = {
 id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
 sessionId: roomSessionId,
 lang: AppState.sourceLang,
 sender: (document.getElementById("roomSenderInput")?.value.trim() || "").slice(0, 80),
 pronouns: (document.getElementById("roomPronounsInput")?.value.trim() || "").slice(0, 40),
 role: roomComposerRole === "interpreter" ? "interpreter" : "participant",
 text: txt.slice(0, 6000),
 ts: Date.now(),
 _pendingSync: isSupabaseConfigured()
 };
 const key = roomStorageKey(activeRoomCode);
 try {
 const msgs = JSON.parse(localStorage.getItem(key) || "[]");
 msgs.push(msgObj);
 localStorage.setItem(key, JSON.stringify(msgs.slice(-ROOM_MAX_MESSAGES)));
 saveLastRoomSessionMeta();
 } catch (_) {
 showAppToast("Hinweis: Lokaler Speicher voll — bitte Protokoll bald exportieren.");
 }
 renderRoomFeed({ force: true, scrollToBottom: true, skipRemote: true });
 if (isSupabaseConfigured()) {
 try {
 await supabaseInsertRoomMessage(activeRoomCode, msgObj);
 markLocalRoomMessageSynced(activeRoomCode, msgObj.id);
 setRoomSyncStatus("online", "");
 } catch (err) {
 handleSupabaseSyncError(err, "Nachricht lokal gespeichert — wird beim nächsten Abgleich gesendet.");
 }
 }
 roomChannel?.postMessage({ type: "sync", sessionId: roomSessionId });
 renderRoomFeed({ force: true, scrollToBottom: true, skipRemote: true });
 };
 document.getElementById("roomSendBtn").addEventListener("click", sendRoomMessage);
 document.getElementById("roomMsgInput")?.addEventListener("keydown", (e) => {
 if (e.isComposing) return;
 if (e.key === "Escape" && isRoomFocusActive()) {
 e.preventDefault();
 exitRoomFocusMode(true);
 return;
 }
 if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
 e.preventDefault();
 sendRoomMessage();
 return;
 }
 const fmtOpen = !document.getElementById("roomFormatBar")?.classList.contains("hidden");
 if (e.key === "Enter") {
 if (!fmtOpen && !e.shiftKey) {
 e.preventDefault();
 sendRoomMessage();
 return;
 }
 // Handy-sicherer Formatierungs-Modus oder Shift+Enter: neue Zeile + automatische Listen-Fortführung
 handleSmartListEnter(e.target, e);
 }
 });
 document.getElementById("roomMsgInput")?.addEventListener("input", (e) => {
 const el = e.target;
 el.style.height = "auto";
 el.style.height = Math.min(150, Math.max(40, el.scrollHeight)) + "px";
 updateRoomComposerPreview();
 });

 // Direktlink (?room=MRK-482) automatisch öffnen oder letzte lokale Sitzung zur Wiederherstellung anbieten
 initRoomDeepLinkOrRecovery();

 // Doom-Learning (synchronisiert über AppState -> kein Darija-Reset)
 const learnSel = document.getElementById("learnTargetLang");
 if (learnSel) {
 learnSel.value = AppState.defaultTargetLang;
 learnSel.addEventListener("change", (e) => {
 deckIndex = 0;
 AppState.set({ defaultTargetLang: e.target.value }, { origin: "learnTargetLang" });
 });
 }
 document.getElementById("deckAgainBtn").addEventListener("click", () => {
 deckFilter = "again"; deckIndex = 0;
 document.getElementById("deckAgainBtn").classList.add("active");
 document.getElementById("deckKnownBtn").classList.remove("active");
 renderFlashcard();
 });
 document.getElementById("deckKnownBtn").addEventListener("click", () => {
 deckFilter = "known"; deckIndex = 0;
 document.getElementById("deckKnownBtn").classList.add("active");
 document.getElementById("deckAgainBtn").classList.remove("active");
 renderFlashcard();
 });

 document.getElementById("learnDeckPickerToggle")?.addEventListener("click", () => {
 const drawer = document.getElementById("learnDeckDrawer");
 const btn = document.getElementById("learnDeckPickerToggle");
 const chev = document.getElementById("learnDeckChevron");
 if (!drawer || !btn) return;
 const open = drawer.classList.contains("hidden");
 drawer.classList.toggle("hidden", !open);
 btn.classList.toggle("open", open);
 btn.setAttribute("aria-expanded", open ? "true" : "false");
 if (chev) chev.textContent = open ? "▴" : "▾";
 if (open) renderLearnDeckChips();
 });
 document.getElementById("learnDecksAllBtn")?.addEventListener("click", () => {
 const cats = (window.MERHABLAH_DIALOG_TREE || []).map((c) => c.id);
 setSelectedLearnDecks(["core", ...cats]);
 deckIndex = 0;
 renderLearnDeckChips();
 renderFlashcard();
 });
 document.getElementById("learnDecksCoreOnlyBtn")?.addEventListener("click", () => {
 setSelectedLearnDecks(["core"]);
 deckIndex = 0;
 renderLearnDeckChips();
 renderFlashcard();
 });
 document.getElementById("speakLearnBtn")?.addEventListener("click", (e) => {
 e.stopPropagation();
 const txt = document.getElementById("cardMainText")?.textContent || "";
 const lang = cardShowingBack ? AppState.appLang : AppState.defaultTargetLang;
 if (txt && txt !== "–") speakText(txt, lang);
 });

 const cardEl = document.getElementById("flashcard");
 cardEl.addEventListener("click", (e) => {
 if (e.target.closest("#btnEditCard") || e.target.closest("#speakLearnBtn")) return;
 flipCurrentCard();
 });
 document.getElementById("btnFlipCard").addEventListener("click", flipCurrentCard);
 document.getElementById("btnSwipeLeft").addEventListener("click", () => animateAndRateCard("again"));
 document.getElementById("btnSwipeRight").addEventListener("click", () => animateAndRateCard("known"));
 document.getElementById("btnEditCard").addEventListener("click", (e) => {
 e.stopPropagation();
 openCardEditModal();
 });

 // Einfache Touch-Wischgeste (nur horizontal, ohne Ausweichen)
 let touchStartX = null;
 cardEl.addEventListener("touchstart", (e) => {
 touchStartX = e.changedTouches[0]?.clientX ?? null;
 }, { passive: true });
 cardEl.addEventListener("touchend", (e) => {
 if (touchStartX === null) return;
 const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
 touchStartX = null;
 if (dx > 55) animateAndRateCard("known");
 else if (dx < -55) animateAndRateCard("again");
 }, { passive: true });

 // Tastatursteuerung im Doom-Learning
 document.addEventListener("keydown", (e) => {
 if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
 e.preventDefault();
 const ov = document.getElementById("dialogGraphOverlay");
 if (ov && !ov.classList.contains("hidden")) closeDialogGraphOverlay();
 else { resetToDialogCategories(); openDialogGraphOverlay(); }
 return;
 }
 if (e.key === "Escape") {
 if (!document.getElementById("icebreakerModal")?.classList.contains("hidden")) {
 closeIcebreakerModal();
 return;
 }
 if (!document.getElementById("fullscreenShowCard")?.classList.contains("hidden")) {
 closeFullscreenShowCard();
 return;
 }
 if (!document.getElementById("customDialogPhraseModal")?.classList.contains("hidden")) {
 document.getElementById("customDialogPhraseModal")?.classList.add("hidden");
 return;
 }
 if (document.getElementById("cloudNumpadPopout")?.classList.contains("is-open")) {
 if (typeof toggleNumpadPopout === "function") toggleNumpadPopout(false);
 return;
 }
 if (!document.getElementById("roomQrModal")?.classList.contains("hidden")) {
 closeRoomQrModal();
 return;
 }
 closeDialogGraphOverlay();
 closeSettings(false);
 closeCardEditModal();
 toggleBookmarkMenu(false);
 return;
 }
 const learnActive = document.getElementById("view-learn").classList.contains("active");
 const modalOpen = !document.getElementById("cardEditModal").classList.contains("hidden") ||
 !document.getElementById("settingsModal").classList.contains("hidden") ||
 !document.getElementById("bookmarkPanel")?.classList.contains("hidden") ||
 !document.getElementById("dialogGraphOverlay")?.classList.contains("hidden") ||
 !document.getElementById("icebreakerModal")?.classList.contains("hidden") ||
 !document.getElementById("onboardingModal")?.classList.contains("hidden") ||
 !document.getElementById("roomQrModal")?.classList.contains("hidden") ||
 !document.getElementById("roomTableBuilderModal")?.classList.contains("hidden") ||
 !document.getElementById("roomEditMsgModal")?.classList.contains("hidden") ||

 !document.getElementById("roomExportModal")?.classList.contains("hidden") ||
 document.body.classList.contains("room-focus-active");
 const tag = document.activeElement?.tagName;
 if (modalOpen || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

 if (!learnActive && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
 const tabOrder = ["home", "translate", "tandem", "room", "learn", "game"];
 const currentSec = document.querySelector("section.view.active");
 const curName = currentSec ? currentSec.id.replace("view-", "") : "home";
 const curIdx = tabOrder.indexOf(curName);
 if (curIdx >= 0) {
 e.preventDefault();
 const delta = e.key === "ArrowRight" ? 1 : -1;
 const nextIdx = (curIdx + delta + tabOrder.length) % tabOrder.length;
 switchTab(tabOrder[nextIdx]);
 }
 return;
 }
 if (learnActive && e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
 const tabOrder = ["home", "translate", "tandem", "room", "learn", "game"];
 const curIdx = tabOrder.indexOf("learn");
 e.preventDefault();
 const delta = e.key === "ArrowRight" ? 1 : -1;
 switchTab(tabOrder[(curIdx + delta + tabOrder.length) % tabOrder.length]);
 return;
 }
 if (!learnActive) return;

 if (e.key === "ArrowLeft") {
 e.preventDefault();
 animateAndRateCard("again");
 } else if (e.key === "ArrowRight") {
 e.preventDefault();
 animateAndRateCard("known");
 } else if (e.key === " " || e.key === "ArrowUp") {
 e.preventDefault();
 flipCurrentCard();
 } else if (e.key === "ArrowDown") {
 e.preventDefault();
 openCardEditModal();
 }
 });

 // Card Edit Modal
 document.getElementById("closeCardEditBtn").addEventListener("click", closeCardEditModal);
 document.getElementById("cardEditModal").addEventListener("click", (e) => {
 if (e.target.id === "cardEditModal") closeCardEditModal();
 });
 document.getElementById("saveCardEditBtn").addEventListener("click", saveCardEdit);
 document.getElementById("deleteCardBtn").addEventListener("click", deleteCurrentCard);

 // Settings Tabs & Modal
 document.getElementById("stabGeneral").addEventListener("click", () => switchSettingsTab("general"));
 document.getElementById("stabApi").addEventListener("click", () => switchSettingsTab("api"));
 document.getElementById("stabFeedback")?.addEventListener("click", () => switchSettingsTab("feedback"));
 document.getElementById("guidelinesOpenFeedbackBtn")?.addEventListener("click", () => openSettings("feedback"));
 document.getElementById("openSettingsBtn").addEventListener("click", () => {
 toggleBookmarkMenu(false);
 openSettings();
 });
 document.getElementById("tandemKeyBtn").addEventListener("click", openSettings);
 document.getElementById("closeSettingsBtn").addEventListener("click", () => closeSettings(false));
 document.getElementById("settingsModal").addEventListener("click", (e) => {
 if (e.target.id === "settingsModal") closeSettings(false);
 });
 document.getElementById("providerSelect").addEventListener("change", () => {
 toggleProviderFields();
 updateSettingsDirtyUI();
 });
 document.getElementById("testGeminiConnBtn")?.addEventListener("click", () => {
 if (typeof testApiConnection === "function") testApiConnection("gemini");
 });
 document.getElementById("testLibreConnBtn")?.addEventListener("click", () => {
 if (typeof testApiConnection === "function") testApiConnection("libretranslate");
 });
 const applyDesignLook = (look) => {
 const val = look === "direct" ? "direct" : "pop";
 document.documentElement.setAttribute("data-design-look", val);
 document.querySelectorAll(".design-look-btn").forEach((b) => {
 b.classList.toggle("active", b.dataset.look === val);
 });
 };
 const applyAccentColor = (ac) => {
 const allowed = ["lime", "mint", "coral", "blue", "yellow", "pink"];
 const val = allowed.includes(ac) ? ac : "lime";
 document.documentElement.setAttribute("data-accent", val);
 document.querySelectorAll(".accent-swatch-btn").forEach((b) => {
 b.classList.toggle("active", b.dataset.accent === val);
 });
 };
 applyDesignLook(settings.designLook || "pop");
 applyAccentColor(settings.accentColor || "lime");
 document.querySelectorAll(".design-look-btn").forEach((btn) => {
 btn.addEventListener("click", () => {
 settings.designLook = btn.dataset.look === "direct" ? "direct" : "pop";
 applyDesignLook(settings.designLook);
 persistSettings();
 });
 });
 document.querySelectorAll(".accent-swatch-btn").forEach((btn) => {
 btn.addEventListener("click", () => {
 settings.accentColor = btn.dataset.accent || "lime";
 applyAccentColor(settings.accentColor);
 persistSettings();
 });
 });

 const applyUiScale = (val) => {
 const num = Number(val) || 1;
 document.documentElement.style.setProperty("--ui-scale", String(num));
 document.querySelectorAll(".font-scale-btn").forEach((b) => {
 b.classList.toggle("active", Math.abs(Number(b.dataset.scale) - num) < 0.01);
 });
 };
 applyUiScale(settings.uiScale || 1);
 document.querySelectorAll(".font-scale-btn:not(.motion-mode-btn)").forEach((btn) => {
 btn.addEventListener("click", () => {
 const sc = Number(btn.dataset.scale) || 1;
 settings.uiScale = sc;
 applyUiScale(sc);
 persistSettings();
 showAppToast(`Schriftgröße: ${btn.textContent}`);
 });
 });
 applyMotionMode(settings.motionMode || "auto");
 document.querySelectorAll(".motion-mode-btn").forEach((btn) => {
 btn.addEventListener("click", () => {
 const m = btn.dataset.motion || "auto";
 if (m === "auto") {
 settings.autoLiteDetected = false;
 settings.autoLiteNoticeShown = false;
 }
 settings.motionMode = m;
 persistSettings();
 applyMotionMode(m);
 const label = m === "lite"
 ? "Leichtmodus aktiviert (maximal flüssig)"
 : (m === "full" ? "Volle Animationen aktiviert" : "Automatik aktiv (folgt System & erkennt Ruckeln)");
 showAppToast(label);
 });
 });
 if (window.matchMedia) {
 const prmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
 const onPrmChange = () => applyMotionMode();
 if (typeof prmQuery.addEventListener === "function") prmQuery.addEventListener("change", onPrmChange);
 else if (typeof prmQuery.addListener === "function") prmQuery.addListener(onPrmChange);
 }
 document.getElementById("pullDownEnabledToggle")?.addEventListener("change", (e) => {
 settings.pullDownEnabled = !!e.target.checked;
 persistSettings();
 showAppToast(settings.pullDownEnabled ? "Pull-Down-Geste aktiviert" : "Pull-Down-Geste deaktiviert");
 });
 document.getElementById("numpadLeftHandedToggle")?.addEventListener("change", (e) => {
 settings.numpadLeftHanded = !!e.target.checked;
 persistSettings();
 if (typeof applyNumpadHandedness === "function") applyNumpadHandedness();
 showAppToast(settings.numpadLeftHanded ? "Zahlenblock links (mit links)" : "Zahlenblock rechts (Standard)");
 });
 document.getElementById("guidelinesOpenPrivacyBtn")?.addEventListener("click", () => {
 openSettings("api");
 });
 document.getElementById("infoBackBtn")?.addEventListener("click", () => {
 switchTab("home");
 });
 document.getElementById("view-guidelines")?.addEventListener("click", (e) => {
 // Desktop/große Displays: Klick direkt auf den freien Rand neben den Info-Karten führt zurück
 if (e.target === e.currentTarget && window.innerWidth >= 860) {
 switchTab("home");
 }
 });
 document.getElementById("privacyOfflineOnlyToggle")?.addEventListener("change", (e) => {
 settings.offlineOnlyMode = !!e.target.checked;
 persistSettings();
 applyPrivacyModeEffects();
 showAppToast(settings.offlineOnlyMode ? "Offline-Modus aktiv – alle externen Dienste aus" : "Externe Dienste wieder freigegeben");
 });
 document.getElementById("privacyAllowTranslateToggle")?.addEventListener("change", (e) => {
 settings.allowOnlineTranslate = !!e.target.checked;
 persistSettings();
 applyPrivacyModeEffects();
 showAppToast(settings.allowOnlineTranslate ? "Online-Übersetzung aktiv" : "Online-Übersetzung ausgeschaltet (nur Offline-Sätze)");
 });
 document.getElementById("privacyAllowSupabaseToggle")?.addEventListener("change", (e) => {
 settings.allowSupabaseSync = !!e.target.checked;
 persistSettings();
 applyPrivacyModeEffects();
 showAppToast(settings.allowSupabaseSync ? "Online-Gruppenchat (Supabase) erlaubt" : "Online-Gruppenchat ausgeschaltet (nur lokal)");
 });
 document.getElementById("privacyAllowVoiceToggle")?.addEventListener("change", (e) => {
 settings.allowVoiceInput = !!e.target.checked;
 persistSettings();
 applyPrivacyModeEffects();
 showAppToast(settings.allowVoiceInput ? "Mikrofon-Spracheingabe erlaubt" : "Mikrofon-Spracheingabe ausgeschaltet");
 });
 syncPrivacyControlUI();
 ["modalNativeLang", "modalDefaultTargetLang", "mmEmail", "gmKey", "ltUrl", "ltKey", "sbUrlInput", "sbAnonInput"].forEach((id) => {
 const el = document.getElementById(id);
 if (!el) return;
 el.addEventListener("input", () => {
 if (id === "sbUrlInput" || id === "sbAnonInput") updateSettingsSbPillDraft();
 updateSettingsDirtyUI();
 });
 el.addEventListener("change", () => {
 if (id === "sbUrlInput" || id === "sbAnonInput") updateSettingsSbPillDraft();
 updateSettingsDirtyUI();
 });
 });
 document.getElementById("saveSettingsBtn").addEventListener("click", saveSettings);
 document.getElementById("saveSettingsBannerBtn")?.addEventListener("click", saveSettings);
 document.getElementById("discardSettingsBtn")?.addEventListener("click", () => closeSettings(true));
 document.getElementById("discardSettingsBannerBtn")?.addEventListener("click", () => closeSettings(true));
 document.getElementById("resetPhrasesBtn").addEventListener("click", resetCustomPhrases);
 document.getElementById("factoryResetInput")?.addEventListener("input", (e) => {
 const btn = document.getElementById("factoryResetBtn");
 if (btn) btn.disabled = e.target.value.trim() !== "DELETE";
 });
 document.getElementById("factoryResetBtn")?.addEventListener("click", performFactoryReset);
 }

 function persistSettings() {
 try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
 }

 function setNativeLanguage(langCode) {
 if (!AppState.isValidLang(langCode)) return;
 try { localStorage.setItem(SEEN_NATIVE_KEY, "1"); } catch (_) {}
 document.getElementById("firstVisitNativeBanner")?.classList.add("hidden");
 AppState.set({ appLang: langCode }, { origin: "nativePicker", syncSourceWithApp: true, force: true });
 }

 function applyUILanguage(langCode, syncTranslatorSource) {
 const code = UI_I18N[langCode] ? langCode : "de";
 const meta = LANG_META[code] || LANG_META.de;

 document.documentElement.lang = code;
 document.documentElement.dir = meta.dir;

 document.querySelectorAll(".native-pill[data-ui-lang]").forEach((btn) => {
 btn.classList.toggle("selected", btn.dataset.uiLang === code);
 });

 document.querySelectorAll("[data-i18n]").forEach((el) => {
 const key = el.getAttribute("data-i18n");
 el.textContent = t(key);
 });
 document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
 const key = el.getAttribute("data-i18n-placeholder");
 if (key) el.placeholder = t(key);
 });

 const heroEl = document.getElementById("heroTitleHtml");
 if (heroEl) heroEl.innerHTML = t("heroTitle");
 const aboutSloganEl = document.getElementById("aboutAppSlogan");
 if (aboutSloganEl) aboutSloganEl.innerHTML = t("heroTitle");

 document.getElementById("inputText").placeholder = t("inputPlaceholder");
 document.getElementById("inputText").dir = LANG_META[AppState.sourceLang]?.dir || "ltr";
 if (!lastTranslation) {
 document.getElementById("outputText").textContent = t("outputPlaceholder");
 }
 document.getElementById("liveStatus").textContent = t("statusReady");
 document.getElementById("partnerDisplay").textContent = t("partnerWaiting");
 document.getElementById("meDisplay").textContent = t("meWaiting");
 document.getElementById("partnerInput").placeholder = t("tandemInputPlaceholder");
 document.getElementById("meInput").placeholder = t("tandemInputPlaceholder");

 // Bottom-Tab-Bar Tooltips & aria-labels aktualisieren
 const bnLabelMap = {
 home: t("navHome"),
 translate: t("navTranslate"),
 tandem: t("navTandem"),
 room: t("navRoom"),
 learn: t("navLearn"),
 game: t("navGame"),
 threads: t("navThreads")
 };
 document.querySelectorAll(".bn-btn[data-tab]").forEach((btn) => {
 const lbl = bnLabelMap[btn.dataset.tab];
 if (lbl) {
 btn.setAttribute("aria-label", lbl);
 btn.setAttribute("title", lbl);
 }
 });
 const bnMenu = document.getElementById("bottomMenuBtn");
 if (bnMenu) {
 bnMenu.setAttribute("aria-label", t("menuTabLabel"));
 bnMenu.setAttribute("title", t("menuTabLabel"));
 }

 // Info-Szenarien & Guidelines
 const scenGrid = document.getElementById("scenarioGrid");
 if (scenGrid) {
 scenGrid.innerHTML = "";
 (UI_I18N[code].scenarios || UI_I18N.de.scenarios).forEach((sc) => {
 const card = document.createElement("div");
 card.className = "scenario-card";
 card.innerHTML = `<strong>${cleanUiText(sc.title)}</strong><p class="small" style="margin-top:6px;">${cleanUiText(sc.text)}</p>`;
 scenGrid.appendChild(card);
 });
 }

 const guideUl = document.getElementById("guideList");
 const settingsSvcList = document.getElementById("settingsPrivacyServiceList");
 if (guideUl && settingsSvcList) {
 guideUl.innerHTML = settingsSvcList.innerHTML;
 } else if (guideUl) {
 guideUl.innerHTML = "";
 (UI_I18N[code].guides || UI_I18N.de.guides).forEach((htmlLine) => {
 const li = document.createElement("li");
 li.innerHTML = htmlLine;
 guideUl.appendChild(li);
 });
 }

 if (syncTranslatorSource) {
 AppState.set({ appLang: code }, { origin: "applyUILanguage", syncSourceWithApp: true });
 }

 const rCode = document.getElementById("roomCodeInput");
 if (rCode) rCode.placeholder = t("roomCodePh");
 const rSender = document.getElementById("roomSenderInput");
 if (rSender) rSender.placeholder = t("roomNamePh");
 const rPron = document.getElementById("roomPronounsInput");
 if (rPron) rPron.placeholder = t("roomPronounsPh");
 const rMsg = document.getElementById("roomMsgInput");
 if (rMsg) rMsg.placeholder = t("roomComposerPh");
 const rMeetBtn = document.getElementById("roomMeetingToggleBtn");
 if (rMeetBtn) rMeetBtn.textContent = roomMeetingMode ? t("roomMeetingOn") : t("roomMeetingOff");
 if (!activeRoomCode && typeof setRoomSyncStatus === "function") {
 setRoomSyncStatus("idle", "");
 }

 syncAllLanguageControls();
 updateHomeLangPairLabel();
 updateEngineUI();
 updateTandemLabels();
 updateAudioControlsVisibility();
 if (typeof syncMotionModeUI === "function") syncMotionModeUI();
 if (typeof syncPrivacyControlUI === "function") syncPrivacyControlUI();
 if (typeof window.renderFeedbackForm === "function") window.renderFeedbackForm();
 if (activeCloudMode) renderQuickCloud();
 if (!document.getElementById("onboardingModal")?.classList.contains("hidden") && !isOnbWheelUpdating) {
 renderOnboardingSlide();
 }
 if (!document.getElementById("dialogGraphOverlay")?.classList.contains("hidden")) {
 renderDialogOverlayView();
 }
 }

 function applyTheme(theme) {
 const activeTheme = theme === "light" ? "light" : "dark";
 document.documentElement.setAttribute("data-theme", activeTheme);
 document.querySelectorAll(".brand-logo-img").forEach((img) => {
 img.src = activeTheme === "light" ? "./logo-light.png" : "./logo-dark.png";
 });
 const svg = activeTheme === "dark"
 ? '<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
 : '<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
 ["themeToggleBtn", "menuThemeToggleBtn"].forEach((id) => {
 const btn = document.getElementById(id);
 if (btn) btn.innerHTML = svg;
 });
 }


// --- V14.24 / V14.32: BOT-GESCHÜTZTER KONTAKT-ALIAS (EIN-/AUSKLAPPBAR, KEIN KLARTEXT IM HTML) ---
function getProtectedContactEmail() {
  const p1 = String.fromCharCode(109, 101, 114, 104, 97, 98, 108, 97, 104);
  const p2 = String.fromCharCode(105, 99, 108, 111, 117, 100);
  const p3 = String.fromCharCode(99, 111, 109);
  return p1 + String.fromCharCode(64) + p2 + "." + p3;
}

function toggleProtectedContactEmail(slotEl, triggerBtn) {
  if (!slotEl) return;
  const existing = slotEl.querySelector(".contact-email-revealed-wrap");
  if (existing) {
    existing.remove();
    if (triggerBtn) {
      triggerBtn.textContent = t("infoShowEmailBtn");
      triggerBtn.setAttribute("aria-expanded", "false");
    }
    return;
  }

  const addr = getProtectedContactEmail();
  const wrap = document.createElement("div");
  wrap.className = "contact-email-revealed-wrap";

  const pill = document.createElement("span");
  pill.className = "contact-email-pill";
  pill.textContent = addr;

  const actions = document.createElement("div");
  actions.className = "contact-email-actions";

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "teal";
  copyBtn.textContent = t("btnCopy");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard?.writeText(addr);
      showAppToast(t("contactEmailCopied"));
    } catch (_) {
      showAppToast(addr);
    }
  });

  const mailBtn = document.createElement("button");
  mailBtn.type = "button";
  mailBtn.textContent = t("fbOpenMailBtn");
  mailBtn.addEventListener("click", () => {
    window.location.href = "mai" + "lto:" + addr + "?subject=MerhaBlah%20Kontakt";
  });

  actions.appendChild(copyBtn);
  actions.appendChild(mailBtn);
  wrap.appendChild(pill);
  wrap.appendChild(actions);
  slotEl.appendChild(wrap);

  if (triggerBtn) {
    triggerBtn.textContent = t("infoHideEmailBtn");
    triggerBtn.setAttribute("aria-expanded", "true");
  }
}

 // --- V14.20 / V14.22: AUDIO-GERÄTE-ERKENNUNG, 1-KLICK-TEST & HILFE ---
 let audioMicTestStream = null;
 let audioMicTestCtx = null;
 let audioMicTestRaf = null;
 let audioMicTestTimeout = null;

 function stopAudioMicTest(finalMessage = "") {
 if (audioMicTestTimeout) { clearTimeout(audioMicTestTimeout); audioMicTestTimeout = null; }
 if (audioMicTestRaf) { cancelAnimationFrame(audioMicTestRaf); audioMicTestRaf = null; }
 if (audioMicTestStream) {
 try { audioMicTestStream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
 audioMicTestStream = null;
 }
 if (audioMicTestCtx) {
 try { audioMicTestCtx.close(); } catch (_) {}
 audioMicTestCtx = null;
 }
 const btn = document.getElementById("audioTestMicBtn");
 const fill = document.getElementById("audioMicMeterFill");
 const resEl = document.getElementById("audioTestResultText");
 if (btn) btn.textContent = "🎙️ Mikrofon testen (5 Sek.)";
 if (fill) fill.style.width = "0%";
 if (finalMessage && resEl) resEl.textContent = finalMessage;
 }

 function runAudioSpeakTest() {
 const resEl = document.getElementById("audioTestResultText");
 const testLang = canSpeakLang(AppState.appLang) ? AppState.appLang : (canSpeakLang(AppState.defaultTargetLang) ? AppState.defaultTargetLang : "de");
 const sampleByLang = {
 de: "Hallo! Der Ton funktioniert.",
 en: "Hello! Audio output is working.",
 fr: "Bonjour ! Le son fonctionne.",
 tr: "Merhaba! Ses çalışıyor.",
 es: "¡Hola! El sonido funciona.",
 it: "Ciao! L'audio funziona.",
 pt: "Olá! O som está funcionando.",
 pl: "Cześć! Dźwięk działa.",
 uk: "Привіт! Звук працює.",
 ru: "Привет! Звук работает.",
 ary: "مرحبا، الصوت خدام مزيان"
 };
 if (!("speechSynthesis" in window) || !canSpeakLang(testLang)) {
 if (resEl) resEl.textContent = "Auf diesem Gerät ist gerade keine Vorlese-Stimme für deine Sprache gefunden worden (Tipp: Gerätelautstärke prüfen oder Stimme in den Systemeinstellungen aktivieren).";
 return;
 }
 const phrase = sampleByLang[testLang] || "MerhaBlah Audio Test";
 speakText(phrase, testLang);
 if (resEl) resEl.textContent = `Ton-Test gestartet (${LANG_META[testLang]?.name || testLang}): „${phrase}“`;
 }

 async function toggleAudioMicTest() {
 if (audioMicTestStream) {
 stopAudioMicTest("Mikrofon-Test beendet.");
 return;
 }
 const resEl = document.getElementById("audioTestResultText");
 const btn = document.getElementById("audioTestMicBtn");
 const track = document.getElementById("audioMicMeterTrack");
 const fill = document.getElementById("audioMicMeterFill");

 if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
 if (resEl) resEl.textContent = "Mikrofon-Test wird in diesem Browser nicht unterstützt (Tipp: Tastatur-Mikrofon nutzen).";
 return;
 }

 try {
 const audioConstraints = settings.preferredMicId
 ? { deviceId: { ideal: settings.preferredMicId } }
 : true;
 audioMicTestStream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
 refreshAudioDeviceLists(false);

 const AudioCtx = window.AudioContext || window.webkitAudioContext;
 if (!AudioCtx) {
 stopAudioMicTest("Mikrofon freigegeben ✓ (Pegelanzeige wird von diesem Browser nicht unterstützt).");
 return;
 }
 audioMicTestCtx = new AudioCtx();
 const src = audioMicTestCtx.createMediaStreamSource(audioMicTestStream);
 const analyser = audioMicTestCtx.createAnalyser();
 analyser.fftSize = 256;
 src.connect(analyser);
 const dataArr = new Uint8Array(analyser.frequencyBinCount);

 let peak = 0;
 if (btn) btn.textContent = "⏹ Test stoppen";
 if (track) track.classList.remove("hidden");
 if (resEl) resEl.textContent = "Sprich jetzt kurz etwas — der Balken zeigt, ob Ton ankommt (stoppt nach 5 Sek.)…";

 const loop = () => {
 if (!audioMicTestStream) return;
 analyser.getByteTimeDomainData(dataArr);
 let maxDev = 0;
 for (let i = 0; i < dataArr.length; i++) {
 const dev = Math.abs(dataArr[i] - 128);
 if (dev > maxDev) maxDev = dev;
 }
 const pct = Math.min(100, Math.round((maxDev / 64) * 100));
 if (pct > peak) peak = pct;
 if (fill) fill.style.width = `${pct}%`;
 audioMicTestRaf = requestAnimationFrame(loop);
 };
 loop();

 audioMicTestTimeout = setTimeout(() => {
 const msg = peak >= 8
 ? "Mikrofon funktioniert ✓ — es kam deutlich Ton an."
 : "Mikrofon ist freigegeben, aber es kam kaum Pegel an (prüfe Stummschaltung oder Standard-Mikrofon).";
 stopAudioMicTest(msg);
 }, 5000);
 } catch (_) {
 stopAudioMicTest("Mikrofon-Zugriff wurde blockiert oder abgebrochen — siehe Hilfe unten.");
 }
 }

 function openAudioHelpModal() {
 document.getElementById("audioHelpModal")?.classList.remove("hidden");
 refreshAudioDeviceLists(false);
 }

 function closeAudioHelpModal() {
 stopAudioMicTest("");
 document.getElementById("audioHelpModal")?.classList.add("hidden");
 }

 async function refreshAudioDeviceLists(requestPermission = false) {
 const inSel = document.getElementById("audioInputDeviceSelect");
 const outSel = document.getElementById("audioOutputDeviceSelect");
 const statusEl = document.getElementById("audioDeviceStatusText");
 if (!inSel || !outSel) return;

 if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== "function") {
 if (statusEl) statusEl.textContent = "Dieser Browser erlaubt keine Geräte-Abfrage (System-Standard wird genutzt).";
 return;
 }

 if (requestPermission && typeof navigator.mediaDevices.getUserMedia === "function") {
 try {
 const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
 stream.getTracks().forEach((tr) => tr.stop());
 } catch (err) {
 if (statusEl) statusEl.textContent = "Mikrofon-Freigabe wurde blockiert oder abgebrochen — siehe Hilfe unten.";
 }
 }

 try {
 const devices = await navigator.mediaDevices.enumerateDevices();
 const inputs = devices.filter((d) => d.kind === "audioinput");
 const outputs = devices.filter((d) => d.kind === "audiooutput");

 inSel.innerHTML = "";
 const defIn = document.createElement("option");
 defIn.value = "";
 defIn.textContent = inputs.length ? "System-Standard" : "Kein Mikrofon erkannt";
 inSel.appendChild(defIn);
 inputs.forEach((d, idx) => {
 const opt = document.createElement("option");
 opt.value = d.deviceId;
 opt.textContent = d.label || `Mikrofon ${idx + 1} (Namen nach Freigabe sichtbar)`;
 inSel.appendChild(opt);
 });
 if (settings.preferredMicId && Array.from(inSel.options).some((o) => o.value === settings.preferredMicId)) {
 inSel.value = settings.preferredMicId;
 }

 outSel.innerHTML = "";
 const defOut = document.createElement("option");
 defOut.value = "";
 defOut.textContent = outputs.length ? "System-Standard" : "System-Standard (Browser listet Ausgabegeräte nicht einzeln)";
 outSel.appendChild(defOut);
 outputs.forEach((d, idx) => {
 const opt = document.createElement("option");
 opt.value = d.deviceId;
 opt.textContent = d.label || `Lautsprecher / Kopfhörer ${idx + 1}`;
 outSel.appendChild(opt);
 });
 if (settings.preferredSpeakerId && Array.from(outSel.options).some((o) => o.value === settings.preferredSpeakerId)) {
 outSel.value = settings.preferredSpeakerId;
 }

 const hasLabels = inputs.some((d) => !!d.label) || outputs.some((d) => !!d.label);
 if (statusEl) {
 statusEl.textContent = hasLabels
 ? t("audioDetectedFmt").replace("{m}", inputs.length).replace("{s}", outputs.length)
 : t("audioFoundHintFmt").replace("{m}", inputs.length);
 }
 } catch (_) {
 if (statusEl) statusEl.textContent = t("audioDetectErr");
 }
 }

 function switchTab(tabName) {
 const curActive = document.querySelector("section.view.active")?.id?.replace(/^view-/, "") || "home";
 if (tabName === "threads" && curActive && curActive !== "threads" && typeof window.setThreadReturnContext === "function") {
 window.setThreadReturnContext(curActive);
 }
 if (tabName !== "room" && typeof exitRoomFocusMode === "function") {
 exitRoomFocusMode(false);
 }
 document.querySelectorAll("section.view").forEach((sec) => {
 sec.classList.toggle("active", sec.id === `view-${tabName}`);
 });
 document.querySelectorAll(".drawer-nav-btn[data-tab], .bn-btn[data-tab]").forEach((btn) => {
 btn.classList.toggle("active", btn.dataset.tab === tabName);
 });
 const showLangBar = tabName === "translate" || tabName === "tandem";
 document.getElementById("globalLangBar").classList.toggle("hidden", !showLangBar);
 document.body.classList.toggle("view-locked-split", showLangBar);
 if (showLangBar) window.scrollTo(0, 0);
 syncAllLanguageControls();
 if (tabName === "home") {
 renderDashboard();
 if (typeof renderDashboardThreadsCard === "function") renderDashboardThreadsCard();
 }
 if (tabName === "threads" && typeof renderThreadsView === "function") {
 renderThreadsView();
 }
 if (tabName === "tandem") {
 updateTandemLabels();
 setTandemMode(tandemMode);
 }
 if (tabName === "learn") { renderLearnDeckChips(); renderFlashcard(); }
 if (tabName === "room") renderRoomFeed();
 if (tabName === "game") renderGameTurn();
 }

 function updateEngineUI() {
 const dashBadge = document.getElementById("dashEngineBadge");
 if (!dashBadge) return;
 if (!isOnlineTranslateAllowed()) {
 dashBadge.textContent = settings.offlineOnlyMode ? "100 % Offline-Modus" : "Nur Offline-Sätze";
 dashBadge.className = "badge ok";
 return;
 }
 const hasGemini = settings.provider === "gemini" && !!settings.gmKey;
 if (hasGemini) {
 dashBadge.textContent = t("badgeGemini");
 dashBadge.className = "badge ai";
 } else if (settings.provider === "libretranslate") {
 dashBadge.textContent = "Engine: LibreTranslate";
 dashBadge.className = "badge";
 } else {
 dashBadge.textContent = t("badgeReady");
 dashBadge.className = "badge ok";
 }
 }

 function getAllPhrases() {
 const base = JSON.parse(document.getElementById("phrasebook-data").textContent || "[]");
 let custom = [];
 try { custom = JSON.parse(localStorage.getItem(CUSTOM_PHRASES_KEY) || "[]"); } catch (_) {}

 // Basis-Karten aus den 16-Sprachen-Paketen für Doom-Learning & Offline-Treffer ergänzen
 const seedIds = ["p1", "p2", "p6", "p9", "p10", "p15", "p19", "p22", "p23", "p29", "p30", "p35", "p38", "p39", "p64", "p65"];
 const langPacks = window.MERHABLAH_LANGS || {};
 const langCodes = Object.keys(langPacks);
 const seeded = seedIds.map((pid) => {
 const entry = { id: "dl_" + pid };
 langCodes.forEach((c) => {
 const val = langPacks[c]?.phrases?.[pid];
 if (val) entry[c] = val;
 });
 return entry;
 }).filter((e) => Object.keys(e).length > 2);

 const map = new Map();
 [...custom, ...base, ...seeded].forEach((item) => { if (!map.has(item.id)) map.set(item.id, item); });
 return Array.from(map.values());
 }

 function getQuickOwnPhrases() {
 try { return JSON.parse(localStorage.getItem(QUICK_OWN_KEY) || "[]"); } catch (_) { return []; }
 }

 function toggleQuickCloud(mode) {
 const cloud = document.getElementById("quickCloudBox");
 if (activeCloudMode === mode && mode !== "ice") {
 activeCloudMode = null;
 cloud.classList.add("hidden");
 document.getElementById("cloudStdBtn").classList.remove("active");
 document.getElementById("cloudOwnBtn").classList.remove("active");
 document.getElementById("cloudIceBtn")?.classList.remove("active");
 return;
 }
 activeCloudMode = mode;
 document.getElementById("cloudStdBtn").classList.toggle("active", mode === "std");
 document.getElementById("cloudOwnBtn").classList.toggle("active", mode === "own");
 document.getElementById("cloudIceBtn")?.classList.toggle("active", mode === "ice");
 cloud.classList.remove("hidden");
 renderQuickCloud();
 }

 function renderQuickCloud() {
 const cloud = document.getElementById("quickCloudBox");
 const src = document.getElementById("srcLang").value;
 cloud.innerHTML = "";

 if (activeCloudMode === "ice") {
 const tgt = document.getElementById("tgtLang").value;
 getRandomIcebreakerIndices(5).forEach((idx) => {
 const qSrc = getIcebreakerByIndex(idx, src);
 const qTgt = getIcebreakerByIndex(idx, tgt);
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "cloud-chip";
 btn.dir = LANG_META[src]?.dir || "ltr";
 btn.textContent = qSrc;
 btn.addEventListener("click", () => {
 activeCloudMode = null;
 cloud.classList.add("hidden");
 document.getElementById("cloudIceBtn")?.classList.remove("active");
 document.getElementById("inputText").value = qSrc;
 if (qTgt) {
 lastTranslation = qTgt;
 const outBox = document.getElementById("outputText");
 outBox.dir = LANG_META[tgt]?.dir || "ltr";
 outBox.textContent = qTgt;
 document.getElementById("phoneticText").textContent = "";
 const badge = document.getElementById("sourceBadge");
 badge.textContent = `Offline · ${LANG_META[tgt]?.name || tgt}`;
 badge.className = "badge ok";
 document.getElementById("liveStatus").textContent = t("statusDone");
 recordTranslationHistory(qSrc, qTgt, src, tgt, "translate");
 } else {
 handleTranslate();
 }
 });
 cloud.appendChild(btn);
 });
 return;
 }

 let items = [];
 if (activeCloudMode === "own") {
 items = getQuickOwnPhrases().filter((item) => item[src]);
 } else {
 const stdIds = ["p15", "p1", "p2", "p7", "p9", "p10", "p22", "p23", "p29", "p30", "p38", "p64", "p65"];
 const langPack = window.MERHABLAH_LANGS?.[src]?.phrases || {};
 items = stdIds
 .map((pid) => langPack[pid] ? { id: pid, [src]: langPack[pid] } : null)
 .filter(Boolean);
 if (!items.length) {
 const fallback = JSON.parse(document.getElementById("phrasebook-data").textContent || "[]");
 items = fallback.filter((item) => item[src]);
 }
 }
 if (!items.length) {
 const empty = document.createElement("span");
 empty.className = "small";
 empty.textContent = activeCloudMode === "own"
 ? "Noch keine eigenen Sätze in der Schnellwahl – nutze ⚡ nach dem Übersetzen."
 : "Keine Vorschläge für diese Sprache.";
 cloud.appendChild(empty);
 return;
 }

 items.forEach((item) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "cloud-chip";
 btn.dir = LANG_META[src]?.dir || "ltr";
 btn.textContent = item[src];
 btn.addEventListener("click", () => {
 document.getElementById("inputText").value = item[src];
 activeCloudMode = null;
 cloud.classList.add("hidden");
 document.getElementById("cloudStdBtn").classList.remove("active");
 document.getElementById("cloudOwnBtn").classList.remove("active");
 handleTranslate();
 });
 cloud.appendChild(btn);
 });
 }

 function updateHomeLangPairLabel() {
 const el = document.getElementById("homeLangPairLabel");
 if (!el) return;
 const sName = LANG_META[AppState.sourceLang]?.name || AppState.sourceLang;
 const tName = LANG_META[AppState.defaultTargetLang]?.name || AppState.defaultTargetLang;
 el.textContent = `${sName} ⇄ ${tName}`;
 }

 function onLangChange() {
 const src = AppState.sourceLang;
 const tgt = AppState.defaultTargetLang;
 syncAllLanguageControls();
 updateHomeLangPairLabel();
 document.getElementById("inputText").dir = LANG_META[src]?.dir || "ltr";
 document.getElementById("outputText").dir = LANG_META[tgt]?.dir || "ltr";
 if (activeCloudMode) renderQuickCloud();
 updateTandemLabels();
 updateAudioControlsVisibility();
 }

 function swapLangs() {
 AppState.swapSourceAndTarget();
 }

 function updateTandemLabels() {
 const s = AppState.sourceLang;
 const tCode = AppState.defaultTargetLang;
 document.getElementById("meLangLabel").textContent = `${t("meLabel")} (${LANG_META[s].name})`;
 document.getElementById("partnerLangLabel").textContent = `${t("partnerLabel")} (${LANG_META[tCode].name})`;
 document.getElementById("meInput").dir = LANG_META[s]?.dir || "ltr";
 document.getElementById("meDisplay").dir = LANG_META[s]?.dir || "ltr";
 document.getElementById("partnerInput").dir = LANG_META[tCode]?.dir || "ltr";
 document.getElementById("partnerDisplay").dir = LANG_META[tCode]?.dir || "ltr";
 // Senden-Button jeweils in der Sprache des Senders beschriften
 document.getElementById("sendMeBtn").textContent = SEND_WORD_BY_LANG[s] || t("btnSend");
 document.getElementById("sendPartnerBtn").textContent = SEND_WORD_BY_LANG[tCode] || t("btnSend");
 }


 function saveCurrentToLocal() {
 const srcTxt = document.getElementById("inputText").value.trim();
 const src = document.getElementById("srcLang").value;
 const tgt = document.getElementById("tgtLang").value;
 if (!srcTxt || !lastTranslation) return;
 addPairToDoomLearning({ [src]: srcTxt, [tgt]: lastTranslation });
 document.getElementById("liveStatus").textContent = t("statusAddedLearn");
 }

 function saveCurrentToQuickOwn() {
 const srcTxt = document.getElementById("inputText").value.trim();
 const src = document.getElementById("srcLang").value;
 const tgt = document.getElementById("tgtLang").value;
 if (!srcTxt) return;
 try {
 const list = getQuickOwnPhrases();
 list.unshift({ id: "q_" + Date.now(), [src]: srcTxt, ...(lastTranslation ? { [tgt]: lastTranslation } : {}) });
 localStorage.setItem(QUICK_OWN_KEY, JSON.stringify(list.slice(0, 60)));
 if (activeCloudMode === "own") renderQuickCloud();
 document.getElementById("liveStatus").textContent = t("statusAddedQuick");
 } catch (_) {}
 }

 let settingsSnapshot = null;
 let draftSbCleared = false;

 function updateSettingsSbPillDraft() {
 const sbPill = document.getElementById("supabaseStatusPill");
 if (!sbPill) return;
 const u = (document.getElementById("sbUrlInput")?.value || "").trim();
 const k = (document.getElementById("sbAnonInput")?.value || "").trim();
 if (u && k) draftSbCleared = false;
 if (!isSupabaseSyncAllowed()) {
 sbPill.textContent = "Deaktiviert (Offline)";
 sbPill.className = "badge";
 } else if (u && k) {
 sbPill.textContent = "Eigener Server";
 sbPill.className = "badge ok";
 } else if (draftSbCleared) {
 sbPill.textContent = "Nur lokal";
 sbPill.className = "badge";
 } else {
 sbPill.textContent = "EU-Standard bereit";
 sbPill.className = "badge ok";
 }
 }

 function readSettingsFormSnapshot() {
 return JSON.stringify({
 uiLang: document.getElementById("modalNativeLang")?.value || "",
 defaultTarget: document.getElementById("modalDefaultTargetLang")?.value || "",
 provider: document.getElementById("providerSelect")?.value || "",
 mmEmail: (document.getElementById("mmEmail")?.value || "").trim(),
 gmKey: (document.getElementById("gmKey")?.value || "").trim(),
 ltUrl: (document.getElementById("ltUrl")?.value || "").trim(),
 ltKey: (document.getElementById("ltKey")?.value || "").trim(),
 sbUrl: (document.getElementById("sbUrlInput")?.value || "").trim().replace(/\/+$/, ""),
 sbAnonKey: (document.getElementById("sbAnonInput")?.value || "").trim(),
 sbCleared: !!draftSbCleared,
 quickCardLangs: Array.isArray(draftQuickCardLangs) ? [...draftQuickCardLangs].sort() : [...getQuickCardLangs()].sort()
 });
 }

 function isSettingsDirty() {
 if (settingsSnapshot === null) return false;
 return readSettingsFormSnapshot() !== settingsSnapshot;
 }

 function updateSettingsDirtyUI() {
 const dirty = isSettingsDirty();
 document.getElementById("settingsDirtyIndicator")?.classList.toggle("hidden", !dirty);
 document.getElementById("discardSettingsBtn")?.classList.toggle("hidden", !dirty);
 if (!dirty) {
 document.getElementById("settingsUnsavedBanner")?.classList.add("hidden");
 }
 }

 function resetCustomPhrases() {
 if (!confirm("Möchtest du deine selbst gespeicherten Lernkarten und eigenen Schnellwahl-Favoriten wirklich löschen?")) return;
 localStorage.removeItem(CUSTOM_PHRASES_KEY);
 localStorage.removeItem(QUICK_OWN_KEY);
 if (activeCloudMode) renderQuickCloud();
 if (document.getElementById("view-learn")?.classList.contains("active")) renderFlashcard();
 showAppToast(t("alertCleared"));
 }

 function performFactoryReset() {
 const inp = document.getElementById("factoryResetInput");
 if (!inp || inp.value.trim() !== "DELETE") return;
 try {
 const toRemove = [];
 for (let i = 0; i < localStorage.length; i++) {
 const k = localStorage.key(i);
 if (k && (k.startsWith("merhablah_") || k === ONBOARDING_KEY)) {
 toRemove.push(k);
 }
 }
 toRemove.forEach((k) => localStorage.removeItem(k));
 } catch (_) {}
 location.reload();
 }

 function copyTranslation() {
 if (!lastTranslation) return;
 navigator.clipboard?.writeText(lastTranslation);
 document.getElementById("liveStatus").textContent = t("statusCopied");
 }

 function clearLive() {
 document.getElementById("inputText").value = "";
 document.getElementById("outputText").textContent = t("outputPlaceholder");
 document.getElementById("phoneticText").textContent = "";
 document.getElementById("sourceBadge").textContent = "–";
 lastTranslation = "";
 }

 function switchSettingsTab(tabName) {
 const tab = (tabName === "api" || tabName === "feedback") ? tabName : "general";
 document.getElementById("stabGeneral")?.classList.toggle("active", tab === "general");
 document.getElementById("stabApi")?.classList.toggle("active", tab === "api");
 document.getElementById("stabFeedback")?.classList.toggle("active", tab === "feedback");
 document.getElementById("spanel-general")?.classList.toggle("hidden", tab !== "general");
 document.getElementById("spanel-api")?.classList.toggle("hidden", tab !== "api");
 document.getElementById("spanel-feedback")?.classList.toggle("hidden", tab !== "feedback");
 document.getElementById("settingsFooterBar")?.classList.toggle("hidden", tab === "feedback");
 if (tab === "feedback" && typeof renderFeedbackForm === "function") {
 renderFeedbackForm();
 }
 }

 function openSettings(initialTab) {
 const tab = (initialTab === "api" || initialTab === "feedback") ? initialTab : "general";
 switchSettingsTab(tab);
 syncPrivacyControlUI();
 document.getElementById("modalNativeLang").value = AppState.appLang;
 const pdEl = document.getElementById("pullDownEnabledToggle");
 if (pdEl) pdEl.checked = settings.pullDownEnabled !== false;
 const lhEl = document.getElementById("numpadLeftHandedToggle");
 if (lhEl) lhEl.checked = settings.numpadLeftHanded === true;
 syncMotionModeUI();
 const defTgtEl = document.getElementById("modalDefaultTargetLang");
 if (defTgtEl) defTgtEl.value = AppState.defaultTargetLang;
 document.getElementById("providerSelect").value = settings.provider;
 document.getElementById("mmEmail").value = settings.mmEmail || "";
 document.getElementById("gmKey").value = settings.gmKey || "";
 document.getElementById("ltUrl").value = settings.ltUrl || "";
 document.getElementById("ltKey").value = settings.ltKey || "";
 const sbU = document.getElementById("sbUrlInput");
 const sbK = document.getElementById("sbAnonInput");
 draftSbCleared = !!settings.sbCleared;
 if (sbU) sbU.value = settings.sbUrl || "";
 if (sbK) sbK.value = settings.sbAnonKey || "";
 updateSettingsSbPillDraft();
 const frInput = document.getElementById("factoryResetInput");
 const frBtn = document.getElementById("factoryResetBtn");
 if (frInput) frInput.value = "";
 if (frBtn) frBtn.disabled = true;

 draftQuickCardLangs = [...getQuickCardLangs()];
 renderQuickCardLangChips();
 toggleProviderFields();
 document.getElementById("settingsUnsavedBanner")?.classList.add("hidden");
 settingsSnapshot = readSettingsFormSnapshot();
 updateSettingsDirtyUI();
 document.getElementById("settingsModal").classList.remove("hidden");
 }

 function closeSettings(force = false) {
 const modal = document.getElementById("settingsModal");
 if (!modal || modal.classList.contains("hidden")) return;
 if (!force && isSettingsDirty()) {
 const banner = document.getElementById("settingsUnsavedBanner");
 if (banner) {
 banner.classList.remove("hidden");
 banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
 }
 return;
 }
 draftQuickCardLangs = null;
 settingsSnapshot = null;
 document.getElementById("settingsUnsavedBanner")?.classList.add("hidden");
 modal.classList.add("hidden");
 }

 function toggleProviderFields() {
 const p = document.getElementById("providerSelect").value;
 document.getElementById("fields-mymemory").classList.toggle("hidden", p !== "mymemory");
 document.getElementById("fields-gemini").classList.toggle("hidden", p !== "gemini");
 document.getElementById("fields-libre").classList.toggle("hidden", p !== "libretranslate");
 }

 function saveSettings() {
 const chosenUiLang = document.getElementById("modalNativeLang").value;
 const chosenDefaultTarget = document.getElementById("modalDefaultTargetLang")?.value || AppState.defaultTargetLang;
 const uiChanged = chosenUiLang !== AppState.appLang;

 settings = {
 ...settings,
 uiLang: chosenUiLang,
 provider: document.getElementById("providerSelect").value,
 mmEmail: document.getElementById("mmEmail").value.trim(),
 gmKey: document.getElementById("gmKey").value.trim(),
 ltUrl: document.getElementById("ltUrl").value.trim(),
 ltKey: document.getElementById("ltKey").value.trim(),
 sbUrl: (document.getElementById("sbUrlInput")?.value || "").trim().replace(/\/+$/, ""),
 sbAnonKey: (document.getElementById("sbAnonInput")?.value || "").trim(),
 sbCleared: !((document.getElementById("sbUrlInput")?.value || "").trim() && (document.getElementById("sbAnonInput")?.value || "").trim()) && !!draftSbCleared,
 quickCardLangs: Array.isArray(draftQuickCardLangs) && draftQuickCardLangs.length ? [...draftQuickCardLangs] : getQuickCardLangs()
 };
 persistSettings();
 syncPrivacyControlUI();
 if (activeRoomCode && typeof restartRoomPollingIfNeeded === "function") {
 restartRoomPollingIfNeeded();
 }
 AppState.set({
 appLang: chosenUiLang,
 defaultTargetLang: chosenDefaultTarget
 }, {
 origin: "settings",
 syncSourceWithApp: uiChanged,
 force: true
 });
 updateEngineUI();
 closeSettings(true);
 showAppToast(t("btnSave") + " ✓");
 }


 function buildBackupPayload() {
 const rooms = {};
 for (let i = 0; i < localStorage.length; i++) {
 const k = localStorage.key(i);
 if (k && k.startsWith("merhablah_room_")) {
 try { rooms[k] = JSON.parse(localStorage.getItem(k) || "[]"); } catch (_) {}
 }
 }
 return {
 app: "MerhaBlah",
 schemaVersion: 2,
 exportedAt: new Date().toISOString(),
 data: {
 settings,
 appState: {
 appLang: AppState.appLang,
 sourceLang: AppState.sourceLang,
 defaultTargetLang: AppState.defaultTargetLang
 },
 customPhrases: JSON.parse(localStorage.getItem(CUSTOM_PHRASES_KEY) || "[]"),
 learnStatus: getLearnStatus(),
 quickOwn: getQuickOwnPhrases(),
 history: getTranslationHistory(),
 activity: getDailyActivity(),
 customDialogNodes: getCustomDialogNodes(),
 threads: JSON.parse(localStorage.getItem("merhablah_threads_v1") || "null"),
 sprintBest: Number(localStorage.getItem("merhablah_v14_sprint_best") || 0),
 rooms
 }
 };
 }

 function exportBackupJson() {
 const payload = buildBackupPayload();
 const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");
 a.href = url;
 a.download = `merhablah-backup-${new Date().toISOString().slice(0, 10)}.json`;
 document.body.appendChild(a);
 a.click();
 a.remove();
 URL.revokeObjectURL(url);
 const st = document.getElementById("backupStatusText");
 if (st) st.textContent = "✅ Backup-Datei heruntergeladen.";
 }

 function importBackupJson(file) {
 if (!file) return;
 const st = document.getElementById("backupStatusText");
 const reader = new FileReader();
 reader.onload = () => {
 try {
 const parsed = JSON.parse(String(reader.result || "{}"));
 if (parsed.app !== "MerhaBlah" || !parsed.data || typeof parsed.data !== "object") {
 throw new Error("Ungültiges MerhaBlah-Backup-Format.");
 }
 const d = parsed.data;
 if (d.settings && typeof d.settings === "object") {
 settings = { ...settings, ...d.settings };
 persistSettings();
 }
 if (Array.isArray(d.customPhrases)) {
 localStorage.setItem(CUSTOM_PHRASES_KEY, JSON.stringify(d.customPhrases.slice(0, 200)));
 }
 if (d.learnStatus && typeof d.learnStatus === "object") {
 localStorage.setItem(LEARN_STATUS_KEY, JSON.stringify(d.learnStatus));
 }
 if (Array.isArray(d.quickOwn)) {
 localStorage.setItem(QUICK_OWN_KEY, JSON.stringify(d.quickOwn.slice(0, 100)));
 }
 if (Array.isArray(d.history)) {
 localStorage.setItem(HISTORY_KEY, JSON.stringify(d.history.slice(0, 80)));
 }
 if (d.activity && typeof d.activity === "object") {
 localStorage.setItem(ACTIVITY_KEY, JSON.stringify(d.activity));
 }
 if (d.customDialogNodes && typeof d.customDialogNodes === "object") {
 localStorage.setItem(CUSTOM_DIALOG_NODES_KEY, JSON.stringify(d.customDialogNodes));
 }
 if (d.threads && Array.isArray(d.threads.threads)) {
 localStorage.setItem("merhablah_threads_v1", JSON.stringify(d.threads));
 }
 if (typeof d.sprintBest === "number" && d.sprintBest > 0) {
 localStorage.setItem("merhablah_v14_sprint_best", String(Math.floor(d.sprintBest)));
 }
 if (d.rooms && typeof d.rooms === "object") {
 Object.entries(d.rooms).forEach(([k, val]) => {
 if (k.startsWith("merhablah_room_") && Array.isArray(val)) {
 localStorage.setItem(k, JSON.stringify(val.slice(-60)));
 }
 });
 }
 if (d.appState && typeof d.appState === "object") {
 AppState.set(d.appState, { origin: "backupImport", syncSourceWithApp: false, force: true });
 } else if (d.settings?.uiLang) {
 AppState.set({ appLang: d.settings.uiLang }, { origin: "backupImport", force: true });
 }
 applyTheme(settings.theme || "dark");
 document.documentElement.setAttribute("data-design-look", settings.designLook === "direct" ? "direct" : "pop");
 document.documentElement.setAttribute("data-accent", ["lime", "mint", "coral", "blue", "yellow", "pink"].includes(settings.accentColor) ? settings.accentColor : "lime");
 document.querySelectorAll(".design-look-btn").forEach((b) => b.classList.toggle("active", b.dataset.look === (settings.designLook === "direct" ? "direct" : "pop")));
 document.querySelectorAll(".accent-swatch-btn").forEach((b) => b.classList.toggle("active", b.dataset.accent === (settings.accentColor || "lime")));
 applyUILanguage(AppState.appLang, false);
 openSettings();
 if (st) st.textContent = `✅ Backup erfolgreich wiederhergestellt (${parsed.exportedAt ? parsed.exportedAt.slice(0, 10) : "OK"}).`;
 } catch (err) {
 if (st) st.textContent = `⚠️ Import fehlgeschlagen: ${err.message}`;
 }
 };
 reader.readAsText(file);
 }

 function bindBackupEvents() {
 document.getElementById("exportBackupBtn")?.addEventListener("click", exportBackupJson);
 document.getElementById("importBackupBtn")?.addEventListener("click", () => {
 const inp = document.getElementById("importBackupFile");
 if (inp) { inp.value = ""; inp.click(); }
 });
 document.getElementById("importBackupFile")?.addEventListener("change", (e) => {
 importBackupJson(e.target.files?.[0]);
 });
 }



 // =========================================================================
 // V14.3 MODUL A: MODULARER 14-KATEGORIEN DIALOG-GRAPH, FLOATING-CLOUD ENGINE,
 // iOS PULL-DOWN / SWIPE-UP, TANDEM-ABSPRUNG & SPRACHEINGABE/TTS
 // =========================================================================
 const FREQ_TRACKING_KEY = "merhablah_v13_phrase_freq";
 const ONBOARDING_KEY = "hasSeenOnboarding";

 function showAppToast(msg) {
 document.querySelectorAll(".toast-banner").forEach((el) => el.remove());
 const toast = document.createElement("div");
 toast.className = "toast-banner";
 toast.textContent = msg;
 document.body.appendChild(toast);
 setTimeout(() => toast.remove(), 2200);
 }

 function getPhraseFrequency() {
 try { return JSON.parse(localStorage.getItem(FREQ_TRACKING_KEY) || "{}"); } catch (_) { return {}; }
 }

 function trackPhraseUsage(phraseId, textFallback) {
 if (!phraseId && !textFallback) return;
 const key = phraseId || ("txt_" + String(textFallback).slice(0, 40));
 const freq = getPhraseFrequency();
 freq[key] = (freq[key] || 0) + 1;
 try { localStorage.setItem(FREQ_TRACKING_KEY, JSON.stringify(freq)); } catch (_) {}
 recordDailyActivity();
 }

 // --- HELPER: Text aus window.MERHABLAH_LANGS holen (100% offline vorübersetzt) ---
 function getDialogText(phraseId, langCode, templateVal) {
 const code = langCode || AppState.appLang || "de";
 const pack = window.MERHABLAH_LANGS?.[code]?.phrases || {};
 const dePack = window.MERHABLAH_LANGS?.de?.phrases || {};
 let txt = pack[phraseId] || dePack[phraseId] || phraseId;
 if (templateVal !== undefined && txt.includes("{n}")) {
 txt = txt.replace("{n}", String(templateVal));
 }
 return txt;
 }

 function getSpeechCode(langCode) {
 const reg = window.MERHABLAH_REGISTRY?.languages || [];
 const found = reg.find((l) => l.code === langCode);
 if (found?.speech) return found.speech;
 const fallback = { de: "de-DE", tr: "tr-TR", fr: "fr-FR", en: "en-US", ku: "ku", ar: "ar-SA", ary: "ar-MA" };
 return fallback[langCode] || langCode || "de-DE";
 }

 // --- SETTINGS: Quick-Card Sprachen (6A) ---
 function getQuickCardLangs() {
 if (Array.isArray(settings.quickCardLangs) && settings.quickCardLangs.length) {
 const list = settings.quickCardLangs.filter((c) => AppState.isValidLang(c));
 // v15.4: Globale Haupt-Fremdsprache immer automatisch mitführen
 if (AppState.isValidLang(AppState.defaultTargetLang) && !list.includes(AppState.defaultTargetLang)) {
 return [AppState.defaultTargetLang, ...list];
 }
 return list;
 }
 return Array.from(new Set([AppState.defaultTargetLang, AppState.sourceLang]));
 }

 let draftQuickCardLangs = null;

 function renderQuickCardLangChips() {
 const box = document.getElementById("quickCardLangChips");
 if (!box) return;
 box.innerHTML = "";
 const sourceList = Array.isArray(draftQuickCardLangs) ? draftQuickCardLangs : getQuickCardLangs();
 const activeSet = new Set(sourceList);
 VALID_LANGS.forEach((code) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "quick-lang-chip" + (activeSet.has(code) ? " selected" : "");
 btn.textContent = LANG_META[code]?.name || code;
 btn.addEventListener("click", () => {
 const cur = new Set(Array.isArray(draftQuickCardLangs) ? draftQuickCardLangs : getQuickCardLangs());
 if (cur.has(code)) {
 if (cur.size > 1) cur.delete(code);
 } else {
 cur.add(code);
 }
 draftQuickCardLangs = Array.from(cur);
 renderQuickCardLangChips();
 updateSettingsDirtyUI();
 });
 box.appendChild(btn);
 });
 }

 // =========================================================================
 // V14.3 MODUL B: WEB SPEECH API (MIKROFON-SPRACHEINGABE & VORLESEN)
 // =========================================================================
 const SpeechRecCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;
 let activeRecognition = null;
 let activeMicBtn = null;
 let cachedVoices = [];

 function loadSpeechVoices() {
 if (!("speechSynthesis" in window)) return;
 try { cachedVoices = window.speechSynthesis.getVoices() || []; } catch (_) { cachedVoices = []; }
 updateAudioControlsVisibility();
 }

 if ("speechSynthesis" in window) {
 loadSpeechVoices();
 window.speechSynthesis.onvoiceschanged = loadSpeechVoices;
 }

 function findVoiceForLang(langCode) {
 if (!("speechSynthesis" in window) || !cachedVoices.length) return null;
 const target = getSpeechCode(langCode).toLowerCase();
 const base = target.split("-")[0];
 return (
 cachedVoices.find((v) => v.lang.toLowerCase() === target) ||
 cachedVoices.find((v) => v.lang.toLowerCase().startsWith(base + "-")) ||
 cachedVoices.find((v) => v.lang.toLowerCase() === base) ||
 null
 );
 }

 function canSpeakLang(langCode) {
 return !!findVoiceForLang(langCode);
 }

 function speakText(text, langCode) {
 const clean = String(text || "").trim();
 if (!clean || !("speechSynthesis" in window)) return;
 const voice = findVoiceForLang(langCode);
 if (!voice) return;
 try {
 window.speechSynthesis.cancel();
 const utter = new SpeechSynthesisUtterance(clean);
 utter.voice = voice;
 utter.lang = voice.lang || getSpeechCode(langCode);
 utter.rate = 0.96;
 window.speechSynthesis.speak(utter);
 } catch (_) {}
 }

 let micSilenceTimer = null;
 let micLocalFileHintShown = false;
 const MIC_UNSUPPORTED_HINT_LANGS = new Set(["ku", "ti"]);

 function isIOSDevice() {
 return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
 (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
 }

 function stopVoiceInput() {
 if (micSilenceTimer) {
 clearTimeout(micSilenceTimer);
 micSilenceTimer = null;
 }
 if (activeRecognition) {
 const r = activeRecognition;
 activeRecognition = null;
 try { r.stop(); } catch (_) {}
 }
 if (activeMicBtn) {
 activeMicBtn.classList.remove("listening");
 activeMicBtn = null;
 }
 }

 function startVoiceInput(btnEl, targetInputEl, langCode, onResultCallback) {
 if (!isVoiceInputAllowed()) {
 showAppToast("Mikrofon-Spracheingabe ist in den Datenschutz-Einstellungen ausgeschaltet.");
 return;
 }
 if (!SpeechRecCtor || !targetInputEl) {
 showAppToast("Browser-Spracheingabe nicht verfügbar – Tipp: Nutze die Diktierfunktion deiner Tastatur oder Chrome/Edge über HTTPS.");
 return;
 }
 if (activeMicBtn === btnEl) {
 stopVoiceInput();
 return;
 }
 stopVoiceInput();

 if (location.protocol === "file:" && !micLocalFileHintShown) {
 micLocalFileHintShown = true;
 showAppToast("Hinweis: Wenn MerhaBlah als lokale Datei geöffnet wird, fragt Chrome oft neu nach dem Mikrofon – online (HTTPS) bleibt deine Erlaubnis gespeichert.");
 } else if (MIC_UNSUPPORTED_HINT_LANGS.has(langCode)) {
 const ln = LANG_META[langCode]?.name || langCode;
 showAppToast(`Hinweis: Browser-Spracherkennung unterstützt ${ln} oft noch nicht – alternativ Tastatur-Diktat nutzen.`);
 }

 try {
 const rec = new SpeechRecCtor();
 const ios = isIOSDevice();
 rec.lang = getSpeechCode(langCode);
 rec.continuous = !ios;
 rec.interimResults = true;
 rec.maxAlternatives = 1;

 const basePrefix = targetInputEl.value.trim();

 activeRecognition = rec;
 activeMicBtn = btnEl;
 btnEl.classList.add("listening");
 showAppToast(ios
 ? "Zuhören… (Tipp auf iPhone: Tastatur-Mikrofon ist oft noch stabiler)"
 : "Zuhören… Sprich ruhig – zweiter Klick stoppt.");

 const resetSilenceStop = () => {
 if (micSilenceTimer) clearTimeout(micSilenceTimer);
 if (!ios) {
 micSilenceTimer = setTimeout(() => stopVoiceInput(), 5000);
 }
 };

 rec.onresult = (ev) => {
 let interim = "";
 let fin = "";
 for (let i = 0; i < ev.results.length; i++) {
 const chunk = ev.results[i][0]?.transcript || "";
 if (ev.results[i].isFinal) fin += chunk;
 else interim += chunk;
 }
 const combined = [basePrefix, (fin.trim() + " " + interim).trim()].filter(Boolean).join(" ").trim();
 if (combined) {
 targetInputEl.value = combined;
 targetInputEl.scrollTop = targetInputEl.scrollHeight;
 }
 resetSilenceStop();
 };

 rec.onerror = (ev) => {
 const err = ev?.error || "";
 stopVoiceInput();
 if (err === "not-allowed" || err === "service-not-allowed") {
 showAppToast(ios
 ? "Mikrofon blockiert – Tipp: Auf iOS einfach das Mikrofon deiner Tastatur nutzen oder Mikrofon in Safari erlauben."
 : "Mikrofon-Zugriff abgelehnt – bitte im Browser erlauben (dauerhaft gespeichert über HTTPS).");
 } else if (err === "language-not-supported") {
 showAppToast("Diese Sprache wird von der Browser-Spracherkennung nicht unterstützt – nutze ggf. die Tastatur-Diktierfunktion.");
 } else if (err === "network") {
 showAppToast("Keine Verbindung zur Browser-Spracherkennung – bitte Internet prüfen oder tippen.");
 } else if (err === "no-speech") {
 showAppToast("Keine Sprache erkannt – einfach erneut tippen oder Tastatur-Diktat nutzen.");
 } else if (err && err !== "aborted") {
 showAppToast("Spracheingabe beendet – Tipp: Am stabilsten in Chrome/Edge über HTTPS oder per Tastatur-Diktat.");
 }
 };

 rec.onend = () => {
 stopVoiceInput();
 if (targetInputEl.value.trim()) {
 try { targetInputEl.focus({ preventScroll: true }); } catch (_) { targetInputEl.focus(); }
 if (typeof onResultCallback === "function") onResultCallback(targetInputEl.value.trim());
 }
 };

 rec.start();
 resetSilenceStop();
 } catch (_) {
 stopVoiceInput();
 showAppToast("Spracheingabe konnte nicht gestartet werden – Tipp: Nutze das Tastatur-Mikrofon oder Chrome/Edge über HTTPS.");
 }
 }

 function isTouchMobileDevice() {
 if (isIOSDevice()) return true;
 if (/Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || "")) return true;
 return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches && window.innerWidth <= 900);
 }

 function updateAudioControlsVisibility() {
 // 1A: Auf Mobilgeräten (iOS/Android) nativ über die Gerätetastatur diktieren (0 Pop-ups, stabiler, oft offline)
 const hasMic = !!SpeechRecCtor && isVoiceInputAllowed() && !isTouchMobileDevice();
 ["micLiveBtn", "micMeBtn", "micPartnerBtn", "micDashBtn", "micRoomBtn"].forEach((id) => {
 const b = document.getElementById(id);
 if (b) {
 b.classList.toggle("hidden", !hasMic);
 b.title = t("btnMicTitle");
 b.setAttribute("aria-label", t("btnMicTitle"));
 }
 });

 const speakLive = document.getElementById("speakLiveBtn");
 if (speakLive) {
 speakLive.classList.toggle("hidden", !canSpeakLang(AppState.defaultTargetLang));
 speakLive.title = t("btnSpeakTitle");
 }
 const speakMe = document.getElementById("speakMeBtn");
 if (speakMe) {
 speakMe.classList.toggle("hidden", !canSpeakLang(AppState.sourceLang));
 speakMe.title = t("btnSpeakTitle");
 }
 const speakPartner = document.getElementById("speakPartnerBtn");
 if (speakPartner) {
 speakPartner.classList.toggle("hidden", !canSpeakLang(AppState.defaultTargetLang));
 speakPartner.title = t("btnSpeakTitle");
 }
 }

 function initAudioControls() {
 document.getElementById("micLiveBtn")?.addEventListener("click", (e) => {
 startVoiceInput(e.currentTarget, document.getElementById("inputText"), AppState.sourceLang, null);
 });
 document.getElementById("micDashBtn")?.addEventListener("click", (e) => {
 startVoiceInput(e.currentTarget, document.getElementById("dashQuickInput"), AppState.sourceLang, null);
 });
 document.getElementById("micMeBtn")?.addEventListener("click", (e) => {
 startVoiceInput(e.currentTarget, document.getElementById("meInput"), AppState.sourceLang, null);
 });
 document.getElementById("micPartnerBtn")?.addEventListener("click", (e) => {
 startVoiceInput(e.currentTarget, document.getElementById("partnerInput"), AppState.defaultTargetLang, null);
 });
 document.getElementById("micRoomBtn")?.addEventListener("click", (e) => {
 startVoiceInput(e.currentTarget, document.getElementById("roomMsgInput"), AppState.sourceLang, null);
 });

 document.getElementById("speakLiveBtn")?.addEventListener("click", () => {
 if (lastTranslation) speakText(lastTranslation, AppState.defaultTargetLang);
 });
 document.getElementById("speakMeBtn")?.addEventListener("click", () => {
 const txt = document.getElementById("meDisplay")?.textContent || "";
 if (txt && txt !== "..." && txt !== t("meWaiting")) speakText(txt, AppState.sourceLang);
 });
 document.getElementById("speakPartnerBtn")?.addEventListener("click", () => {
 const txt = document.getElementById("partnerDisplay")?.textContent || "";
 if (txt && txt !== "..." && txt !== t("partnerWaiting")) speakText(txt, AppState.defaultTargetLang);
 });

 updateAudioControlsVisibility();
 }


