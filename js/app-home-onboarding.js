// =========================================================================
// MERHABLAH v14.32 — js/app-home-onboarding.js
// 7-Schritte-Onboarding, Dashboard, WordSprint, Strukturierter Feedback-
// Fragebogen & App-Startsequenz
// =========================================================================

 // =========================================================================
 // V14.6 MODUL C: INTERAKTIVES PERSONALISIERTES ONBOARDING (6 SCHRITTE)
 // =========================================================================
 const ONB_HELLO_PHRASES = [
 { text: "Deine Sprache?", font: "f-serif", top: "7%", left: "6%", size: "1.9rem", dx: "12px", dur: "11s", delay: "0s", peak: "0.15" },
 { text: "Your language?", font: "f-light", top: "14%", left: "64%", size: "1.6rem", dx: "-10px",dur: "13s", delay: "-2s", peak: "0.13" },
 { text: "Ta langue ?", font: "f-serif", top: "24%", left: "12%", size: "1.5rem", dx: "8px", dur: "12s", delay: "-4s", peak: "0.12" },
 { text: "Dilin?", font: "f-bold", top: "29%", left: "74%", size: "2.1rem", dx: "-14px",dur: "10s", delay: "-1s", peak: "0.14" },
 { text: "Zimanê te?", font: "f-light", top: "41%", left: "4%", size: "1.45rem",dx: "10px", dur: "14s", delay: "-6s", peak: "0.12" },
 { text: "لغتك؟", font: "f-serif", top: "46%", left: "78%", size: "2.2rem", dx: "-12px",dur: "11s", delay: "-3s", peak: "0.16" },
 { text: "La tua lingua?", font: "f-serif", top: "58%", left: "7%", size: "1.55rem",dx: "12px", dur: "13s", delay: "-5s", peak: "0.12" },
 { text: "¿Tu idioma?", font: "f-bold", top: "64%", left: "68%", size: "1.65rem",dx: "-8px", dur: "12s", delay: "-7s", peak: "0.13" },
 { text: "Sua língua?", font: "f-light", top: "74%", left: "14%", size: "1.45rem",dx: "10px", dur: "14s", delay: "-2.5s",peak: "0.12" },
 { text: "Gjuha jote?", font: "f-mono", top: "79%", left: "62%", size: "1.3rem", dx: "-10px",dur: "13s", delay: "-8s", peak: "0.11" },
 { text: "Tvoj jezik?", font: "f-light", top: "86%", left: "8%", size: "1.5rem", dx: "10px", dur: "12s", delay: "-4.5s",peak: "0.12" },
 { text: "Twój język?", font: "f-serif", top: "90%", left: "58%", size: "1.55rem",dx: "-12px",dur: "11s", delay: "-6.5s",peak: "0.13" },
 { text: "உங்கள் மொழி?", font: "f-light", top: "18%", left: "38%", size: "1.25rem",dx: "8px", dur: "15s", delay: "-9s", peak: "0.11" },
 { text: "ቋንቋኻ?", font: "f-bold", top: "82%", left: "36%", size: "1.6rem", dx: "-8px", dur: "12s", delay: "-3.5s",peak: "0.13" },
 { text: "Твоя мова?", font: "f-serif", top: "5%", left: "44%", size: "1.45rem",dx: "10px", dur: "13s", delay: "-5.5s",peak: "0.12" },
 { text: "Твой язык?", font: "f-mono", top: "92%", left: "26%", size: "1.25rem",dx: "10px", dur: "14s", delay: "-1.5s",peak: "0.11" }
 ];

 const ONB_USE_CASES = [
 { id: "everyday", title: "Alltag & Schnellzugriff", shortDesc: "15 Situationen sofort parat", desc: "Alltagssituationen, Sofort-Sätze & Live-Übersetzer", action: "quick", color: "#ff6b4a", svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
 { id: "threads", title: "Dialog-Faden (Leitfäden)", shortDesc: "Sätze für Termine sammeln", desc: "Gespräche vorbereiten (Arzt, Amt, Einkauf) & groß im Rollrad zeigen", action: "threads", color: "#f59e0b", svg: '<path d="M4 7c3-3 6 3 9 0s5 3 7 0"/><path d="M4 13c3-3 6 3 9 0s5 3 7 0"/><path d="M4 19c3-3 6 3 9 0s5 3 7 0"/>' },
 { id: "tandem", title: "Gespräche zu zweit", shortDesc: "180° gegenüber am Tisch", desc: "180°-Tandem-Modus für entspannte Dialoge am Tisch", action: "tandem", color: "#2dd4bf", svg: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>' },
 { id: "group", title: "Gruppen & Meetings", shortDesc: "Live-Feed für alle", desc: "Simultane Textübersetzung im Live-Feed – eigene Geräte optional", action: "room", color: "#38bdf8", svg: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
 { id: "practice", title: "Sprachtandem & Üben", shortDesc: "Karten & Rollenspiele", desc: "Gesprächsübungen, Rollenspiele & Karteikarten", action: "learn", color: "#c084fc", svg: '<rect x="5" y="4" width="12" height="16" rx="2"/><path d="M9 2h8a2 2 0 0 1 2 2v12"/><path d="M8.5 10h5"/><path d="M8.5 14h3.5"/>' }
 ];

 const ONB_TOTAL_STEPS = 7;
 let onbSlideIdx = 0;
 let onbCycleTimer = null;
 let onbCyclePos = 0;
 let isOnbWheelUpdating = false;

 function createLanguageWheel(langList, selectedCode, onSelect) {
 const ITEM_H = 44;
 const wrap = document.createElement("div");
 wrap.className = "onb-wheel-wrap";

 const hl = document.createElement("div");
 hl.className = "onb-wheel-highlight";
 wrap.appendChild(hl);

 const scroller = document.createElement("div");
 scroller.className = "onb-wheel-scroller";
 scroller.setAttribute("role", "listbox");
 scroller.setAttribute("aria-label", "Sprachauswahl");
 wrap.appendChild(scroller);

 let currentCode = selectedCode;
 let settleTimer = null;

 const items = langList.map((l, idx) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "onb-wheel-item";
 btn.dataset.code = l.code;
 btn.dataset.idx = String(idx);
 btn.setAttribute("role", "option");
 btn.innerHTML = `<span>${escapeHtml(l.native)}</span><span class="wheel-code">${l.code.toUpperCase()}</span>`;
 btn.addEventListener("click", () => {
 scroller.scrollTo({ top: idx * ITEM_H, behavior: "smooth" });
 });
 scroller.appendChild(btn);
 return btn;
 });

 const updateVisuals = () => {
 const centerScroll = scroller.scrollTop;
 let closestIdx = 0;
 let minDist = Infinity;

 items.forEach((btn, idx) => {
 const distPx = Math.abs(idx * ITEM_H - centerScroll);
 const norm = Math.min(1, distPx / (ITEM_H * 2.2));
 const scale = 1.08 - norm * 0.28;
 const opacity = Math.max(0.22, 1 - norm * 0.78);
 btn.style.transform = `scale(${scale.toFixed(3)})`;
 btn.style.opacity = opacity.toFixed(2);
 if (distPx < minDist) {
 minDist = distPx;
 closestIdx = idx;
 }
 });

 items.forEach((btn, idx) => {
 const isCenter = idx === closestIdx;
 btn.classList.toggle("is-center", isCenter);
 btn.setAttribute("aria-selected", isCenter ? "true" : "false");
 });

 return langList[closestIdx]?.code || currentCode;
 };

 scroller.addEventListener("scroll", () => {
 const centeredCode = updateVisuals();
 clearTimeout(settleTimer);
 settleTimer = setTimeout(() => {
 if (centeredCode && centeredCode !== currentCode) {
 currentCode = centeredCode;
 onSelect(centeredCode);
 }
 }, 120);
 }, { passive: true });

 const initIdx = Math.max(0, langList.findIndex((l) => l.code === selectedCode));
 requestAnimationFrame(() => {
 scroller.scrollTop = initIdx * ITEM_H;
 updateVisuals();
 });

 return wrap;
 }

 function buildHelloBackdrop() {
 const box = document.getElementById("onbHelloBackdrop");
 if (!box || box.childElementCount > 0) return;
 ONB_HELLO_PHRASES.forEach((item) => {
 const span = document.createElement("span");
 span.className = `onb-hello-word ${item.font}`;
 span.textContent = item.text;
 span.style.top = item.top;
 span.style.left = item.left;
 span.style.fontSize = item.size;
 span.style.setProperty("--dx", item.dx);
 span.style.setProperty("--dur", item.dur);
 span.style.setProperty("--delay", item.delay);
 span.style.setProperty("--peak", item.peak);
 box.appendChild(span);
 });
 }

 function stopHelloCycle() {
 if (onbCycleTimer) {
 clearInterval(onbCycleTimer);
 onbCycleTimer = null;
 }
 }

 function startHelloCycle() {
 stopHelloCycle();
 const titleEl = document.getElementById("onbCycleTitle");
 if (!titleEl) return;
 onbCyclePos = 0;
 titleEl.textContent = ONB_HELLO_PHRASES[0].text;
 onbCycleTimer = setInterval(() => {
 const el = document.getElementById("onbCycleTitle");
 if (!el) { stopHelloCycle(); return; }
 el.classList.add("fading");
 setTimeout(() => {
 onbCyclePos = (onbCyclePos + 1) % ONB_HELLO_PHRASES.length;
 el.textContent = ONB_HELLO_PHRASES[onbCyclePos].text;
 el.classList.remove("fading");
 }, 300);
 }, 2400);
 }

 function renderOnboardingSlide() {
 const bodyEl = document.getElementById("onboardingSlideBody");
 const dotsEl = document.getElementById("onboardingDots");
 const prevBtn = document.getElementById("onbPrevBtn");
 const nextBtn = document.getElementById("onbNextBtn");
 const stepBadge = document.getElementById("onbStepBadge");
 const backdrop = document.getElementById("onbHelloBackdrop");
 if (!bodyEl) return;

 stopHelloCycle();
 buildHelloBackdrop();
 if (backdrop) backdrop.classList.toggle("active", onbSlideIdx === 0);
 if (stepBadge) stepBadge.textContent = `MerhaBlah · ${onbSlideIdx + 1} / ${ONB_TOTAL_STEPS}`;

 dotsEl.innerHTML = Array.from({ length: ONB_TOTAL_STEPS }, (_, i) =>
 `<span class="onb-dot ${i === onbSlideIdx ? "active" : ""}"></span>`
 ).join("");
 prevBtn.disabled = onbSlideIdx === 0;
 const isLastOnbStep = onbSlideIdx === ONB_TOTAL_STEPS - 1;
 nextBtn.classList.toggle("hidden", isLastOnbStep);
 nextBtn.textContent = isLastOnbStep ? "Los geht's" : t("gameNext");

 bodyEl.innerHTML = "";
 const langs = window.MERHABLAH_REGISTRY?.languages || VALID_LANGS.map((code) => ({
 code, native: LANG_META[code]?.name || code
 }));

 // SCHRITT 1: Muttersprache / App-Sprache (iPhone-Hello + Roll-Auswahl)
 if (onbSlideIdx === 0) {
 const h = document.createElement("h2");
 h.id = "onbCycleTitle";
 h.className = "onb-cycle-title";
 h.textContent = "Deine Sprache?";
 bodyEl.appendChild(h);

 const p = document.createElement("p");
 p.id = "onbNativeSub";
 p.className = "small";
 p.textContent = t("nativePrompt");
 bodyEl.appendChild(p);

 const wheel = createLanguageWheel(langs, AppState.appLang, (code) => {
 isOnbWheelUpdating = true;
 AppState.set({ appLang: code }, { origin: "onboarding", syncSourceWithApp: true, force: true });
 isOnbWheelUpdating = false;
 const sub = document.getElementById("onbNativeSub");
 if (sub) sub.textContent = t("nativePrompt");
 const nxt = document.getElementById("onbNextBtn");
 if (nxt) nxt.textContent = t("onbNext");
 const prv = document.getElementById("onbPrevBtn");
 if (prv) prv.textContent = t("onbPrev");
 const skp = document.getElementById("skipOnboardingBtn");
 if (skp) skp.textContent = t("onbSkip");
 });
 bodyEl.appendChild(wheel);
 startHelloCycle();
 return;
 }

  // SCHRITT 2: Name (optional)
  if (onbSlideIdx === 1) {
  bodyEl.innerHTML = `
  <h2 style="font-size:1.25rem;">${escapeHtml(t("onbNameTitle"))}</h2>
  <p class="small">${escapeHtml(t("onbNameDesc"))}</p>
  <input type="text" id="onbNameInput" placeholder="${escapeHtml(t("onbNamePh"))}" autocomplete="given-name" />
  `;
  const inp = document.getElementById("onbNameInput");
  if (inp) {
  inp.value = settings.userName || "";
  inp.addEventListener("input", (e) => {
  settings.userName = e.target.value.trim().slice(0, 40);
  persistSettings();
  });
  setTimeout(() => inp.focus(), 40);
  }
  return;
  }

  // SCHRITT 3: Bevorzugte Zielsprache (Roll-Auswahl über alle weiteren Sprachen)
  if (onbSlideIdx === 2) {
  const h = document.createElement("h2");
  h.style.fontSize = "1.22rem";
  h.textContent = t("labelDefaultTargetLang");
  bodyEl.appendChild(h);

  const p = document.createElement("p");
  p.className = "small";
  p.textContent = t("onbTargetDesc");
  bodyEl.appendChild(p);

  const targetLangs = langs.filter((l) => l.code !== AppState.appLang);
  const wheel = createLanguageWheel(targetLangs, AppState.defaultTargetLang, (code) => {
  isOnbWheelUpdating = true;
  AppState.set({ defaultTargetLang: code }, { origin: "onboardingTarget", force: true });
  isOnbWheelUpdating = false;
  });
  bodyEl.appendChild(wheel);
  return;
  }

  // SCHRITT 4: Darstellung (Dark / Light Mode)
  if (onbSlideIdx === 3) {
  bodyEl.innerHTML = `
  <h2 style="font-size:1.22rem;">${escapeHtml(t("onbThemeTitle"))}</h2>
  <p class="small">${escapeHtml(t("onbThemeDesc"))}</p>
  <div class="onb-theme-grid">
  <button type="button" class="onb-theme-card ${settings.theme !== "light" ? "selected" : ""}" id="onbThemeDarkBtn">
  <span class="onb-theme-swatch" style="background:linear-gradient(135deg,#0c1017,#1e2838);"></span>
  <span>${escapeHtml(t("onbThemeDark"))}</span>
  </button>
  <button type="button" class="onb-theme-card ${settings.theme === "light" ? "selected" : ""}" id="onbThemeLightBtn">
  <span class="onb-theme-swatch" style="background:linear-gradient(135deg,#f6f3ee,#ffffff);"></span>
  <span>${escapeHtml(t("onbThemeLight"))}</span>
  </button>
  </div>
  `;
  document.getElementById("onbThemeDarkBtn")?.addEventListener("click", () => {
  settings.theme = "dark";
  applyTheme("dark");
  persistSettings();
  renderOnboardingSlide();
  });
  document.getElementById("onbThemeLightBtn")?.addEventListener("click", () => {
  settings.theme = "light";
  applyTheme("light");
  persistSettings();
  renderOnboardingSlide();
  });
  return;
  }

  // SCHRITT 5: Haupt-Nutzungszwecke (alle Optionen frei wählbar)
  if (onbSlideIdx === 4) {
  const chosen = Array.isArray(settings.useCases) ? settings.useCases : [];
  const head = document.createElement("div");
  head.className = "row between";
  head.innerHTML = `<h2 style="font-size:1.2rem;">${escapeHtml(t("onbUseTitle"))}</h2><span class="badge">${chosen.length} / ${ONB_USE_CASES.length}</span>`;
  bodyEl.appendChild(head);

  const sub = document.createElement("p");
  sub.className = "small";
  sub.textContent = t("onbUseDesc");
  bodyEl.appendChild(sub);

  const list = document.createElement("div");
  list.className = "onb-usecase-list";
  ONB_USE_CASES.forEach((uc) => {
  const isSel = chosen.includes(uc.id);
  const ucTitle = t(`uc_${uc.id}_title`) || uc.title;
  const ucDesc = t(`uc_${uc.id}_desc`) || uc.desc;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "onb-usecase-btn" + (isSel ? " selected" : "");
  btn.innerHTML = `<span class="onb-usecase-text"><strong>${escapeHtml(ucTitle)}</strong><span>${escapeHtml(ucDesc)}</span></span><span class="onb-check-mark">${isSel ? "✓" : ""}</span>`;
  btn.addEventListener("click", () => {
  const cur = Array.isArray(settings.useCases) ? [...settings.useCases] : [];
  const idx = cur.indexOf(uc.id);
  if (idx >= 0) {
  cur.splice(idx, 1);
  } else {
  cur.push(uc.id);
  }
  settings.useCases = cur;
  persistSettings();
  renderOnboardingSlide();
  });
  list.appendChild(btn);
  });
  bodyEl.appendChild(list);
  return;
  }

  // SCHRITT 6: Kurze Start-Tipps & Audio-Test
  if (onbSlideIdx === 5) {
  bodyEl.innerHTML = `
  <h2 style="font-size:1.22rem;">${escapeHtml(t("onbReadyTitle"))}${settings.userName ? ", " + escapeHtml(settings.userName) : ""}!</h2>
  <div class="onb-feature-list">
  <div class="onb-feature-card accent">
  <strong style="font-size:0.88rem;">${escapeHtml(t("onbTip1Title"))}</strong>
  <span class="small">${escapeHtml(t("onbTip1Desc"))}</span>
  </div>
  <div class="onb-feature-card sky">
  <div class="row between" style="gap:8px;flex-wrap:wrap;">
  <strong style="font-size:0.88rem;">${escapeHtml(t("onbTip2Title"))}</strong>
  <button type="button" class="teal" id="onbTestAudioBtn" style="padding:4px 10px;font-size:0.76rem;">${escapeHtml(t("onbTestAudioBtn"))}</button>
  </div>
  <span class="small">${escapeHtml(t("onbTip2Desc"))}</span>
  </div>
  <div class="onb-feature-card teal">
  <strong style="font-size:0.88rem;">${escapeHtml(t("onbTip3Title"))}</strong>
  <span class="small">${escapeHtml(t("onbTip3Desc"))}</span>
  </div>
  </div>
  `;
  document.getElementById("onbTestAudioBtn")?.addEventListener("click", openAudioHelpModal);
  return;
  }

  // SCHRITT 7: Datenschutz & externe Dienste in Einfacher Sprache + direkte Wahl
  bodyEl.innerHTML = `
  <h2 style="font-size:1.2rem;">${escapeHtml(t("onbPrivTitle"))}</h2>
  <div class="onb-feature-list">
  <div class="onb-feature-card teal">
  <strong style="font-size:0.87rem;">${escapeHtml(t("onbPriv1Title"))}</strong>
  <span class="small">${escapeHtml(t("onbPriv1Desc"))}</span>
  </div>
  <div class="onb-feature-card privacy-warn">
  <strong style="font-size:0.87rem;">${escapeHtml(t("onbPriv2Title"))}</strong>
  <span class="small">${escapeHtml(t("onbPriv2Desc"))}</span>
  </div>
  <div class="onb-feature-card accent">
  <strong style="font-size:0.87rem;">${escapeHtml(t("onbPriv3Title"))}</strong>
  <span class="small">${escapeHtml(t("onbPriv3Desc"))}</span>
  </div>
  </div>
  <div class="onb-privacy-actions">
  <button type="button" class="primary onb-privacy-btn" id="onbAcceptOnlineBtn">
  <span>${escapeHtml(t("onbStartOnlineBtn"))}</span>
  <span class="sub">${escapeHtml(t("onbStartOnlineSub"))}</span>
  </button>
  <button type="button" class="onb-privacy-btn offline-opt" id="onbStartOfflineBtn">
  <span>${escapeHtml(t("onbStartOfflineBtn"))}</span>
  <span class="sub">${escapeHtml(t("onbStartOfflineSub"))}</span>
  </button>
  </div>
  `;
 document.getElementById("onbAcceptOnlineBtn")?.addEventListener("click", () => {
 settings.offlineOnlyMode = false;
 settings.privacyAcknowledged = true;
 persistSettings();
 applyPrivacyModeEffects();
 finishOnboarding();
 });
 document.getElementById("onbStartOfflineBtn")?.addEventListener("click", () => {
 settings.offlineOnlyMode = true;
 settings.privacyAcknowledged = true;
 persistSettings();
 applyPrivacyModeEffects();
 finishOnboarding();
 showAppToast("Offline-Modus aktiv – keine externen Dienste");
 });
 }

 function openOnboardingModal() {
 onbSlideIdx = 0;
 renderOnboardingSlide();
 document.getElementById("onboardingModal")?.classList.remove("hidden");
 }

 function finishOnboarding() {
 stopHelloCycle();
 try {
 localStorage.setItem(ONBOARDING_KEY, "true");
 localStorage.setItem(SEEN_NATIVE_KEY, "1");
 } catch (_) {}
 document.getElementById("onbHelloBackdrop")?.classList.remove("active");
 document.getElementById("onboardingModal")?.classList.add("hidden");
 if (settings.userName) {
 const rs = document.getElementById("roomSenderInput");
 if (rs && !rs.value.trim()) rs.value = settings.userName;
 }
 renderDashboard();
 }

 function initOnboarding() {
 let seen = false;
 try { seen = localStorage.getItem(ONBOARDING_KEY) === "true"; } catch (_) {}
 if (!seen) openOnboardingModal();

 document.getElementById("skipOnboardingBtn")?.addEventListener("click", finishOnboarding);
 document.getElementById("replayOnboardingBtn")?.addEventListener("click", () => {
 closeSettings(false);
 if (document.getElementById("settingsModal")?.classList.contains("hidden")) {
 openOnboardingModal();
 }
 });
 document.getElementById("onbPrevBtn")?.addEventListener("click", () => {
 if (onbSlideIdx > 0) { onbSlideIdx--; renderOnboardingSlide(); }
 });
 document.getElementById("onbNextBtn")?.addEventListener("click", () => {
 if (onbSlideIdx < ONB_TOTAL_STEPS - 1) { onbSlideIdx++; renderOnboardingSlide(); }
 else finishOnboarding();
 });

 const card = document.getElementById("onboardingCard");
 const onbModal = document.getElementById("onboardingModal");
 // Tastatur-Schutz nur bei echter Bildschirmtastatur / niedrigem Fenster (Desktop bleibt mittig!)
 const syncOnbKbState = () => {
 if (!onbModal || onbModal.classList.contains("hidden")) {
 onbModal?.classList.remove("is-input-focused");
 return;
 }
 const ae = document.activeElement;
 const isEditing = !!(ae && card?.contains(ae) && ae.matches("input, textarea"));
 const vv = window.visualViewport;
 const softKbOpen = !!(vv && vv.height < window.innerHeight * 0.82);
 const shortWin = window.innerHeight < 620;
 const touchSmall = window.matchMedia && window.matchMedia("(pointer: coarse)").matches && window.innerWidth <= 1024;
 const shouldLift = isEditing && (softKbOpen || shortWin || touchSmall);
 onbModal.classList.toggle("is-input-focused", shouldLift);
 if (shouldLift && ae) {
 setTimeout(() => {
 try { ae.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
 }, 140);
 }
 };
 card?.addEventListener("focusin", (e) => {
 if (e.target.matches("input, textarea")) setTimeout(syncOnbKbState, 60);
 });
 card?.addEventListener("focusout", () => setTimeout(syncOnbKbState, 120));
 if (window.visualViewport) window.visualViewport.addEventListener("resize", syncOnbKbState);
 window.addEventListener("resize", syncOnbKbState);
 let startX = null;
 card?.addEventListener("touchstart", (e) => {
 if (e.target.closest("input, textarea, .onb-lang-grid, .onb-wheel-wrap")) { startX = null; return; }
 startX = e.changedTouches[0]?.clientX ?? null;
 }, { passive: true });
 card?.addEventListener("touchend", (e) => {
 if (startX === null) return;
 const dx = (e.changedTouches[0]?.clientX ?? startX) - startX;
 startX = null;
 if (dx < -55 && onbSlideIdx < ONB_TOTAL_STEPS - 1) { onbSlideIdx++; renderOnboardingSlide(); }
 else if (dx > 55 && onbSlideIdx > 0) { onbSlideIdx--; renderOnboardingSlide(); }
 }, { passive: true });
 }


 // =========================================================================
 // V14.6 MODUL E: LUFTIGES RESPONSIVES DASHBOARD, KOMBI-ÜBERSETZER,
 // SVG-FORTSCHRITT, SATZ DES TAGES & WORT-SPRINT
 // =========================================================================
 const HISTORY_KEY = "merhablah_v14_history";
 const ACTIVITY_KEY = "merhablah_v14_activity";
 const SPRINT_BEST_KEY = "merhablah_v14_sprint_best";

 let dashLastQuickPair = null;
 let dashDailyPair = null;
 let sprintStreak = 0;
 let sprintBest = 0;
 let sprintLocked = false;

 function getTodayDateKey() {
 const d = new Date();
 return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
 }

 function getDailyActivity() {
 try { return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "{}"); } catch (_) { return {}; }
 }

 function recordDailyActivity() {
 const act = getDailyActivity();
 const k = getTodayDateKey();
 act[k] = (act[k] || 0) + 1;
 // Keep last 30 days
 const keys = Object.keys(act).sort();
 while (keys.length > 30) {
 delete act[keys.shift()];
 }
 try { localStorage.setItem(ACTIVITY_KEY, JSON.stringify(act)); } catch (_) {}
 }

 function getTranslationHistory() {
 try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch (_) { return []; }
 }

 function recordTranslationHistory(srcText, tgtText, srcLang, tgtLang, mode = "translate") {
 if (!srcText || !tgtText) return;
 const list = getTranslationHistory().filter(
 (h) => !(h.srcText === srcText && h.srcLang === srcLang && h.tgtLang === tgtLang)
 );
 list.unshift({
 id: "h_" + Date.now(),
 srcText: srcText.slice(0, 260),
 tgtText: tgtText.slice(0, 260),
 srcLang,
 tgtLang,
 mode,
 ts: Date.now()
 });
 try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 80))); } catch (_) {}
 recordDailyActivity();
 if (document.getElementById("view-home")?.classList.contains("active")) {
 renderDashboard();
 }
 }

 function openInTranslatorFromDashboard(srcText, tgtText, srcLang, tgtLang) {
 if (srcLang && tgtLang && AppState.isValidLang(srcLang) && AppState.isValidLang(tgtLang) && srcLang !== tgtLang) {
 AppState.set({ sourceLang: srcLang, defaultTargetLang: tgtLang }, { origin: "dashboard" });
 }
 switchTab("translate");
 const inp = document.getElementById("inputText");
 const out = document.getElementById("outputText");
 if (inp) inp.value = srcText || "";
 if (out && tgtText) {
 lastTranslation = tgtText;
 out.dir = LANG_META[AppState.defaultTargetLang]?.dir || "ltr";
 out.textContent = tgtText;
 document.getElementById("sourceBadge").textContent = "Dashboard";
 } else if (srcText) {
 handleTranslate();
 }
 }

 function syncDashQuickLangSelect() {
 const sel = document.getElementById("dashQuickTgtSelect");
 if (!sel) return;
 if (sel.options.length !== VALID_LANGS.length) {
 sel.innerHTML = "";
 VALID_LANGS.forEach((code) => {
 const opt = document.createElement("option");
 opt.value = code;
 opt.textContent = code.toUpperCase();
 opt.title = LANG_META[code]?.name || code;
 sel.appendChild(opt);
 });
 }
 if (sel.value !== AppState.defaultTargetLang) {
 sel.value = AppState.defaultTargetLang;
 }
 }

 async function runDashQuickTranslate() {
 const inp = document.getElementById("dashQuickInput");
 const row = document.getElementById("dashQuickResultRow");
 const outEl = document.getElementById("dashQuickOutput");
 const sel = document.getElementById("dashQuickTgtSelect");
 const goBtn = document.getElementById("dashQuickGoBtn");
 if (!inp || !row || !outEl) return;

 const txt = inp.value.trim();
 if (!txt) {
 row.classList.add("hidden");
 dashLastQuickPair = null;
 return;
 }
 const src = AppState.sourceLang;
 const tgt = sel?.value || AppState.defaultTargetLang;

 row.classList.remove("hidden");
 outEl.textContent = t("statusTranslating");
 const phonEl = document.getElementById("dashQuickPhon");
 if (phonEl) { phonEl.textContent = ""; phonEl.classList.add("hidden"); }
 if (goBtn) goBtn.disabled = true;

 try {
 const res = await translateCore(txt, src, tgt, false);
 outEl.dir = LANG_META[tgt]?.dir || "ltr";
 outEl.textContent = res.text;
 if (phonEl && res.phon) {
 phonEl.textContent = "🗣️ " + res.phon;
 phonEl.classList.remove("hidden");
 }
 dashLastQuickPair = { src, tgt, srcText: txt, tgtText: res.text };
 recordTranslationHistory(txt, res.text, src, tgt, "dashboard");
 } catch (err) {
 outEl.textContent = `⚠️ ${err.message}`;
 dashLastQuickPair = null;
 } finally {
 if (goBtn) goBtn.disabled = false;
 }
 }

 const DASH_COMPLIMENTS = [
 "Schön, dass du heute hier bist.",
 "Deine Neugier auf Sprachen ist richtig stark.",
 "Mit dir werden Gespräche lebendiger.",
 "Du baust Brücken, wo andere schweigen.",
 "Jedes neue Wort öffnet eine kleine Tür – und du gehst durch.",
 "Deine Offenheit macht Begegnungen leicht.",
 "Du hörst wirklich zu – das spürt man.",
 "Mutig, einfach drauflos zu reden.",
 "Deine Energie tut jedem Gespräch gut.",
 "Du machst Mehrsprachigkeit ganz selbstverständlich.",
 "Schön, wie gelassen du an Neues herangehst.",
 "Du bringst Wärme in jeden Austausch.",
 "Kleine Schritte, große Wirkung – du bleibst dran.",
 "Deine Art zu fragen zeigt echtes Interesse.",
 "Du hast ein feines Gespür für Zwischentöne.",
 "Mit dir fühlt man sich schnell willkommen.",
 "Du lässt dich von Sprachgrenzen nicht bremsen.",
 "Heute ist ein guter Tag für ein neues Wort.",
 "Deine Geduld im Gespräch ist Gold wert.",
 "Du machst es deinem Gegenüber leicht, sich zu öffnen.",
 "Toll, wie du dir Zeit für echte Verständigung nimmst.",
 "Ein Lächeln und ein paar Worte – du kannst beides.",
 "Deine Neugier steckt an.",
 "Du wächst mit jedem Gespräch ein Stück weiter.",
 "Schön, dass du auf Augenhöhe kommunizierst.",
 "Du findest immer einen Weg, verstanden zu werden.",
 "Deine Lernfreude macht einfach Spaß.",
 "Du bringst Menschen zusammen.",
 "Fehler sind nur Abkürzungen zum Ziel – weiter so.",
 "Du hast heute schon das Wichtigste getan: angefangen.",
 "Deine Aufmerksamkeit macht den Unterschied.",
 "Mit dir wird selbst Smalltalk interessant.",
 "Du bleibst neugierig, statt zu urteilen – stark.",
 "Dein Tempo ist genau richtig.",
 "Du machst den Alltag ein Stück verbindender.",
 "Deine Freundlichkeit versteht man in jeder Sprache.",
 "Schön, wie mutig du neue Ausdrücke ausprobierst.",
 "Du gibst anderen Raum zum Sprechen.",
 "Deine Mischung aus Humor und Respekt wirkt.",
 "Du schaffst entspannte Momente, auch wenn Worte fehlen.",
 "Jede Sprache klingt besser, wenn man sie mit Freude lernt.",
 "Du nimmst dir die Freiheit, Neues zu entdecken.",
 "Deine Präsenz macht Gespräche angenehm.",
 "Du denkst weiter als bis zur nächsten Sprachgrenze.",
 "Stark, wie du dranbleibst – ganz ohne Druck.",
 "Du hast ein gutes Ohr für neue Klänge.",
 "Deine Fragen öffnen spannende Perspektiven.",
 "Mit dir fühlt sich Austausch ehrlich an.",
 "Du machst aus Fremdem ganz nebenbei Vertrautes.",
 "Dein Blick für Details fällt positiv auf.",
 "Schön, dass du dir selbst Zeit zum Lernen gibst.",
 "Du zeigst, dass Verständigung keine Perfektion braucht.",
 "Deine Offenheit schafft Vertrauen.",
 "Ein kurzer Satz von dir kann jemandem den Tag retten.",
 "Du bleibst ruhig, auch wenn es mal holpert.",
 "Deine Kreativität beim Erklären ist beeindruckend.",
 "Du nimmst Begegnungen ernst – das merkt man.",
 "Schön, dass du andere Sprachen wertschätzt.",
 "Du machst den ersten Schritt – das ist oft der schwerste.",
 "Dein Interesse an anderen Lebenswelten bereichert dich.",
 "Du bringst Klarheit in komplizierte Momente.",
 "Mit dir lernt es sich entspannt.",
 "Du strahlst Ruhe aus, wenn andere hektisch werden.",
 "Deine Wortwahl hat oft genau den richtigen Ton.",
 "Du zeigst echte Wertschätzung im Kleinen.",
 "Toll, wie du Alltag und Lernen verbindest.",
 "Du bist heute genau am richtigen Ort.",
 "Deine Ausdauer zahlt sich leise aus.",
 "Du traust dich, nachzufragen – das ist echte Stärke.",
 "Schön, wie du Vielfalt ganz natürlich lebst.",
 "Du hörst zwischen den Zeilen mit.",
 "Deine gute Laune findet ihren Weg durch jede Sprache.",
 "Du machst aus Missverständnissen charmante Momente.",
 "Dein Mut zum Ausprobieren inspiriert.",
 "Du hältst Gespräche freundlich am Laufen.",
 "Deine Art verbindet statt zu trennen.",
 "Du lernst nicht für Noten, sondern für echte Menschen.",
 "Schön, dass du heute wieder ein Stück weiterkommst.",
 "Deine Neugier hält den Kopf wach.",
 "Du begegnest Menschen mit echtem Respekt.",
 "Ein paar klare Worte – du bringst es auf den Punkt.",
 "Deine Gelassenheit macht Mut.",
 "Du entdeckst in jeder Sprache etwas Schönes.",
 "Schön, wie aufmerksam du unterwegs bist.",
 "Du machst Kommunikation menschlicher.",
 "Deine Hilfsbereitschaft fällt auf.",
 "Du lässt dir den Spaß am Lernen nicht nehmen.",
 "Jedes Gespräch mit dir hinterlässt ein gutes Gefühl.",
 "Du nimmst dir Zeit für das, was zählt.",
 "Deine Offenheit ist ein Geschenk für dein Umfeld.",
 "Du gehst deinen eigenen, stimmigen Weg.",
 "Schön, wie leicht du ins Gespräch findest.",
 "Du siehst Menschen, nicht nur Sprachen.",
 "Dein Engagement im Alltag macht einen Unterschied.",
 "Du bleibst echt – in jeder Sprache.",
 "Deine Neugier macht den Tag bunter.",
 "Du schaffst Verbindung ohne große Gesten.",
 "Schön, dass du da bist – leg einfach los.",
 "Deine Stimme zählt, egal in welcher Sprache.",
 "Auf gute Gespräche heute!"
 ];

 let dashComplimentDismissed = false;
 let dashComplimentIdx = Math.floor(Math.random() * DASH_COMPLIMENTS.length);
 const dashComplimentTypoClass = ["typo-editorial", "typo-modern", "typo-display"][dashComplimentIdx % 3];
 const dashComplimentTransCache = new Map();
 let dashComplimentTypeTimer = null;
 let dashLastTypedSignature = "";
 let dashDailyRandomIdx = null;

 function typeDashComplimentText(fullText, dir) {
 const txtEl = document.getElementById("dashComplimentText");
 const typedEl = document.getElementById("dashComplimentTyped");
 const caretEl = document.getElementById("dashComplimentCaret");
 if (!txtEl || !typedEl) return;

 txtEl.dir = dir || "ltr";
 txtEl.classList.remove("typo-editorial", "typo-modern", "typo-display");
 txtEl.classList.add(dashComplimentTypoClass);

 const sig = `${dir}|${fullText}`;
 if (sig === dashLastTypedSignature) return;
 dashLastTypedSignature = sig;

 if (dashComplimentTypeTimer) {
 clearInterval(dashComplimentTypeTimer);
 dashComplimentTypeTimer = null;
 }

 const reduceMotion = typeof window.isLiteModeActive === "function"
 ? window.isLiteModeActive()
 : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
 if (reduceMotion) {
 typedEl.textContent = fullText;
 caretEl?.classList.add("done");
 return;
 }

 const chars = Array.from(fullText);
 let pos = 0;
 typedEl.textContent = "";
 caretEl?.classList.remove("done");

 dashComplimentTypeTimer = setInterval(() => {
 pos++;
 typedEl.textContent = chars.slice(0, pos).join("");
 if (pos >= chars.length) {
 clearInterval(dashComplimentTypeTimer);
 dashComplimentTypeTimer = null;
 setTimeout(() => caretEl?.classList.add("done"), 1400);
 }
 }, 30);
 }

 function renderDashCompliment() {
 // Während das Intro-Onboarding offen ist, Hintergrund-Begrüßung ruhig eingefroren lassen (keine Ablenkung beim Sprachen-Durchscrollen)
 const onbOpen = !document.getElementById("onboardingModal")?.classList.contains("hidden");
 if (onbOpen) return;
 const banner = document.getElementById("dashComplimentBanner");
 const kickerEl = document.getElementById("dashComplimentKicker");
 if (!banner) return;

 if (dashComplimentDismissed) {
 banner.classList.add("hidden");
 return;
 }
 banner.classList.remove("hidden");

 if (kickerEl) {
 if (settings.userName) {
 kickerEl.textContent = `Hallo, ${settings.userName}`;
 kickerEl.classList.remove("hidden");
 } else {
 kickerEl.classList.add("hidden");
 }
 }

 const SHORT_DASH_COMPLIMENTS = [
 "Hallo!",
 "Schön, hier!",
 "Los geht’s!",
 "Stark heute.",
 "Red drauf los!",
 "Gut gemacht.",
 "Brücken bauen."
 ];
 const baseDe = (window.innerWidth < 520)
 ? SHORT_DASH_COMPLIMENTS[dashComplimentIdx % SHORT_DASH_COMPLIMENTS.length]
 : DASH_COMPLIMENTS[dashComplimentIdx % DASH_COMPLIMENTS.length];
 const uiLang = AppState.appLang;

 if (uiLang === "de") {
 typeDashComplimentText(baseDe, "ltr");
 return;
 }

 const cacheKey = `${uiLang}|${dashComplimentIdx}`;
 if (dashComplimentTransCache.has(cacheKey)) {
 typeDashComplimentText(dashComplimentTransCache.get(cacheKey), LANG_META[uiLang]?.dir || "ltr");
 return;
 }

 typeDashComplimentText(baseDe, "ltr");
 translateCore(baseDe, "de", uiLang, false)
 .then((res) => {
 if (res?.text) {
 dashComplimentTransCache.set(cacheKey, res.text);
 if (!dashComplimentDismissed && AppState.appLang === uiLang) {
 typeDashComplimentText(res.text, LANG_META[uiLang]?.dir || "ltr");
 }
 }
 })
 .catch(() => {});
 }

 function renderDailyPhrase(forceRandom = false) {
 const src = AppState.sourceLang;
 const tgt = AppState.defaultTargetLang;
 const srcEl = document.getElementById("dashDailySource");
 const tgtEl = document.getElementById("dashDailyTarget");
 if (!srcEl || !tgtEl) return;

 const pool = getAllPhrases().filter((p) => p[src] && p[tgt]);
 if (!pool.length) {
 tgtEl.textContent = "–";
 srcEl.textContent = "";
 dashDailyPair = null;
 return;
 }

 let idx;
 if (forceRandom) {
 idx = Math.floor(Math.random() * pool.length);
 if (pool.length > 1 && idx === dashDailyRandomIdx) {
 idx = (idx + 1) % pool.length;
 }
 dashDailyRandomIdx = idx;
 } else if (dashDailyRandomIdx !== null) {
 idx = dashDailyRandomIdx % pool.length;
 } else {
 idx = Math.floor(Date.now() / 86400000) % pool.length;
 }

 const item = pool[idx];
 dashDailyPair = { src, tgt, srcText: item[src], tgtText: item[tgt] };
 tgtEl.dir = LANG_META[tgt]?.dir || "ltr";
 tgtEl.textContent = item[tgt];
 srcEl.dir = LANG_META[src]?.dir || "ltr";
 srcEl.textContent = item[src];
 }

 const SPRINT_ROUND_LEN = 10;
 let sprintStep = 0;
 let sprintCorrectCount = 0;

 function launchSprintConfetti() {
 if (typeof window.isLiteModeActive === "function" ? window.isLiteModeActive() : (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
 const originEl = document.getElementById("dashSprintBlock");
 const rect = originEl ? originEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
 const ox = rect.left + rect.width / 2;
 const oy = rect.top + rect.height / 2;
 const colors = ["#2dd4bf", "#38bdf8", "#f59e0b", "#fb7185", "#a855f7", "#34d399"];
 for (let i = 0; i < 48; i++) {
 const p = document.createElement("span");
 p.className = "confetti-particle";
 p.style.left = ox + "px";
 p.style.top = oy + "px";
 p.style.background = colors[i % colors.length];
 document.body.appendChild(p);
 const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.3;
 const dist = 120 + Math.random() * 240;
 const tx = Math.cos(angle) * dist;
 const ty = Math.sin(angle) * dist - 60;
 const rot = (Math.random() - 0.5) * 720;
 const anim = p.animate([
 { transform: "translate3d(0,0,0) rotate(0deg) scale(1)", opacity: 1 },
 { transform: `translate3d(${tx}px, ${ty + 180}px, 0) rotate(${rot}deg) scale(0.4)`, opacity: 0 }
 ], {
 duration: 1100 + Math.random() * 450,
 easing: "cubic-bezier(0.22, 1, 0.36, 1)"
 });
 anim.onfinish = () => p.remove();
 }
 }

 function updateSprintProgressUI() {
 const fill = document.getElementById("dashSprintProgressFill");
 const f5 = document.getElementById("sprintFlag5");
 const f10 = document.getElementById("sprintFlag10");
 const mascot = document.getElementById("dashSprintMascot");
 const pct = Math.min(100, Math.round((sprintStep / SPRINT_ROUND_LEN) * 100));
 if (fill) fill.style.width = `${pct}%`;
 if (f5) f5.classList.toggle("is-reached", sprintStep >= 5);
 if (f10) f10.classList.toggle("is-reached", sprintStep >= 10);
 if (mascot && (sprintStep === 5 || sprintStep === 10)) {
 mascot.classList.remove("is-cheering");
 void mascot.offsetWidth;
 mascot.classList.add("is-cheering");
 }
 }

 function renderSprintQuestion() {
 const src = AppState.sourceLang;
 const tgt = AppState.defaultTargetLang;
 const qEl = document.getElementById("dashSprintQuestion");
 const optBox = document.getElementById("dashSprintOptions");
 const scoreEl = document.getElementById("dashSprintScore");
 if (!qEl || !optBox) return;

 sprintLocked = false;
 updateSprintProgressUI();
 if (scoreEl) scoreEl.textContent = `${t("sprintRound")}: ${sprintStep}/${SPRINT_ROUND_LEN} · ${t("sprintBest")}: ${sprintBest}`;

 if (sprintStep >= SPRINT_ROUND_LEN) {
 qEl.dir = "ltr";
 qEl.textContent = t("sprintDoneFmt").replace("{ok}", sprintCorrectCount).replace("{tot}", SPRINT_ROUND_LEN);
 optBox.innerHTML = "";
 const againBtn = document.createElement("button");
 againBtn.type = "button";
 againBtn.className = "teal";
 againBtn.style.cssText = "padding:8px 14px;font-weight:800;";
 againBtn.textContent = "Nochmal sprinten";
 againBtn.addEventListener("click", () => {
 sprintStep = 0;
 sprintCorrectCount = 0;
 sprintStreak = 0;
 renderSprintQuestion();
 });
 optBox.appendChild(againBtn);
 launchSprintConfetti();
 return;
 }

 const pool = getAllPhrases().filter((p) => p[src] && p[tgt]);
 if (pool.length < 3) {
 qEl.textContent = t("sprintTooFew");
 optBox.innerHTML = "";
 return;
 }

 const shuffled = [...pool].sort(() => Math.random() - 0.5);
 const correct = shuffled[0];
 const choices = [correct, shuffled[1], shuffled[2]].sort(() => Math.random() - 0.5);

 qEl.dir = LANG_META[tgt]?.dir || "ltr";
 qEl.textContent = correct[tgt];
 optBox.innerHTML = "";

 choices.forEach((choice) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "dash-sprint-opt";
 btn.dir = LANG_META[src]?.dir || "ltr";
 btn.textContent = choice[src];
 btn.addEventListener("click", () => {
 if (sprintLocked) return;
 sprintLocked = true;
 recordDailyActivity();
 sprintStep++; // Fortschritt läuft bei JEDER Karte weiter (auch bei Fehlern)
 const isOk = choice.id === correct.id;
 if (isOk) {
 btn.classList.add("correct");
 sprintCorrectCount++;
 sprintStreak++;
 if (sprintStreak > sprintBest) {
 sprintBest = sprintStreak;
 try { localStorage.setItem(SPRINT_BEST_KEY, String(sprintBest)); } catch (_) {}
 }
 } else {
 btn.classList.add("wrong");
 sprintStreak = 0;
 Array.from(optBox.children).forEach((b, i) => {
 if (choices[i].id === correct.id) b.classList.add("correct");
 });
 }
 updateSprintProgressUI();
 if (scoreEl) scoreEl.textContent = `${t("sprintRound")}: ${sprintStep}/${SPRINT_ROUND_LEN} · ${t("sprintBest")}: ${sprintBest}`;
 setTimeout(() => renderSprintQuestion(), isOk ? 620 : 1050);
 });
 optBox.appendChild(btn);
 });
 }

 function renderDashboard() {
 syncDashQuickLangSelect();

 // Freundliche Begrüßung mit Kompliment
 renderDashCompliment();

 // Personalisierte Schnellstart-Karten (farbig + leicht überstehendes Hintergrund-Icon)
 const qsGrid = document.getElementById("dashQuickStartGrid");
 if (qsGrid) {
 const chosenIds = Array.isArray(settings.useCases) && settings.useCases.length
 ? settings.useCases
 : ["everyday", "tandem"];
 const cards = ONB_USE_CASES.filter((u) => chosenIds.includes(u.id));
 qsGrid.innerHTML = "";
 cards.forEach((uc, idx) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "dash-qs-card";
 btn.style.setProperty("--qs-c", uc.color || "#2dd4bf");
 btn.innerHTML = `<strong>${escapeHtml(t(`uc_${uc.id}_title`) || uc.title)}</strong><span class="qs-sub">${escapeHtml(t(`uc_${uc.id}_short`) || uc.shortDesc || uc.desc)}</span><span class="dash-qs-bg-ico" aria-hidden="true" style="animation-delay:${-idx * 1.6}s;"><svg viewBox="0 0 24 24">${uc.svg || ""}</svg></span>`;
 btn.addEventListener("click", () => {
 if (uc.action === "quick") {
 resetToDialogCategories();
 openDialogGraphOverlay();
 } else {
 switchTab(uc.action);
 }
 });
 qsGrid.appendChild(btn);
 });
 }

 // Fortschritts-Ring & Mobile 1-Zeilen-Balken
 const tgt = AppState.defaultTargetLang;
 const ui = AppState.appLang;
 const learnSt = getLearnStatus();
 const allDeck = getAllPhrases().filter((p) => p[tgt] && p[ui]);
 const knownInLang = allDeck.filter((p) => learnSt[p.id] === "known").length;
 const totalInLang = allDeck.length;
 const pct = totalInLang ? Math.round((knownInLang / totalInLang) * 100) : 0;

 const mTxt = document.getElementById("dashMobileProgressText");
 const mFill = document.getElementById("dashMobileProgressFill");
 if (mTxt) mTxt.textContent = t("dashKnownShortFmt").replace("{k}", knownInLang).replace("{t}", totalInLang);
 if (mFill) mFill.style.width = `${pct}%`;

 const ringEl = document.getElementById("dashRingCircle");
 const ringPctEl = document.getElementById("dashRingPct");
 const knownHead = document.getElementById("dashKnownHeadline");
 const langTag = document.getElementById("dashProgressLangTag");
 if (ringEl) {
 const circ = 201.06;
 ringEl.style.strokeDashoffset = String((circ * (1 - pct / 100)).toFixed(2));
 }
 if (ringPctEl) ringPctEl.textContent = `${pct}%`;
 if (knownHead) knownHead.textContent = t("dashKnownLongFmt").replace("{k}", knownInLang).replace("{t}", totalInLang);
 if (langTag) langTag.textContent = window.MERHABLAH_REGISTRY?.languages?.find((l) => l.code === tgt)?.native || LANG_META[tgt]?.name || tgt;

 // 7-Tage-Aktivitätsbalken (SVG/CSS, ohne Straf-Streak)
 const sparkEl = document.getElementById("dashSparkBars");
 const weekTotalEl = document.getElementById("dashWeekTotal");
 if (sparkEl) {
 const act = getDailyActivity();
 const dayNames = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
 const localeTag = (window.MERHABLAH_REGISTRY?.languages?.find((l) => l.code === ui)?.speech) || ui || "de";
 const days = [];
 let maxVal = 1;
 let sumWeek = 0;
 for (let i = 6; i >= 0; i--) {
 const d = new Date(Date.now() - i * 86400000);
 const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
 const val = Number(act[key]) || 0;
 if (val > maxVal) maxVal = val;
 sumWeek += val;
 let lbl = dayNames[d.getDay()];
 try { lbl = new Intl.DateTimeFormat(localeTag, { weekday: "short" }).format(d).replace(/\.$/, ""); } catch (_) {}
 days.push({ label: lbl, val });
 }
 sparkEl.innerHTML = "";
 days.forEach((day) => {
 const col = document.createElement("div");
 col.className = "dash-spark-col";
 const hPct = day.val ? Math.max(16, Math.round((day.val / maxVal) * 100)) : 10;
 col.innerHTML = `<div class="dash-spark-bar ${day.val ? "" : "empty"}" style="height:${hPct}%;" title="${day.label}: ${day.val}"></div><span class="dash-spark-lbl">${day.label}</span>`;
 sparkEl.appendChild(col);
 });
 if (weekTotalEl) weekTotalEl.textContent = t("dashActionsFmt").replace("{n}", sumWeek);
 }

 // 4 klare lokale Kennzahlen statt schwer lesbarem Sprachen-Mix
 const history = getTranslationHistory();
 const langSet = new Set(history.map((h) => h.tgtLang).filter(Boolean));
 if (AppState.defaultTargetLang) langSet.add(AppState.defaultTargetLang);
 let customNodeCnt = 0;
 try {
 const cnMap = JSON.parse(localStorage.getItem("merhablah_v14_custom_dialog_nodes") || "{}");
 Object.values(cnMap).forEach((arr) => { if (Array.isArray(arr)) customNodeCnt += arr.length; });
 } catch (_) {}
 const ownCnt = customNodeCnt + (typeof getCustomPhrases === "function" ? getCustomPhrases().length : 0);
 let threadCnt = 0;
 try {
 const thRaw = JSON.parse(localStorage.getItem("merhablah_threads_v1") || "null");
 if (Array.isArray(thRaw?.threads)) threadCnt = thRaw.threads.length;
 } catch (_) {}
 const totalKnownAll = Object.values(learnSt).filter((v) => v === "known").length;
 const setTxt = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = String(val); };
 setTxt("dashStatLangs", langSet.size);
 setTxt("dashStatCustom", ownCnt);
 setTxt("dashStatThreads", threadCnt);
 setTxt("dashStatKnown", totalKnownAll);

 // Satz des Tages
 renderDailyPhrase();

 // Letzte Übersetzungen (Mobile: 3, Desktop: 6, mit Copy-Button)
 const clearBtn = document.getElementById("dashClearHistoryBtn");
 if (clearBtn) clearBtn.classList.toggle("hidden", history.length === 0);

 const listEl = document.getElementById("dashHistoryList");
 if (!listEl) return;
 listEl.innerHTML = "";

 if (!history.length) {
 const empty = document.createElement("p");
 empty.className = "small";
 empty.textContent = t("dashHistoryEmpty");
 listEl.appendChild(empty);
 return;
 }

 const maxItems = window.innerWidth >= 860 ? 6 : 3;
 history.slice(0, maxItems).forEach((item) => {
 const row = document.createElement("div");
 row.className = "dash-history-row";
 row.setAttribute("role", "button");
 row.tabIndex = 0;

 const txt = document.createElement("div");
 txt.className = "dash-history-text";
 txt.innerHTML = `<strong>${escapeHtml(item.srcText)}</strong><span dir="${LANG_META[item.tgtLang]?.dir || "ltr"}">${escapeHtml(item.tgtText)}</span>`;
 row.appendChild(txt);

 const rightWrap = document.createElement("div");
 rightWrap.className = "row";
 rightWrap.style.gap = "6px";
 rightWrap.style.flexWrap = "nowrap";

 const badge = document.createElement("span");
 badge.className = "badge";
 badge.style.flexShrink = "0";
 badge.textContent = `${(item.srcLang || "").toUpperCase()}→${(item.tgtLang || "").toUpperCase()}`;
 rightWrap.appendChild(badge);

 const copyBtn = document.createElement("button");
 copyBtn.type = "button";
 copyBtn.className = "icon-only-btn sm";
 copyBtn.setAttribute("aria-label", "Kopieren");
 copyBtn.title = "Kopieren";
 copyBtn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
 copyBtn.addEventListener("click", (ev) => {
 ev.stopPropagation();
 navigator.clipboard?.writeText(item.tgtText);
 showAppToast(t("statusCopied"));
 });
 rightWrap.appendChild(copyBtn);

 row.appendChild(rightWrap);

 const openFn = () => openInTranslatorFromDashboard(item.srcText, item.tgtText, item.srcLang, item.tgtLang);
 row.addEventListener("click", openFn);
 row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFn(); } });
 listEl.appendChild(row);
 });
 }

 function runDashboardSearch(rawQuery) {
 const q = String(rawQuery || "").trim().toLowerCase();
 const box = document.getElementById("homeSearchResults");
 const clearBtn = document.getElementById("homeSearchClearBtn");
 if (clearBtn) clearBtn.classList.toggle("hidden", !q);
 if (!box) return;

 if (!q) {
 box.classList.add("hidden");
 box.innerHTML = "";
 return;
 }

 const results = [];
 const seen = new Set();
 const uiLang = AppState.appLang;
 const tgtLang = AppState.defaultTargetLang;

 // 1. Verlauf durchsuchen
 getTranslationHistory().forEach((h) => {
 if (h.srcText.toLowerCase().includes(q) || h.tgtText.toLowerCase().includes(q)) {
 const key = `h:${h.srcText}|${h.tgtText}`;
 if (!seen.has(key)) {
 seen.add(key);
 results.push({
 tag: "Verlauf",
 main: h.srcText,
 sub: h.tgtText,
 onSelect: () => openInTranslatorFromDashboard(h.srcText, h.tgtText, h.srcLang, h.tgtLang)
 });
 }
 }
 });

 // 2. Eigene Favoriten durchsuchen
 getQuickOwnPhrases().forEach((p) => {
 const main = p.phraseId ? getDialogText(p.phraseId, uiLang) : (p[uiLang] || p.de || "");
 const sub = p.phraseId ? getDialogText(p.phraseId, tgtLang) : (p[tgtLang] || "");
 if (main.toLowerCase().includes(q) || sub.toLowerCase().includes(q)) {
 const key = `f:${main}`;
 if (!seen.has(key)) {
 seen.add(key);
 results.push({
 tag: "Favorit",
 main,
 sub: sub || "Favorit",
 onSelect: () => openInTranslatorFromDashboard(main, sub, uiLang, tgtLang)
 });
 }
 }
 });

 // 3. Alle 442 Offline-Schnellwahl-Sätze (eigene Sprache + Zielsprache)
 const uiPhrases = window.MERHABLAH_LANGS?.[uiLang]?.phrases || {};
 const tgtPhrases = window.MERHABLAH_LANGS?.[tgtLang]?.phrases || {};
 Object.keys(uiPhrases).forEach((pid) => {
 if (pid.startsWith("cat") || pid === "p8" || pid === "p34" || pid === "p34_tpl" || pid.startsWith("q_")) return;
 const a = uiPhrases[pid] || "";
 const b = tgtPhrases[pid] || "";
 if (a.toLowerCase().includes(q) || b.toLowerCase().includes(q)) {
 const key = `p:${pid}`;
 if (!seen.has(key) && results.length < 18) {
 seen.add(key);
 results.push({
 tag: "Offline",
 main: a,
 sub: b,
 onSelect: () => openInTranslatorFromDashboard(a, b, uiLang, tgtLang)
 });
 }
 }
 });

 box.innerHTML = "";
 box.classList.remove("hidden");

 if (!results.length) {
 const empty = document.createElement("span");
 empty.className = "small";
 empty.textContent = "Keine lokalen Treffer gefunden.";
 box.appendChild(empty);
 return;
 }

 results.slice(0, 12).forEach((r) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "dash-result-item";
 btn.innerHTML = `<div class="dash-result-main"><strong>${escapeHtml(r.main)}</strong><span>${escapeHtml(r.sub)}</span></div><span class="badge">${escapeHtml(r.tag)}</span>`;
 btn.addEventListener("click", () => {
 const inp = document.getElementById("homeSearchInput");
 if (inp) inp.value = "";
 runDashboardSearch("");
 r.onSelect();
 });
 box.appendChild(btn);
 });
 }

 function initDashboard() {
 try { sprintBest = Number(localStorage.getItem(SPRINT_BEST_KEY) || "0") || 0; } catch (_) {}

 // Begrüßungs-Kompliment per Klick ausblenden
 document.getElementById("dashComplimentDismissBtn")?.addEventListener("click", (e) => {
 e.stopPropagation();
 dashComplimentDismissed = true;
 document.getElementById("dashComplimentBanner")?.classList.add("hidden");
 });

 // Kombi-Schnellübersetzer Events (Enter = Übersetzen, Shift+Enter = Neue Zeile)
 const qtInp = document.getElementById("dashQuickInput");
 qtInp?.addEventListener("focus", () => {
 // v15.4: Bei erneutem Klick ins Eingabefeld Eingabe leeren (alte Übersetzung bleibt bis zum nächsten Übersetzen!)
 if (dashLastQuickPair && qtInp.value.trim()) {
 qtInp.value = "";
 }
 });
 qtInp?.addEventListener("keydown", (e) => {
 if (e.isComposing) return;
 if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); runDashQuickTranslate(); }
 });
 document.getElementById("dashQuickGoBtn")?.addEventListener("click", runDashQuickTranslate);
 document.getElementById("dashQuickSpeakBtn")?.addEventListener("click", () => {
 if (!dashLastQuickPair?.tgtText || typeof speakText !== "function") return;
 speakText(dashLastQuickPair.tgtText, dashLastQuickPair.tgt);
 });
 document.getElementById("dashQuickClearBtn")?.addEventListener("click", () => {
 if (qtInp) { qtInp.value = ""; qtInp.focus(); }
 const rowEl = document.getElementById("dashQuickResultRow");
 const outEl = document.getElementById("dashQuickOutput");
 const phEl = document.getElementById("dashQuickPhon");
 if (rowEl) rowEl.classList.add("hidden");
 if (outEl) outEl.textContent = "";
 if (phEl) { phEl.textContent = ""; phEl.classList.add("hidden"); }
 dashLastQuickPair = null;
 });
 document.getElementById("dashQuickTgtSelect")?.addEventListener("change", (e) => {
 AppState.set({ defaultTargetLang: e.target.value }, { origin: "dashQuickTgt" });
 if (qtInp?.value.trim()) runDashQuickTranslate();
 });
 document.getElementById("dashQuickCopyBtn")?.addEventListener("click", () => {
 if (!dashLastQuickPair?.tgtText) return;
 navigator.clipboard?.writeText(dashLastQuickPair.tgtText);
 showAppToast(t("statusCopied"));
 });
 document.getElementById("dashQuickFavBtn")?.addEventListener("click", () => {
 if (!dashLastQuickPair) return;
 const { src, tgt, srcText, tgtText } = dashLastQuickPair;
 try {
 const list = getQuickOwnPhrases();
 list.unshift({ id: "q_" + Date.now(), [src]: srcText, [tgt]: tgtText });
 localStorage.setItem(QUICK_OWN_KEY, JSON.stringify(list.slice(0, 60)));
 showAppToast(t("statusAddedQuick"));
 } catch (_) {}
 });
 document.getElementById("dashQuickLearnBtn")?.addEventListener("click", () => {
 if (!dashLastQuickPair) return;
 const { src, tgt, srcText, tgtText } = dashLastQuickPair;
 addPairToDoomLearning({ [src]: srcText, [tgt]: tgtText });
 showAppToast(t("statusAddedLearn"));
 renderDashboard();
 });

 // Suche & Verlauf
 const searchInp = document.getElementById("homeSearchInput");
 searchInp?.addEventListener("input", (e) => runDashboardSearch(e.target.value));
 document.getElementById("homeSearchClearBtn")?.addEventListener("click", () => {
 if (searchInp) searchInp.value = "";
 runDashboardSearch("");
 searchInp?.focus();
 });
 document.getElementById("dashClearHistoryBtn")?.addEventListener("click", () => {
 localStorage.removeItem(HISTORY_KEY);
 renderDashboard();
 showAppToast("Verlauf geleert.");
 });

 // Satz des Tages Aktionen (inkl. Randomize)
 document.getElementById("dashDailyRandomBtn")?.addEventListener("click", () => {
 renderDailyPhrase(true);
 });
 document.getElementById("dashDailyCopyBtn")?.addEventListener("click", () => {
 if (!dashDailyPair?.tgtText) return;
 navigator.clipboard?.writeText(dashDailyPair.tgtText);
 showAppToast(t("statusCopied"));
 });
 document.getElementById("dashDailyLearnBtn")?.addEventListener("click", () => {
 if (!dashDailyPair) return;
 addPairToDoomLearning({ [dashDailyPair.src]: dashDailyPair.srcText, [dashDailyPair.tgt]: dashDailyPair.tgtText });
 showAppToast(t("statusAddedLearn"));
 renderDashboard();
 });

 // Wort-Sprint (Desktop immer sichtbar & Mobile per sauberer Klasse .is-mobile-open)
 const startSprint = () => {
 sprintStep = 0;
 sprintCorrectCount = 0;
 sprintStreak = 0;
 document.getElementById("dashSprintIdle")?.classList.add("hidden");
 document.getElementById("dashSprintActive")?.classList.remove("hidden");
 renderSprintQuestion();
 };
 const setMobileSprintOpen = (open) => {
 const blk = document.getElementById("dashSprintBlock");
 const toggleBtn = document.getElementById("dashMobileSprintToggle");
 if (!blk) return;
 blk.classList.toggle("is-mobile-open", open);
 if (toggleBtn) {
 toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
 toggleBtn.textContent = open ? "Wort-Sprint ✕" : "Wort-Sprint";
 }
 if (open) {
 startSprint();
 const isLite = typeof window.isLiteModeActive === "function" && window.isLiteModeActive();
 requestAnimationFrame(() => {
 try { blk.scrollIntoView({ behavior: isLite ? "auto" : "smooth", block: "center" }); } catch (_) {}
 });
 }
 };
 document.getElementById("dashSprintStartBtn")?.addEventListener("click", startSprint);
 document.getElementById("dashSprintToLearnBtn")?.addEventListener("click", () => switchTab("learn"));
 document.getElementById("dashMobileSprintToggle")?.addEventListener("click", () => {
 const blk = document.getElementById("dashSprintBlock");
 if (!blk) return;
 setMobileSprintOpen(!blk.classList.contains("is-mobile-open"));
 });
 document.getElementById("dashSprintMobileCloseBtn")?.addEventListener("click", () => {
 setMobileSprintOpen(false);
 });

 renderDashboard();
 }



 // =========================================================================
 // V14.31: STRUKTURIERTER FEEDBACK-FRAGEBOGEN (KI-AUSLESBAR, SPAM-GESCHÜTZT)
 // =========================================================================
 const FEEDBACK_CATEGORIES = [
 {
 id: "everyday",
 label: "Alltag & Verständlichkeit",
 questions: [
 { id: "ev_find", label: "War alles leicht zu finden?", type: "single", options: ["Ja", "Teilweise", "Nein"] },
 { id: "ev_clear", label: "Waren die Texte und Symbole klar verständlich?", type: "single", options: ["Ja", "Teilweise", "Nein"] },
 { id: "ev_area", label: "Welchen Bereich hast du genutzt? (Mehrfachwahl)", type: "multi", options: ["Dashboard", "Schnellwahl", "Übersetzer", "Tandem", "Gruppe", "Lernen"] }
 ]
 },
 {
 id: "meeting",
 label: "Gruppengespräch & Protokoll",
 questions: [
 { id: "mt_chat", label: "Hat das gemeinsame Schreiben und Übersetzen gut geklappt?", type: "single", options: ["Ja", "Teilweise", "Nein"] },
 { id: "mt_ui", label: "War die Bedienung im Meeting übersichtlich genug?", type: "single", options: ["Ja", "Teilweise", "Nein"] },
 { id: "mt_pdf", label: "Hast du den Protokoll-Export genutzt?", type: "single", options: ["Ja, hilfreich", "Ja, aber kompliziert", "Nein"] }
 ]
 },
 {
 id: "languages",
 label: "Sprachen & Übersetzung",
 questions: [
 { id: "lg_pair", label: "Welche Sprache(n) hast du genutzt?", type: "text", placeholder: "z. B. Deutsch ↔ Darija" },
 { id: "lg_qual", label: "Wie war die Qualität der Übersetzung?", type: "single", options: ["Gut", "Okay", "Unverständlich"] },
 { id: "lg_miss", label: "Fehlt dir eine Sprache oder ein Dialekt?", type: "single", options: ["Ja", "Nein"] }
 ]
 },
 {
 id: "tech",
 label: "Technik & Fehler",
 questions: [
 { id: "tc_dev", label: "Auf welchem Gerät ist das Problem passiert?", type: "single", options: ["iPhone", "Android-Handy", "Tablet", "Computer"] },
 { id: "tc_what", label: "Was ist passiert?", type: "multi", options: ["App langsam", "Absturz", "Darstellung verschoben", "Ton oder Mikrofon", "Anderes"] },
 { id: "tc_rep", label: "Lässt sich der Fehler wiederholen?", type: "single", options: ["Immer", "Manchmal", "Einmalig"] }
 ]
 },
 {
 id: "idea",
 label: "Idee oder Partnerschaft",
 questions: [
 { id: "id_topic", label: "Worum geht es?", type: "multi", options: ["Neue Funktion", "Design-Idee", "Einsatz in Verein, Schule oder Gemeinde", "Sonstiges"] },
 { id: "id_reply", label: "Möchtest du eine Rückmeldung?", type: "single", options: ["Ja, Kontakt steht unten", "Nein, nur als Impuls"] }
 ]
 }
 ];

 const fbSelectedCats = new Set(["everyday"]);
 const fbAnswers = {};

 const FB_OPT_KEYS = {
 "Ja": "fbOpt_yes",
 "Teilweise": "fbOpt_partly",
 "Nein": "fbOpt_no",
 "Dashboard": "fbOpt_dash",
 "Schnellwahl": "fbOpt_quick",
 "Übersetzer": "fbOpt_trans",
 "Tandem": "fbOpt_tandem",
 "Gruppe": "fbOpt_group",
 "Lernen": "fbOpt_learn",
 "Ja, hilfreich": "fbOpt_yesHelp",
 "Ja, aber kompliziert": "fbOpt_yesComp",
 "Gut": "fbOpt_good",
 "Okay": "fbOpt_ok",
 "Unverständlich": "fbOpt_unclear",
 "iPhone": "fbOpt_iphone",
 "Android-Handy": "fbOpt_android",
 "Tablet": "fbOpt_tablet",
 "Computer": "fbOpt_pc",
 "App langsam": "fbOpt_slow",
 "Absturz": "fbOpt_crash",
 "Darstellung verschoben": "fbOpt_layout",
 "Ton oder Mikrofon": "fbOpt_audio",
 "Anderes": "fbOpt_other",
 "Immer": "fbOpt_always",
 "Manchmal": "fbOpt_sometimes",
 "Einmalig": "fbOpt_once",
 "Neue Funktion": "fbOpt_feat",
 "Design-Idee": "fbOpt_design",
 "Einsatz in Verein, Schule oder Gemeinde": "fbOpt_org",
 "Sonstiges": "fbOpt_misc",
 "Ja, Kontakt steht unten": "fbOpt_replyYes",
 "Nein, nur als Impuls": "fbOpt_replyNo"
 };

 function fbOptLabel(opt) {
 const k = FB_OPT_KEYS[opt];
 return (k && t(k)) || opt;
 }

 function updateFeedbackMetaSummary() {
 const metaEl = document.getElementById("fbMetaSummary");
 const badgeEl = document.getElementById("fbDurationBadge");
 const detailEl = document.getElementById("fbDurationDetail");
 const selectedList = FEEDBACK_CATEGORIES.filter((c) => fbSelectedCats.has(c.id));
 const qCount = selectedList.reduce((sum, c) => sum + c.questions.length, 0);
 const commentInp = document.getElementById("fbCommentInput");
 const counterEl = document.getElementById("fbCharCounter");
 if (counterEl) {
 const len = (commentInp?.value || "").length;
 counterEl.textContent = t("fbCharsFmt").replace("{n}", len);
 }
 if (!selectedList.length) {
 if (metaEl) metaEl.textContent = t("fbMetaNone");
 if (badgeEl) badgeEl.textContent = t("fbDurUnder1");
 if (detailEl) detailEl.textContent = t("fbDetailNone");
 return;
 }
 const mins = qCount <= 4 ? t("fbDur1") : (qCount <= 8 ? t("fbDur12") : t("fbDur23"));
 const areaWord = selectedList.length === 1 ? t("fbAreaSg") : t("fbAreaPl");
 if (metaEl) metaEl.textContent = t("fbMetaSelFmt").replace("{c}", selectedList.length).replace("{w}", areaWord).replace("{q}", qCount);
 if (badgeEl) badgeEl.textContent = mins;
 if (detailEl) detailEl.textContent = t("fbDetailSelFmt").replace("{c}", selectedList.length).replace("{w}", areaWord).replace("{q}", qCount).replace("{m}", mins);
 }

 function renderFeedbackForm() {
 const catGrid = document.getElementById("fbCatGrid");
 const qWrap = document.getElementById("fbQuestionsContainer");
 if (!catGrid || !qWrap) return;

 catGrid.innerHTML = "";
 FEEDBACK_CATEGORIES.forEach((cat) => {
 const btn = document.createElement("button");
 btn.type = "button";
 const isSel = fbSelectedCats.has(cat.id);
 btn.className = "fb-cat-btn" + (isSel ? " selected" : "");
 btn.setAttribute("aria-pressed", isSel ? "true" : "false");
 btn.textContent = (isSel ? "✓ " : "") + (t(`fbCat_${cat.id}`) || cat.label);
 btn.addEventListener("click", () => {
 if (fbSelectedCats.has(cat.id)) fbSelectedCats.delete(cat.id);
 else fbSelectedCats.add(cat.id);
 renderFeedbackForm();
 });
 catGrid.appendChild(btn);
 });

 qWrap.innerHTML = "";
 FEEDBACK_CATEGORIES.filter((c) => fbSelectedCats.has(c.id)).forEach((cat) => {
 const grp = document.createElement("div");
 grp.className = "fb-q-group";
 const title = document.createElement("div");
 title.className = "fb-q-group-title";
 title.textContent = t(`fbCat_${cat.id}`) || cat.label;
 grp.appendChild(title);

 cat.questions.forEach((q) => {
 const item = document.createElement("div");
 item.className = "fb-q-item";
 const lbl = document.createElement("label");
 lbl.className = "fb-q-label";
 lbl.textContent = t(`fbQ_${q.id}`) || q.label;
 item.appendChild(lbl);

 if (q.type === "text") {
 const inp = document.createElement("input");
 inp.type = "text";
 inp.maxLength = 80;
 inp.placeholder = t(`fbQ_${q.id}_ph`) || q.placeholder || "";
 inp.value = typeof fbAnswers[q.id] === "string" ? fbAnswers[q.id] : "";
 inp.addEventListener("input", (e) => {
 fbAnswers[q.id] = e.target.value.trim().slice(0, 80);
 });
 item.appendChild(inp);
 } else {
 const row = document.createElement("div");
 row.className = "fb-opt-row";
 q.options.forEach((opt) => {
 const b = document.createElement("button");
 b.type = "button";
 const curVal = fbAnswers[q.id];
 const isAct = q.type === "multi"
 ? (Array.isArray(curVal) && curVal.includes(opt))
 : (curVal === opt);
 b.className = "fb-opt-btn" + (isAct ? " selected" : "");
 b.setAttribute("aria-pressed", isAct ? "true" : "false");
 b.textContent = fbOptLabel(opt);
 b.addEventListener("click", () => {
 if (q.type === "multi") {
 const arr = Array.isArray(fbAnswers[q.id]) ? [...fbAnswers[q.id]] : [];
 const idx = arr.indexOf(opt);
 if (idx >= 0) arr.splice(idx, 1);
 else arr.push(opt);
 fbAnswers[q.id] = arr;
 } else {
 fbAnswers[q.id] = (fbAnswers[q.id] === opt) ? "" : opt;
 }
 renderFeedbackForm();
 });
 row.appendChild(b);
 });
 item.appendChild(row);
 }
 grp.appendChild(item);
 });

 qWrap.appendChild(grp);
 });

 updateFeedbackMetaSummary();
 }
 window.renderFeedbackForm = renderFeedbackForm;

 function buildStructuredFeedbackPayload() {
 const selectedCats = FEEDBACK_CATEGORIES.filter((c) => fbSelectedCats.has(c.id));
 const comment = (document.getElementById("fbCommentInput")?.value || "").trim().slice(0, 256);
 const contact = (document.getElementById("fbContactInput")?.value || "").trim().slice(0, 120);
 const dateIso = new Date().toISOString().slice(0, 10);
 const catLabels = selectedCats.map((c) => c.label);

 const lines = [
 "=== MERHABLAH FEEDBACK ===",
 "Version: v14.52",
 `Datum: ${dateIso}`,
 `App-Sprache: ${AppState.appLang || "de"}`,
 `Bereiche: ${catLabels.length ? catLabels.join(", ") : "Allgemein"}`,
 ""
 ];

 let answeredAny = false;
 selectedCats.forEach((cat) => {
 lines.push(`[${cat.label}]`);
 cat.questions.forEach((q) => {
 const val = fbAnswers[q.id];
 let out = "";
 if (Array.isArray(val) && val.length) out = val.join(", ");
 else if (typeof val === "string" && val.trim()) out = val.trim();
 if (out) answeredAny = true;
 lines.push(`- ${q.label}: ${out || "(offen)"}`);
 });
 lines.push("");
 });

 lines.push("[Kommentar]");
 lines.push(comment || "(kein Kommentar)");
 lines.push("");
 lines.push("[Kontakt (optional)]");
 lines.push(contact || "(anonym / keine Angabe)");
 lines.push("=== ENDE ===");

 const subjectCats = catLabels.length ? catLabels.slice(0, 2).join(" & ") : "Allgemein";
 const subject = `MerhaBlah Feedback: ${subjectCats}`;
 return {
 subject,
 body: lines.join("\n"),
 hasContent: answeredAny || Boolean(comment) || Boolean(contact)
 };
 }

 function showFeedbackThanksBox() {
 const box = document.getElementById("fbThanksBox");
 const body = document.getElementById("fbThanksBody");
 if (!box || !body) return;
 const sigName = String.fromCharCode(83, 97, 109);
 body.textContent = t("fbThanksText").replace("{name}", sigName);
 box.classList.remove("hidden");
 try { box.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {}
 }

 function initFeedbackForm() {
 const commentInp = document.getElementById("fbCommentInput");
 const counterEl = document.getElementById("fbCharCounter");
 commentInp?.addEventListener("input", () => {
 const len = (commentInp.value || "").length;
 if (counterEl) counterEl.textContent = t("fbCharsFmt").replace("{n}", len);
 });

 document.getElementById("fbSendMailBtn")?.addEventListener("click", () => {
 const payload = buildStructuredFeedbackPayload();
 if (!payload.hasContent) {
 showAppToast(t("fbToastNeedOne"));
 return;
 }
 const addr = getProtectedContactEmail();
 const href = "mai" + "lto:" + addr + "?subject=" + encodeURIComponent(payload.subject) + "&body=" + encodeURIComponent(payload.body);
 showFeedbackThanksBox();
 window.location.href = href;
 });

 document.getElementById("fbCopyTextBtn")?.addEventListener("click", async () => {
 const payload = buildStructuredFeedbackPayload();
 if (!payload.hasContent) {
 showAppToast(t("fbToastNeedOne"));
 return;
 }
 const fullText = `${payload.subject}\n\n${payload.body}`;
 try {
 await navigator.clipboard?.writeText(fullText);
 showAppToast(t("fbToastCopied"));
 } catch (_) {
 showAppToast(t("fbToastCopyErr"));
 }
 showFeedbackThanksBox();
 });

 document.getElementById("fbCopyAddrBtn")?.addEventListener("click", async () => {
 const addr = getProtectedContactEmail();
 try {
 await navigator.clipboard?.writeText(addr);
 showAppToast(t("fbToastAddrCopied"));
 } catch (_) {
 showAppToast(addr);
 }
 });

 document.getElementById("fbResetBtn")?.addEventListener("click", () => {
 fbSelectedCats.clear();
 fbSelectedCats.add("everyday");
 Object.keys(fbAnswers).forEach((k) => delete fbAnswers[k]);
 if (commentInp) commentInp.value = "";
 if (counterEl) counterEl.textContent = t("fbCharsFmt").replace("{n}", 0);
 const cInp = document.getElementById("fbContactInput");
 if (cInp) cInp.value = "";
 document.getElementById("fbThanksBox")?.classList.add("hidden");
 renderFeedbackForm();
 showAppToast(t("fbToastCleared"));
 });

 renderFeedbackForm();
 }

 init();
 initFeedbackForm();
 bindGameEvents();
 bindBackupEvents();
 initAudioControls();
 updateHomeLangPairLabel();
 initDashboard();
 initOnboarding();
 initDialogOverlayAndPullDown();
 if (typeof initThreadsFeature === "function") initThreadsFeature();

