// =========================================================================
// MERHABLAH v14.37 — js/app-threads.js
// Gesprächs-„Faden“ (Spickzettel/Sequenzen für Arzt, Amt, Einkauf & Alltag):
// Mehrere Fäden verwalten, Sätze/Zahlen aus Fast Bubbles anpinnen,
// Vollbild-Vorzeigekarte mit iPhone-Wecker-Rollrad & Dashboard-Verknüpfung
// =========================================================================

const THREADS_STORAGE_KEY = "merhablah_threads_v1";

let mbThreadsState = null;

function createDefaultThread(name = "Mein Faden") {
  const now = Date.now();
  return {
    id: "th_" + now + "_" + Math.random().toString(36).slice(2, 6),
    name,
    createdAt: now,
    updatedAt: now,
    items: []
  };
}

function loadThreadsState() {
  if (mbThreadsState && Array.isArray(mbThreadsState.threads) && mbThreadsState.threads.length) {
    return mbThreadsState;
  }
  try {
    const raw = JSON.parse(localStorage.getItem(THREADS_STORAGE_KEY) || "null");
    if (raw && Array.isArray(raw.threads) && raw.threads.length) {
      mbThreadsState = {
        activeId: raw.activeId || raw.threads[0].id,
        threads: raw.threads.map((th) => ({
          id: th.id || ("th_" + Date.now()),
          name: String(th.name || "Mein Faden").slice(0, 60),
          createdAt: th.createdAt || Date.now(),
          updatedAt: th.updatedAt || Date.now(),
          items: Array.isArray(th.items) ? th.items : []
        }))
      };
      if (!mbThreadsState.threads.some((t) => t.id === mbThreadsState.activeId)) {
        mbThreadsState.activeId = mbThreadsState.threads[0].id;
      }
      return mbThreadsState;
    }
  } catch (_) {}

  const first = createDefaultThread("Mein Faden");
  mbThreadsState = { activeId: first.id, threads: [first] };
  return mbThreadsState;
}

function persistThreadsState() {
  if (!mbThreadsState) return;
  try {
    localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(mbThreadsState));
  } catch (_) {}
}

function getActiveThread() {
  const st = loadThreadsState();
  return st.threads.find((t) => t.id === st.activeId) || st.threads[0];
}
window.getActiveThread = getActiveThread;

function setActiveThreadById(id) {
  const st = loadThreadsState();
  if (st.threads.some((t) => t.id === id)) {
    st.activeId = id;
    persistThreadsState();
    refreshAllThreadUI();
  }
}

function createNewThread(name) {
  const st = loadThreadsState();
  const cleanName = String(name || "").trim().slice(0, 60) || `Faden ${st.threads.length + 1}`;
  const th = createDefaultThread(cleanName);
  st.threads.unshift(th);
  st.activeId = th.id;
  persistThreadsState();
  refreshAllThreadUI();
  return th;
}

function renameActiveThread(newName) {
  const th = getActiveThread();
  if (!th) return;
  const clean = String(newName || "").trim().slice(0, 60);
  th.name = clean || "Mein Faden";
  th.updatedAt = Date.now();
  persistThreadsState();
  renderThreadsChipsOnly();
  renderDashboardThreadsCard();
}

function deleteThreadById(id) {
  const st = loadThreadsState();
  const idx = st.threads.findIndex((t) => t.id === id);
  if (idx < 0) return;
  if (st.threads.length === 1) {
    // Letzten Faden einfach leeren statt komplett zu löschen
    st.threads[0].items = [];
    st.threads[0].name = "Mein Faden";
    st.threads[0].updatedAt = Date.now();
  } else {
    st.threads.splice(idx, 1);
    if (st.activeId === id) {
      st.activeId = st.threads[0].id;
    }
  }
  persistThreadsState();
  refreshAllThreadUI();
}

function buildThreadItemMatchKey(item) {
  if (item.phraseId && !item.templateVal) return `pid:${item.phraseId}`;
  return `txt:${String(item.srcText || "").trim().toLowerCase()}|${String(item.tgtText || "").trim().toLowerCase()}`;
}

function findItemIndexInActiveThread(candidate) {
  const th = getActiveThread();
  if (!th || !candidate) return -1;
  const key = buildThreadItemMatchKey(candidate);
  return th.items.findIndex((it) => buildThreadItemMatchKey(it) === key);
}
window.findItemIndexInActiveThread = findItemIndexInActiveThread;

function toggleItemInActiveThread(candidate) {
  const th = getActiveThread();
  if (!th || !candidate) return { added: false, count: 0 };
  const idx = findItemIndexInActiveThread(candidate);
  if (idx >= 0) {
    th.items.splice(idx, 1);
    th.updatedAt = Date.now();
    persistThreadsState();
    refreshAllThreadUI();
    return { added: false, count: th.items.length };
  }
  const newItem = {
    id: "ti_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    phraseId: candidate.phraseId || null,
    templateVal: candidate.templateVal || null,
    srcLang: candidate.srcLang || AppState.appLang || "de",
    tgtLang: candidate.tgtLang || AppState.defaultTargetLang || "en",
    srcText: String(candidate.srcText || "").trim(),
    tgtText: String(candidate.tgtText || "").trim(),
    pronText: String(candidate.pronText || "").trim()
  };
  if (!newItem.tgtText && !newItem.srcText) return { added: false, count: th.items.length };
  th.items.push(newItem);
  th.updatedAt = Date.now();
  persistThreadsState();
  refreshAllThreadUI();
  return { added: true, count: th.items.length };
}
window.toggleItemInActiveThread = toggleItemInActiveThread;

function moveThreadItem(itemId, dir) {
  const th = getActiveThread();
  if (!th) return;
  const idx = th.items.findIndex((x) => x.id === itemId);
  const next = idx + dir;
  if (idx < 0 || next < 0 || next >= th.items.length) return;
  const [moved] = th.items.splice(idx, 1);
  th.items.splice(next, 0, moved);
  th.updatedAt = Date.now();
  persistThreadsState();
  refreshAllThreadUI();
}

function removeThreadItem(itemId) {
  const th = getActiveThread();
  if (!th) return;
  th.items = th.items.filter((x) => x.id !== itemId);
  th.updatedAt = Date.now();
  persistThreadsState();
  refreshAllThreadUI();
}

function getThreadItemDisplay(item) {
  const curSrc = AppState.appLang || item.srcLang || "de";
  const curTgt = AppState.defaultTargetLang || item.tgtLang || "en";
  let tgtText = item.tgtText || "";
  let srcText = item.srcText || "";
  let langCode = item.tgtLang || curTgt;

  if (item.phraseId && typeof getDialogText === "function") {
    const liveTgt = getDialogText(item.phraseId, curTgt, item.templateVal);
    const liveSrc = getDialogText(item.phraseId, curSrc, item.templateVal);
    if (liveTgt) {
      tgtText = liveTgt;
      langCode = curTgt;
    }
    if (liveSrc) srcText = liveSrc;
  }
  const pronText = (typeof buildFastBubblePronunciation === "function")
    ? (buildFastBubblePronunciation(tgtText, langCode) || item.pronText || "")
    : (item.pronText || "");

  return { tgtText, srcText, langCode, pronText };
}
window.getThreadItemDisplay = getThreadItemDisplay;

// --- VOLLBILD-VORZEIGEKARTE MIT iPHONE-WECKER-ROLLRAD ---
let showCardWheelItems = null;
let showCardWheelIndex = 0;
let showCardWheelTitle = "";

function renderShowCardWheelFrame() {
  const el = document.getElementById("fullscreenShowCard");
  const headerBar = document.getElementById("showCardWheelHeader");
  const titleEl = document.getElementById("showCardWheelTitle");
  const counterEl = document.getElementById("showCardWheelCounter");
  const prevSlot = document.getElementById("showCardWheelPrev");
  const nextSlot = document.getElementById("showCardWheelNext");
  const navRow = document.getElementById("showCardWheelNav");
  const hintEl = document.getElementById("showCardCloseHint");
  const tag = document.getElementById("showCardLangTag");
  const main = document.getElementById("showCardMainText");
  const pronEl = document.getElementById("showCardPronText");
  const sub = document.getElementById("showCardSubText");
  const spk = document.getElementById("showCardSpeakBtn");
  const cpy = document.getElementById("showCardCopyBtn");
  if (!el || !main) return;

  const hasWheel = Array.isArray(showCardWheelItems) && showCardWheelItems.length > 1;
  el.classList.toggle("is-wheel-mode", hasWheel);
  headerBar?.classList.toggle("hidden", !Array.isArray(showCardWheelItems) || showCardWheelItems.length === 0);
  navRow?.classList.toggle("hidden", !hasWheel);

  if (!Array.isArray(showCardWheelItems) || !showCardWheelItems.length) {
    if (prevSlot) { prevSlot.textContent = ""; prevSlot.classList.add("hidden"); }
    if (nextSlot) { nextSlot.textContent = ""; nextSlot.classList.add("hidden"); }
    if (hintEl) hintEl.textContent = "Antippen zum Schließen";
    return;
  }

  showCardWheelIndex = Math.max(0, Math.min(showCardWheelItems.length - 1, showCardWheelIndex));
  const cur = showCardWheelItems[showCardWheelIndex];
  const prev = showCardWheelIndex > 0 ? showCardWheelItems[showCardWheelIndex - 1] : null;
  const next = showCardWheelIndex < showCardWheelItems.length - 1 ? showCardWheelItems[showCardWheelIndex + 1] : null;

  if (titleEl) titleEl.textContent = showCardWheelTitle || "Faden";
  if (counterEl) counterEl.textContent = `${showCardWheelIndex + 1} / ${showCardWheelItems.length}`;
  if (tag) tag.textContent = LANG_META[cur.langCode]?.name || cur.langCode;
  main.dir = LANG_META[cur.langCode]?.dir || "ltr";
  main.textContent = cur.tgtText || cur.srcText || "–";
  if (pronEl) pronEl.textContent = cur.pronText ? `🗣️ ${cur.pronText}` : "";
  if (sub) sub.textContent = cur.srcText || "";

  if (prevSlot) {
    prevSlot.classList.toggle("hidden", !hasWheel);
    prevSlot.classList.toggle("is-empty", !prev);
    prevSlot.textContent = prev ? (prev.tgtText || prev.srcText) : "";
    prevSlot.dir = prev ? (LANG_META[prev.langCode]?.dir || "ltr") : "ltr";
  }
  if (nextSlot) {
    nextSlot.classList.toggle("hidden", !hasWheel);
    nextSlot.classList.toggle("is-empty", !next);
    nextSlot.textContent = next ? (next.tgtText || next.srcText) : "";
    nextSlot.dir = next ? (LANG_META[next.langCode]?.dir || "ltr") : "ltr";
  }

  const prevBtn = document.getElementById("showCardPrevBtn");
  const nextBtn = document.getElementById("showCardNextBtn");
  if (prevBtn) prevBtn.disabled = !prev;
  if (nextBtn) nextBtn.disabled = !next;
  if (hintEl) hintEl.textContent = hasWheel ? "↕ Hoch/Runter rollen · ✕ zum Schließen" : "Antippen zum Schließen";

  if (spk) {
    const canSpk = typeof canSpeakLang === "function" && canSpeakLang(cur.langCode);
    spk.classList.toggle("hidden", !canSpk);
    spk.onclick = (ev) => { ev.stopPropagation(); speakText(cur.tgtText || cur.srcText, cur.langCode); };
  }
  if (cpy) {
    cpy.onclick = (ev) => {
      ev.stopPropagation();
      navigator.clipboard?.writeText(cur.tgtText || cur.srcText || "");
      showAppToast(t("statusCopied"));
    };
  }
}

function stepShowCardWheel(delta) {
  if (!Array.isArray(showCardWheelItems) || showCardWheelItems.length < 2) return;
  const nextIdx = Math.max(0, Math.min(showCardWheelItems.length - 1, showCardWheelIndex + delta));
  if (nextIdx === showCardWheelIndex) return;
  showCardWheelIndex = nextIdx;
  const stage = document.getElementById("showCardWheelStage");
  if (stage && !(typeof window.isLiteModeActive === "function" && window.isLiteModeActive())) {
    stage.classList.remove("roll-up", "roll-down");
    void stage.offsetWidth;
    stage.classList.add(delta > 0 ? "roll-up" : "roll-down");
    clearTimeout(stage._rollTimer);
    stage._rollTimer = setTimeout(() => stage.classList.remove("roll-up", "roll-down"), 220);
  }
  renderShowCardWheelFrame();
}

function openThreadWheelShowCard(threadObj, startIndex = 0) {
  const th = threadObj || getActiveThread();
  if (!th || !th.items.length) {
    showAppToast("Dieser Faden enthält noch keine Sätze.");
    return;
  }
  const el = document.getElementById("fullscreenShowCard");
  if (!el) return;
  showCardWheelTitle = th.name || "Faden";
  showCardWheelItems = th.items.map((it) => getThreadItemDisplay(it));
  showCardWheelIndex = Math.max(0, Math.min(showCardWheelItems.length - 1, startIndex));
  renderShowCardWheelFrame();
  el.classList.remove("hidden");
}
window.openThreadWheelShowCard = openThreadWheelShowCard;

window.resetShowCardWheelState = function() {
  showCardWheelItems = null;
  showCardWheelIndex = 0;
  showCardWheelTitle = "";
  const el = document.getElementById("fullscreenShowCard");
  el?.classList.remove("is-wheel-mode");
  document.getElementById("showCardWheelHeader")?.classList.add("hidden");
  document.getElementById("showCardWheelPrev")?.classList.add("hidden");
  document.getElementById("showCardWheelNext")?.classList.add("hidden");
  document.getElementById("showCardWheelNav")?.classList.add("hidden");
  const hintEl = document.getElementById("showCardCloseHint");
  if (hintEl) hintEl.textContent = "Antippen zum Schließen";
};

// --- RENDERING: FADEN-ANSICHT (#view-threads) & DASHBOARD-KARTE ---
function renderThreadsChipsOnly() {
  const bar = document.getElementById("threadsChipsBar");
  if (!bar) return;
  const st = loadThreadsState();
  bar.innerHTML = "";
  st.threads.forEach((th) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thread-select-chip" + (th.id === st.activeId ? " active" : "");
    btn.innerHTML = `<span>${escapeHtml(th.name)}</span><span class="thread-chip-count">${th.items.length}</span>`;
    btn.addEventListener("click", () => setActiveThreadById(th.id));
    bar.appendChild(btn);
  });
}

function renderThreadsView() {
  const st = loadThreadsState();
  const th = getActiveThread();
  renderThreadsChipsOnly();

  const nameInp = document.getElementById("threadNameInput");
  if (nameInp && document.activeElement !== nameInp) {
    nameInp.value = th.name || "Mein Faden";
  }
  const playBtn = document.getElementById("threadPlayWheelBtn");
  if (playBtn) {
    playBtn.disabled = th.items.length === 0;
    playBtn.textContent = th.items.length > 1
      ? `▶ Groß zeigen (${th.items.length} im Rollrad)`
      : (th.items.length === 1 ? "▶ Groß zeigen" : "▶ Groß zeigen");
  }

  const listEl = document.getElementById("threadItemsList");
  const emptyEl = document.getElementById("threadEmptyHint");
  if (!listEl) return;
  listEl.innerHTML = "";

  if (!th.items.length) {
    emptyEl?.classList.remove("hidden");
    return;
  }
  emptyEl?.classList.add("hidden");

  th.items.forEach((item, idx) => {
    const disp = getThreadItemDisplay(item);
    const row = document.createElement("div");
    row.className = "thread-item-card";

    const num = document.createElement("span");
    num.className = "thread-item-num";
    num.textContent = String(idx + 1);

    const body = document.createElement("div");
    body.className = "thread-item-body";
    body.title = "Antippen für Vollbild-Rollrad ab diesem Satz";
    body.innerHTML =
      `<strong class="thread-item-tgt" dir="${LANG_META[disp.langCode]?.dir || "ltr"}">${escapeHtml(disp.tgtText || disp.srcText)}</strong>` +
      (disp.pronText ? `<span class="thread-item-pron">🗣️ ${escapeHtml(disp.pronText)}</span>` : "") +
      (disp.srcText ? `<span class="thread-item-src">${escapeHtml(disp.srcText)}</span>` : "");
    body.addEventListener("click", () => openThreadWheelShowCard(th, idx));

    const ctrls = document.createElement("div");
    ctrls.className = "thread-item-ctrls";

    if (typeof canSpeakLang === "function" && canSpeakLang(disp.langCode)) {
      const spk = document.createElement("button");
      spk.type = "button";
      spk.className = "icon-only-btn sm";
      spk.title = "Vorlesen";
      spk.setAttribute("aria-label", "Vorlesen");
      spk.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`;
      spk.addEventListener("click", (e) => { e.stopPropagation(); speakText(disp.tgtText || disp.srcText, disp.langCode); });
      ctrls.appendChild(spk);
    }

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "icon-only-btn sm";
    upBtn.title = "Nach oben";
    upBtn.setAttribute("aria-label", "Nach oben verschieben");
    upBtn.textContent = "↑";
    upBtn.disabled = idx === 0;
    upBtn.addEventListener("click", (e) => { e.stopPropagation(); moveThreadItem(item.id, -1); });

    const dnBtn = document.createElement("button");
    dnBtn.type = "button";
    dnBtn.className = "icon-only-btn sm";
    dnBtn.title = "Nach unten";
    dnBtn.setAttribute("aria-label", "Nach unten verschieben");
    dnBtn.textContent = "↓";
    dnBtn.disabled = idx === th.items.length - 1;
    dnBtn.addEventListener("click", (e) => { e.stopPropagation(); moveThreadItem(item.id, 1); });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "icon-only-btn sm";
    delBtn.title = "Aus Faden entfernen";
    delBtn.setAttribute("aria-label", "Aus Faden entfernen");
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", (e) => { e.stopPropagation(); removeThreadItem(item.id); });

    ctrls.appendChild(upBtn);
    ctrls.appendChild(dnBtn);
    ctrls.appendChild(delBtn);

    row.appendChild(num);
    row.appendChild(body);
    row.appendChild(ctrls);
    listEl.appendChild(row);
  });
}
window.renderThreadsView = renderThreadsView;

function renderDashboardThreadsCard() {
  const listEl = document.getElementById("dashThreadsList");
  if (!listEl) return;
  const st = loadThreadsState();
  const nonEmpty = st.threads.filter((t) => t.items.length > 0);
  listEl.innerHTML = "";

  if (!nonEmpty.length) {
    listEl.innerHTML = `<span class="small" style="opacity:0.8;">Noch keine Sätze auf einem Faden. Tippe in Fast Bubbles auf <strong>📌</strong>, um Sätze für Arzt, Amt oder Einkauf zu sammeln.</span>`;
    return;
  }

  nonEmpty.slice(0, 4).forEach((th) => {
    const row = document.createElement("div");
    row.className = "dash-thread-row";

    const info = document.createElement("div");
    info.className = "dash-thread-info";
    info.innerHTML = `<strong>${escapeHtml(th.name)}</strong><span class="small">${th.items.length} ${th.items.length === 1 ? "Satz" : "Sätze"}</span>`;
    info.addEventListener("click", () => {
      setActiveThreadById(th.id);
      switchTab("threads");
    });

    const acts = document.createElement("div");
    acts.className = "row";
    acts.style.gap = "5px";

    const play = document.createElement("button");
    play.type = "button";
    play.className = "teal";
    play.style.cssText = "padding:5px 10px;font-size:0.78rem;border-radius:10px;";
    play.textContent = "▶ Zeigen";
    play.addEventListener("click", () => openThreadWheelShowCard(th, 0));

    const edit = document.createElement("button");
    edit.type = "button";
    edit.style.cssText = "padding:5px 9px;font-size:0.78rem;border-radius:10px;";
    edit.textContent = "✎";
    edit.title = "Faden bearbeiten";
    edit.setAttribute("aria-label", "Faden bearbeiten");
    edit.addEventListener("click", () => {
      setActiveThreadById(th.id);
      switchTab("threads");
    });

    acts.appendChild(play);
    acts.appendChild(edit);
    row.appendChild(info);
    row.appendChild(acts);
    listEl.appendChild(row);
  });
}
window.renderDashboardThreadsCard = renderDashboardThreadsCard;

function refreshAllThreadUI() {
  renderThreadsView();
  renderDashboardThreadsCard();
  if (typeof updateDialogPinButtonState === "function") updateDialogPinButtonState();
}
window.refreshAllThreadUI = refreshAllThreadUI;

function initThreadsFeature() {
  loadThreadsState();

  document.getElementById("threadNewBtn")?.addEventListener("click", () => {
    const th = createNewThread();
    const inp = document.getElementById("threadNameInput");
    if (inp) { inp.value = th.name; inp.focus(); inp.select(); }
    showAppToast("Neuer Faden angelegt ✓");
  });

  document.getElementById("threadNameInput")?.addEventListener("input", (e) => {
    renameActiveThread(e.target.value);
  });

  document.getElementById("threadPlayWheelBtn")?.addEventListener("click", () => {
    openThreadWheelShowCard(getActiveThread(), 0);
  });

  document.getElementById("threadCollectBubblesBtn")?.addEventListener("click", () => {
    if (typeof openDialogGraphOverlay === "function") openDialogGraphOverlay();
  });

  document.getElementById("threadDeleteBtn")?.addEventListener("click", () => {
    const th = getActiveThread();
    if (!th) return;
    deleteThreadById(th.id);
    showAppToast("Faden aktualisiert.");
  });

  const quickInp = document.getElementById("threadQuickAddInput");
  const doQuickAdd = async () => {
    const txt = (quickInp?.value || "").trim();
    if (!txt) return;
    const srcLang = AppState.appLang || "de";
    const tgtLang = AppState.defaultTargetLang || "en";
    let tgtText = txt;
    if (srcLang !== tgtLang && typeof translateCore === "function") {
      try {
        const res = await translateCore(txt, srcLang, tgtLang, false);
        if (res?.text) tgtText = res.text;
      } catch (_) {}
    }
    const pronText = (typeof buildFastBubblePronunciation === "function")
      ? buildFastBubblePronunciation(tgtText, tgtLang)
      : "";
    toggleItemInActiveThread({
      phraseId: null,
      srcLang,
      tgtLang,
      srcText: txt,
      tgtText,
      pronText
    });
    if (quickInp) quickInp.value = "";
    showAppToast("Zum Faden hinzugefügt ✓");
  };
  document.getElementById("threadQuickAddBtn")?.addEventListener("click", doQuickAdd);
  quickInp?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); doQuickAdd(); }
  });

  document.getElementById("dashOpenThreadsBtn")?.addEventListener("click", () => switchTab("threads"));

  // Vollbild-Vorzeigekarte: Rollrad-Gesten (Touch, Mausrad, Buttons, Tastatur)
  const scEl = document.getElementById("fullscreenShowCard");
  let scTouchStartY = null;
  let scDragged = false;
  let scWheelLock = 0;

  scEl?.addEventListener("touchstart", (e) => {
    if (!Array.isArray(showCardWheelItems) || showCardWheelItems.length < 2) return;
    scTouchStartY = e.touches[0]?.clientY ?? null;
    scDragged = false;
  }, { passive: true });

  scEl?.addEventListener("touchmove", (e) => {
    if (scTouchStartY === null) return;
    const y = e.touches[0]?.clientY ?? scTouchStartY;
    const dy = y - scTouchStartY;
    if (Math.abs(dy) >= 42) {
      scDragged = true;
      stepShowCardWheel(dy < 0 ? 1 : -1);
      scTouchStartY = y;
    }
  }, { passive: true });

  scEl?.addEventListener("touchend", () => {
    scTouchStartY = null;
  }, { passive: true });

  scEl?.addEventListener("wheel", (e) => {
    if (!Array.isArray(showCardWheelItems) || showCardWheelItems.length < 2) return;
    const now = Date.now();
    if (now - scWheelLock < 180) return;
    if (Math.abs(e.deltaY) > 12) {
      e.preventDefault();
      scWheelLock = now;
      stepShowCardWheel(e.deltaY > 0 ? 1 : -1);
    }
  }, { passive: false });

  // Klick auf Hintergrund schließt nur, wenn gerade nicht gerollt wurde
  scEl?.addEventListener("click", (e) => {
    if (scDragged) {
      scDragged = false;
      e.stopImmediatePropagation();
      return;
    }
    if (e.target.closest("#showCardWheelPrev")) {
      e.stopImmediatePropagation();
      stepShowCardWheel(-1);
      return;
    }
    if (e.target.closest("#showCardWheelNext")) {
      e.stopImmediatePropagation();
      stepShowCardWheel(1);
      return;
    }
    if (e.target.closest("#showCardWheelNav, #showCardWheelHeader")) {
      e.stopImmediatePropagation();
    }
  }, true);

  document.getElementById("showCardPrevBtn")?.addEventListener("click", (e) => { e.stopPropagation(); stepShowCardWheel(-1); });
  document.getElementById("showCardNextBtn")?.addEventListener("click", (e) => { e.stopPropagation(); stepShowCardWheel(1); });
  document.getElementById("showCardCloseBtn")?.addEventListener("click", (e) => { e.stopPropagation(); closeFullscreenShowCard(); });

  window.addEventListener("keydown", (e) => {
    if (!scEl || scEl.classList.contains("hidden")) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); stepShowCardWheel(1); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); stepShowCardWheel(-1); }
    else if (e.key === "Escape") { closeFullscreenShowCard(); }
  });

  refreshAllThreadUI();
}
window.initThreadsFeature = initThreadsFeature;
