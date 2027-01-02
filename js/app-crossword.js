/* =========================================================================
   MERHABLAH v15.11: MEHRSPRACHIGES UMGEKEHRTES KREUZWORTRÄTSEL (17 SPRACHEN)
   - Gitter komplett in der Fremdsprache ausgefüllt
   - Endlos durchklickbarer Wortkarten-Stapel in der Muttersprache
   - Buchstaben-Kästchen antippen zum Markieren (Touch-, RTL- & Leichtmodus-sicher)
   ========================================================================= */
(function () {
  const CW_THEMES = [
    {
      id: "everyday",
      titleKey: "cwTheme1",
      words: [
        { de:"Hallo", en:"Hello", fr:"Salut", tr:"Selam", ku:"Silav", ar:"مرحبا", ary:"سلام", it:"Ciao", es:"Hola", pt:"Ola", sq:"Tung", bks:"Zdravo", pl:"Czesc", ta:"வணக்கம்", ti:"ሰላም", uk:"Привіт", ru:"Привет" },
        { de:"Danke", en:"Thanks", fr:"Merci", tr:"Sagol", ku:"Spas", ar:"شكرا", ary:"شكرا", it:"Grazie", es:"Gracias", pt:"Grato", sq:"Rrofsh", bks:"Hvala", pl:"Dzieki", ta:"நன்றி", ti:"የቐንየለይ", uk:"Дякую", ru:"Спасибо" },
        { de:"Freund", en:"Friend", fr:"Ami", tr:"Dost", ku:"Heval", ar:"صديق", ary:"صاحب", it:"Amico", es:"Amigo", pt:"Amigo", sq:"Mik", bks:"Drug", pl:"Kolega", ta:"நண்பர்", ti:"ዓርኪ", uk:"Друг", ru:"Друг" },
        { de:"Haus", en:"House", fr:"Maison", tr:"Ev", ku:"Mal", ar:"بيت", ary:"دار", it:"Casa", es:"Casa", pt:"Casa", sq:"Shtepi", bks:"Kuca", pl:"Dom", ta:"வீடு", ti:"ገዛ", uk:"Дім", ru:"Дом" },
        { de:"Zeit", en:"Time", fr:"Temps", tr:"Zaman", ku:"Dem", ar:"وقت", ary:"وقت", it:"Tempo", es:"Tiempo", pt:"Tempo", sq:"Kohe", bks:"Vreme", pl:"Czas", ta:"நேரம்", ti:"ግዜ", uk:"Час", ru:"Время" },
        { de:"Gut", en:"Good", fr:"Bien", tr:"Iyi", ku:"Bas", ar:"جيد", ary:"مزيان", it:"Bene", es:"Bien", pt:"Bom", sq:"Mire", bks:"Dobro", pl:"Dobrze", ta:"நல்லது", ti:"ጽቡቕ", uk:"Добре", ru:"Хорошо" }
      ]
    },
    {
      id: "food",
      titleKey: "cwTheme2",
      words: [
        { de:"Wasser", en:"Water", fr:"Eau", tr:"Su", ku:"Av", ar:"ماء", ary:"الماء", it:"Acqua", es:"Agua", pt:"Agua", sq:"Uje", bks:"Voda", pl:"Woda", ta:"தண்ணீர்", ti:"ማይ", uk:"Вода", ru:"Вода" },
        { de:"Brot", en:"Bread", fr:"Pain", tr:"Ekmek", ku:"Nan", ar:"خبز", ary:"خبز", it:"Pane", es:"Pan", pt:"Pao", sq:"Buke", bks:"Hleb", pl:"Chleb", ta:"ரொட்டி", ti:"ባኒ", uk:"Хліб", ru:"Хлеб" },
        { de:"Kaffee", en:"Coffee", fr:"Cafe", tr:"Kahve", ku:"Qehwe", ar:"قهوة", ary:"قهوة", it:"Caffe", es:"Cafe", pt:"Cafe", sq:"Kafe", bks:"Kafa", pl:"Kawa", ta:"காபி", ti:"ቡን", uk:"Кава", ru:"Кофе" },
        { de:"Apfel", en:"Apple", fr:"Pomme", tr:"Elma", ku:"Sev", ar:"تفاح", ary:"تفاح", it:"Mela", es:"Manzana", pt:"Maca", sq:"Molle", bks:"Jabuka", pl:"Jablko", ta:"ஆப்பிள்", ti:"ቱፋሕ", uk:"Яблуко", ru:"Яблоко" },
        { de:"Markt", en:"Market", fr:"Marche", tr:"Pazar", ku:"Bazar", ar:"سوق", ary:"سوق", it:"Mercato", es:"Mercado", pt:"Mercado", sq:"Treg", bks:"Pijaca", pl:"Targ", ta:"சந்தை", ti:"ዕዳጋ", uk:"Ринок", ru:"Рынок" },
        { de:"Preis", en:"Price", fr:"Prix", tr:"Fiyat", ku:"Biha", ar:"سعر", ary:"ثمن", it:"Prezzo", es:"Precio", pt:"Preco", sq:"Cmim", bks:"Cena", pl:"Cena", ta:"விலை", ti:"ዋጋ", uk:"Ціна", ru:"Цена" }
      ]
    },
    {
      id: "travel",
      titleKey: "cwTheme3",
      words: [
        { de:"Bus", en:"Bus", fr:"Bus", tr:"Otobus", ku:"Otobuz", ar:"حافلة", ary:"طوبيس", it:"Bus", es:"Bus", pt:"Bus", sq:"Autobus", bks:"Bus", pl:"Autobus", ta:"பேருந்து", ti:"ኣውቶቡስ", uk:"Автобус", ru:"Автобус" },
        { de:"Zug", en:"Train", fr:"Train", tr:"Tren", ku:"Tren", ar:"قطار", ary:"تران", it:"Treno", es:"Tren", pt:"Trem", sq:"Tren", bks:"Voz", pl:"Pociag", ta:"ரயில்", ti:"ባቡር", uk:"Поїзд", ru:"Поезд" },
        { de:"Weg", en:"Way", fr:"Rue", tr:"Yol", ku:"Re", ar:"طريق", ary:"طريق", it:"Via", es:"Calle", pt:"Rua", sq:"Rruge", bks:"Put", pl:"Droga", ta:"வழி", ti:"መንገዲ", uk:"Шлях", ru:"Путь" },
        { de:"Arzt", en:"Doctor", fr:"Medecin", tr:"Doktor", ku:"Bijisk", ar:"طبيب", ary:"طبيب", it:"Medico", es:"Medico", pt:"Medico", sq:"Mjek", bks:"Lekar", pl:"Lekarz", ta:"மருத்துவர்", ti:"ሓኪም", uk:"Лікар", ru:"Врач" },
        { de:"Hilfe", en:"Help", fr:"Aide", tr:"Yardim", ku:"Alikari", ar:"مساعدة", ary:"عاون", it:"Aiuto", es:"Ayuda", pt:"Ajuda", sq:"Ndihme", bks:"Pomoc", pl:"Pomoc", ta:"உதவி", ti:"ሓገዝ", uk:"Допомога", ru:"Помощь" },
        { de:"Ticket", en:"Ticket", fr:"Billet", tr:"Bilet", ku:"Bilet", ar:"تذكرة", ary:"ورقة", it:"Ticket", es:"Boleto", pt:"Bilhete", sq:"Bilete", bks:"Karta", pl:"Bilet", ta:"சீட்டு", ti:"ቲኬት", uk:"Квиток", ru:"Билет" }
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
  let cwPlaced = []; // { idx, nativeText, foreignText, cells: ["r,c", ...] }
  let cwFoundSet = new Set();
  let cwSelectedCells = new Set();
  let cwCardCursor = 0;
  let cwHintCell = null;
  let cwActiveMode = "cards"; // "cards" | "crossword"

  function getActiveLangs() {
    const tgtEl = document.getElementById("learnTargetLang");
    const tgt = tgtEl?.value || (typeof AppState !== "undefined" ? AppState.defaultTargetLang : "en") || "en";
    const src = (typeof AppState !== "undefined" ? AppState.sourceLang : "de") || "de";
    return { src, tgt };
  }

  function buildCrossword(themeIdx) {
    const { src, tgt } = getActiveLangs();
    const theme = CW_THEMES[themeIdx] || CW_THEMES[0];
    const isRtl = tgt === "ar" || tgt === "ary";
    const items = theme.words.map((w, idx) => {
      const foreignText = w[tgt] || w.en || w.de;
      const nativeText = w[src] || w.de || w.en;
      return { idx, nativeText, foreignText, chars: splitChars(foreignText) };
    });

    const maxLen = Math.max(7, ...items.map((x) => x.chars.length));
    cwSize = Math.min(9, Math.max(8, maxLen));
    const grid = Array.from({ length: cwSize }, () => Array(cwSize).fill(""));
    const placed = [];

    // Sort longest first for clean intersections
    const sorted = [...items].sort((a, b) => b.chars.length - a.chars.length);

    for (const item of sorted) {
      const chars = item.chars;
      if (chars.length > cwSize) continue;
      let best = null;

      // Try all placements (horizontal & vertical), prefer real letter intersections
      for (let dir = 0; dir < 2; dir++) {
        // dir 0 = horizontal (RTL right-to-left if Arabic/Darija), dir 1 = vertical top-to-bottom
        const dr = dir === 1 ? 1 : 0;
        const dc = dir === 0 ? (isRtl ? -1 : 1) : 0;
        for (let r = 0; r < cwSize; r++) {
          for (let c = 0; c < cwSize; c++) {
            const endR = r + dr * (chars.length - 1);
            const endC = c + dc * (chars.length - 1);
            if (endR < 0 || endR >= cwSize || endC < 0 || endC >= cwSize) continue;
            let ok = true;
            let overlaps = 0;
            const cells = [];
            for (let k = 0; k < chars.length; k++) {
              const rr = r + dr * k;
              const cc = c + dc * k;
              const existing = grid[rr][cc];
              if (existing && existing !== chars[k]) { ok = false; break; }
              if (existing === chars[k]) overlaps++;
              cells.push(`${rr},${cc}`);
            }
            if (!ok) continue;
            const score = overlaps * 20 + Math.random() * 5;
            if (!best || score > best.score) {
              best = { cells, chars, score };
            }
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
          cells: best.cells
        });
      }
    }

    // Fill remaining empty cells with natural letters from target alphabet
    const alpha = Array.from(getFillerAlphabet(tgt));
    for (let r = 0; r < cwSize; r++) {
      for (let c = 0; c < cwSize; c++) {
        if (!grid[r][c]) {
          grid[r][c] = alpha[Math.floor(Math.random() * alpha.length)];
        }
      }
    }

    cwGrid = grid;
    cwPlaced = placed;
    cwFoundSet = new Set();
    cwSelectedCells = new Set();
    cwCardCursor = 0;
    cwHintCell = null;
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
    if (!gridEl) return;

    const { tgt } = getActiveLangs();
    const isRtl = tgt === "ar" || tgt === "ary";
    const foundCellSet = new Set();
    cwPlaced.forEach((w) => {
      if (cwFoundSet.has(w.idx)) w.cells.forEach((k) => foundCellSet.add(k));
    });

    // Update theme buttons active state
    document.querySelectorAll(".cw-theme-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.cwTheme) === cwThemeIdx);
    });

    // Progress badge
    if (progressEl) {
      const fmt = typeof t === "function" ? t("cwFoundFmt") : "{f} / {t} gefunden";
      progressEl.textContent = fmt.replace("{f}", String(cwFoundSet.size)).replace("{t}", String(cwPlaced.length));
    }

    const cur = getCurrentTargetWord();
    const rem = getRemainingWords();
    if (cur) {
      if (doneEl) doneEl.classList.add("hidden");
      if (stackBtn) stackBtn.classList.remove("hidden");
      if (stackWordEl) stackWordEl.textContent = cur.nativeText;
      if (stackMetaEl) stackMetaEl.textContent = `${(cwCardCursor % rem.length) + 1} / ${rem.length}`;
    } else {
      if (doneEl) doneEl.classList.remove("hidden");
      if (stackBtn) stackBtn.classList.add("hidden");
    }

    // Render grid cells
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
  }

  function onCellTap(key) {
    const cur = getCurrentTargetWord();
    if (!cur) return;
    cwHintCell = null;

    if (cwSelectedCells.has(key)) {
      cwSelectedCells.delete(key);
    } else {
      cwSelectedCells.add(key);
    }

    // Check exact match with current target word cells
    if (cwSelectedCells.size === cur.cells.length) {
      const matched = cur.cells.every((cKey) => cwSelectedCells.has(cKey));
      if (matched) {
        cwFoundSet.add(cur.idx);
        cwSelectedCells.clear();
        cwCardCursor = 0;
        try { if (navigator.vibrate) navigator.vibrate(18); } catch (_) {}
        const { tgt } = getActiveLangs();
        if (typeof showAppToast === "function") {
          showAppToast(`✓ ${cur.nativeText} = ${cur.foreignText}`);
        }
        if (typeof speakText === "function" && !document.body.classList.contains("lite-mode")) {
          try { speakText(cur.foreignText, tgt); } catch (_) {}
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
    if (isCw && !cwPlaced.length) {
      buildCrossword(cwThemeIdx);
    }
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
        renderCrossword();
      }
    });

    document.getElementById("cwHintBtn")?.addEventListener("click", () => {
      const cur = getCurrentTargetWord();
      if (!cur || !cur.cells.length) return;
      cwHintCell = cur.cells[0];
      renderCrossword();
    });

    document.getElementById("cwClearSelBtn")?.addEventListener("click", () => {
      cwSelectedCells.clear();
      cwHintCell = null;
      renderCrossword();
    });

    document.getElementById("cwNewRoundBtn")?.addEventListener("click", () => {
      cwThemeIdx = (cwThemeIdx + 1) % CW_THEMES.length;
      buildCrossword(cwThemeIdx);
    });

    document.getElementById("learnTargetLang")?.addEventListener("change", () => {
      if (cwActiveMode === "crossword") buildCrossword(cwThemeIdx);
      else cwPlaced = [];
    });

    window.refreshCrosswordForLangChange = () => {
      if (cwActiveMode === "crossword") buildCrossword(cwThemeIdx);
      else cwPlaced = [];
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCrosswordModule);
  } else {
    initCrosswordModule();
  }
})();
