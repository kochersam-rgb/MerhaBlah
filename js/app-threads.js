// =========================================================================
// MERHABLAH v14.41 — js/app-threads.js
// Dialog-Faden (Spickzettel/Sequenzen für Arzt, Amt, Einkauf & Alltag):
// Mehrere Fäden verwalten (einzeilig scrollbar), direkt im Fast-Bubbles-
// Popout neu anlegen, Touch/Maus Drag & Drop, natives Scroll-Snap-Rollrad
// (im Querformat ruhig & ablenkungsfrei) & „Speichern & schließen“
// =========================================================================

const THREADS_STORAGE_KEY = "merhablah_threads_v1";

let mbThreadsState = null;
let threadReturnContext = "home";

window.setThreadReturnContext = function(ctx) {
  if (ctx) threadReturnContext = ctx;
};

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

function getThreadDisplayName(th) {
  const n = String(th?.name || "").trim();
  if (!n || n === "Mein Faden") return t("threadDefaultName");
  return n;
}
window.getThreadDisplayName = getThreadDisplayName;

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
  const cleanName = String(name || "").trim().slice(0, 60) || `${t("threadWord")} ${st.threads.length + 1}`;
  const th = createDefaultThread(cleanName);
  st.threads.push(th);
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
  renderCloudThreadPopout();
  if (typeof updateDialogPinButtonState === "function") updateDialogPinButtonState();
}

function deleteThreadById(id) {
  const st = loadThreadsState();
  const idx = st.threads.findIndex((t) => t.id === id);
  if (idx < 0) return;
  if (st.threads.length === 1) {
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
    i18n: candidate.i18n || null,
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

function reorderThreadItemByIndex(fromIdx, toIdx) {
  const th = getActiveThread();
  if (!th) return false;
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= th.items.length || toIdx >= th.items.length || fromIdx === toIdx) {
    return false;
  }
  const [moved] = th.items.splice(fromIdx, 1);
  th.items.splice(toIdx, 0, moved);
  th.updatedAt = Date.now();
  persistThreadsState();
  refreshAllThreadUI();
  return true;
}
window.reorderThreadItemByIndex = reorderThreadItemByIndex;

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

  if (item.i18n && typeof item.i18n === "object") {
    if (item.i18n[curTgt]) {
      tgtText = item.i18n[curTgt];
      langCode = curTgt;
    }
    if (item.i18n[curSrc]) srcText = item.i18n[curSrc];
  } else if (item.phraseId && typeof getDialogText === "function") {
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

// --- GELBES FADEN-POPOUT ÜBER DEM BUBBLE-FELD (ÜBER DER LUPE) ---
function renderCloudThreadPopout() {
  const listEl = document.getElementById("cloudThreadPopoutList");
  const badgeEl = document.getElementById("cloudThreadMiniBadge");
  const st = loadThreadsState();
  const nonEmptyCount = st.threads.filter((t) => t.items.length > 0).length;
  const totalItems = st.threads.reduce((s, t) => s + t.items.length, 0);

  if (badgeEl) {
    badgeEl.textContent = String(nonEmptyCount || totalItems);
    badgeEl.classList.toggle("hidden", totalItems === 0);
  }
  if (!listEl) return;
  listEl.innerHTML = "";

  // In Erfassungs-Reihenfolge (älteste zuerst = 1, 2, 3...)
  const ordered = [...st.threads].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

  ordered.forEach((th, idx) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "cloud-thread-pop-item" + (th.id === st.activeId ? " is-active" : "");

    const firstItem = th.items[0] ? getThreadItemDisplay(th.items[0]) : null;
    const dispName = getThreadDisplayName(th);
    const previewTxt = firstItem
      ? (firstItem.srcText || firstItem.tgtText)
      : (dispName || t("threadEmptyTap"));

    row.innerHTML =
      `<span class="cloud-thread-pop-num">${idx + 1}</span>` +
      `<span class="cloud-thread-pop-text">` +
      `<strong>${escapeHtml(previewTxt)}</strong>` +
      `<span class="cloud-thread-pop-meta">${escapeHtml(dispName)} · ${th.items.length} ${th.items.length === 1 ? t("threadCountSg") : t("threadCountPl")}</span>` +
      `</span>`;

    row.addEventListener("click", (ev) => {
      ev.stopPropagation();
      setActiveThreadById(th.id);
      toggleCloudThreadPopout(false);
      if (th.items.length > 0) {
        openThreadWheelShowCard(th, 0);
      } else {
        openThreadEditorFromOverlay(th.id);
      }
    });
    listEl.appendChild(row);
  });

  const footerRow = document.createElement("div");
  footerRow.className = "cloud-thread-pop-footer-row";

  const newBtn = document.createElement("button");
  newBtn.type = "button";
  newBtn.className = "cloud-thread-pop-footer-btn is-create";
  newBtn.textContent = t("threadNewBtn");
  newBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const th = createNewThread();
    showAppToast(t("threadCreatedToast").replace("{name}", getThreadDisplayName(th)));
  });

  const presetsBtn = document.createElement("button");
  presetsBtn.type = "button";
  presetsBtn.className = "cloud-thread-pop-footer-btn";
  presetsBtn.textContent = t("threadPresetsBtn");
  presetsBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    toggleCloudThreadPopout(false);
    openThreadEditorFromOverlay(getActiveThread()?.id);
    const acc = document.getElementById("threadPresetsAcc");
    if (acc) {
      acc.open = true;
      setTimeout(() => acc.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
    }
  });

  const editRow = document.createElement("button");
  editRow.type = "button";
  editRow.className = "cloud-thread-pop-footer-btn";
  editRow.textContent = t("threadManageBtn");
  editRow.addEventListener("click", (ev) => {
    ev.stopPropagation();
    toggleCloudThreadPopout(false);
    openThreadEditorFromOverlay(getActiveThread()?.id);
  });

  footerRow.appendChild(newBtn);
  footerRow.appendChild(presetsBtn);
  footerRow.appendChild(editRow);
  listEl.appendChild(footerRow);
}

// v15.15: Aus einer der 8 Alltags-Vorlagen sofort einen bearbeitbaren 17-Sprachen-Faden anlegen
function createThreadFromPreset(preset) {
  if (!preset || !Array.isArray(preset.steps)) return null;
  const uiLang = AppState.appLang || "de";
  const tgtLang = AppState.defaultTargetLang || "en";
  const title = `${preset.icon || ""} ${preset.title?.[uiLang] || preset.title?.de || "Faden"}`.trim();
  const st = loadThreadsState();
  const th = createDefaultThread(title);
  th.items = preset.steps.map((stepMap, idx) => {
    const srcText = stepMap[uiLang] || stepMap.de || "";
    const tgtText = stepMap[tgtLang] || stepMap.en || srcText;
    const pronText = typeof buildFastBubblePronunciation === "function"
      ? (buildFastBubblePronunciation(tgtText, tgtLang) || "")
      : "";
    return {
      id: "ti_" + Date.now() + "_" + idx + "_" + Math.random().toString(36).slice(2, 5),
      phraseId: null,
      templateVal: null,
      i18n: { ...stepMap },
      srcLang: uiLang,
      tgtLang,
      srcText,
      tgtText,
      pronText
    };
  });
  st.threads.push(th);
  st.activeId = th.id;
  persistThreadsState();
  refreshAllThreadUI();
  const acc = document.getElementById("threadPresetsAcc");
  if (acc) acc.open = false;
  showAppToast(t("threadPresetLoadedToast").replace("{name}", title));
  return th;
}
window.createThreadFromPreset = createThreadFromPreset;

function renderThreadPresetsGrid() {
  const grid = document.getElementById("threadPresetsGrid");
  const presets = window.MERHABLAH_THREAD_PRESETS;
  if (!grid || !Array.isArray(presets)) return;
  const uiLang = AppState.appLang || "de";
  grid.innerHTML = "";
  presets.forEach((pr) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "thread-preset-card";
    const title = pr.title?.[uiLang] || pr.title?.de || pr.id;
    const cnt = Array.isArray(pr.steps) ? pr.steps.length : 0;
    card.innerHTML =
      `<span class="thread-preset-ico" aria-hidden="true">${escapeHtml(pr.icon || "✨")}</span>` +
      `<span class="thread-preset-meta">` +
      `<strong>${escapeHtml(title)}</strong>` +
      `<span>${escapeHtml(t("threadPresetStepsFmt").replace("{n}", cnt))}</span>` +
      `</span>`;
    card.addEventListener("click", () => {
      createThreadFromPreset(pr);
    });
    grid.appendChild(card);
  });
}

function toggleCloudThreadPopout(forceOpen) {
  const pop = document.getElementById("cloudThreadPopout");
  const btn = document.getElementById("cloudThreadMiniBtn");
  if (!pop) return;
  const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : pop.classList.contains("hidden");
  if (shouldOpen) {
    if (typeof window.closeAllCloudPopouts === "function") {
      window.closeAllCloudPopouts("threads");
    } else {
      if (typeof window.toggleNumpadPopout === "function" && window.isNumpadPopoutOpen) window.toggleNumpadPopout(false);
      if (typeof window.setDialogSearchOpen === "function") window.setDialogSearchOpen(false);
    }
    renderCloudThreadPopout();
  }
  pop.classList.toggle("hidden", !shouldOpen);
  btn?.classList.toggle("active", shouldOpen);
  btn?.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
}
window.toggleCloudThreadPopout = toggleCloudThreadPopout;

function openThreadEditorFromOverlay(threadId) {
  const ovOpen = !document.getElementById("dialogGraphOverlay")?.classList.contains("hidden");
  if (threadId) setActiveThreadById(threadId);
  if (typeof closeFullscreenShowCard === "function") closeFullscreenShowCard();
  if (ovOpen && typeof closeDialogGraphOverlay === "function") {
    closeDialogGraphOverlay();
    threadReturnContext = "fast-bubbles";
  } else {
    const curTab = document.querySelector("section.view.active")?.id?.replace(/^view-/, "") || "home";
    threadReturnContext = curTab !== "threads" ? curTab : "home";
  }
  switchTab("threads");
}
window.openThreadEditorFromOverlay = openThreadEditorFromOverlay;

// --- VOLLBILD-VORZEIGEKARTE MIT NATIVEM SCROLL-SNAP-ROLLRAD (WECKER-EFEKT + HAPTIK/IMPULS) ---
let showCardWheelItems = null;
let showCardWheelIndex = 0;
let showCardWheelTitle = "";
let showCardWheelThreadId = null;
let wheelRafId = null;
let wheelSuppressSnapFeedback = false;
let wheelScrolledAt = 0;
let wheelLensPulseTimer = null;

function triggerWheelSnapFeedback() {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
  } catch (_) {}
  const lens = document.getElementById("showCardWheelLens");
  if (!lens) return;
  const lite = typeof window.isLiteModeActive === "function" && window.isLiteModeActive();
  if (lite) return;
  lens.classList.remove("is-snap-pulse");
  void lens.offsetWidth;
  lens.classList.add("is-snap-pulse");
  clearTimeout(wheelLensPulseTimer);
  wheelLensPulseTimer = setTimeout(() => lens.classList.remove("is-snap-pulse"), 260);
}

function bindShowCardWheelActions(cur) {
  const spk = document.getElementById("showCardSpeakBtn");
  const cpy = document.getElementById("showCardCopyBtn");
  if (!cur) return;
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

function syncWheelReelPadding() {
  const reel = document.getElementById("showCardWheelReel");
  if (!reel || reel.classList.contains("hidden")) return;
  const h = reel.clientHeight || window.innerHeight * 0.62;
  const pad = Math.max(48, Math.round(h * 0.36));
  reel.style.paddingTop = `${pad}px`;
  reel.style.paddingBottom = `${pad}px`;
}

function updateWheelReelVisuals(allowFeedback) {
  const reel = document.getElementById("showCardWheelReel");
  if (!reel || !Array.isArray(showCardWheelItems) || !showCardWheelItems.length) return;
  const slots = reel.querySelectorAll(".showcard-reel-slot");
  if (!slots.length) return;

  const reelRect = reel.getBoundingClientRect();
  const reelCenter = reelRect.top + reelRect.height * 0.5;
  const falloff = Math.max(120, reelRect.height * 0.42);
  const lite = typeof window.isLiteModeActive === "function" && window.isLiteModeActive();

  let closestIdx = showCardWheelIndex;
  let minDist = Infinity;

  slots.forEach((slot, idx) => {
    const r = slot.getBoundingClientRect();
    const slotCenter = r.top + r.height * 0.5;
    const dist = Math.abs(slotCenter - reelCenter);
    if (dist < minDist) {
      minDist = dist;
      closestIdx = idx;
    }
    if (!lite) {
      const norm = Math.min(1.25, dist / falloff);
      const scale = Math.max(0.75, 1 - norm * 0.23);
      const opacity = Math.max(0.18, 1 - norm * 0.78);
      slot.style.transform = `scale(${scale.toFixed(3)})`;
      slot.style.opacity = opacity.toFixed(3);
    } else {
      slot.style.transform = "";
      slot.style.opacity = "";
    }
  });

  slots.forEach((slot, idx) => {
    slot.classList.toggle("is-centered", idx === closestIdx);
    slot.setAttribute("aria-selected", idx === closestIdx ? "true" : "false");
  });

  if (closestIdx !== showCardWheelIndex) {
    showCardWheelIndex = closestIdx;
    const counterEl = document.getElementById("showCardWheelCounter");
    if (counterEl) counterEl.textContent = `${showCardWheelIndex + 1} / ${showCardWheelItems.length}`;
    const cur = showCardWheelItems[showCardWheelIndex];
    bindShowCardWheelActions(cur);
    if (allowFeedback && !wheelSuppressSnapFeedback) {
      triggerWheelSnapFeedback();
    }
  }
}

function scrollWheelReelToIndex(idx, smooth = true) {
  const reel = document.getElementById("showCardWheelReel");
  if (!reel || !Array.isArray(showCardWheelItems) || !showCardWheelItems.length) return;
  const clamped = Math.max(0, Math.min(showCardWheelItems.length - 1, idx));
  const slot = reel.querySelector(`.showcard-reel-slot[data-wheel-idx="${clamped}"]`);
  if (!slot) return;
  const lite = typeof window.isLiteModeActive === "function" && window.isLiteModeActive();
  const targetTop = slot.offsetTop + slot.offsetHeight * 0.5 - reel.clientHeight * 0.5;
  reel.scrollTo({
    top: Math.max(0, targetTop),
    behavior: (smooth && !lite) ? "smooth" : "auto"
  });
}

function buildShowCardWheelReel() {
  const el = document.getElementById("fullscreenShowCard");
  const headerBar = document.getElementById("showCardWheelHeader");
  const titleEl = document.getElementById("showCardWheelTitle");
  const counterEl = document.getElementById("showCardWheelCounter");
  const reel = document.getElementById("showCardWheelReel");
  const lens = document.getElementById("showCardWheelLens");
  const singleStage = document.getElementById("showCardSingleStage");
  if (!el || !reel) return;

  const hasItems = Array.isArray(showCardWheelItems) && showCardWheelItems.length > 0;
  const hasWheel = hasItems && showCardWheelItems.length > 1;
  el.classList.toggle("is-wheel-mode", hasItems);
  el.classList.toggle("is-multi-wheel", hasWheel);
  headerBar?.classList.toggle("hidden", !hasItems);
  lens?.classList.toggle("hidden", !hasItems);
  reel.classList.toggle("hidden", !hasItems);
  singleStage?.classList.toggle("hidden", hasItems);

  if (!hasItems) {
    reel.innerHTML = "";
    return;
  }

  showCardWheelIndex = Math.max(0, Math.min(showCardWheelItems.length - 1, showCardWheelIndex));
  if (titleEl) titleEl.textContent = showCardWheelTitle || t("threadDefaultName");
  if (counterEl) counterEl.textContent = `${showCardWheelIndex + 1} / ${showCardWheelItems.length}`;

  reel.innerHTML = "";
  showCardWheelItems.forEach((item, idx) => {
    const slot = document.createElement("div");
    slot.className = "showcard-reel-slot" + (idx === showCardWheelIndex ? " is-centered" : "");
    slot.dataset.wheelIdx = String(idx);
    slot.setAttribute("role", "option");
    slot.setAttribute("aria-selected", idx === showCardWheelIndex ? "true" : "false");

    const langName = LANG_META[item.langCode]?.name || item.langCode || "–";
    const dir = LANG_META[item.langCode]?.dir || "ltr";

    slot.innerHTML =
      `<span class="showcard-lang-tag">${escapeHtml(langName)}</span>` +
      `<div class="showcard-main-text" dir="${dir}">${escapeHtml(item.tgtText || item.srcText || "–")}</div>` +
      (item.pronText ? `<div class="showcard-pronunciation" dir="ltr">🗣️ ${escapeHtml(item.pronText)}</div>` : "") +
      (item.srcText ? `<div class="showcard-sub-text">${escapeHtml(item.srcText)}</div>` : "");

    slot.addEventListener("click", (ev) => {
      if (Date.now() - wheelScrolledAt < 200) {
        ev.stopPropagation();
        return;
      }
      if (idx !== showCardWheelIndex) {
        ev.stopPropagation();
        scrollWheelReelToIndex(idx, true);
      }
    });
    reel.appendChild(slot);
  });

  bindShowCardWheelActions(showCardWheelItems[showCardWheelIndex]);
}

function stepShowCardWheel(delta) {
  if (!Array.isArray(showCardWheelItems) || showCardWheelItems.length < 2) return;
  const nextIdx = Math.max(0, Math.min(showCardWheelItems.length - 1, showCardWheelIndex + delta));
  if (nextIdx === showCardWheelIndex) return;
  scrollWheelReelToIndex(nextIdx, true);
}

function openThreadWheelShowCard(threadObj, startIndex = 0) {
  const th = threadObj || getActiveThread();
  if (!th || !th.items.length) {
    showAppToast(t("threadEmptyToast"));
    return;
  }
  const el = document.getElementById("fullscreenShowCard");
  if (!el) return;
  showCardWheelTitle = getThreadDisplayName(th);
  showCardWheelThreadId = th.id;
  showCardWheelItems = th.items.map((it) => getThreadItemDisplay(it));
  showCardWheelIndex = Math.max(0, Math.min(showCardWheelItems.length - 1, startIndex));

  wheelSuppressSnapFeedback = true;
  buildShowCardWheelReel();
  el.classList.remove("hidden");

  requestAnimationFrame(() => {
    syncWheelReelPadding();
    scrollWheelReelToIndex(showCardWheelIndex, false);
    updateWheelReelVisuals(false);
    setTimeout(() => { wheelSuppressSnapFeedback = false; }, 160);
  });
}
window.openThreadWheelShowCard = openThreadWheelShowCard;

window.resetShowCardWheelState = function() {
  showCardWheelItems = null;
  showCardWheelIndex = 0;
  showCardWheelTitle = "";
  showCardWheelThreadId = null;
  wheelSuppressSnapFeedback = false;
  if (wheelRafId) { cancelAnimationFrame(wheelRafId); wheelRafId = null; }
  const el = document.getElementById("fullscreenShowCard");
  el?.classList.remove("is-wheel-mode", "is-multi-wheel");
  document.getElementById("showCardWheelHeader")?.classList.add("hidden");
  document.getElementById("showCardWheelLens")?.classList.add("hidden");
  const reel = document.getElementById("showCardWheelReel");
  if (reel) {
    reel.classList.add("hidden");
    reel.innerHTML = "";
  }
  document.getElementById("showCardSingleStage")?.classList.remove("hidden");
};

// --- RENDERING: DIALOG-FADEN (#view-threads) + TOUCH/MAUS DRAG & DROP ---
function renderThreadsChipsOnly() {
  const bar = document.getElementById("threadsChipsBar");
  if (!bar) return;
  const st = loadThreadsState();
  bar.innerHTML = "";

  // Kompakte Auswahl-Pills nur wenn > 1 Faden existiert + dezenter „+ Neu“-Chip zum Anlegen weiterer Fäden
  if (st.threads.length > 1) {
    st.threads.forEach((th, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "thread-select-chip" + (th.id === st.activeId ? " active" : "");
      btn.innerHTML = `<span>${idx + 1}. ${escapeHtml(getThreadDisplayName(th))}</span><span class="thread-chip-count">${th.items.length}</span>`;
      btn.addEventListener("click", () => setActiveThreadById(th.id));
      bar.appendChild(btn);
    });
  }

  const addChip = document.createElement("button");
  addChip.type = "button";
  addChip.className = "thread-add-chip";
  addChip.textContent = t("threadMoreBtn");
  addChip.addEventListener("click", () => {
    const th = createNewThread();
    const inp = document.getElementById("threadNameInput");
    if (inp) { inp.value = getThreadDisplayName(th); inp.focus(); inp.select(); }
    showAppToast(t("threadNewToast"));
  });
  bar.appendChild(addChip);

  // Aktiven Faden-Chip sanft im horizontalen Streifen zentrieren
  const activeChip = bar.querySelector(".thread-select-chip.active");
  if (activeChip && typeof activeChip.scrollIntoView === "function") {
    try { activeChip.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" }); } catch (_) {}
  }
}

function attachThreadDragHandle(handleEl, rowEl, itemIdx, listEl) {
  handleEl.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const cards = Array.from(listEl.querySelectorAll(".thread-item-card"));
    if (cards.length < 2) return;

    const startY = ev.clientY;
    let targetIdx = itemIdx;
    rowEl.classList.add("is-dragging");
    try { handleEl.setPointerCapture(ev.pointerId); } catch (_) {}

    const onMove = (me) => {
      const dy = me.clientY - startY;
      rowEl.style.transform = `translateY(${dy}px)`;
      cards.forEach((c) => c.classList.remove("drop-above", "drop-below"));

      // Sanftes Rand-Auto-Scrollen bei langen Fäden (10+ Sätze)
      const vh = window.innerHeight || 720;
      if (me.clientY < 76) {
        window.scrollBy(0, -10);
      } else if (me.clientY > vh - 96) {
        window.scrollBy(0, 10);
      }

      // Präzise Bestimmung des Ziel-Index anhand der Kartenmitten
      const centers = cards.map((c) => {
        const r = c.getBoundingClientRect();
        return r.top + r.height * 0.5;
      });
      let calcIdx = 0;
      for (let i = 0; i < centers.length; i++) {
        if (i === itemIdx) continue;
        if (me.clientY > centers[i]) calcIdx++;
      }
      targetIdx = Math.max(0, Math.min(cards.length - 1, calcIdx));
      if (targetIdx !== itemIdx && cards[targetIdx]) {
        cards[targetIdx].classList.add(targetIdx < itemIdx ? "drop-above" : "drop-below");
      }
    };

    const onUp = () => {
      handleEl.removeEventListener("pointermove", onMove);
      handleEl.removeEventListener("pointerup", onUp);
      handleEl.removeEventListener("pointercancel", onUp);
      rowEl.classList.remove("is-dragging");
      rowEl.style.transform = "";
      cards.forEach((c) => c.classList.remove("drop-above", "drop-below"));
      if (targetIdx !== itemIdx) {
        reorderThreadItemByIndex(itemIdx, targetIdx);
      }
    };

    handleEl.addEventListener("pointermove", onMove);
    handleEl.addEventListener("pointerup", onUp);
    handleEl.addEventListener("pointercancel", onUp);
  });
}

function renderThreadsView() {
  const th = getActiveThread();
  renderThreadsChipsOnly();
  renderThreadPresetsGrid();

  const nameInp = document.getElementById("threadNameInput");
  if (nameInp && document.activeElement !== nameInp) {
    nameInp.value = getThreadDisplayName(th);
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

    const dragHandle = document.createElement("button");
    dragHandle.type = "button";
    dragHandle.className = "thread-drag-handle";
    dragHandle.title = "Ziehen zum Umsortieren";
    dragHandle.setAttribute("aria-label", "Satz ziehen zum Umsortieren");
    dragHandle.innerHTML = `<span aria-hidden="true">⋮⋮</span>`;
    attachThreadDragHandle(dragHandle, row, idx, listEl);

    const num = document.createElement("span");
    num.className = "thread-item-num";
    num.textContent = String(idx + 1);

    const body = document.createElement("div");
    body.className = "thread-item-body";
    body.title = "Antippen für Vollbild-Rollrad ab diesem Satz";
    body.innerHTML =
      `<strong class="thread-item-tgt" dir="${LANG_META[disp.langCode]?.dir || "ltr"}">${escapeHtml(disp.tgtText || disp.srcText)}</strong>` +
      (disp.pronText ? `<span class="thread-item-pron" dir="ltr">🗣️ ${escapeHtml(disp.pronText)}</span>` : "") +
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
    upBtn.className = "icon-only-btn sm thread-lite-arrow";
    upBtn.title = "Nach oben";
    upBtn.setAttribute("aria-label", "Nach oben verschieben");
    upBtn.textContent = "↑";
    upBtn.disabled = idx === 0;
    upBtn.addEventListener("click", (e) => { e.stopPropagation(); reorderThreadItemByIndex(idx, idx - 1); });

    const dnBtn = document.createElement("button");
    dnBtn.type = "button";
    dnBtn.className = "icon-only-btn sm thread-lite-arrow";
    dnBtn.title = "Nach unten";
    dnBtn.setAttribute("aria-label", "Nach unten verschieben");
    dnBtn.textContent = "↓";
    dnBtn.disabled = idx === th.items.length - 1;
    dnBtn.addEventListener("click", (e) => { e.stopPropagation(); reorderThreadItemByIndex(idx, idx + 1); });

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

    row.appendChild(dragHandle);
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
    listEl.innerHTML = `<span class="small" style="opacity:0.8;">${escapeHtml(t("threadDashEmpty"))}</span>`;
    return;
  }

  nonEmpty.slice(0, 4).forEach((th) => {
    const row = document.createElement("div");
    row.className = "dash-thread-row";

    const info = document.createElement("div");
    info.className = "dash-thread-info";
    info.innerHTML = `<strong>${escapeHtml(getThreadDisplayName(th))}</strong><span class="small">${th.items.length} ${th.items.length === 1 ? t("threadCountSg") : t("threadCountPl")}</span>`;
    info.addEventListener("click", () => {
      setActiveThreadById(th.id);
      threadReturnContext = "home";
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
      threadReturnContext = "home";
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
  renderCloudThreadPopout();
  if (typeof updateDialogPinButtonState === "function") updateDialogPinButtonState();
}
window.refreshAllThreadUI = refreshAllThreadUI;

function initThreadsFeature() {
  loadThreadsState();

  document.getElementById("threadNameInput")?.addEventListener("input", (e) => {
    renameActiveThread(e.target.value);
  });

  document.getElementById("threadSaveReturnBtn")?.addEventListener("click", () => {
    const inp = document.getElementById("threadNameInput");
    if (inp) renameActiveThread(inp.value);
    persistThreadsState();
    showAppToast(t("toastThreadSaved"));
    if (threadReturnContext === "fast-bubbles") {
      switchTab("home");
      if (typeof openDialogGraphOverlay === "function") openDialogGraphOverlay();
    } else if (threadReturnContext && threadReturnContext !== "threads") {
      switchTab(threadReturnContext);
    } else {
      switchTab("home");
    }
  });

  document.getElementById("threadCollectBubblesBtn")?.addEventListener("click", () => {
    if (typeof openDialogGraphOverlay === "function") openDialogGraphOverlay();
  });

  const delModal = document.getElementById("threadDeleteConfirmModal");
  const delTextEl = document.getElementById("threadDeleteConfirmText");
  let pendingDeleteThreadId = null;
  const closeDelModal = () => {
    pendingDeleteThreadId = null;
    delModal?.classList.add("hidden");
  };

  document.getElementById("threadDeleteBtn")?.addEventListener("click", () => {
    const th = getActiveThread();
    if (!th) return;
    pendingDeleteThreadId = th.id;
    const countTxt = th.items.length === 1 ? `1 ${t("threadCountSg")}` : `${th.items.length} ${t("threadCountPl")}`;
    if (delTextEl) {
      delTextEl.textContent = t("threadDelConfirmFmt").replace("{name}", getThreadDisplayName(th)).replace("{count}", countTxt);
    }
    delModal?.classList.remove("hidden");
  });
  document.getElementById("cancelThreadDeleteBtn")?.addEventListener("click", closeDelModal);
  delModal?.addEventListener("click", (e) => { if (e.target.id === "threadDeleteConfirmModal") closeDelModal(); });
  document.getElementById("confirmThreadDeleteBtn")?.addEventListener("click", () => {
    if (!pendingDeleteThreadId) return;
    deleteThreadById(pendingDeleteThreadId);
    closeDelModal();
    showAppToast(t("toastThreadDeleted"));
  });

  // Gelber Faden-Schnellzugriff über der Lupe
  document.getElementById("cloudThreadMiniBtn")?.addEventListener("click", (ev) => {
    ev.stopPropagation();
    toggleCloudThreadPopout();
  });
  document.getElementById("dialogCloudArena")?.addEventListener("pointerdown", (ev) => {
    const pop = document.getElementById("cloudThreadPopout");
    if (!pop || pop.classList.contains("hidden")) return;
    if (ev.target.closest("#cloudThreadPopout, #cloudThreadMiniBtn")) return;
    toggleCloudThreadPopout(false);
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
    showAppToast(t("toastThreadAdded"));
  };
  document.getElementById("threadQuickAddBtn")?.addEventListener("click", doQuickAdd);
  quickInp?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); doQuickAdd(); }
  });

  document.getElementById("dashOpenThreadsBtn")?.addEventListener("click", () => {
    threadReturnContext = "home";
    switchTab("threads");
  });

  // Klick auf gelben Faden-Titel oben im Rollrad -> direkt in den Bearbeitungsmodus!
  document.getElementById("showCardWheelTitleBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    openThreadEditorFromOverlay(showCardWheelThreadId || getActiveThread()?.id);
  });

  // Vollbild-Vorzeigekarte: Natives Scroll-Snap-Rollrad (flüssiges Momentum + mittiges Einrasten + Haptik)
  const scEl = document.getElementById("fullscreenShowCard");
  const reelEl = document.getElementById("showCardWheelReel");

  reelEl?.addEventListener("scroll", () => {
    wheelScrolledAt = Date.now();
    if (wheelRafId) return;
    wheelRafId = requestAnimationFrame(() => {
      wheelRafId = null;
      updateWheelReelVisuals(true);
    });
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (!scEl || scEl.classList.contains("hidden") || !Array.isArray(showCardWheelItems) || !showCardWheelItems.length) return;
    wheelSuppressSnapFeedback = true;
    syncWheelReelPadding();
    scrollWheelReelToIndex(showCardWheelIndex, false);
    updateWheelReelVisuals(false);
    setTimeout(() => { wheelSuppressSnapFeedback = false; }, 140);
  });

  // Klick nach Scroll-Bewegung schließt nicht aus Versehen; Klick auf Titel/Buttons wird nicht abgefangen
  scEl?.addEventListener("click", (e) => {
    if (Date.now() - wheelScrolledAt < 220) {
      e.stopImmediatePropagation();
      return;
    }
    if (e.target.closest("#showCardWheelTitleBtn, .showcard-actions button")) {
      return;
    }
  }, true);

  window.addEventListener("keydown", (e) => {
    if (!scEl || scEl.classList.contains("hidden")) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); stepShowCardWheel(1); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); stepShowCardWheel(-1); }
    else if (e.key === "Escape") { closeFullscreenShowCard(); }
  });

  refreshAllThreadUI();
}
window.initThreadsFeature = initThreadsFeature;
