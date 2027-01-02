// =========================================================================
// MERHABLAH v14.32 — js/app-translate.js
// Live-Übersetzer (Online + Offline-Abgleich), Tandem Talk, Icebreaker,
// Doom-Learning & Tandem-Spiel
// =========================================================================

 function setTandemActiveTurn(who, focusInput = false) {
 tandemActiveTurn = who === "partner" ? "partner" : "me";
 document.getElementById("cardMe")?.classList.toggle("turn-active", tandemActiveTurn === "me");
 document.getElementById("cardPartner")?.classList.toggle("turn-active", tandemActiveTurn === "partner");
 if (focusInput) {
 const targetInp = document.getElementById(tandemActiveTurn === "me" ? "meInput" : "partnerInput");
 if (targetInp) {
 try { targetInp.focus({ preventScroll: true }); } catch (_) { targetInp.focus(); }
 }
 }
 }

 function toggleTandemSideSwap(forceState) {
 if (tandemMode !== "flip") return;
 tandemSwapped = typeof forceState === "boolean" ? forceState : !tandemSwapped;
 const wrap = document.getElementById("tandemWrap");
 if (wrap) wrap.classList.toggle("is-swapped", tandemSwapped);
 }

 function initTandemSideDragSwap() {
 const headers = [
 document.getElementById("meCardHeader"),
 document.getElementById("partnerCardHeader"),
 document.getElementById("tandemSwapSidesBtn")
 ].filter(Boolean);

 headers.forEach((el) => {
 let startX = 0, startY = 0, dragging = false, swappedDuringDrag = false;
 const cardEl = el.closest(".tandem-half");
 el.addEventListener("pointerdown", (e) => {
 if (tandemMode !== "flip") return;
 if (el.id !== "tandemSwapSidesBtn" && e.target.closest("button")) return;
 startX = e.clientX;
 startY = e.clientY;
 dragging = true;
 swappedDuringDrag = false;
 });
 el.addEventListener("pointermove", (e) => {
 if (!dragging || swappedDuringDrag || tandemMode !== "flip") return;
 const dx = Math.abs(e.clientX - startX);
 const dy = Math.abs(e.clientY - startY);
 const isDesktopSide = window.innerWidth >= 720;
 if (isDesktopSide ? dx > 42 : dy > 42) {
 swappedDuringDrag = true;
 if (cardEl) cardEl.classList.add("is-dragging");
 toggleTandemSideSwap();
 setTimeout(() => cardEl?.classList.remove("is-dragging"), 240);
 }
 });
 const endDrag = () => {
 dragging = false;
 cardEl?.classList.remove("is-dragging");
 };
 el.addEventListener("pointerup", endDrag);
 el.addEventListener("pointercancel", endDrag);
 });
 }

 function setTandemMode(mode) {
 tandemMode = mode === "180" ? "180" : "flip";
 const partnerBadge = document.getElementById("partnerBadge");
 if (partnerBadge) partnerBadge.textContent = tandemMode === "180" ? t("badgePartner") : t("partnerLabel");
 document.getElementById("mode180Btn")?.classList.toggle("active", tandemMode === "180");
 document.getElementById("modeFlipBtn")?.classList.toggle("active", tandemMode === "flip");
 const wrap = document.getElementById("tandemWrap");
 const partner = document.getElementById("cardPartner");
 const hint = document.getElementById("flipTurnHint");
 if (!wrap || !partner) return;
 wrap.style.flexDirection = "";
 wrap.style.flexWrap = "";
 const turnHintTxt = t("tandemTurnPh");
 const meInp = document.getElementById("meInput");
 const pInp = document.getElementById("partnerInput");
 if (tandemMode === "180") {
 partner.classList.add("partner");
 wrap.classList.add("mode-180");
 wrap.classList.remove("mode-side", "is-swapped");
 if (hint) hint.textContent = "";
 if (meInp) meInp.placeholder = t("tandemInputPlaceholder");
 if (pInp) pInp.placeholder = t("tandemInputPlaceholder");
 } else {
 partner.classList.remove("partner");
 wrap.classList.add("mode-side");
 wrap.classList.remove("mode-180");
 wrap.classList.toggle("is-swapped", tandemSwapped);
 if (hint) hint.textContent = "";
 if (meInp) meInp.placeholder = turnHintTxt;
 if (pInp) pInp.placeholder = t("tandemInputPlaceholder");
 if (hint) hint.textContent = "Eingabefeld wechselt nach jedem Senden";
 }
 setTandemActiveTurn(tandemActiveTurn, false);
 }

 // --- DOOM-LEARNING LOGIK ---
 function getLearnStatus() {
 try { return JSON.parse(localStorage.getItem(LEARN_STATUS_KEY) || "{}"); } catch (_) { return {}; }
 }
 function setLearnStatus(id, status) {
 const st = getLearnStatus();
 st[id] = status;
 try { localStorage.setItem(LEARN_STATUS_KEY, JSON.stringify(st)); } catch (_) {}
 recordDailyActivity();
 }
 const LEARN_DECKS_KEY = "merhablah_learn_decks_v1";

 function getSelectedLearnDecks() {
 try {
 const raw = JSON.parse(localStorage.getItem(LEARN_DECKS_KEY) || "null");
 if (Array.isArray(raw) && raw.length) return raw;
 } catch (_) {}
 return ["core"];
 }

 function setSelectedLearnDecks(list) {
 const clean = Array.from(new Set(Array.isArray(list) ? list : []));
 if (!clean.length) clean.push("core");
 try { localStorage.setItem(LEARN_DECKS_KEY, JSON.stringify(clean)); } catch (_) {}
 updateLearnDeckSummaryLabel();
 }

 function getDialogCategoryPhraseIds(catObj) {
 const ids = [];
 (catObj?.nodes || []).forEach((n) => {
 if (n?.id) ids.push(n.id);
 (n?.stages || []).forEach((st) => {
 (st?.options || []).forEach((opt) => {
 if (opt?.id && !opt.tandemJump) ids.push(opt.id);
 });
 });
 });
 return Array.from(new Set(ids));
 }

 function buildDialogCategoryCards(catId) {
 const tree = window.MERHABLAH_DIALOG_TREE || [];
 const cat = tree.find((c) => c.id === catId);
 if (!cat) return [];
 const langPacks = window.MERHABLAH_LANGS || {};
 const langCodes = Object.keys(langPacks);
 const phraseIds = getDialogCategoryPhraseIds(cat);
 return phraseIds.map((pid) => {
 const entry = { id: "dl_" + pid, _catId: catId };
 langCodes.forEach((c) => {
 const val = langPacks[c]?.phrases?.[pid];
 if (val) entry[c] = val;
 });
 return entry;
 }).filter((e) => Object.keys(e).length > 3);
 }

 function getLearnDeckLabel(deckId) {
 if (deckId === "core") return t("learnDeckCore");
 if (deckId === "crossword") return t("cwTabTitle");
 const ui = AppState.appLang;
 return window.MERHABLAH_LANGS?.[ui]?.phrases?.[deckId]
 || window.MERHABLAH_LANGS?.de?.phrases?.[deckId]
 || deckId;
 }

 function updateLearnDeckSummaryLabel() {
 const el = document.getElementById("learnDeckSummaryLabel");
 if (!el) return;
 const sel = getSelectedLearnDecks();
 const prefix = t("learnDeckPrefix");
 if (sel.length === 1) {
 el.textContent = `${prefix} ${getLearnDeckLabel(sel[0])}`;
 } else {
 const catCount = sel.filter((id) => id !== "core").length;
 const hasCore = sel.includes("core");
 el.textContent = hasCore
 ? `${prefix} ${t("learnDeckCore")} + ${catCount} ${t("learnDeckCats")}`
 : `${prefix} ${catCount} ${t("learnDeckCats")}`;
 }
 }

 function renderLearnDeckChips() {
 const box = document.getElementById("learnDeckChips");
 if (!box) return;
 const sel = new Set(getSelectedLearnDecks());
 const tgt = AppState.defaultTargetLang;
 const ui = AppState.appLang;
 const coreCount = getAllPhrases().filter((p) => p[tgt] && p[ui]).length;

 const items = [{ id: "core", label: t("learnDeckCore"), count: coreCount }];
 let customForCw = [];
 try { customForCw = JSON.parse(localStorage.getItem(CUSTOM_PHRASES_KEY) || "[]"); } catch (_) {}
 const cwSavedCnt = customForCw.filter((p) => p._catId === "crossword" && p[tgt] && p[ui]).length;
 if (cwSavedCnt > 0) {
 items.push({ id: "crossword", label: t("cwTabTitle"), count: cwSavedCnt });
 }
 (window.MERHABLAH_DIALOG_TREE || []).forEach((cat) => {
 const cnt = getDialogCategoryPhraseIds(cat).filter((pid) =>
 window.MERHABLAH_LANGS?.[tgt]?.phrases?.[pid] && window.MERHABLAH_LANGS?.[ui]?.phrases?.[pid]
 ).length;
 items.push({ id: cat.id, label: getLearnDeckLabel(cat.id), count: cnt });
 });

 box.innerHTML = "";
 items.forEach((it) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "learn-deck-chip" + (sel.has(it.id) ? " selected" : "");
 btn.innerHTML = `<span>${escapeHtml(it.label)}</span><span class="chip-cnt">${it.count}</span>`;
 btn.addEventListener("click", () => {
 const cur = new Set(getSelectedLearnDecks());
 if (cur.has(it.id)) {
 if (cur.size <= 1) {
 showAppToast("Mindestens ein Lernstapel muss aktiv sein.");
 return;
 }
 cur.delete(it.id);
 } else {
 cur.add(it.id);
 }
 setSelectedLearnDecks(Array.from(cur));
 deckIndex = 0;
 renderLearnDeckChips();
 renderFlashcard();
 });
 box.appendChild(btn);
 });
 updateLearnDeckSummaryLabel();
 }

 function getLearnDeckPool() {
 const sel = getSelectedLearnDecks();
 const map = new Map();
 // Eigene bearbeitete Karten haben immer Vorrang bei gleicher ID
 let custom = [];
 try { custom = JSON.parse(localStorage.getItem(CUSTOM_PHRASES_KEY) || "[]"); } catch (_) {}
 const customById = new Map(custom.map((c) => [c.id, c]));

 if (sel.includes("core")) {
 getAllPhrases().forEach((item) => {
 if (!map.has(item.id)) map.set(item.id, item);
 });
 }
 sel.forEach((id) => {
 if (id === "core") return;
 if (id === "crossword") {
 custom.filter((c) => c._catId === "crossword").forEach((card) => {
 if (!map.has(card.id)) map.set(card.id, card);
 });
 return;
 }
 buildDialogCategoryCards(id).forEach((card) => {
 const override = customById.get(card.id);
 if (!map.has(card.id)) {
 map.set(card.id, override ? { ...card, ...override, _catId: id } : card);
 }
 });
 });
 return Array.from(map.values());
 }

 function getDeckCards() {
 const tgt = AppState.defaultTargetLang;
 const ui = AppState.appLang;
 const st = getLearnStatus();
 updateLearnDeckSummaryLabel();
 const all = getLearnDeckPool().filter((p) => p[tgt] && p[ui]);
 document.getElementById("deckKnownBadge").textContent = t("learnBadgeKnownFmt").replace("{n}", all.filter((p) => st[p.id] === "known").length);
 const filtered = all.filter((p) => (deckFilter === "known" ? st[p.id] === "known" : st[p.id] !== "known"));
 document.getElementById("deckCountBadge").textContent = t("learnBadgeCardsFmt").replace("{n}", filtered.length);
 return filtered;
 }
 function renderFlashcard() {
 const tgt = AppState.defaultTargetLang;
 const ui = AppState.appLang;
 const cards = getDeckCards();
 const cardEl = document.getElementById("flashcard");
 cardShowingBack = false;
 cardEl.classList.remove("showing-back", "slide-left", "slide-right");
 const catTagEl = document.getElementById("cardCategoryTag");
 const speakBtn = document.getElementById("speakLearnBtn");

 if (!cards.length) {
 editingCardId = null;
 document.getElementById("cardSideLang").textContent = LANG_META[tgt]?.name || tgt;
 document.getElementById("cardSideTag").textContent = "";
 document.getElementById("cardMainText").textContent = deckFilter === "known" ? "Noch keine Karten in „Sitzt“." : "Alles erledigt!";
 document.getElementById("cardSubText").textContent = "Wechsle den Stapel oder schalte oben weitere Kategorien dazu.";
 if (catTagEl) catTagEl.textContent = "";
 if (speakBtn) speakBtn.classList.add("hidden");
 return;
 }
 if (deckIndex >= cards.length) deckIndex = 0;
 const item = cards[deckIndex];
 editingCardId = item.id;
 updateCardFaceDisplay(item, tgt, ui);
 }
 function updateCardFaceDisplay(item, tgt, ui) {
 const cardEl = document.getElementById("flashcard");
 cardEl.classList.toggle("showing-back", cardShowingBack);
 const activeLang = cardShowingBack ? ui : tgt;
 const speakBtn = document.getElementById("speakLearnBtn");
 if (speakBtn) speakBtn.classList.toggle("hidden", !canSpeakLang(activeLang));
 const catTagEl = document.getElementById("cardCategoryTag");
 if (catTagEl) catTagEl.textContent = item._catId ? getLearnDeckLabel(item._catId) : "";

 if (!cardShowingBack) {
 document.getElementById("cardSideLang").textContent = LANG_META[tgt]?.name || tgt;
 document.getElementById("cardSideTag").textContent = t("sideFront");
 document.getElementById("cardMainText").dir = LANG_META[tgt]?.dir || "ltr";
 document.getElementById("cardMainText").textContent = item[tgt];
 document.getElementById("cardSubText").textContent = item["phon_" + tgt] || "";
 } else {
 document.getElementById("cardSideLang").textContent = LANG_META[ui]?.name || ui;
 document.getElementById("cardSideTag").textContent = t("sideBack");
 document.getElementById("cardMainText").dir = LANG_META[ui]?.dir || "ltr";
 document.getElementById("cardMainText").textContent = item[ui];
 document.getElementById("cardSubText").textContent = item[tgt];
 }
 }
 function flipCurrentCard() {
 const cards = getDeckCards();
 if (!cards.length) return;
 const tgt = AppState.defaultTargetLang;
 const ui = AppState.appLang;
 cardShowingBack = !cardShowingBack;
 updateCardFaceDisplay(cards[deckIndex % cards.length], tgt, ui);
 }
 function animateAndRateCard(status) {
 const cards = getDeckCards();
 if (!cards.length) return;
 const cardEl = document.getElementById("flashcard");
 cardEl.classList.add(status === "known" ? "slide-right" : "slide-left");
 const current = cards[deckIndex % cards.length];
 setTimeout(() => {
 setLearnStatus(current.id, status);
 if (deckFilter === status) {
 deckIndex = (deckIndex + 1) % Math.max(1, cards.length);
 } else {
 deckIndex = 0;
 }
 renderFlashcard();
 }, 150);
 }
 function openCardEditModal() {
 const cards = getDeckCards();
 if (!cards.length) return;
 const item = cards[deckIndex % cards.length];
 const tgt = AppState.defaultTargetLang;
 const ui = AppState.appLang;
 editingCardId = item.id;
 document.getElementById("editFrontLabel").textContent = LANG_META[tgt]?.name || tgt;
 document.getElementById("editBackLabel").textContent = LANG_META[ui]?.name || ui;
 document.getElementById("editFrontInput").value = item[tgt] || "";
 document.getElementById("editBackInput").value = item[ui] || "";
 document.getElementById("editPhonInput").value = item["phon_" + tgt] || "";
 document.getElementById("cardEditModal").classList.remove("hidden");
 }
 function closeCardEditModal() {
 document.getElementById("cardEditModal").classList.add("hidden");
 }
 function saveCardEdit() {
 if (!editingCardId) return;
 const tgt = AppState.defaultTargetLang;
 const ui = AppState.appLang;
 const frontVal = document.getElementById("editFrontInput").value.trim();
 const backVal = document.getElementById("editBackInput").value.trim();
 const phonVal = document.getElementById("editPhonInput").value.trim();
 if (!frontVal || !backVal) return;

 let custom = [];
 try { custom = JSON.parse(localStorage.getItem(CUSTOM_PHRASES_KEY) || "[]"); } catch (_) {}
 const idx = custom.findIndex((p) => p.id === editingCardId);
 if (idx >= 0) {
 custom[idx][tgt] = frontVal;
 custom[idx][ui] = backVal;
 if (phonVal) custom[idx]["phon_" + tgt] = phonVal;
 else delete custom[idx]["phon_" + tgt];
 } else {
 const baseItem = getLearnDeckPool().find((p) => p.id === editingCardId) || getAllPhrases().find((p) => p.id === editingCardId) || {};
 const updated = { ...baseItem, [tgt]: frontVal, [ui]: backVal };
 if (phonVal) updated["phon_" + tgt] = phonVal;
 custom.unshift(updated);
 }
 try { localStorage.setItem(CUSTOM_PHRASES_KEY, JSON.stringify(custom.slice(0, 120))); } catch (_) {}
 closeCardEditModal();
 renderFlashcard();
 }
 function deleteCurrentCard() {
 if (!editingCardId) return;
 let custom = [];
 try { custom = JSON.parse(localStorage.getItem(CUSTOM_PHRASES_KEY) || "[]"); } catch (_) {}
 custom = custom.filter((p) => p.id !== editingCardId);
 try { localStorage.setItem(CUSTOM_PHRASES_KEY, JSON.stringify(custom)); } catch (_) {}
 setLearnStatus(editingCardId, "known");
 closeCardEditModal();
 renderFlashcard();
 }


 // --- Zentrale Übersetzungslogik (mit 16-Sprachen Offline-Abgleich, Timeout & Auto-Fallback) ---
 async function fetchWithTimeout(url, options = {}, timeoutMs = 7500) {
 const controller = new AbortController();
 const timer = setTimeout(() => controller.abort(), timeoutMs);
 try {
 return await fetch(url, { ...options, signal: controller.signal });
 } catch (err) {
 if (err && err.name === "AbortError") throw new Error("Zeitüberschreitung (Timeout)");
 throw err;
 } finally {
 clearTimeout(timer);
 }
 }

 function normalizeForMatch(str) {
 return String(str || "")
 .toLowerCase()
 .replace(/[.,!?;:؟…„“"‚‘'()\[\]]+/g, " ")
 .replace(/\s+/g, " ")
 .trim();
 }

 function findOfflineDialogMatch(cleanText, src, tgt, allowFuzzy = false) {
 const norm = normalizeForMatch(cleanText);
 if (!norm) return null;

 // 1. Exakter Treffer in Phrasebook / eigenen Sätzen
 const exactCustom = getAllPhrases().find(
 (p) => p[src] && p[tgt] && normalizeForMatch(p[src]) === norm
 );
 if (exactCustom) {
 let phon = "";
 if (tgt === "ku" && exactCustom.phon_ku) phon = `${t("pronunciation")}: ${exactCustom.phon_ku}`;
 if (tgt === "ar" && exactCustom.phon_ar) phon = `${t("pronunciation")}: ${exactCustom.phon_ar}`;
 else if (tgt === "ary" && exactCustom.phon_ary) phon = `${t("pronunciation")}: ${exactCustom.phon_ary}`;
 return { text: exactCustom[tgt], source: "Offline-Wörterbuch", phon, replies: [] };
 }

 // 2. Exakter Treffer in allen 563 Sätzen der 16 Sprachpakete
 const srcPack = window.MERHABLAH_LANGS?.[src]?.phrases || {};
 const tgtPack = window.MERHABLAH_LANGS?.[tgt]?.phrases || {};
 const keys = Object.keys(srcPack);
 for (let i = 0; i < keys.length; i++) {
 const k = keys[i];
 if (k.startsWith("cat") || k.endsWith("_tpl") || !tgtPack[k]) continue;
 if (normalizeForMatch(srcPack[k]) === norm) {
 return { text: tgtPack[k], source: "Offline-Satzdatenbank", phon: "", replies: [] };
 }
 }

 if (!allowFuzzy) return null;

 // 3. Ähnlichkeits-Fallback (Wort-Überlappung), wenn offline oder Online-Dienst nicht erreichbar
 const tokens = norm.split(" ").filter((w) => w.length >= 2);
 if (!tokens.length) return null;
 let bestScore = 0;
 let bestText = "";

 for (let i = 0; i < keys.length; i++) {
 const k = keys[i];
 if (k.startsWith("cat") || k.endsWith("_tpl") || !tgtPack[k]) continue;
 const candNorm = normalizeForMatch(srcPack[k]);
 if (!candNorm) continue;
 let score = 0;
 if (candNorm.includes(norm) || norm.includes(candNorm)) {
 score = 0.72;
 } else {
 const candTokens = new Set(candNorm.split(" ").filter((w) => w.length >= 2));
 if (!candTokens.size) continue;
 let hits = 0;
 tokens.forEach((tk) => { if (candTokens.has(tk)) hits++; });
 score = hits / Math.max(tokens.length, candTokens.size);
 }
 if (score > bestScore) {
 bestScore = score;
 bestText = tgtPack[k];
 }
 }
 if (bestScore >= 0.45 && bestText) {
 return { text: bestText, source: "Offline-Fallback (ähnlicher Satz)", phon: "", replies: [] };
 }
 return null;
 }

 function normalizeLibreTranslateUrl(rawUrl) {
 const trimmed = String(rawUrl || "").trim().replace(/\/+$/, "");
 if (!trimmed) return "";
 if (/\/translate$/i.test(trimmed)) return trimmed;
 return trimmed + "/translate";
 }

 function formatApiHttpError(providerLabel, status) {
 if (status === 400 || status === 401 || status === 403) {
 return `${providerLabel}: ${t("apiErrBadKey")}`;
 }
 if (status === 429) {
 return `${providerLabel}: ${t("apiErrRateLimit")}`;
 }
 if (status === 404 || status >= 500) {
 return `${providerLabel}: ${t("apiErrServer")}`;
 }
 return `${providerLabel} (${status})`;
 }

 async function callGeminiEndpoint(key, prompt, expectJson) {
 const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
 let lastStatus = 0;
 for (let i = 0; i < models.length; i++) {
 const model = models[i];
 const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
 const bodyObj = { contents: [{ parts: [{ text: prompt }] }] };
 if (expectJson) bodyObj.generationConfig = { responseMimeType: "application/json" };
 const res = await fetchWithTimeout(url, {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 "x-goog-api-key": key
 },
 body: JSON.stringify(bodyObj)
 }, 9000);
 if (res.ok) {
 const data = await res.json();
 return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
 }
 lastStatus = res.status;
 if ((res.status === 404 || res.status === 503) && i < models.length - 1) {
 continue;
 }
 throw new Error(formatApiHttpError("Gemini", res.status));
 }
 throw new Error(formatApiHttpError("Gemini", lastStatus || 503));
 }

 function parseGeminiJsonSafe(rawText) {
 const cleaned = String(rawText || "").trim()
 .replace(/^```(?:json)?\s*/i, "")
 .replace(/\s*```$/i, "")
 .trim();
 try {
 const parsed = JSON.parse(cleaned || "{}");
 return {
 translation: typeof parsed.translation === "string" ? parsed.translation.trim() : "",
 replies: Array.isArray(parsed.replies) ? parsed.replies.slice(0, 3) : []
 };
 } catch {
 return { translation: cleaned, replies: [] };
 }
 }

 async function testApiConnection(provider) {
 const statusEl = document.getElementById(provider === "gemini" ? "geminiTestStatus" : "libreTestStatus");
 if (!statusEl) return;
 if (!isOnlineTranslateAllowed()) {
 statusEl.textContent = "⚠️ " + t("apiTestOffline");
 return;
 }
 statusEl.textContent = "⏳ " + t("apiTestRunning");
 try {
 if (provider === "gemini") {
 const key = (document.getElementById("gmKey")?.value || "").trim();
 if (!key) {
 statusEl.textContent = "⚠️ " + t("apiTestMissing");
 return;
 }
 const out = (await callGeminiEndpoint(key, "Übersetze nur dieses Wort ins Englische: Hallo", false)).trim();
 statusEl.textContent = `✓ ${t("apiTestOk")} (${out || "OK"})`;
 return;
 }
 const rawUrl = (document.getElementById("ltUrl")?.value || "").trim();
 const url = normalizeLibreTranslateUrl(rawUrl);
 if (!url) {
 statusEl.textContent = "⚠️ " + t("apiTestMissing");
 return;
 }
 const ltKey = (document.getElementById("ltKey")?.value || "").trim();
 const payload = { q: "Hallo", source: "de", target: "en", format: "text" };
 if (ltKey) payload.api_key = ltKey;
 const res = await fetchWithTimeout(url, {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(payload)
 }, 7500);
 if (!res.ok) throw new Error(formatApiHttpError("LibreTranslate", res.status));
 const data = await res.json();
 statusEl.textContent = `✓ ${t("apiTestOk")} (${(data.translatedText || "OK").trim()})`;
 } catch (err) {
 const msg = err?.name === "AbortError" ? t("apiErrServer") : (err?.message || t("apiErrServer"));
 statusEl.textContent = "✕ " + msg;
 }
 }

 async function translateCore(text, src, tgt, withReplies = false) {
 const clean = text.trim();
 if (!clean) return { text: "", source: "–", phon: "", replies: [] };
 if (src === tgt) return { text: clean, source: "Identisch", phon: "", replies: [] };

 if (!withReplies) {
 const exactOffline = findOfflineDialogMatch(clean, src, tgt, false);
 if (exactOffline) return exactOffline;
 }

 if (!isOnlineTranslateAllowed()) {
 const fuzzyOffline = findOfflineDialogMatch(clean, src, tgt, true);
 if (fuzzyOffline) return fuzzyOffline;
 throw new Error("Offline-Modus aktiv: Nur eingebaute Alltagssätze verfügbar (Online-Übersetzung in Einstellungen aktivierbar).");
 }

 const tryOnline = async () => {
 if (settings.provider === "gemini") {
 if (!settings.gmKey) throw new Error("Gemini: " + t("apiTestMissing"));
 const srcName = LANG_META[src].geminiName;
 const tgtName = LANG_META[tgt].geminiName;
 const darijaNote = (src === "ary" || tgt === "ary")
 ? " Verwende bei Marokkanischem Arabisch (Darija) natürliches gesprochenes marokkanisches Darija in arabischer Schrift (kein steifes Hocharabisch)."
 : "";

 if (withReplies) {
 const prompt = `Du bist ein präziser Gesprächs-Dolmetscher.${darijaNote}
1. Übersetze den Text natürlich von ${srcName} nach ${tgtName}.
2. Gib 3 kurze, natürliche Antwortvorschläge für den Gesprächspartner auf ${tgtName}, die zum Kontext passen.
Antworte ausschließlich als valides JSON:
{"translation":"...","replies":["...","...","..."]}

Text: ${clean}`;

 const raw = await callGeminiEndpoint(settings.gmKey, prompt, true);
 const parsed = parseGeminiJsonSafe(raw);
 return {
 text: parsed.translation || "",
 source: "Gemini Smart-Tandem",
 phon: "",
 replies: parsed.replies
 };
 }

 const prompt = `Übersetze den folgenden Text präzise und natürlich von ${srcName} nach ${tgtName}.${darijaNote} Gib NUR die reine Übersetzung ohne Erklärung zurück:

${clean}`;
 const out = (await callGeminiEndpoint(settings.gmKey, prompt, false)).trim();
 return { text: out, source: "Gemini API", phon: "", replies: [] };
 }

 if (settings.provider === "libretranslate") {
 const ltUnsupported = new Set(["ku", "ta", "ti"]);
 if (ltUnsupported.has(src) || ltUnsupported.has(tgt)) {
 throw new Error("LibreTranslate unterstützt diese Sprache nicht (bitte MyMemory oder Gemini wählen).");
 }
 const ltUrl = normalizeLibreTranslateUrl(settings.ltUrl);
 if (!ltUrl) throw new Error("LibreTranslate: " + t("apiTestMissing"));
 const payload = { q: clean, source: LANG_META[src].lt, target: LANG_META[tgt].lt, format: "text" };
 if (settings.ltKey) payload.api_key = settings.ltKey;
 const res = await fetchWithTimeout(ltUrl, {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(payload)
 }, 7500);
 if (!res.ok) throw new Error(formatApiHttpError("LibreTranslate", res.status));
 const data = await res.json();
 return { text: data.translatedText || "", source: "LibreTranslate", phon: "", replies: [] };
 }

 const mmSrc = LANG_META[src].mm;
 const mmTgt = LANG_META[tgt].mm;
 let url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${mmSrc}|${mmTgt}`;
 if (settings.mmEmail) url += `&de=${encodeURIComponent(settings.mmEmail)}`;
 const res = await fetchWithTimeout(url, {}, 7500);
 if (!res.ok) throw new Error(`Netzwerk (${res.status})`);
 const data = await res.json();
 if (data.responseStatus !== 200) throw new Error(data.responseDetails || "MyMemory Limit");
 const srcLabel = (src === "ary" || tgt === "ary") ? "MyMemory (AR/Darija)" : "MyMemory Online";
 return { text: data.responseData.translatedText, source: srcLabel, phon: "", replies: [] };
 };

 try {
 return await tryOnline();
 } catch (onlineErr) {
 // Automatischer Offline-Fallback über alle eingebauten Alltagssätze
 const fuzzy = findOfflineDialogMatch(clean, src, tgt, true);
 if (fuzzy) return fuzzy;
 throw onlineErr;
 }
 }

 async function handleTranslate() {
 const input = document.getElementById("inputText").value;
 const src = document.getElementById("srcLang").value;
 const tgt = document.getElementById("tgtLang").value;
 const statusEl = document.getElementById("liveStatus");
 const btn = document.getElementById("btnTranslate");

 if (!input.trim()) return;
 btn.disabled = true;
 statusEl.textContent = t("statusTranslating");

 try {
 const result = await translateCore(input, src, tgt, false);
 lastTranslation = result.text;
 const outBox = document.getElementById("outputText");
 outBox.dir = LANG_META[tgt]?.dir || "ltr";
 outBox.textContent = result.text;
 document.getElementById("phoneticText").textContent = result.phon;
 const badge = document.getElementById("sourceBadge");
 const isOfflineSrc = String(result.source || "").includes("Offline");
 const tgtLabel = LANG_META[tgt]?.name || tgt.toUpperCase();
 badge.textContent = isOfflineSrc ? `Offline · ${tgtLabel}` : tgtLabel;
 badge.className = "badge" + (isOfflineSrc ? " ok" : "");
 statusEl.textContent = t("statusDone");
 recordTranslationHistory(input.trim(), result.text, src, tgt, "translate");
 } catch (err) {
 statusEl.textContent = `⚠️ ${err.message}`;
 } finally {
 btn.disabled = false;
 }
 }

 function renderReplyChips(containerId, replies, targetInputId, sendWho, langCode) {
 const box = document.getElementById(containerId);
 box.innerHTML = "";
 if (!replies || !replies.length) return;
 replies.forEach((reply) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "reply-chip";
 btn.dir = LANG_META[langCode]?.dir || "ltr";
 btn.textContent = `💬 ${reply}`;
 btn.addEventListener("click", () => {
 document.getElementById(targetInputId).value = reply;
 sendTandemText(sendWho);
 });
 box.appendChild(btn);
 });
 }

 async function sendTandemText(who) {
 const src = document.getElementById("srcLang").value;
 const tgt = document.getElementById("tgtLang").value;
 const useReplies = settings.provider === "gemini" && !!settings.gmKey;
 const isDesktop = window.innerWidth >= 720;

 if (who === "me") {
 const inp = document.getElementById("meInput");
 const txt = inp.value.trim();
 if (!txt) return;
 inp.value = "";
 if (tandemMode === "flip") setTandemActiveTurn("partner", true);
 document.getElementById("meDisplay").textContent = txt;
 document.getElementById("meSub").textContent = "";
 document.getElementById("meReplies").innerHTML = "";
 document.getElementById("partnerSub").textContent = t("statusTranslating");
 try {
 const res = await translateCore(txt, src, tgt, useReplies);
 document.getElementById("partnerDisplay").textContent = res.text;
 document.getElementById("partnerSub").textContent = res.phon || "";
 const pair = { [src]: txt, [tgt]: res.text };
 lastMePair = pair;
 lastActiveTandemPair = pair;
 recordTranslationHistory(txt, res.text, src, tgt, "tandem");
 renderReplyChips("partnerReplies", res.replies, "partnerInput", "partner", tgt);
 } catch (e) {
 document.getElementById("partnerSub").textContent = `⚠️ ${e.message}`;
 }
 } else {
 const inp = document.getElementById("partnerInput");
 const txt = inp.value.trim();
 if (!txt) return;
 inp.value = "";
 if (tandemMode === "flip") setTandemActiveTurn("me", true);
 document.getElementById("partnerDisplay").textContent = txt;
 document.getElementById("partnerSub").textContent = "";
 document.getElementById("partnerReplies").innerHTML = "";
 document.getElementById("meSub").textContent = t("statusTranslating");
 try {
 const res = await translateCore(txt, tgt, src, useReplies);
 document.getElementById("meDisplay").textContent = res.text;
 document.getElementById("meSub").textContent = res.phon || "";
 const pair = { [src]: res.text, [tgt]: txt };
 lastPartnerPair = pair;
 lastActiveTandemPair = pair;
 recordTranslationHistory(txt, res.text, tgt, src, "tandem");
 renderReplyChips("meReplies", res.replies, "meInput", "me", src);
 } catch (e) {
 document.getElementById("meSub").textContent = `⚠️ ${e.message}`;
 }
 }
 }

 function addPairToDoomLearning(pairObj) {
 if (!pairObj) return;
 try {
 const list = JSON.parse(localStorage.getItem(CUSTOM_PHRASES_KEY) || "[]");
 list.unshift({ id: "u_" + Date.now(), ...pairObj });
 localStorage.setItem(CUSTOM_PHRASES_KEY, JSON.stringify(list.slice(0, 120)));
 } catch (_) {}
 }

 function starTandemTurn(who) {
 const pair = lastActiveTandemPair || (who === "me" ? lastMePair : lastPartnerPair);
 if (!pair) {
 showAppToast("Noch kein übersetzter Satz zum Merken vorhanden.");
 return;
 }
 addPairToDoomLearning(pair);
 const btn = document.getElementById(who === "me" ? "starMeBtn" : "starPartnerBtn");
 if (btn) {
 btn.classList.add("star-saved");
 setTimeout(() => btn.classList.remove("star-saved"), 1100);
 }
 showAppToast(t("statusAddedLearn"));
 }



 const TANDEM_GAMES = [
 // 1. Begegnung & Gegenwart (A1-B2+)
 { id:"g1", cat:"meet", lvl:"A1", topic:"Begrüßung", phon_ku:"Si-law! Na-we te tschi je?", phon_ary:"Ah-lan! Schnu smi-tek?", a:{ de:"Hallo! Wie heißt du?", tr:"Merhaba! Adın ne?", fr:"Salut ! Tu t'appelles comment ?", en:"Hi! What's your name?", ku:"Silav! Navê te çi ye?", ary:"أهلا! شنو سميتك؟", it:"Ciao! Come ti chiami?", es:"¡Hola! ¿Cómo te llamas?", pt:"Olá! Como te chamas?", sq:"Përshëndetje! Si quhesh?", bks:"Zdravo! Kako se zoveš?", pl:"Cześć! Jak masz na imię?", ta:"வணக்கம்! உங்கள் பெயர் என்ன?", ti:"ሰላም! ስምካ/ኪ መን እዩ?", uk:"Привіт! Як тебе звати?", ru:"Привет! Как тебя зовут?" }, b:{ de:"Ich heiße Samir. Und du?", tr:"Benim adım Samir. Ya sen?", fr:"Je m'appelle Samir. Et toi ?", en:"I'm Samir. And you?", ku:"Navê min Samîr e. Tu?", ary:"سميتي سمير. وأنت؟", it:"Mi chiamo Samir. E tu?", es:"Me llamo Samir. ¿Y tú?", pt:"Chamo-me Samir. E tu?", sq:"Unë quhem Samir. Po ti?", bks:"Zovem se Samir. A ti?", pl:"Mam na imię Samir. A ty?", ta:"என் பெயர் சமீர். நீங்கள்?", ti:"ስመይ ሳሚር እዩ። ንስኻ/ኺ ከ?", uk:"Мене звати Самір. А тебе?", ru:"Меня зовут Самир. А тебя?" } },
 { id:"g2", cat:"meet", lvl:"A2", topic:"Herkunft & Wohnort", phon_ku:"Tu ji ku ji?", phon_ary:"Mnin nta?", a:{ de:"Woher kommst du?", tr:"Nerelisin?", fr:"Tu viens d'où ?", en:"Where are you from?", ku:"Tu ji ku yî?", ary:"منين نتا؟", it:"Di dove sei?", es:"¿De dónde eres?", pt:"De onde és?", sq:"Nga je?", bks:"Odakle si?", pl:"Skąd jesteś?", ta:"நீங்கள் எங்கிருந்து வருகிறீர்கள்?", ti:"ካበይ ኢኻ/ኺ?", uk:"Звідки ти?", ru:"Откуда ты?" }, b:{ de:"Aus Biel. Und wo wohnst du?", tr:"Biel'liyim. Sen nerede yaşıyorsun?", fr:"De Bienne. Et tu habites où ?", en:"From Biel. Where do you live?", ku:"Ji Bîêlê. Tu li ku dijî?", ary:"من بيل. وفين ساكن؟", it:"Di Bienne. E tu dove abiti?", es:"De Biel. ¿Y dónde vives?", pt:"De Biel. E onde moras?", sq:"Nga Bieli. Po ti ku banon?", bks:"Iz Biela. A gdje ti živiš?", pl:"Z Biel. A gdzie ty mieszkasz?", ta:"பீல் நகரிலிருந்து. நீங்கள் எங்கே வசிக்கிறீர்கள்?", ti:"ካብ ቢል እየ። ንስኻ/ኺ ከ ኣበይ ትነብር/ትነብሪ?", uk:"З Біля. А де ти живеш?", ru:"Из Биля. А где ты живёшь?" } },
 { id:"g3", cat:"meet", lvl:"B1", topic:"Mehrsprachigkeit", phon_ku:"Li ma-le bi ki-schan si-ma-nan di-a-chi-wi?", phon_ary:"Schnu el-lu-ghat li kat-hdar bi-hum?", a:{ de:"Welche Sprachen sprichst du zu Hause?", tr:"Evde hangi dilleri konuşuyorsun?", fr:"Quelles langues parles-tu à la maison ?", en:"Which languages do you speak at home?", ku:"Li malê bi kîjan zimanan diaxivî?", ary:"شنو اللغات اللي كتهضر بيهم فالدار؟", it:"Che lingue parli a casa?", es:"¿Qué idiomas hablas en casa?", pt:"Que línguas falas em casa?", sq:"Cilat gjuhë i flet në shtëpi?", bks:"Koje jezike govoriš kod kuće?", pl:"W jakich językach rozmawiasz w domu?", ta:"வீட்டில் நீங்கள் என்ன மொழிகள் பேசுகிறீர்கள்?", ti:"ኣብ ገዛ እንታይ ቋንቋታት ትዛረብ/ትዛረቢ?", uk:"Якими мовами ти розмовляєш удома?", ru:"На каких языках ты говоришь дома?" }, b:{ de:"Meistens Deutsch und Darija.", tr:"Çoğunlukla Almanca ve Darija.", fr:"Surtout allemand et darija.", en:"Mostly German and Darija.", ku:"Piraniya caran Almanî û Darija.", ary:"غالباً الألمانية والدارجة.", it:"Soprattutto tedesco e darija.", es:"Sobre todo alemán y darija.", pt:"Sobretudo alemão e darija.", sq:"Kryesisht gjermanisht dhe darija.", bks:"Uglavnom njemački i dariju.", pl:"Głównie po niemiecku i w darija.", ta:"பெரும்பாலும் ஜெர்மன் மற்றும் தாரிஜா.", ti:"መብዛሕትኡ ግዜ ጀርመንኛን ዳሪጃን።", uk:"Здебільшого німецькою та дарією.", ru:"В основном на немецком и дариже." } },
 { id:"g4", cat:"meet", lvl:"B2+", topic:"Alltagstempo", phon_ku:"We hef-te-je tschi ba-la te ki-schand?", phon_ary:"Schnu li fa-ja-ek had es-si-ma-na?", a:{ de:"Was hat dich diese Woche überrascht?", tr:"Bu hafta seni en çok ne şaşırttı?", fr:"Qu'est-ce qui t'a surpris cette semaine ?", en:"What surprised you this week?", ku:"Vê hefteyê çi bala te kişand?", ary:"شنو اللي فاجأك هاد السيمانة؟", it:"Cosa ti ha sorpreso questa settimana?", es:"¿Qué te ha sorprendido esta semana?", pt:"O que te surpreendeu esta semana?", sq:"Çfarë të ka befasuar këtë javë?", bks:"Šta te je ove sedmice iznenadilo?", pl:"Co cię zaskoczyło w tym tygodniu?", ta:"இந்த வாரம் உங்களை ஆச்சரியப்படுத்திய விஷயம் என்ன?", ti:"ኣብዚ ሰሙን እዚ እንታይ ኣገሪሙካ/ኪ?", uk:"Що тебе здивувало цього тижня?", ru:"Что тебя удивило на этой неделе?" }, b:{ de:"Wie schnell alle freundlich waren.", tr:"Herkesin ne kadar içten olduğu.", fr:"La gentillesse des gens dès le début.", en:"How welcoming everyone was.", ku:"Çiqas zû herkes bû dost.", ary:"كيفاش الناس كانو ضراف دغيا.", it:"Quanto sono stati tutti gentili fin da subito.", es:"Lo rápido que todo el mundo fue amable.", pt:"A rapidez com que toda a gente foi simpática.", sq:"Sa shpejt u treguan të gjithë miqësorë.", bks:"Koliko su svi brzo bili ljubazni.", pl:"Jak szybko wszyscy okazali się życzliwi.", ta:"எல்லோரும் எவ்வளவு சீக்கிரம் அன்பாகப் பழகினார்கள் என்பது.", ti:"ኩሎም ክሳብ ክንደይ ቀልጢፎም ምቕሉላት ከም ዝነበሩ።", uk:"Те, як швидко всі виявилися привітними.", ru:"То, как быстро все оказались дружелюбными." } },
 // 2. Orientierung & Alltag (A1-B2+)
 { id:"g5", cat:"daily", lvl:"A1", topic:"Bäckerei", phon_ku:"Na-nek u du qeh-we, ji ke-re-ma chwe.", phon_ary:"Khob-za u juj qha-wi aa-fak.", a:{ de:"Ein Brot und zwei Kaffee, bitte.", tr:"Bir ekmek ve iki kahve lütfen.", fr:"Un pain et deux cafés, s'il vous plaît.", en:"One bread and two coffees, please.", ku:"Nanek û du qehwe, ji kerema xwe.", ary:"خبزة وجوج قهاوي عافاك.", it:"Un pane e due caffè, per favore.", es:"Un pan y dos cafés, por favor.", pt:"Um pão e dois cafés, por favor.", sq:"Një bukë dhe dy kafe, ju lutem.", bks:"Jedan hljeb i dvije kafe, molim.", pl:"Jeden chleb i dwie kawy, poproszę.", ta:"ஒரு ரொட்டியும் இரண்டு காபியும் கொடுங்கள், தயவுசெய்து.", ti:"ሓደ ባኒን ክልተ ቡንን፣ በጃኹም።", uk:"Один хліб і дві кави, будь ласка.", ru:"Один хлеб и два кофе, пожалуйста." }, b:{ de:"Gerne. Zum Hieressen oder Mitnehmen?", tr:"Tabii. Burada mı, paket mi?", fr:"Sur place ou à emporter ?", en:"For here or to go?", ku:"Li vir an ji bo birinê?", ary:"هنا ولا غادي تديها؟", it:"Volentieri. Da consumare qui o da portare via?", es:"Claro. ¿Para tomar aquí o para llevar?", pt:"Com certeza. É para comer aqui ou para levar?", sq:"Me kënaqësi. Për këtu apo me vete?", bks:"Naravno. Za ovdje ili za ponijeti?", pl:"Oczywiście. Na miejscu czy na wynos?", ta:"கண்டிப்பாக. இங்கேயே சாப்பிடவா அல்லது எடுத்துச் செல்லவா?", ti:"ብሓጎስ። ኣብዚ ዲኹም ትበልዑ ወይስ ሒዝኩምዎ ትኸዱ?", uk:"Залюбки. Тут чи з собою?", ru:"С удовольствием. Здесь или с собой?" } },
 { id:"g6", cat:"daily", lvl:"A2", topic:"Wegbeschreibung", phon_ku:"Bi-bo-re, ra-west-geh li ku je?", phon_ary:"Smah li-ja, fin kay-na el-ma-hat-ta?", a:{ de:"Entschuldigung, wo ist die Haltestelle?", tr:"Affedersiniz, durak nerede?", fr:"Excusez-moi, où est l'arrêt ?", en:"Excuse me, where is the stop?", ku:"Bibore, rawestgeh li ku ye?", ary:"سمح ليا، فين كاينة المحطة؟", it:"Scusi, dov'è la fermata?", es:"Disculpe, ¿dónde está la parada?", pt:"Desculpe, onde fica a paragem?", sq:"Më falni, ku është stacioni?", bks:"Izvinite, gdje je stanica?", pl:"Przepraszam, gdzie jest przystanek?", ta:"மன்னிக்கவும், பேருந்து நிறுத்தம் எங்கே இருக்கிறது?", ti:"ይቕሬታ፣ ፌርማታ ኣበይ እዩ?", uk:"Перепрошую, де зупинка?", ru:"Извините, где остановка?" }, b:{ de:"Geradeaus und dann links.", tr:"Dümdüz git, sonra sola dön.", fr:"Tout droit puis à gauche.", en:"Straight ahead, then left.", ku:"Rast here, paşê çepê.", ary:"نيشان ومن بعد دور على ليسر.", it:"Sempre dritto e poi a sinistra.", es:"Todo recto y luego a la izquierda.", pt:"Sempre em frente e depois à esquerda.", sq:"Drejt dhe pastaj majtas.", bks:"Pravo pa onda lijevo.", pl:"Prosto, a potem w lewo.", ta:"நேராகச் சென்று பிறகு இடதுபுறம் திரும்புங்கள்.", ti:"ቀጥ ኢልኩም ድሕሪኡ ንጸጋም።", uk:"Прямо, а потім ліворуч.", ru:"Прямо, а потом налево." } },
 { id:"g7", cat:"daily", lvl:"B1", topic:"Einkauf & Markt", phon_ku:"Ew bi tschi-qa-si je, he-wa-le min?", phon_ary:"B-schhal ha-da, khou-ja?", a:{ de:"Wie viel kostet das pro Kilo?", tr:"Kilosu ne kadar?", fr:"C'est combien le kilo ?", en:"How much is it per kilo?", ku:"Kîloya wê bi çiqasî ye?", ary:"بشحال الكيلو ديال هادا؟", it:"Quanto costa al chilo?", es:"¿Cuánto cuesta el kilo?", pt:"Quanto custa o quilo?", sq:"Sa kushton kilogrami?", bks:"Koliko košta kilogram?", pl:"Ile to kosztuje za kilogram?", ta:"இது ஒரு கிலோ எவ்வளவு?", ti:"ብኪሎ ክንደይ እዩ ዋጋኡ?", uk:"Скільки це коштує за кілограм?", ru:"Сколько это стоит за килограмм?" }, b:{ de:"Drei Franken – alles frisch von heute.", tr:"Üç frank – hepsi bugünden taze.", fr:"Trois francs – tout est frais du jour.", en:"Three francs – all fresh today.", ku:"Sê frank – hemû îro teze ne.", ary:"تلاتة فرنك – كلشي طري داليوم.", it:"Tre franchi – tutto fresco di giornata.", es:"Tres francos, todo fresco de hoy.", pt:"Três francos – tudo fresco de hoje.", sq:"Tre franga – gjithçka e freskët e sotme.", bks:"Tri franka – sve je svježe od danas.", pl:"Trzy franki – wszystko świeże, z dzisiaj.", ta:"மூன்று பிராங்க் – எல்லாம் இன்று வந்த புத்தம் புதியது.", ti:"ሰለስተ ፍራንክ – ኩሉ ናይ ሎሚ ሓድሽ እዩ።", uk:"Три франки — усе свіже, сьогоднішнє.", ru:"Три франка — всё свежее, сегодняшнее." } },
 { id:"g8", cat:"daily", lvl:"B2+", topic:"Nachbarschaft", phon_ku:"Li ta-cha we tschi-ja ta-ybet he-je?", phon_ary:"Schnu li zwin f-houm-tek?", a:{ de:"Was macht deine Nachbarschaft besonders?", tr:"Mahalleni özel kılan nedir?", fr:"Qu'est-ce qui rend ton quartier spécial ?", en:"What makes your neighborhood special?", ku:"Çi taxa te taybet dike?", ary:"شنو اللي كيخلي حومتك مميزة؟", it:"Cosa rende speciale il tuo quartiere?", es:"¿Qué hace especial a tu barrio?", pt:"O que torna o teu bairro especial?", sq:"Çfarë e bën të veçantë lagjen tënde?", bks:"Šta čini tvoj komšiluk posebnim?", pl:"Co sprawia, że twoja okolica jest wyjątkowa?", ta:"உங்கள் சுற்றுப்புறத்தைச் சிறப்பாக்குவது எது?", ti:"ንጎረቤትካ/ኪ ፍሉይ ዝገብሮ እንታይ እዩ?", uk:"Що робить твій район особливим?", ru:"Что делает твой район особенным?" }, b:{ de:"Dass sich Jung und Alt auf dem Platz grüßen.", tr:"Genç yaşlı herkesin meydanda selamlaşması.", fr:"Tout le monde se salue sur la place.", en:"Everyone greets each other in the square.", ku:"Li meydanê ciwan û kal silavê didin hev.", ary:"الصغير والكبير كيسلمو على بعضياتهم فالساحة.", it:"Il fatto che giovani e anziani si salutino in piazza.", es:"Que jóvenes y mayores se saluden en la plaza.", pt:"O facto de jovens e idosos se cumprimentarem na praça.", sq:"Fakti që të rinj e të moshuar përshëndeten në shesh.", bks:"To što se mladi i stari pozdravljaju na trgu.", pl:"To, że młodzi i starsi witają się na placu.", ta:"சதுக்கத்தில் இளையவர்களும் பெரியவர்களும் ஒருவரையொருவர் நலம் விசாரிப்பது.", ti:"መንእሰያትን ዓበይትን ኣብቲ ኣደባባይ ሰላምታ ምልውዋጦም።", uk:"Те, що на площі вітаються і молоді, і старші.", ru:"То, что на площади здороваются и молодые, и пожилые." } },
 // 3. Behörden & Arbeit (A1-B2+)
 { id:"g9", cat:"work", lvl:"A1", topic:"Anmeldung", phon_ku:"Es ji bo to-mar-ki-ri-ne ha-tim.", phon_ary:"Jit bach n-tsaj-jal.", a:{ de:"Ich bin hier für die Anmeldung.", tr:"Kayıt için geldim.", fr:"Je viens pour l'inscription.", en:"I'm here for registration.", ku:"Ez ji bo tomarkirinê hatim.", ary:"جيت باش نتسجل.", it:"Sono qui per la registrazione.", es:"Estoy aquí para la inscripción.", pt:"Estou aqui para fazer a inscrição.", sq:"Jam këtu për regjistrim.", bks:"Ovdje sam radi prijave.", pl:"Jestem tu w sprawie rejestracji.", ta:"நான் பதிவு செய்வதற்காக வந்துள்ளேன்.", ti:"ንምዝገባ እየ መጺአ።", uk:"Я тут щодо реєстрації.", ru:"Я здесь по поводу регистрации." }, b:{ de:"Haben Sie Ihren Ausweis dabei?", tr:"Kimliğiniz yanınızda mı?", fr:"Avez-vous votre pièce d'identité ?", en:"Do you have your ID with you?", ku:"Nasnameya te bi te re ye?", ary:"واش معاك لاكارط ديالك؟", it:"Ha con sé il documento d'identità?", es:"¿Trae su documento de identidad?", pt:"Traz o seu documento de identificação?", sq:"A e keni me vete dokumentin e identifikimit?", bks:"Imate li lični dokument sa sobom?", pl:"Czy ma pan/pani przy sobie dokument tożsamości?", ta:"உங்கள் அடையாள அட்டையைக் கொண்டு வந்துள்ளீர்களா?", ti:"መንነት ወረቐትኩም ሒዝኩም ዲኹም?", uk:"У вас із собою є посвідчення особи?", ru:"У вас с собой есть удостоверение личности?" } },
 { id:"g10", cat:"work", lvl:"A2", topic:"Termin", phon_ku:"Sa-et de-han ran-de-wu-ja min he-je.", phon_ary:"Aan-di maw-id f-el-aasch-ra.", a:{ de:"Ich habe um 10 Uhr einen Termin.", tr:"Saat 10'da randevum var.", fr:"J'ai rendez-vous à 10 heures.", en:"I have an appointment at 10.", ku:"Saet 10an randevûya min heye.", ary:"عندي موعد فـ 10.", it:"Ho un appuntamento alle 10.", es:"Tengo una cita a las 10.", pt:"Tenho uma marcação às 10 horas.", sq:"Kam një takim në orën 10.", bks:"Imam termin u 10 sati.", pl:"Mam wizytę na godzinę 10.", ta:"எனக்கு 10 மணிக்குச் சந்திப்பு உள்ளது.", ti:"ሰዓት 10 ቆጸራ ኣለኒ።", uk:"У мене запис на 10-ту годину.", ru:"У меня запись на 10 часов." }, b:{ de:"Bitte nehmen Sie kurz Platz.", tr:"Lütfen biraz bekleyin.", fr:"Veuillez patienter un instant.", en:"Please have a seat for a moment.", ku:"Ji kerema xwe hinekî rûnin.", ary:"جلس شوية عافاك.", it:"Si accomodi pure un attimo.", es:"Por favor, tome asiento un momento.", pt:"Por favor, sente-se um momento.", sq:"Ju lutem uluni për pak.", bks:"Molim vas, sjedite nakratko.", pl:"Proszę na chwilę usiąść.", ta:"தயவுசெய்து சிறிது நேரம் அமருங்கள்.", ti:"በጃኹም ንሓጺር ግዜ ኮፍ በሉ።", uk:"Будь ласка, присядьте на хвилинку.", ru:"Пожалуйста, присядьте на минутку." } },
 { id:"g11", cat:"work", lvl:"B1", topic:"Nachfrage", phon_ku:"Ma hun di-ka-rin he-san-tir schi-ro-we bi-kin?", phon_ary:"Wasch teq-dar tsch-rah-ha b-ba-sa-ta?", a:{ de:"Können Sie das bitte einfacher erklären?", tr:"Bunu daha basit anlatabilir misiniz?", fr:"Pouvez-vous expliquer plus simplement ?", en:"Could you explain that more simply?", ku:"Ma hûn dikarin hêsantir şîrove bikin?", ary:"واش تقدر تشرحها ببساطة؟", it:"Può spiegarlo in modo più semplice, per favore?", es:"¿Puede explicarlo de forma más sencilla, por favor?", pt:"Pode explicar isso de forma mais simples, por favor?", sq:"A mund ta shpjegoni më thjesht, ju lutem?", bks:"Možete li to, molim vas, jednostavnije objasniti?", pl:"Czy może pan/pani wyjaśnić to prościej?", ta:"இதை இன்னும் எளிமையாக விளக்க முடியுமா?", ti:"በጃኹም ብዝቐለለ መገዲ ክትገልጹለይ ትኽእሉ ዶ?", uk:"Не могли б ви пояснити це простіше, будь ласка?", ru:"Не могли бы вы объяснить это попроще, пожалуйста?" }, b:{ de:"Klar, ich schreibe es kurz auf.", tr:"Tabii, kısaca not alayım.", fr:"Bien sûr, je le note brièvement.", en:"Sure, I'll jot it down.", ku:"Belê, ez ê kurt binivîsim.", ary:"واخا، نكتبها ليك دغيا.", it:"Certo, glielo scrivo subito.", es:"Claro, lo anoto en un momento.", pt:"Claro, vou apontar rapidamente.", sq:"Sigurisht, po e shkruaj shkurt.", bks:"Naravno, zapisaću vam ukratko.", pl:"Jasne, zaraz to krótko zapiszę.", ta:"நிச்சயமாக, சுருக்கமாக எழுதித் தருகிறேன்.", ti:"ሕራይ፣ ብሓጺሩ ክጽሕፈልኩም እየ።", uk:"Звісно, я зараз коротко запишу.", ru:"Конечно, я сейчас коротко запишу." } },
 { id:"g12", cat:"work", lvl:"B2+", topic:"Zusammenarbeit", phon_ku:"Em tschi-wa di-ka-rin kar par-we bi-kin?", phon_ary:"Ki-fasch n-qad-ru n-qass-mu el-khad-ma?", a:{ de:"Wie teilen wir die Aufgaben am besten auf?", tr:"Görevleri en iyi nasıl paylaşalım?", fr:"Comment répartir au mieux les tâches ?", en:"How should we best split the tasks?", ku:"Em çawa dikarin karan parve bikin?", ary:"كيفاش نقسمو الخدمة بيناتنا مزيان؟", it:"Qual è il modo migliore per dividerci i compiti?", es:"¿Cómo nos repartimos mejor las tareas?", pt:"Qual é a melhor forma de dividirmos as tarefas?", sq:"Si t'i ndajmë më së miri detyrat?", bks:"Kako da najbolje podijelimo zadatke?", pl:"Jak najlepiej podzielimy się zadaniami?", ta:"வேலைகளை நாம் எப்படிப் பிரித்துக் கொள்வது சிறந்தது?", ti:"ነቶም ዕማማት ብኸመይ እንተመቐልናዮም ይሓይሽ?", uk:"Як нам найкраще розподілити завдання?", ru:"Как нам лучше всего распределить задачи?" }, b:{ de:"Jeder übernimmt das, was er am liebsten macht.", tr:"Herkes en sevdiği kısmı alsın.", fr:"Chacun prend ce qu'il préfère faire.", en:"Everyone takes what they enjoy most.", ku:"Her kes tiştê ku jê hez dike bigire.", ary:"كل واحد ياخد الحاجة اللي كيرتاح فيها.", it:"Ognuno fa quello che preferisce.", es:"Cada cual se encarga de lo que más le gusta.", pt:"Cada pessoa fica com o que mais gosta de fazer.", sq:"Secili merr përsipër atë që bën me më shumë qejf.", bks:"Svako preuzima ono što najviše voli raditi.", pl:"Każdy bierze to, co lubi robić najbardziej.", ta:"அவரவருக்கு மிகவும் பிடித்த வேலையை அவரவர் எடுத்துக் கொள்ளலாம்.", ti:"ነፍሲ ወከፍ ሰብ ዝያዳ ዝፈትዎ ስራሕ ይውሰድ።", uk:"Кожен бере на себе те, що любить робити найбільше.", ru:"Каждый берёт на себя то, что больше всего любит делать." } },
 // 4. Gesundheit & Wohlbefinden (A1-B2+)
 { id:"g13", cat:"health", lvl:"A1", topic:"Apotheke", phon_ku:"Se-re min di-e-sche.", phon_ary:"Ra-si kay-dar-ni.", a:{ de:"Mir tut der Kopf weh.", tr:"Başım ağrıyor.", fr:"J'ai mal à la tête.", en:"I have a headache.", ku:"Serê min diêşe.", ary:"راسي كيضرني.", it:"Ho mal di testa.", es:"Me duele la cabeza.", pt:"Dói-me a cabeça.", sq:"Më dhemb koka.", bks:"Boli me glava.", pl:"Boli mnie głowa.", ta:"எனக்குத் தலை வலிக்கிறது.", ti:"ርእሰይ የሕመኒ ኣሎ።", uk:"У мене болить голова.", ru:"У меня болит голова." }, b:{ de:"Hier ist ein Mittel, bitte fragen Sie den Arzt.", tr:"İşte bir seçenek, doktora da danışın.", fr:"Voici une option, demandez au médecin.", en:"Here's an option, check with a doctor.", ku:"Ev heye, ji bijîşk jî bipirse.", ary:"هادا كاين، وسول الطبيب.", it:"Ecco un rimedio, chieda comunque al medico.", es:"Aquí tiene un remedio, por favor consulte con el médico.", pt:"Aqui está um medicamento, por favor fale com o médico.", sq:"Ja një ilaç, ju lutem pyetni mjekun.", bks:"Evo jednog lijeka, molim vas pitajte ljekara.", pl:"Proszę, oto środek, ale proszę skonsultować się z lekarzem.", ta:"இதோ மருந்து, தயவுசெய்து மருத்துவரிடம் கேளுங்கள்.", ti:"እንሆ መድሃኒት፣ በጃኹም ንሓኪም ሕተቱ።", uk:"Ось засіб, будь ласка, проконсультуйтеся з лікарем.", ru:"Вот средство, пожалуйста, проконсультируйтесь с врачом." } },
 { id:"g14", cat:"health", lvl:"A2", topic:"Befinden", phon_ku:"I-ro ez hi-ne-ki wes-ti-ja-ji me.", phon_ary:"El-youm aa-jan schwi-ja.", a:{ de:"Heute bin ich etwas müde.", tr:"Bugün biraz yorgunum.", fr:"Aujourd'hui je suis un peu fatigué.", en:"I'm a bit tired today.", ku:"Îro ez hinekî westiyayî me.", ary:"اليوم عيان شوية.", it:"Oggi sento un po' di stanchezza.", es:"Hoy tengo un poco de cansancio.", pt:"Hoje sinto um pouco de cansaço.", sq:"Sot jam pak i/e lodhur.", bks:"Danas osjećam malo umora.", pl:"Dzisiaj czuję lekkie zmęczenie.", ta:"இன்று எனக்குச் சற்று சோர்வாக இருக்கிறது.", ti:"ሎሚ ቁሩብ ደኺመ ኣለኹ።", uk:"Сьогодні я відчуваю легку втому.", ru:"Сегодня чувствую лёгкую усталость." }, b:{ de:"Trink erst mal ein Glas Wasser.", tr:"Önce bir bardak su iç.", fr:"Bois d'abord un verre d'eau.", en:"Have a glass of water first.", ku:"Pêşî qedehek av vexwe.", ary:"شرب بعدا كاس دالما.", it:"Bevi prima un bicchiere d'acqua.", es:"Tómate primero un vaso de agua.", pt:"Bebe primeiro um copo de água.", sq:"Pi fillimisht një gotë ujë.", bks:"Popij prvo čašu vode.", pl:"Napij się najpierw szklanki wody.", ta:"முதலில் ஒரு டம்ளர் தண்ணீர் குடியுங்கள்.", ti:"ቅድም ሓንቲ ኩባያ ማይ ስተ/ስተዪ።", uk:"Випий спершу склянку води.", ru:"Выпей сначала стакан воды." } },
 { id:"g15", cat:"health", lvl:"B1", topic:"Ruhe & Pause", phon_ku:"I-schew hew-ce-da-re behn-we-da-ne me.", phon_ary:"Khass-ni schwi-ja d-ra-ha had el-li-la.", a:{ de:"Ich brauche heute Abend etwas Ruhe.", tr:"Bu akşam biraz dinlenmem lazım.", fr:"J'ai besoin de calme ce soir.", en:"I need some rest tonight.", ku:"Îşev hewcedarê bêhnvedanê me.", ary:"خاصني شوية دالراحة هاد الليلة.", it:"Stasera ho bisogno di un po' di tranquillità.", es:"Esta noche necesito un poco de tranquilidad.", pt:"Hoje à noite preciso de um pouco de sossego.", sq:"Sonte kam nevojë për pak qetësi.", bks:"Večeras mi treba malo mira.", pl:"Potrzebuję dziś wieczorem trochę spokoju.", ta:"இன்று மாலை எனக்குச் சற்று அமைதி தேவை.", ti:"ሎሚ ምሸት ቁሩብ ዕረፍቲ የድልየኒ ኣሎ።", uk:"Сьогодні ввечері мені потрібно трохи спокою.", ru:"Сегодня вечером мне нужно немного покоя." }, b:{ de:"Gute Idee, wir verschieben das auf morgen.", tr:"İyi fikir, yarına erteleyelim.", fr:"Bonne idée, on reporte à demain.", en:"Good idea, let's move it to tomorrow.", ku:"Fikrek baş e, em bihêlin sibê.", ary:"فكرة زوينة، نخليوها لغدا.", it:"Buona idea, rimandiamo a domani.", es:"Buena idea, lo dejamos para mañana.", pt:"Boa ideia, adiamos isso para amanhã.", sq:"Ide e mirë, e shtyjmë për nesër.", bks:"Dobra ideja, odgodit ćemo to za sutra.", pl:"Dobry pomysł, przełożymy to na jutro.", ta:"நல்ல யோசனை, அதை நாளைக்குத் தள்ளிப் போடலாம்.", ti:"ጽቡቕ ሓሳብ፣ ንጽባሕ ነሰጋግሮ።", uk:"Гарна ідея, перенесемо це на завтра.", ru:"Хорошая идея, перенесём это на завтра." } },
 { id:"g16", cat:"health", lvl:"B2+", topic:"Ausgleich", phon_ku:"Tschi al-i-ka-ri-ja te di-ke ku tu a-ram bi-bi?", phon_ary:"Schnu li kay-ri-hak mnin kat-kun ma-dagh-out?", a:{ de:"Was hilft dir, nach Stress abzuschalten?", tr:"Stresten sonra kafanı ne dağıtır?", fr:"Qu'est-ce qui t'aide à décompresser ?", en:"What helps you unwind after stress?", ku:"Çi alîkariya te dike ku tu aram bibî?", ary:"شنو اللي كيريحك منين كتكون مضغوط؟", it:"Cosa ti aiuta a staccare la spina dopo lo stress?", es:"¿Qué te ayuda a desconectar después del estrés?", pt:"O que te ajuda a desligar depois do stress?", sq:"Çfarë të ndihmon të qetësohesh pas stresit?", bks:"Šta ti pomaže da se opustiš nakon stresa?", pl:"Co pomaga ci się wyłączyć po stresie?", ta:"மன அழுத்தத்திற்குப் பிறகு ஓய்வெடுக்க உங்களுக்கு எது உதவுகிறது?", ti:"ድሕሪ ጭንቀት ንኽትዘናጋዕ/ንኽትዘናግዒ እንታይ ይሕግዘካ/ኪ?", uk:"Що допомагає тобі розслабитися після стресу?", ru:"Что помогает тебе отдохнуть после стресса?" }, b:{ de:"Ein langer Spaziergang ohne Handy.", tr:"Telefonsuz uzun bir yürüyüş.", fr:"Une longue marche sans téléphone.", en:"A long walk without my phone.", ku:"Meşek dirêj bêyî telefon.", ary:"مشية طويلة بلا تليفون.", it:"Una lunga passeggiata senza cellulare.", es:"Un largo paseo sin el móvil.", pt:"Uma longa caminhada sem telemóvel.", sq:"Një shëtitje e gjatë pa telefon.", bks:"Duga šetnja bez mobitela.", pl:"Długi spacer bez telefonu.", ta:"கைபேசி இல்லாமல் நீண்ட நடைப்பயிற்சி.", ti:"ብዘይ ሞባይል ነዊሕ ብእግሪ ምዝዋር።", uk:"Довга прогулянка без телефона.", ru:"Долгая прогулка без телефона." } },
 // 5. Freude & Genuss (A1-B2+)
 { id:"g17", cat:"joy", lvl:"A1", topic:"Tee & Gastfreundschaft", phon_ku:"Tu ji tscha-ja pu-scha-ne hes di-ki?", phon_ary:"Wasch kay-aaj-bek a-tay b-naa-naa?", a:{ de:"Magst du Minztee?", tr:"Nane çayı sever misin?", fr:"Tu aimes le thé à la menthe ?", en:"Do you like mint tea?", ku:"Tu ji çaya pûjanê hez dikî?", ary:"واش كيعجبك أتاي بالنعناع؟", it:"Ti piace il tè alla menta?", es:"¿Te gusta el té de menta?", pt:"Gostas de chá de hortelã?", sq:"A të pëlqen çaji i mentes?", bks:"Voliš li čaj od mente?", pl:"Lubisz herbatę miętową?", ta:"உங்களுக்குப் புதினா தேநீர் பிடிக்குமா?", ti:"ናይ ናዕናዕ ሻሂ ትፈቱ/ትፈትዊ ዶ?", uk:"Ти любиш м'ятний чай?", ru:"Ты любишь мятный чай?" }, b:{ de:"Sehr gern – besonders nach dem Essen.", tr:"Çok severim, özellikle yemekten sonra.", fr:"Oui, surtout après le repas.", en:"Love it, especially after dinner.", ku:"Gelek, nemaze piştî xwarinê.", ary:"بزاف، خصوصاً من بعد الماكلة.", it:"Moltissimo, soprattutto dopo mangiato.", es:"Me encanta, sobre todo después de comer.", pt:"Muito, sobretudo depois das refeições.", sq:"Shumë – sidomos pas buke.", bks:"Jako – posebno poslije jela.", pl:"Bardzo – zwłaszcza po jedzeniu.", ta:"மிகவும் பிடிக்கும் – குறிப்பாகச் சாப்பிட்ட பிறகு.", ti:"ብጣዕሚ – ብፍላይ ድሕሪ መግቢ።", uk:"Дуже — особливо після їжі.", ru:"Очень — особенно после еды." } },
 { id:"g18", cat:"joy", lvl:"A2", topic:"Lieblingsessen", phon_ku:"Chwa-ri-na te ja bi-jan-de ki-schan e?", phon_ary:"Schnu hi-ja el-mak-la el-mu-fad-da-la aan-dek?", a:{ de:"Was ist dein Lieblingsgericht?", tr:"En sevdiğin yemek hangisi?", fr:"Quel est ton plat préféré ?", en:"What's your favorite dish?", ku:"Xwarina te ya bijarte kîjan e?", ary:"شنو هي الماكلة المفضلة عندك؟", it:"Qual è il tuo piatto preferito?", es:"¿Cuál es tu plato favorito?", pt:"Qual é o teu prato favorito?", sq:"Cili është ushqimi yt i preferuar?", bks:"Koje ti je omiljeno jelo?", pl:"Jakie jest twoje ulubione danie?", ta:"உங்களுக்கு மிகவும் பிடித்த உணவு எது?", ti:"ዝያዳ እትፈትዎ/እትፈትውዮ መግቢ እንታይ እዩ?", uk:"Яка твоя улюблена страва?", ru:"Какое твоё любимое блюдо?" }, b:{ de:"Alles, was man zusammen teilt.", tr:"Birlikte paylaşılan her şey.", fr:"Tout ce qu'on partage ensemble.", en:"Anything shared together.", ku:"Her tiştê ku bi hev re tê parvekirin.", ary:"أي حاجة كنتقاسموها مجموعين.", it:"Tutto ciò che si condivide insieme.", es:"Todo lo que se comparte en compañía.", pt:"Tudo o que se partilha em conjunto.", sq:"Gjithçka që ndahet së bashku.", bks:"Sve što se dijeli zajedno.", pl:"Wszystko, czym można się wspólnie podzielić.", ta:"சேர்ந்து பகிர்ந்து உண்ணும் எதுவுமே.", ti:"ብሓባር ዝምቀል ኩሉ መግቢ።", uk:"Усе, чим діляться разом.", ru:"Всё, чем делятся вместе." } },
 { id:"g19", cat:"joy", lvl:"B1", topic:"Musik & Stimmung", phon_ku:"Tu li ki-schan mu-si-ke guh-da-ri di-ki?", phon_ary:"Schnu el-mu-si-qa li kat-sma3 li-ha?", a:{ de:"Welche Musik hörst du gerne?", tr:"Ne tür müzik dinlersin?", fr:"Quel genre de musique écoutes-tu ?", en:"What music do you enjoy?", ku:"Tu li kîjan muzîkê guhdarî dikî?", ary:"شنو الموسيقى اللي كتسمع ليها؟", it:"Che musica ti piace ascoltare?", es:"¿Qué música te gusta escuchar?", pt:"Que música gostas de ouvir?", sq:"Çfarë muzike të pëlqen të dëgjosh?", bks:"Kakvu muziku voliš slušati?", pl:"Jakiej muzyki lubisz słuchać?", ta:"நீங்கள் எந்த வகையான இசையைக் கேட்க விரும்புகிறீர்கள்?", ti:"እንታይ ዓይነት ሙዚቃ ምስማዕ ትፈቱ/ትፈትዊ?", uk:"Яку музику ти любиш слухати?", ru:"Какую музыку ты любишь слушать?" }, b:{ de:"Mischung aus alten Klassikern und neuen Beats.", tr:"Eski klasikler ve yeni ritimlerin karışımı.", fr:"Un mélange de classiques et de sons actuels.", en:"A mix of classics and fresh beats.", ku:"Tevliheviya klasîk û rîtmên nû.", ary:"خليط بين القديم والجديد.", it:"Un mix di vecchi classici e nuovi beat.", es:"Una mezcla de viejos clásicos y ritmos nuevos.", pt:"Uma mistura de clássicos antigos e batidas novas.", sq:"Një përzierje mes klasikëve të vjetër dhe ritmeve të reja.", bks:"Mješavina starih klasika i novih ritmova.", pl:"Mieszankę starych klasyków i nowych bitów.", ta:"பழைய கிளாசிக் பாடல்களும் புதிய இசைத் தாளங்களும் கலந்தது.", ti:"ሕውስዋስ ናይ ቀደም ክላሲካትን ሓደስቲ ሪትማትን።", uk:"Суміш старої класики та нових бітів.", ru:"Смесь старой классики и новых битов." } },
 { id:"g20", cat:"joy", lvl:"B2+", topic:"Gemeinsam kochen", phon_ku:"Ge-rek em i-ro bi hew re tschi bi-pe-schin?", phon_ary:"I-la tay-jab-na el-youm, schnu n-di-ru?", a:{ de:"Wenn wir heute zusammen kochen – was machen wir?", tr:"Bugün birlikte yemek yapsak ne pişirelim?", fr:"Si on cuisine ensemble aujourd'hui, on fait quoi ?", en:"If we cook together today, what should we make?", ku:"Ger em îro bi hev re xwarinê çêkin, em çi bikin?", ary:"إلا طيبنا اليوم مجموعين، شنو نديرو؟", it:"Se cuciniamo insieme oggi, cosa prepariamo?", es:"Si cocinamos juntos hoy, ¿qué preparamos?", pt:"Se cozinharmos em conjunto hoje, o que fazemos?", sq:"Nëse gatuajmë bashkë sot – çfarë të bëjmë?", bks:"Ako danas kuhamo zajedno – šta ćemo praviti?", pl:"Jeśli dzisiaj gotujemy razem – co robimy?", ta:"இன்று நாம் சேர்ந்து சமைத்தால் – என்ன செய்யலாம்?", ti:"ሎሚ ብሓባር እንተሰሪሕና – እንታይ ክንክሽን?", uk:"Якщо ми сьогодні готуємо разом — що приготуємо?", ru:"Если мы сегодня готовим вместе — что приготовим?" }, b:{ de:"Du machst den Salat, ich kümmere mich um die Gewürze.", tr:"Salatayı sen yap, baharatlar bende.", fr:"Tu fais la salade, je gère les épices.", en:"You make the salad, I'll handle the spices.", ku:"Tu salatayê çêke, baharat li ser min in.", ary:"نتا صاوب الشلاضة وأنا عليا العطرية.", it:"Tu fai l'insalata, io penso alle spezie.", es:"Tú haces la ensalada y yo me encargo de las especias.", pt:"Tu fazes a salada e eu trato das especiarias.", sq:"Ti bëj sallatën, unë merrem me erëzat.", bks:"Ti napravi salatu, ja ću se pobrinuti za začine.", pl:"Ty robisz sałatkę, a ja zajmę się przyprawami.", ta:"நீங்கள் சாலட் செய்யுங்கள், மசாலாக்களை நான் பார்த்துக் கொள்கிறேன்.", ti:"ንስኻ/ኺ ሰላጣ ግበር/ግበሪ፣ ኣነ ድማ ቀመማት ክሕዝ እየ።", uk:"Ти робиш салат, а я займуся спеціями.", ru:"Ты делаешь салат, а я займусь специями." } },
 // 6. Miteinander & Kultur-Codes (A1-B2+)
 { id:"g21", cat:"culture", lvl:"A1", topic:"Geste & Lächeln", phon_ku:"Bi-ke-nin di he-mu si-ma-nan de je-k e.", phon_ary:"Ed-dah-ka maf-hou-ma f-kull el-lu-ghat.", a:{ de:"Ein Lächeln versteht man in jeder Sprache.", tr:"Gülümseme her dilde anlaşılır.", fr:"Un sourire se comprend dans toutes les langues.", en:"A smile is understood in every language.", ku:"Bikenîn di hemû zimanan de yek e.", ary:"الضحكة مفهومة فكل اللغات.", it:"Un sorriso si capisce in tutte le lingue.", es:"Una sonrisa se entiende en cualquier idioma.", pt:"Um sorriso entende-se em qualquer língua.", sq:"Një buzëqeshje kuptohet në çdo gjuhë.", bks:"Osmijeh se razumije na svakom jeziku.", pl:"Uśmiech jest zrozumiały w każdym języku.", ta:"புன்னகை எல்லா மொழிகளிலும் புரியும்.", ti:"ፍሽኽታ ብዝኾነ ቋንቋ ይርዳእ እዩ።", uk:"Усмішку розуміють будь-якою мовою.", ru:"Улыбку понимают на любом языке." }, b:{ de:"Stimmt – das bricht sofort das Eis.", tr:"Doğru – hemen buzları eritiyor.", fr:"C'est vrai – ça brise tout de suite la glace.", en:"True – it breaks the ice right away.", ku:"Rast e – yekser qeşayê dişkîne.", ary:"بصح – كتذوب الثلج دغيا.", it:"Vero – rompe subito il ghiaccio.", es:"Es verdad, rompe el hielo al instante.", pt:"É verdade – quebra logo o gelo.", sq:"Vërtet – e thyen menjëherë akullin.", bks:"Tačno – to odmah probija led.", pl:"Racja – to od razu przełamuje lody.", ta:"சரிதான் – அது உடனடியாகத் தயக்கத்தை உடைத்துவிடும்.", ti:"ሓቂ እዩ – ብኡንብኡ ነቲ ዝሕታለ ይሰብሮ።", uk:"Точно — це одразу розтоплює лід.", ru:"Точно — это сразу растапливает лёд." } },
 { id:"g22", cat:"culture", lvl:"A2", topic:"Begrüßungsritual", phon_ku:"Hun li ma-le tschi-wa si-la-we di-din hew?", phon_ary:"Ki-fasch kat-sal-mu a-la baad-kom?", a:{ de:"Wie begrüßt ihr euch in der Familie?", tr:"Ailede birbirinizi nasıl selamlarsınız?", fr:"Comment vous saluez-vous en famille ?", en:"How do you greet each other in your family?", ku:"Hûn li malê çawa silavê didin hev?", ary:"كيفاش كتسلمو على بعضياتكم فالعائلة؟", it:"Come vi salutate in famiglia?", es:"¿Cómo os saludáis en vuestra familia?", pt:"Como se cumprimentam na vossa família?", sq:"Si përshëndeteni në familje?", bks:"Kako se pozdravljate u porodici?", pl:"Jak witacie się w rodzinie?", ta:"உங்கள் குடும்பத்தில் ஒருவரையொருவர் எப்படி வரவேற்றுக் கொள்வீர்கள்?", ti:"ኣብ ስድራቤትኩም ብኸመይ ሰላምታ ትለዋወጡ?", uk:"Як ви вітаєтеся в родині?", ru:"Как вы здороваетесь в семье?" }, b:{ de:"Mit Umarmung und drei Fragen nach dem Befinden.", tr:"Sarılarak ve üç kez hal hatır sorarak.", fr:"Avec une accolade et plein de nouvelles.", en:"With a hug and asking how everyone's doing.", ku:"Bi hembêzkirin û pirskirina hal û ehwal.", ary:"بالتعناق والسؤال على الصحة والدار.", it:"Con un abbraccio e tre domande su come stiamo.", es:"Con un abrazo y tres preguntas sobre cómo estamos.", pt:"Com um abraço e três perguntas sobre como estamos.", sq:"Me përqafim dhe tre pyetje se si jemi.", bks:"Zagrljajem i sa tri pitanja o tome kako smo.", pl:"Uściskiem i trzema pytaniami o samopoczucie.", ta:"அணைப்பும், நலம் விசாரிக்கும் மூன்று கேள்விகளும்.", ti:"ብሕቑፎን ብሰለስተ ናይ ጥዕና ሕቶታትን።", uk:"Обіймами та трьома запитаннями про те, як справи.", ru:"Объятиями и тремя вопросами о том, как дела." } },
 { id:"g23", cat:"culture", lvl:"B1", topic:"Missverständnisse", phon_ku:"Scha-schi-ti-jen si-ma-ni ge-lek ca-ran ke-ni-ne ne.", phon_ary:"El-agh-lat f-el-lu-gha mar-rat kat-dah-hak.", a:{ de:"Sprachfehler führen oft zu lustigen Momenten.", tr:"Dil hataları bazen çok komik anlar yaratır.", fr:"Les erreurs de langue créent souvent des fous rires.", en:"Language slip-ups often lead to funny moments.", ku:"Şaşitiyên zimanî gelek caran kenîne ne.", ary:"الأغلاط فاللغة مرات كتضحك بزاف.", it:"Gli errori di lingua portano spesso a momenti divertenti.", es:"Los errores de idioma suelen dar lugar a momentos divertidos.", pt:"Os erros de língua levam muitas vezes a momentos divertidos.", sq:"Gabimet gjuhësore shpesh sjellin momente qesharake.", bks:"Jezičke greške često dovode do smiješnih trenutaka.", pl:"Błędy językowe często prowadzą do zabawnych sytuacji.", ta:"மொழிப் பிழைகள் பெரும்பாலும் வேடிக்கையான தருணங்களுக்கு வழிவகுக்கும்.", ti:"ናይ ቋንቋ ጌጋታት መብዛሕትኡ ግዜ ናብ ዘስሕቑ ኣጋጣሚታት ይመርሑ።", uk:"Мовні помилки часто призводять до кумедних моментів.", ru:"Языковые ошибки часто приводят к забавным моментам." }, b:{ de:"Ja, dadurch merkt man sich das Wort für immer.", tr:"Evet, o kelimeyi bir daha asla unutmuyorsun.", fr:"Oui, on retient le mot pour toujours.", en:"Yes, you remember the word forever after that.", ku:"Belê, bi vî awayî peyv her dem tê bîra meriv.", ary:"إيه، هكاك كتبقى عاقل على الكلمة ديما.", it:"Sì, così la parola ti resta impressa per sempre.", es:"Sí, así te acuerdas de la palabra para siempre.", pt:"Sim, assim nunca mais te esqueces da palavra.", sq:"Po, kështu e mban mend fjalën përgjithmonë.", bks:"Da, tako se ta riječ zapamti zauvijek.", pl:"Tak, dzięki temu zapamiętuje się to słowo na zawsze.", ta:"ஆமாம், அதனால் அந்த வார்த்தை எப்போதும் நினைவில் நிற்கும்.", ti:"እወ፣ በዚ ምኽንያት ነታ ቃል ንሓዋሩ ትዝክራ/ትዝክርያ።", uk:"Так, завдяки цьому слово запам'ятовується назавжди.", ru:"Да, благодаря этому слово запоминается навсегда." } },
 { id:"g24", cat:"culture", lvl:"B2+", topic:"Direktheit & Höflichkeit", phon_ku:"Di tschan-da te de ken-gi na ras-te-rast e?", phon_ary:"Fou-qasch kay-kun la wa-dah f-ta-qaf-tek?", a:{ de:"Wann ist ein Nein in deiner Kultur direkt?", tr:"Senin kültüründe hayır ne zaman nettir?", fr:"Quand un non est-il direct chez toi ?", en:"When is a no direct in your culture?", ku:"Di çanda te de kengî 'na' rasterast e?", ary:"فوقاش كيكون 'لا' واضح فثقافتك؟", it:"Quando un no è diretto nella tua cultura?", es:"¿Cuándo es directo un «no» en tu cultura?", pt:"Quando é que um «não» é direto na tua cultura?", sq:"Kur është një «jo» e drejtpërdrejtë në kulturën tënde?", bks:"Kada je «ne» direktno u tvojoj kulturi?", pl:"Kiedy słowo «nie» jest w twojej kulturze bezpośrednie?", ta:"உங்கள் கலாச்சாரத்தில் 'இல்லை' என்பது எப்போது நேரடியாகச் சொல்லப்படும்?", ti:"ኣብ ባህልኻ/ኪ 'ኣይፋል' መዓስ እዩ ብቐጥታ ዝበሃል?", uk:"Коли «ні» у твоїй культурі звучить прямо?", ru:"Когда «нет» в твоей культуре звучит прямо?" }, b:{ de:"Wenn man klar ablehnt, statt auszuweichen.", tr:"Geçiştirmeden doğrudan reddedince.", fr:"Quand on refuse sans détour.", en:"When declining instead of hedging.", ku:"Dema bêyî xapandinê tê redkirin.", ary:"ملي كيتقال الرفض نيشان.", it:"Quando si rifiuta chiaramente invece di girarci intorno.", es:"Cuando se rechaza con claridad en lugar de dar rodeos.", pt:"Quando se recusa claramente em vez de fugir ao assunto.", sq:"Kur refuzon qartë në vend që të shmangesh.", bks:"Kada se jasno odbije umjesto da se izbjegava odgovor.", pl:"Kiedy wyraźnie się odmawia, zamiast unikać odpowiedzi.", ta:"தட்டிக்கழிப்பதற்குப் பதிலாகத் தெளிவாக மறுக்கும்போது.", ti:"ካብ ምህዳም ብንጹር ክትነጽግ ከለኻ/ከለኺ።", uk:"Коли чітко відмовляють, замість того щоб ухилятися.", ru:"Когда чётко отказывают, вместо того чтобы уклоняться." } }
 ];

 let gameIndex = 0;
 let gameSwapRoles = false;
 let gameHideAnswer = false;
 let game180Mode = false;

 function getFilteredGames() {
 const cat = document.getElementById("gameCatSelect")?.value || "all";
 const lvl = document.getElementById("gameLevelSelect")?.value || "all";
 const list = TANDEM_GAMES.filter((g) => (cat === "all" || g.cat === cat) && (lvl === "all" || g.lvl === lvl));
 return list.length ? list : TANDEM_GAMES;
 }

 function renderGameTurn() {
 const list = getFilteredGames();
 if (gameIndex >= list.length) gameIndex = 0;
 const item = list[gameIndex];
 const tgt = AppState.defaultTargetLang;
 const src = AppState.sourceLang;
 const first = gameSwapRoles ? item.b : item.a;
 const second = gameSwapRoles ? item.a : item.b;
 const phon = (!gameSwapRoles && item["phon_" + tgt]) ? ` · 🗣️ ${item["phon_" + tgt]}` : "";

 const stage = document.getElementById("gameStage");
 const partnerHalf = document.getElementById("gamePartnerHalf");
 const mainCard = document.getElementById("gameMainCard");
 const answerWrap = document.getElementById("gameAnswerWrap");
 const toggle180Btn = document.getElementById("gameToTandemBtn");

 document.getElementById("gameCounterBadge").textContent = `${gameIndex + 1} / ${list.length}`;

 if (toggle180Btn) {
 toggle180Btn.classList.toggle("active", game180Mode);
 toggle180Btn.setAttribute("aria-pressed", game180Mode ? "true" : "false");
 toggle180Btn.textContent = game180Mode ? t("btnExitGame180") : t("btnContinueTandem");
 }

 if (game180Mode) {
 stage?.classList.add("split-180");
 partnerHalf?.classList.remove("hidden");
 mainCard?.classList.add("game-half-me");
 answerWrap?.classList.add("hidden");

 document.getElementById("gamePartnerRoleBadge").textContent = `🔄 Gegenüber (180°) · ${LANG_META[tgt]?.name || tgt}`;
 document.getElementById("gamePartnerTopicTag").textContent = `${item.lvl} · ${item.topic}`;
 document.getElementById("gamePartnerMain").dir = LANG_META[tgt]?.dir || "ltr";
 document.getElementById("gamePartnerMain").textContent = second[tgt] || second.de;
 document.getElementById("gamePartnerSub").dir = LANG_META[src]?.dir || "ltr";
 document.getElementById("gamePartnerSub").textContent = second[src] || second.de;

 const GAME_CAT_KEYS = { meet: "gameCatMeet", daily: "gameCatDaily", work: "gameCatWork", health: "gameCatHealth", joy: "gameCatJoy", culture: "gameCatCulture" };
 const topicDisplay = (AppState.appLang === "de") ? item.topic : (t(GAME_CAT_KEYS[item.cat]) || item.topic);
 const srcNative = window.MERHABLAH_REGISTRY?.languages?.find((l) => l.code === src)?.native || LANG_META[src]?.name || src;
 const tgtNative = window.MERHABLAH_REGISTRY?.languages?.find((l) => l.code === tgt)?.native || LANG_META[tgt]?.name || tgt;
 document.getElementById("gameRoleBadge").textContent = `${t("badgeMe")} · ${srcNative}`;
 document.getElementById("gameTopicTag").textContent = `${item.lvl} · ${topicDisplay}`;
 document.getElementById("gamePromptMain").dir = LANG_META[src]?.dir || "ltr";
 document.getElementById("gamePromptMain").textContent = first[src] || first.de;
 document.getElementById("gamePromptSub").dir = LANG_META[tgt]?.dir || "ltr";
 document.getElementById("gamePromptSub").textContent = (first[tgt] || first.de) + phon;
 } else {
 stage?.classList.remove("split-180");
 partnerHalf?.classList.add("hidden");
 mainCard?.classList.remove("game-half-me");
 answerWrap?.classList.remove("hidden");

 const GAME_CAT_KEYS = { meet: "gameCatMeet", daily: "gameCatDaily", work: "gameCatWork", health: "gameCatHealth", joy: "gameCatJoy", culture: "gameCatCulture" };
 const topicDisplay = (AppState.appLang === "de") ? item.topic : (t(GAME_CAT_KEYS[item.cat]) || item.topic);
 const tgtNative = window.MERHABLAH_REGISTRY?.languages?.find((l) => l.code === tgt)?.native || LANG_META[tgt]?.name || tgt;
 document.getElementById("gameRoleBadge").textContent = `${gameSwapRoles ? "B" : "A"} · ${tgtNative}`;
 document.getElementById("gameTopicTag").textContent = `${item.lvl} · ${topicDisplay}`;
 document.getElementById("gamePromptMain").dir = LANG_META[tgt]?.dir || "ltr";
 document.getElementById("gamePromptMain").textContent = first[tgt] || first.de;
 document.getElementById("gamePromptSub").dir = LANG_META[src]?.dir || "ltr";
 document.getElementById("gamePromptSub").textContent = (first[src] || first.de) + phon;
 document.getElementById("gameAnswerMain").dir = LANG_META[src]?.dir || "ltr";
 document.getElementById("gameAnswerMain").textContent = second[src] || second.de;
 document.getElementById("gameAnswerSub").dir = LANG_META[tgt]?.dir || "ltr";
 document.getElementById("gameAnswerSub").textContent = second[tgt] || second.de;

 const ansBody = document.getElementById("gameAnswerBody");
 const toggleBtn = document.getElementById("gameToggleAnswerBtn");
 if (ansBody) ansBody.classList.toggle("hidden", gameHideAnswer);
 if (toggleBtn) toggleBtn.textContent = gameHideAnswer ? t("btnRevealAnswer") : t("btnHideAnswer");
 }
 }

 function bindGameEvents() {
 document.getElementById("gameLangSelect")?.addEventListener("change", (e) => {
 gameIndex = 0;
 AppState.set({ defaultTargetLang: e.target.value }, { origin: "gameLangSelect" });
 });
 ["gameCatSelect", "gameLevelSelect"].forEach((id) => {
 document.getElementById(id)?.addEventListener("change", () => { gameIndex = 0; renderGameTurn(); });
 });
 document.getElementById("gameSwapRolesBtn")?.addEventListener("click", () => {
 gameSwapRoles = !gameSwapRoles;
 renderGameTurn();
 });
 document.getElementById("gameToggleAnswerBtn")?.addEventListener("click", () => {
 gameHideAnswer = !gameHideAnswer;
 renderGameTurn();
 });
 document.getElementById("gameNextBtn")?.addEventListener("click", () => {
 const list = getFilteredGames();
 gameIndex = (gameIndex + 1) % list.length;
 renderGameTurn();
 });
 document.getElementById("gameStarBtn")?.addEventListener("click", () => {
 const list = getFilteredGames();
 const item = list[gameIndex % list.length];
 const tgt = AppState.defaultTargetLang;
 const src = AppState.sourceLang;
 addPairToDoomLearning({
 [tgt]: item.a[tgt] || item.a.de,
 [src]: item.a[src] || item.a.de,
 ...(item["phon_" + tgt] ? { ["phon_" + tgt]: item["phon_" + tgt] } : {})
 });
 showAppToast(t("statusAddedLearn"));
 });
 document.getElementById("gameToTandemBtn")?.addEventListener("click", () => {
 game180Mode = !game180Mode;
 renderGameTurn();
 });
 }



 let currentIcebreakerIdx = -1;
 let lastIcebreakerIdx = -1;

 function getIcebreakerPool(langCode) {
 const list = window.MERHABLAH_LANGS?.[langCode]?.icebreakers;
 if (Array.isArray(list) && list.length) return list;
 const fallback = window.MERHABLAH_LANGS?.de?.icebreakers;
 return Array.isArray(fallback) ? fallback : [];
 }

 function getIcebreakerByIndex(idx, langCode) {
 const pool = getIcebreakerPool(langCode);
 if (pool[idx]) return pool[idx];
 const dePool = getIcebreakerPool("de");
 return dePool[idx] || "";
 }

 function pickRandomIcebreakerIndex() {
 const len = getIcebreakerPool("de").length;
 if (!len) return 0;
 let idx = Math.floor(Math.random() * len);
 if (idx === lastIcebreakerIdx && len > 1) idx = (idx + 1) % len;
 lastIcebreakerIdx = idx;
 return idx;
 }

 function getRandomIcebreakerIndices(count = 5) {
 const len = getIcebreakerPool("de").length;
 const indices = Array.from({ length: len }, (_, i) => i);
 for (let i = indices.length - 1; i > 0; i--) {
 const j = Math.floor(Math.random() * (i + 1));
 [indices[i], indices[j]] = [indices[j], indices[i]];
 }
 return indices.slice(0, count);
 }

 function renderIcebreakerModalContent(idx) {
 const src = AppState.sourceLang;
 const tgt = AppState.defaultTargetLang;
 const qSrc = getIcebreakerByIndex(idx, src);
 const qTgt = getIcebreakerByIndex(idx, tgt);

 const srcTag = document.getElementById("icebreakerSrcLangTag");
 const tgtTag = document.getElementById("icebreakerTgtLangTag");
 const primEl = document.getElementById("icebreakerModalPrimary");
 const secEl = document.getElementById("icebreakerModalSecondary");

 if (srcTag) srcTag.textContent = LANG_META[src]?.name || src.toUpperCase();
 if (tgtTag) tgtTag.textContent = LANG_META[tgt]?.name || tgt.toUpperCase();
 if (primEl) {
 primEl.dir = LANG_META[src]?.dir || "ltr";
 primEl.textContent = qSrc;
 }
 if (secEl) {
 secEl.dir = LANG_META[tgt]?.dir || "ltr";
 secEl.textContent = qTgt;
 }
 }

 function triggerTandemIcebreaker() {
 const idx = pickRandomIcebreakerIndex();
 currentIcebreakerIdx = idx;
 renderIcebreakerModalContent(idx);
 document.getElementById("icebreakerModal")?.classList.remove("hidden");
 }

 function closeIcebreakerModal() {
 document.getElementById("icebreakerModal")?.classList.add("hidden");
 }

 function saveCurrentIcebreakerToLearn() {
 if (currentIcebreakerIdx < 0) return;
 const src = AppState.sourceLang;
 const tgt = AppState.defaultTargetLang;
 const qSrc = getIcebreakerByIndex(currentIcebreakerIdx, src);
 const qTgt = getIcebreakerByIndex(currentIcebreakerIdx, tgt);
 if (!qSrc || !qTgt) return;
 addPairToDoomLearning({ [src]: qSrc, [tgt]: qTgt });
 showAppToast(t("statusAddedLearn"));
 }


