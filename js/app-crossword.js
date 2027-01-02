/* =========================================================================
   MERHABLAH v15.12: MEHRSPRACHIGES UMGEKEHRTES KREUZWORTRÄTSEL (17 SPRACHEN)
   - Flexibler visueller Eieruhr-Timer (∞ Standard, 30s- & 1m-Schritte bis 20 Min., /Wort oder /Rätsel)
   - Intro-Suchhilfe (Grün: horizontal & vertikal ✓ · Rot: diagonal ✕)
   - Automatisches Zwischenspeichern nach jedem Treffer (localStorage)
   - Lautschrift-Hilfe bei Auflösung + 1-Klick-Speichern in die Lernkartei („Kreuzworträtsel“)
   - Animierte 3er-Bubble-Crew (3 Jubel-Varianten + trauriges Rauswatscheln bei Zeitablauf)
   ========================================================================= */
(function () {
  const CW_STATE_KEY = "merhablah_cw_state_v1";
  const CW_INTRO_SEEN_KEY = "merhablah_cw_intro_seen_v1";
  const CW_STEPS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 360, 420, 480, 540, 600, 660, 720, 780, 840, 900, 960, 1020, 1080, 1140, 1200];

  const CW_THEMES = [
    {
      id: "everyday",
      titleKey: "cwTheme1",
      words: [
        { de:"Hallo", en:"Hello", fr:"Salut", tr:"Selam", ku:"Silav", ar:"مرحبا", ary:"سلام", it:"Ciao", es:"Hola", pt:"Ola", sq:"Tung", bks:"Zdravo", pl:"Czesc", ta:"வணக்கம்", ti:"ሰላም", uk:"Привіт", ru:"Привет",
          phon:{ ar:"Mar-ha-ban", ary:"S-lam", ku:"Si-law", ta:"Wa-nak-kam", ti:"Se-lam", uk:"Pry-wit", ru:"Pri-wjet", fr:"Sa-lü", pl:"Tscheschtsch" } },
        { de:"Danke", en:"Thanks", fr:"Merci", tr:"Sagol", ku:"Spas", ar:"شكرا", ary:"شكرا", it:"Grazie", es:"Gracias", pt:"Grato", sq:"Rrofsh", bks:"Hvala", pl:"Dzieki", ta:"நன்றி", ti:"የቐንየለይ", uk:"Дякую", ru:"Спасибо",
          phon:{ ar:"Schuk-ran", ary:"Schuk-ran", ku:"Spas", ta:"Nan-dri", ti:"Je-ken-je-lej", uk:"Dja-ku-ju", ru:"Spa-si-ba", tr:"Sa-ol", pl:"Dschjen-ki" } },
        { de:"Freund", en:"Friend", fr:"Ami", tr:"Dost", ku:"Heval", ar:"صديق", ary:"صاحب", it:"Amico", es:"Amigo", pt:"Amigo", sq:"Mik", bks:"Drug", pl:"Kolega", ta:"நண்பர்", ti:"ዓርኪ", uk:"Друг", ru:"Друг",
          phon:{ ar:"Sa-diq", ary:"Sa-heb", ku:"He-wal", ta:"Nan-bar", ti:"Ar-ki", uk:"Druh", ru:"Drug" } },
        { de:"Haus", en:"House", fr:"Maison", tr:"Ev", ku:"Mal", ar:"بيت", ary:"دار", it:"Casa", es:"Casa", pt:"Casa", sq:"Shtepi", bks:"Kuca", pl:"Dom", ta:"வீடு", ti:"ገዛ", uk:"Дім", ru:"Дом",
          phon:{ ar:"Bajt", ary:"Dar", ku:"Mal", ta:"Wi-du", ti:"Ge-za", uk:"Dim", ru:"Dom", fr:"Mä-son", sq:"Schte-pi" } },
        { de:"Zeit", en:"Time", fr:"Temps", tr:"Zaman", ku:"Dem", ar:"وقت", ary:"وقت", it:"Tempo", es:"Tiempo", pt:"Tempo", sq:"Kohe", bks:"Vreme", pl:"Czas", ta:"நேரம்", ti:"ግዜ", uk:"Час", ru:"Время",
          phon:{ ar:"Waqt", ary:"Waqt", ku:"Dem", ta:"Ne-ram", ti:"Gi-ze", uk:"Tschas", ru:"Wre-mja", fr:"Ta(ng)", pl:"Tschas" } },
        { de:"Gut", en:"Good", fr:"Bien", tr:"Iyi", ku:"Bas", ar:"جيد", ary:"مزيان", it:"Bene", es:"Bien", pt:"Bom", sq:"Mire", bks:"Dobro", pl:"Dobrze", ta:"நல்லது", ti:"ጽቡቕ", uk:"Добре", ru:"Хорошо",
          phon:{ ar:"Dschaj-jid", ary:"Mez-jan", ku:"Basch", ta:"Nal-la-du", ti:"Tsi-buk", uk:"Dob-re", ru:"Cha-ra-scho", fr:"Bjä(ng)", pl:"Dob-sche" } }
      ]
    },
    {
      id: "food",
      titleKey: "cwTheme2",
      words: [
        { de:"Wasser", en:"Water", fr:"Eau", tr:"Su", ku:"Av", ar:"ماء", ary:"الماء", it:"Acqua", es:"Agua", pt:"Agua", sq:"Uje", bks:"Voda", pl:"Woda", ta:"தண்ணீர்", ti:"ማይ", uk:"Вода", ru:"Вода",
          phon:{ ar:"Ma'", ary:"El-ma", ku:"Aw", ta:"Tan-nir", ti:"Maj", uk:"Wo-da", ru:"Wa-da", fr:"O", sq:"U-je" } },
        { de:"Brot", en:"Bread", fr:"Pain", tr:"Ekmek", ku:"Nan", ar:"خبز", ary:"خبز", it:"Pane", es:"Pan", pt:"Pao", sq:"Buke", bks:"Hleb", pl:"Chleb", ta:"ரொட்டி", ti:"ባኒ", uk:"Хліб", ru:"Хлеб",
          phon:{ ar:"Chubz", ary:"Chobz", ku:"Nan", ta:"Rot-ti", ti:"Ba-ni", uk:"Chlib", ru:"Chleb", fr:"Pä(ng)", pl:"Chleb" } },
        { de:"Kaffee", en:"Coffee", fr:"Cafe", tr:"Kahve", ku:"Qehwe", ar:"قهوة", ary:"قهوة", it:"Caffe", es:"Cafe", pt:"Cafe", sq:"Kafe", bks:"Kafa", pl:"Kawa", ta:"காபி", ti:"ቡን", uk:"Кава", ru:"Кофе",
          phon:{ ar:"Qah-wa", ary:"Qah-wa", ku:"Qeh-we", ta:"Ka-pi", ti:"Bun", uk:"Ka-wa", ru:"Ko-fje" } },
        { de:"Apfel", en:"Apple", fr:"Pomme", tr:"Elma", ku:"Sev", ar:"تفاح", ary:"تفاح", it:"Mela", es:"Manzana", pt:"Maca", sq:"Molle", bks:"Jabuka", pl:"Jablko", ta:"ஆப்பிள்", ti:"ቱፋሕ", uk:"Яблуко", ru:"Яблоко",
          phon:{ ar:"Tuf-fah", ary:"Tef-fah", ku:"Sew", ta:"Ap-pil", ti:"Tu-fah", uk:"Jab-lu-ko", ru:"Jab-la-ka", pl:"Jab-ko" } },
        { de:"Markt", en:"Market", fr:"Marche", tr:"Pazar", ku:"Bazar", ar:"سوق", ary:"سوق", it:"Mercato", es:"Mercado", pt:"Mercado", sq:"Treg", bks:"Pijaca", pl:"Targ", ta:"சந்தை", ti:"ዕዳጋ", uk:"Ринок", ru:"Рынок",
          phon:{ ar:"Suq", ary:"Suq", ku:"Ba-zar", ta:"San-dai", ti:"E-da-ga", uk:"Ry-nok", ru:"Ry-nak", fr:"Mar-sche" } },
        { de:"Preis", en:"Price", fr:"Prix", tr:"Fiyat", ku:"Biha", ar:"سعر", ary:"ثمن", it:"Prezzo", es:"Precio", pt:"Preco", sq:"Cmim", bks:"Cena", pl:"Cena", ta:"விலை", ti:"ዋጋ", uk:"Ціна", ru:"Цена",
          phon:{ ar:"Si'r", ary:"Ta-man", ku:"Bi-ha", ta:"Wi-lai", ti:"Wa-ga", uk:"Tsi-na", ru:"Tse-na", fr:"Pri", sq:"Tschmim" } }
      ]
    },
    {
      id: "travel",
      titleKey: "cwTheme3",
      words: [
        { de:"Bus", en:"Bus", fr:"Bus", tr:"Otobus", ku:"Otobuz", ar:"حافلة", ary:"طوبيس", it:"Bus", es:"Bus", pt:"Bus", sq:"Autobus", bks:"Bus", pl:"Autobus", ta:"பேருந்து", ti:"ኣውቶቡስ", uk:"Автобус", ru:"Автобус",
          phon:{ ar:"Ha-fi-la", ary:"To-bis", ta:"Pe-run-du", ti:"Aw-to-bus", uk:"Aw-to-bus", ru:"Af-to-bus", fr:"Büs" } },
        { de:"Zug", en:"Train", fr:"Train", tr:"Tren", ku:"Tren", ar:"قطار", ary:"تران", it:"Treno", es:"Tren", pt:"Trem", sq:"Tren", bks:"Voz", pl:"Pociag", ta:"ரயில்", ti:"ባቡር", uk:"Поїзд", ru:"Поезд",
          phon:{ ar:"Qi-tar", ary:"Tran", ta:"Ra-jil", ti:"Ba-bur", uk:"Po-jizd", ru:"Po-jezd", fr:"Trä(ng)", pl:"Po-tschong" } },
        { de:"Weg", en:"Way", fr:"Rue", tr:"Yol", ku:"Re", ar:"طريق", ary:"طريق", it:"Via", es:"Calle", pt:"Rua", sq:"Rruge", bks:"Put", pl:"Droga", ta:"வழி", ti:"መንገዲ", uk:"Шлях", ru:"Путь",
          phon:{ ar:"Ta-riq", ary:"Triq", ku:"Re", ta:"Wa-zhi", ti:"Men-ge-di", uk:"Schljach", ru:"Put", fr:"Rü" } },
        { de:"Arzt", en:"Doctor", fr:"Medecin", tr:"Doktor", ku:"Bijisk", ar:"طبيب", ary:"طبيب", it:"Medico", es:"Medico", pt:"Medico", sq:"Mjek", bks:"Lekar", pl:"Lekarz", ta:"மருத்துவர்", ti:"ሓኪም", uk:"Лікар", ru:"Врач",
          phon:{ ar:"Ta-bib", ary:"Tbib", ku:"Bi-schischk", ta:"Ma-rut-tu-war", ti:"Ha-kim", uk:"Li-kar", ru:"Wratsch", fr:"Med-sä(ng)", pl:"Le-kasch" } },
        { de:"Hilfe", en:"Help", fr:"Aide", tr:"Yardim", ku:"Alikari", ar:"مساعدة", ary:"عاون", it:"Aiuto", es:"Ayuda", pt:"Ajuda", sq:"Ndihme", bks:"Pomoc", pl:"Pomoc", ta:"உதவி", ti:"ሓገዝ", uk:"Допомога", ru:"Помощь",
          phon:{ ar:"Mu-sa-a-da", ary:"A-wen", ku:"A-li-ka-ri", ta:"U-da-wi", ti:"Ha-gez", uk:"Do-po-mo-ha", ru:"Po-moschtsch", fr:"Äd" } },
        { de:"Ticket", en:"Ticket", fr:"Billet", tr:"Bilet", ku:"Bilet", ar:"تذكرة", ary:"ورقة", it:"Ticket", es:"Boleto", pt:"Bilhete", sq:"Bilete", bks:"Karta", pl:"Bilet", ta:"சீட்டு", ti:"ቲኬት", uk:"Квиток", ru:"Билет",
          phon:{ ar:"Taz-ki-ra", ary:"War-qa", ta:"Sit-tu", ti:"Ti-ket", uk:"Kwy-tok", ru:"Bi-ljet", fr:"Bi-jä" } }
      ]
    }
  ];

  const ALPHABETS = {
    latin: "AEIOURSTNLMDKBPFGWCHVZ",
    cyrillic: "АЕИОУРСТНЛМДКБПВГЗЧШ",
    arabic: "ابترسمنلكويمحعدفقطصش",
    tamil: "அஆஇஈஉஎஒகசடதபமயரலவழளன",
    ethiopic: "ሀለሐመሰረቀበተነአከወዐዘየደገጠ"
  };

  function getFillerAlphabet(lang) {
    if (lang === "ar" || lang === "ary") return ALPHABETS.arabic;
    if (lang === "uk" || lang === "ru") return ALPHABETS.cyrillic;
    if (lang === "ta") return ALPHABETS.tamil;
    if (lang === "ti") return ALPHABETS.ethiopic;
    return ALPHABETS.latin;
  }

  function splitChars(word) {
    const clean = String(word || "").replace(/\s+/g, "");
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      return Array.from(seg.segment(clean), (s) => s.segment.toUpperCase());
    }
    return Array.from(clean).map((c) => c.toUpperCase());
  }

  let cwThemeIdx = 0;
  let cwSize = 8;
  let cwGrid = [];
  let cwPlaced = []; // { idx, nativeText, foreignText, phonText, wordObj, cells }
  let cwFoundSet = new Set();
  let cwSelectedCells = new Set();
  let cwCardCursor = 0;
  let cwHintCell = null;
  let cwActiveMode = "cards";
  let cwLastSolved = null; // { idx, nativeText, foreignText, phonText, wordObj }

  // Timer state
  let cwTimerStepIdx = 0; // 0 => ∞
  let cwTimerScope = "word"; // "word" | "puzzle"
  let cwTimerLeft = 0;
  let cwTimerTotal = 0;
  let cwTimerExpired = false;
  let cwTimerInterval = null;

  // Crew & intro animation state
  let cwCheerCycle = 0;
  let cwCheerTimeout = null;
  let cwIntroRunning = false;

  function getActiveLangs() {
    const tgtEl = document.getElementById("learnTargetLang");
    const tgt = tgtEl?.value || (typeof AppState !== "undefined" ? AppState.defaultTargetLang : "en") || "en";
    const src = (typeof AppState !== "undefined" ? AppState.sourceLang : "de") || "de";
    return { src, tgt };
  }

  function formatSec(sec) {
    if (!sec || sec <= 0) return "∞";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function saveCwState() {
    try {
      const { src, tgt } = getActiveLangs();
      const payload = {
        src, tgt,
        themeIdx: cwThemeIdx,
        size: cwSize,
        grid: cwGrid,
        placed: cwPlaced.map((p) => ({ idx: p.idx, cells: p.cells })),
        foundIds: Array.from(cwFoundSet),
        cardCursor: cwCardCursor,
        timerStepIdx: cwTimerStepIdx,
        timerScope: cwTimerScope
      };
      localStorage.setItem(CW_STATE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadSavedCwState() {
    try {
      const raw = localStorage.getItem(CW_STATE_KEY);
      if (!raw) return false;
      const st = JSON.parse(raw);
      const { src, tgt } = getActiveLangs();
      if (!st || st.src !== src || st.tgt !== tgt || !Array.isArray(st.grid) || !Array.isArray(st.placed)) {
        return false;
      }
      const theme = CW_THEMES[st.themeIdx] || CW_THEMES[0];
      cwThemeIdx = st.themeIdx || 0;
      cwSize = st.size || st.grid.length || 8;
      cwGrid = st.grid;
      cwPlaced = st.placed.map((p) => {
        const w = theme.words[p.idx] || theme.words[0];
        return {
          idx: p.idx,
          nativeText: w[src] || w.de || w.en,
          foreignText: w[tgt] || w.en || w.de,
          phonText: (w.phon && w.phon[tgt]) ? w.phon[tgt] : "",
          wordObj: w,
          cells: p.cells
        };
      });
      cwFoundSet = new Set(Array.isArray(st.foundIds) ? st.foundIds : []);
      cwCardCursor = Number(st.cardCursor) || 0;
      cwTimerStepIdx = Math.max(0, Math.min(CW_STEPS.length - 1, Number(st.timerStepIdx) || 0));
      cwTimerScope = st.timerScope === "puzzle" ? "puzzle" : "word";
      cwSelectedCells = new Set();
      cwHintCell = null;
      cwLastSolved = null;
      return cwPlaced.length > 0;
    } catch (_) {
      return false;
    }
  }

  function stopTimer() {
    if (cwTimerInterval) {
      clearInterval(cwTimerInterval);
      cwTimerInterval = null;
    }
  }

  function resetTimer(autoStart) {
    stopTimer();
    cwTimerExpired = false;
    cwTimerTotal = CW_STEPS[cwTimerStepIdx] || 0;
    cwTimerLeft = cwTimerTotal;
    setCrewMood("idle");
    renderTimerUI();
    if (autoStart && cwTimerTotal > 0 && cwActiveMode === "crossword" && getRemainingWords().length > 0) {
      cwTimerInterval = setInterval(() => {
        if (cwActiveMode !== "crossword" || getRemainingWords().length === 0) {
          stopTimer();
          return;
        }
        cwTimerLeft = Math.max(0, cwTimerLeft - 1);
        renderTimerUI();
        if (cwTimerLeft <= 0) {
          stopTimer();
          cwTimerExpired = true;
          try { if (navigator.vibrate) navigator.vibrate([45, 70, 45]); } catch (_) {}
          setCrewMood("sad");
          renderTimerUI();
        }
      }, 1000);
    }
  }

  function renderTimerUI() {
    const timeEl = document.getElementById("cwTimerDisplay");
    const arcEl = document.getElementById("cwEggArc");
    const scopeBtn = document.getElementById("cwTimerScopeBtn");
    const timeoutEl = document.getElementById("cwTimeoutBanner");
    const boxEl = document.getElementById("cwTimerBox");
    if (!timeEl) return;

    const total = cwTimerTotal;
    timeEl.textContent = total > 0 ? formatSec(cwTimerLeft) : "∞";
    if (boxEl) boxEl.classList.toggle("is-expired", cwTimerExpired);
    if (timeoutEl) timeoutEl.classList.toggle("hidden", !cwTimerExpired);
    if (scopeBtn) {
      scopeBtn.textContent = cwTimerScope === "puzzle"
        ? (typeof t === "function" ? t("cwScopePuzzle") : "/ Rätsel")
        : (typeof t === "function" ? t("cwScopeWord") : "/ Wort");
      scopeBtn.classList.toggle("hidden", total === 0);
    }
    if (arcEl) {
      const circ = 113.1; // 2 * pi * 18
      const frac = total > 0 ? (cwTimerLeft / total) : 1;
      arcEl.style.strokeDasharray = String(circ);
      arcEl.style.strokeDashoffset = String((circ * (1 - frac)).toFixed(2));
    }
  }

  function setCrewMood(mood) {
    const crew = document.getElementById("cwBubbleCrew");
    if (!crew) return;
    if (cwCheerTimeout) { clearTimeout(cwCheerTimeout); cwCheerTimeout = null; }
    crew.classList.remove("is-cheer-jump", "is-cheer-clap", "is-cheer-wow", "is-sad-waddle");
    if (mood === "sad") {
      crew.classList.add("is-sad-waddle");
      return;
    }
    if (mood === "cheer") {
      const anims = ["is-cheer-jump", "is-cheer-clap", "is-cheer-wow"];
      const cls = anims[cwCheerCycle % anims.length];
      cwCheerCycle++;
      crew.classList.add(cls);
      cwCheerTimeout = setTimeout(() => {
        crew.classList.remove("is-cheer-jump", "is-cheer-clap", "is-cheer-wow");
      }, 1700);
    }
  }

  function playDirectionIntro() {
    if (cwIntroRunning || document.body.classList.contains("lite-mode")) return;
    const gridEl = document.getElementById("cwGrid");
    if (!gridEl) return;
    const cells = Array.from(gridEl.querySelectorAll(".cw-cell"));
    if (cells.length < cwSize * cwSize) return;
    cwIntroRunning = true;
    const badge = document.getElementById("cwIntroBadge");

    const clearSweep = () => {
      cells.forEach((c) => c.classList.remove("is-intro-ok", "is-intro-no"));
      if (badge) { badge.classList.add("hidden"); badge.classList.remove("is-no"); }
    };

    const getCell = (r, c) => cells[r * cwSize + c];
    const rowIdx = Math.min(1, cwSize - 1);
    const colIdx = Math.min(2, cwSize - 1);

    // 1. Horizontal green sweep
    if (badge) { badge.textContent = "→ ✓"; badge.classList.remove("hidden", "is-no"); }
    for (let c = 0; c < cwSize; c++) {
      setTimeout(() => getCell(rowIdx, c)?.classList.add("is-intro-ok"), c * 55);
    }
    // 2. Vertical green sweep
    setTimeout(() => {
      cells.forEach((c) => c.classList.remove("is-intro-ok"));
      if (badge) { badge.textContent = "↓ ✓"; }
      for (let r = 0; r < cwSize; r++) {
        setTimeout(() => getCell(r, colIdx)?.classList.add("is-intro-ok"), r * 55);
      }
    }, cwSize * 55 + 260);
    // 3. Diagonal red sweep (not allowed!)
    setTimeout(() => {
      cells.forEach((c) => c.classList.remove("is-intro-ok"));
      if (badge) { badge.textContent = "↘ ✕"; badge.classList.add("is-no"); }
      for (let d = 0; d < cwSize; d++) {
        setTimeout(() => getCell(d, d)?.classList.add("is-intro-no"), d * 55);
      }
    }, (cwSize * 55 + 260) * 2);
    // Cleanup
    setTimeout(() => {
      clearSweep();
      cwIntroRunning = false;
    }, (cwSize * 55 + 260) * 3 + 120);
  }

  function saveWordsToFlashcards(wordEntries) {
    if (!Array.isArray(wordEntries) || !wordEntries.length) return;
    const key = typeof CUSTOM_PHRASES_KEY !== "undefined" ? CUSTOM_PHRASES_KEY : "merhablah_custom_phrases_v1";
    let custom = [];
    try { custom = JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) {}
    const theme = CW_THEMES[cwThemeIdx] || CW_THEMES[0];
    let added = 0;

    wordEntries.forEach((entry) => {
      const w = entry.wordObj;
      if (!w) return;
      const cardId = `cw_${theme.id}_${entry.idx}`;
      const existingIdx = custom.findIndex((c) => c.id === cardId);
      const card = { id: cardId, _catId: "crossword" };
      ["de","en","fr","tr","ku","ar","ary","it","es","pt","sq","bks","pl","ta","ti","uk","ru"].forEach((code) => {
        if (w[code]) card[code] = w[code];
        if (w.phon && w.phon[code]) card["phon_" + code] = w.phon[code];
      });
      if (existingIdx >= 0) {
        custom[existingIdx] = { ...custom[existingIdx], ...card };
      } else {
        custom.unshift(card);
        added++;
      }
    });

    try { localStorage.setItem(key, JSON.stringify(custom.slice(0, 250))); } catch (_) {}
    // Auto-select "crossword" deck in flashcards so user immediately sees it
    if (typeof getSelectedLearnDecks === "function" && typeof setSelectedLearnDecks === "function") {
      const cur = new Set(getSelectedLearnDecks());
      cur.add("crossword");
      setSelectedLearnDecks(Array.from(cur));
    }
    if (typeof renderLearnDeckChips === "function") renderLearnDeckChips();
    if (typeof renderFlashcard === "function") renderFlashcard();
    if (typeof showAppToast === "function") {
      const lbl = typeof t === "function" ? t("cwSavedCardsToast") : "In Lernkartei („Kreuzworträtsel“) gespeichert!";
      showAppToast(`⭐ ${lbl}`);
    }
  }

  function buildCrossword(themeIdx) {
    const { src, tgt } = getActiveLangs();
    const theme = CW_THEMES[themeIdx] || CW_THEMES[0];
    const isRtl = tgt === "ar" || tgt === "ary";
    const items = theme.words.map((w, idx) => {
      const foreignText = w[tgt] || w.en || w.de;
      const nativeText = w[src] || w.de || w.en;
      const phonText = (w.phon && w.phon[tgt]) ? w.phon[tgt] : "";
      return { idx, nativeText, foreignText, phonText, wordObj: w, chars: splitChars(foreignText) };
    });

    const maxLen = Math.max(7, ...items.map((x) => x.chars.length));
    cwSize = Math.min(9, Math.max(8, maxLen));
    const grid = Array.from({ length: cwSize }, () => Array(cwSize).fill(""));
    const placed = [];
    const sorted = [...items].sort((a, b) => b.chars.length - a.chars.length);

    for (const item of sorted) {
      const chars = item.chars;
      if (chars.length > cwSize) continue;
      let best = null;
      for (let dir = 0; dir < 2; dir++) {
        const dr = dir === 1 ? 1 : 0;
        const dc = dir === 0 ? (isRtl ? -1 : 1) : 0;
        for (let r = 0; r < cwSize; r++) {
          for (let c = 0; c < cwSize; c++) {
            const endR = r + dr * (chars.length - 1);
            const endC = c + dc * (chars.length - 1);
            if (endR < 0 || endR >= cwSize || endC < 0 || endC >= cwSize) continue;
            let ok = true, overlaps = 0;
            const cells = [];
            for (let k = 0; k < chars.length; k++) {
              const rr = r + dr * k, cc = c + dc * k;
              const existing = grid[rr][cc];
              if (existing && existing !== chars[k]) { ok = false; break; }
              if (existing === chars[k]) overlaps++;
              cells.push(`${rr},${cc}`);
            }
            if (!ok) continue;
            const score = overlaps * 20 + Math.random() * 5;
            if (!best || score > best.score) best = { cells, chars, score };
          }
        }
      }
      if (best) {
        best.cells.forEach((key, k) => {
          const [rr, cc] = key.split(",").map(Number);
          grid[rr][cc] = best.chars[k];
        });
        placed.push({
          idx: item.idx,
          nativeText: item.nativeText,
          foreignText: item.foreignText,
          phonText: item.phonText,
          wordObj: item.wordObj,
          cells: best.cells
        });
      }
    }

    const alpha = Array.from(getFillerAlphabet(tgt));
    for (let r = 0; r < cwSize; r++) {
      for (let c = 0; c < cwSize; c++) {
        if (!grid[r][c]) grid[r][c] = alpha[Math.floor(Math.random() * alpha.length)];
      }
    }

    cwGrid = grid;
    cwPlaced = placed;
    cwFoundSet = new Set();
    cwSelectedCells = new Set();
    cwCardCursor = 0;
    cwHintCell = null;
    cwLastSolved = null;
    saveCwState();
    resetTimer(true);
    renderCrossword();
  }

  function getRemainingWords() {
    return cwPlaced.filter((w) => !cwFoundSet.has(w.idx));
  }

  function getCurrentTargetWord() {
    const rem = getRemainingWords();
    if (!rem.length) return null;
    return rem[cwCardCursor % rem.length];
  }

  function renderCrossword() {
    const gridEl = document.getElementById("cwGrid");
    const stackBtn = document.getElementById("cwCardStackBtn");
    const stackWordEl = document.getElementById("cwCardWord");
    const stackMetaEl = document.getElementById("cwCardMeta");
    const progressEl = document.getElementById("cwProgressBadge");
    const doneEl = document.getElementById("cwDoneBanner");
    const solvedBox = document.getElementById("cwLastSolvedBox");
    const solvedMain = document.getElementById("cwLastSolvedMain");
    const solvedPhon = document.getElementById("cwLastSolvedPhon");
    if (!gridEl) return;

    const { tgt } = getActiveLangs();
    const isRtl = tgt === "ar" || tgt === "ary";
    const foundCellSet = new Set();
    cwPlaced.forEach((w) => {
      if (cwFoundSet.has(w.idx)) w.cells.forEach((k) => foundCellSet.add(k));
    });

    document.querySelectorAll(".cw-theme-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.cwTheme) === cwThemeIdx);
    });

    if (progressEl) {
      const fmt = typeof t === "function" ? t("cwFoundFmt") : "{f} / {t} gefunden";
      progressEl.textContent = fmt.replace("{f}", String(cwFoundSet.size)).replace("{t}", String(cwPlaced.length));
    }

    // Last solved word card with pronunciation helper & save-to-flashcard button
    if (solvedBox) {
      if (cwLastSolved) {
        solvedBox.classList.remove("hidden");
        if (solvedMain) solvedMain.textContent = `${cwLastSolved.nativeText} = ${cwLastSolved.foreignText}`;
        if (solvedPhon) {
          if (cwLastSolved.phonText) {
            solvedPhon.textContent = `🗣️ ${cwLastSolved.phonText}`;
            solvedPhon.classList.remove("hidden");
          } else {
            solvedPhon.textContent = "";
            solvedPhon.classList.add("hidden");
          }
        }
      } else {
        solvedBox.classList.add("hidden");
      }
    }

    const cur = getCurrentTargetWord();
    const rem = getRemainingWords();
    if (cur) {
      if (doneEl) doneEl.classList.add("hidden");
      if (stackBtn) stackBtn.classList.remove("hidden");
      if (stackWordEl) stackWordEl.textContent = cur.nativeText;
      if (stackMetaEl) stackMetaEl.textContent = `${(cwCardCursor % rem.length) + 1} / ${rem.length}`;
    } else {
      stopTimer();
      if (doneEl) doneEl.classList.remove("hidden");
      if (stackBtn) stackBtn.classList.add("hidden");
    }

    gridEl.style.gridTemplateColumns = `repeat(${cwSize}, minmax(0, 1fr))`;
    gridEl.dir = isRtl ? "rtl" : "ltr";
    gridEl.innerHTML = "";

    for (let r = 0; r < cwSize; r++) {
      for (let c = 0; c < cwSize; c++) {
        const key = `${r},${c}`;
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "cw-cell";
        if (foundCellSet.has(key)) cell.classList.add("is-found");
        if (cwSelectedCells.has(key)) cell.classList.add("is-selected");
        if (cwHintCell === key) cell.classList.add("is-hint");
        cell.textContent = cwGrid[r][c];
        cell.dataset.cellKey = key;
        cell.addEventListener("click", () => onCellTap(key));
        gridEl.appendChild(cell);
      }
    }
    renderTimerUI();
  }

  function onCellTap(key) {
    const cur = getCurrentTargetWord();
    if (!cur || cwTimerExpired) return;
    cwHintCell = null;

    if (cwSelectedCells.has(key)) cwSelectedCells.delete(key);
    else cwSelectedCells.add(key);

    if (cwSelectedCells.size === cur.cells.length) {
      const matched = cur.cells.every((cKey) => cwSelectedCells.has(cKey));
      if (matched) {
        cwFoundSet.add(cur.idx);
        cwSelectedCells.clear();
        cwCardCursor = 0;
        cwLastSolved = cur;
        saveCwState();
        try { if (navigator.vibrate) navigator.vibrate(18); } catch (_) {}
        setCrewMood("cheer");
        if (cwTimerScope === "word" && cwTimerTotal > 0 && getRemainingWords().length > 0) {
          resetTimer(true);
        }
        renderCrossword();
        return;
      }
    }
    renderCrossword();
  }

  function switchLearnHubMode(mode) {
    cwActiveMode = mode === "crossword" ? "crossword" : "cards";
    const isCw = cwActiveMode === "crossword";
    document.getElementById("learnCardsWrap")?.classList.toggle("hidden", isCw);
    document.getElementById("learnCrosswordWrap")?.classList.toggle("hidden", !isCw);
    document.getElementById("learnHubCardsBtn")?.classList.toggle("active", !isCw);
    document.getElementById("learnHubCrosswordBtn")?.classList.toggle("active", isCw);

    if (!isCw) {
      stopTimer();
      return;
    }

    if (!cwPlaced.length) {
      if (loadSavedCwState()) {
        renderCrossword();
        resetTimer(true);
      } else {
        buildCrossword(cwThemeIdx);
      }
    } else {
      renderCrossword();
      if (cwTimerTotal > 0 && !cwTimerExpired && !cwTimerInterval && getRemainingWords().length > 0) {
        resetTimer(true);
      }
    }

    try {
      if (!localStorage.getItem(CW_INTRO_SEEN_KEY)) {
        localStorage.setItem(CW_INTRO_SEEN_KEY, "1");
        setTimeout(playDirectionIntro, 260);
      }
    } catch (_) {}
  }

  function initCrosswordModule() {
    document.getElementById("learnHubCardsBtn")?.addEventListener("click", () => switchLearnHubMode("cards"));
    document.getElementById("learnHubCrosswordBtn")?.addEventListener("click", () => switchLearnHubMode("crossword"));

    document.querySelectorAll(".cw-theme-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        cwThemeIdx = Number(btn.dataset.cwTheme) || 0;
        buildCrossword(cwThemeIdx);
      });
    });

    document.getElementById("cwCardStackBtn")?.addEventListener("click", () => {
      const rem = getRemainingWords();
      if (rem.length > 1) {
        cwCardCursor = (cwCardCursor + 1) % rem.length;
        cwSelectedCells.clear();
        cwHintCell = null;
        saveCwState();
        renderCrossword();
      }
    });

    document.getElementById("cwHintBtn")?.addEventListener("click", () => {
      const cur = getCurrentTargetWord();
      if (!cur || !cur.cells.length) return;
      cwHintCell = cur.cells[0];
      renderCrossword();
    });

    document.getElementById("cwIntroReplayBtn")?.addEventListener("click", playDirectionIntro);

    // Timer controls (∞, 30s steps up to 5m, 1m steps up to 20m, /word or /puzzle)
    document.getElementById("cwTimerMinusBtn")?.addEventListener("click", () => {
      cwTimerStepIdx = Math.max(0, cwTimerStepIdx - 1);
      saveCwState();
      resetTimer(true);
    });
    document.getElementById("cwTimerPlusBtn")?.addEventListener("click", () => {
      cwTimerStepIdx = Math.min(CW_STEPS.length - 1, cwTimerStepIdx + 1);
      saveCwState();
      resetTimer(true);
    });
    document.getElementById("cwTimerInfQuickBtn")?.addEventListener("click", () => {
      cwTimerStepIdx = 0;
      saveCwState();
      resetTimer(false);
    });
    document.getElementById("cwTimerScopeBtn")?.addEventListener("click", () => {
      cwTimerScope = cwTimerScope === "word" ? "puzzle" : "word";
      saveCwState();
      resetTimer(true);
    });
    document.getElementById("cwTimerRestartBtn")?.addEventListener("click", () => {
      resetTimer(true);
    });
    document.getElementById("cwTimerInfinityBtn")?.addEventListener("click", () => {
      cwTimerStepIdx = 0;
      saveCwState();
      resetTimer(false);
    });

    // Save solved word or entire puzzle to Flashcards ("Kreuzworträtsel" deck)
    document.getElementById("cwSaveOneCardBtn")?.addEventListener("click", () => {
      if (cwLastSolved) saveWordsToFlashcards([cwLastSolved]);
    });
    document.getElementById("cwSaveAllCardsBtn")?.addEventListener("click", () => {
      saveWordsToFlashcards(cwPlaced);
    });
    document.getElementById("cwNewRoundBtn")?.addEventListener("click", () => {
      cwThemeIdx = (cwThemeIdx + 1) % CW_THEMES.length;
      buildCrossword(cwThemeIdx);
    });

    document.getElementById("learnTargetLang")?.addEventListener("change", () => {
      if (cwActiveMode === "crossword") {
        if (loadSavedCwState()) { renderCrossword(); resetTimer(true); }
        else buildCrossword(cwThemeIdx);
      } else {
        cwPlaced = [];
      }
    });

    window.refreshCrosswordForLangChange = () => {
      if (cwActiveMode === "crossword") {
        if (loadSavedCwState()) { renderCrossword(); resetTimer(true); }
        else buildCrossword(cwThemeIdx);
      } else {
        cwPlaced = [];
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCrosswordModule);
  } else {
    initCrosswordModule();
  }
})();
