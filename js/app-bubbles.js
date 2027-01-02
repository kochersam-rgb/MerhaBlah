// =========================================================================
// MERHABLAH v14.32 — js/app-bubbles.js
// Fast Bubbles 2D-Fisheye-Engine, Offline-Zahlenwörter & Umschrift,
// Numpad-Cluster, Swipe-Up & Pull-Down-Gesten
// =========================================================================

 // =========================================================================
 // V14.7 MODUL D: 2D-FISHEYE PANNING ENGINE (APPLE WATCH / HOW WE FEEL),
 // 4 QUADRANTEN, FILTERSUCHE, VOLLBILD-VORZEIGEKARTE,
 // FAVORITEN & EIGENE SÄTZE + FEHLERTOLERANTER PULL-DOWN
 // =========================================================================
 const CUSTOM_DIALOG_NODES_KEY = "merhablah_v14_custom_dialog_nodes";

 let cloudLevel = 0; // 0 = Kategorien (4 Quadranten), 1 = Einstiegssätze, 2+ = Dialogpfad
 let activeCategoryObj = null;
 let activeRootNode = null;
 let currentStageIdx = -1;
 let currentPhraseId = null;
 let currentTemplateVal = undefined;
 let currentCustomText = null;
 let currentCustomFollowups = [];
 let currentAacItem = null; // v15.15: { wordMap, basePhraseId?, baseTemplateVal? } für 100 % Offline-17-Sprachen-Kernwörter & Blumensträuße
 let activeBouquetId = null; // v15.15: aktiver 1-Wort-Kontext-Blumenstrauß
 let dialogHistoryStack = [];
 let dialogForwardStack = [];
 let dialogFilterQuery = "";
 let dialogCloseTimer = null;

 // 2D Panning + Inertia + Fisheye State
 let cloudRafId = null;
 let cloudBubbles = [];
 let panX = 0, panY = 0, velX = 0, velY = 0;
 let maxPanX = 240, maxPanY = 220;
 let isPanDragging = false;
 let panMovedDist = 0;

 function getCustomDialogNodes() {
 try { return JSON.parse(localStorage.getItem(CUSTOM_DIALOG_NODES_KEY) || "{}"); } catch (_) { return {}; }
 }
 function saveCustomDialogNodes(map) {
 try { localStorage.setItem(CUSTOM_DIALOG_NODES_KEY, JSON.stringify(map)); } catch (_) {}
 }

 function stopCloudAnimation() {
 if (cloudRafId) {
 cancelAnimationFrame(cloudRafId);
 cloudRafId = null;
 }
 cloudBubbles = [];
 }

 // 4-Quadranten-Zuordnung & Startgewichtung (häufigste Alltagskategorien etwas größer)
 const CAT_THEMES = {
 // OBEN LINKS: Sofort & Verständigung
 cat1: { c1: "#f97316", c2: "#fb923c", q: "TL", gx: -96, gy: -82, w: 1.05, svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
 cat2: { c1: "#ea580c", c2: "#fbbf24", q: "TL", gx: -242, gy: -108, w: 1.02, svg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
 cat14: { c1: "#dc2626", c2: "#f97316", q: "TL", gx: -148, gy: -222, w: 1.04, svg: '<path d="M12 2v20M2 12h20"/>' },
 cat15: { c1: "#f59e0b", c2: "#f97316", q: "TL", gx: -292, gy: -242, w: 1.03, svg: '<circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
 // OBEN RECHTS: Unterwegs & Draußen
 cat4: { c1: "#0d9488", c2: "#2dd4bf", q: "TR", gx: 102, gy: -78, w: 1.04, svg: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>' },
 cat5: { c1: "#059669", c2: "#34d399", q: "TR", gx: 248, gy: -102, w: 1.02, svg: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
 cat6: { c1: "#e11d48", c2: "#fb7185", q: "TR", gx: 142, gy: -218, w: 1.03, svg: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>' },
 cat11: { c1: "#db2777", c2: "#f472b6", q: "TR", gx: 294, gy: -236, w: 0.97, svg: '<circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 0 0 18"/><path d="M3 12h18"/>' },
 // UNTEN LINKS: Zuhause & Miteinander
 cat3: { c1: "#d97706", c2: "#fbbf24", q: "BL", gx: -100, gy: 86, w: 1.03, svg: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>' },
 cat8: { c1: "#0891b2", c2: "#22d3ee", q: "BL", gx: -246, gy: 106, w: 1.02, svg: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>' },
 cat12: { c1: "#9333ea", c2: "#c084fc", q: "BL", gx: -142, gy: 224, w: 1.0, svg: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' },
 cat9: { c1: "#7c3aed", c2: "#a78bfa", q: "BL", gx: -288, gy: 242, w: 0.97, svg: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/>' },
 // UNTEN RECHTS: Termine & Ämter
 cat7: { c1: "#4f46e5", c2: "#818cf8", q: "BR", gx: 98, gy: 84, w: 1.01, svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>' },
 cat10: { c1: "#2563eb", c2: "#60a5fa", q: "BR", gx: 244, gy: 108, w: 0.99, svg: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>' },
 cat13: { c1: "#0369a1", c2: "#38bdf8", q: "BR", gx: 148, gy: 222, w: 0.98, svg: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>' }
 };

 function getCatTheme(catId) {
 return CAT_THEMES[catId] || { c1: "#ff6b4a", c2: "#2dd4bf", q: "TL", gx: 0, gy: 0, w: 1, svg: '<circle cx="12" cy="12" r="6"/>' };
 }

 function getCategoryUsageBoost(catObj) {
 if (!catObj || !Array.isArray(catObj.nodes)) return 1;
 const freq = getPhraseFrequency();
 let sum = 0;
 catObj.nodes.forEach((n) => {
 if (n.id && freq[n.id]) sum += Number(freq[n.id]) || 0;
 });
 return 1 + Math.min(0.05, sum * 0.008);
 }

 function applyArenaTheme(catId) {
 const arena = document.getElementById("dialogCloudArena");
 const card = document.getElementById("dialogActiveCard");
 const th = catId ? getCatTheme(catId) : { c1: "#ff6b4a", c2: "#2dd4bf" };
 if (arena) {
 arena.style.setProperty("--arena-accent-1", th.c1);
 arena.style.setProperty("--arena-accent-2", th.c2);
 }
 if (card) {
 card.style.borderColor = "";
 }
 }

 function layoutOrganic2DPositions(els, isOrbStage, catsList) {
 const n = els.length;
 if (!n) return [];
 const positions = [];
 const randJitter = (i, amp) => (Math.sin(i * 12.9898 + 4.1414) * 43758.5453 % 1) * amp;

 if (isOrbStage && Array.isArray(catsList) && catsList.length === n) {
 const orbSize = (window.innerWidth <= 640) ? 146 : 168;
 catsList.forEach((cat, i) => {
 const th = getCatTheme(cat.id);
 const jx = randJitter(i + 1, 18);
 const jy = randJitter(i + 19, 18);
 const realW = Math.max(els[i]?.offsetWidth || orbSize, 128);
 const realH = Math.max(els[i]?.offsetHeight || orbSize, 128);
 const orbW = Math.min(1.07, (th.w || 1) * getCategoryUsageBoost(cat));
 if (typeof th.gx === "number" && typeof th.gy === "number" && (th.gx !== 0 || th.gy !== 0)) {
 // v14.36/v14.38: kompakterer Start-Abstand (0.72), echtes Gewicht gedeckelt auf max. 1.07x
 positions.push({ x: th.gx * 0.72 + jx, y: th.gy * 0.72 + jy, w: realW, h: realH, weight: orbW });
 } else {
 const ang = i * 2.39996;
 const rad = 96 + Math.sqrt(i) * 64;
 positions.push({ x: Math.cos(ang) * rad + jx, y: Math.sin(ang) * rad + jy, w: realW, h: realH, weight: orbW });
 }
 });
 } else {
 // Kompakte, organische Spirale statt starrem Raster – orientiert an der echten Größe jeder Bubble
 const dims = els.map((el) => ({
 w: Math.max(el.offsetWidth || 150, 68),
 h: Math.max(el.offsetHeight || 52, 46)
 }));
 const avgW = dims.reduce((a, d) => a + d.w, 0) / n;
 const avgH = dims.reduce((a, d) => a + d.h, 0) / n;
 const aspect = Math.max(1.12, Math.min(2.15, avgW / Math.max(46, avgH)));

 for (let i = 0; i < n; i++) {
 if (i === 0) {
 positions.push({ x: randJitter(1, 10), y: randJitter(2, 8), w: dims[0].w, h: dims[0].h, weight: 1 });
 } else {
 const ang = i * 2.39996 + randJitter(i + 7, 0.24);
 const r = Math.sqrt(i) * (avgH * 1.06 + 10);
 const x = Math.cos(ang) * r * aspect + randJitter(i + 3, 18);
 const y = Math.sin(ang) * r + randJitter(i + 11, 14);
 positions.push({ x, y, w: dims[i].w, h: dims[i].h, weight: 1 });
 }
 }
 }

 // v14.36: Organische Apple-Watch-Kreispackung für Kategorie-Orbs (greifen diagonal ineinander,
 // ruhiger Abstand, kein starres Raster) + engere Packung für Satzwolken
 const orbGap = 11;
 const padX = 10;
 const padY = 8;
 const zoomFactor = 0.52;

 for (let iter = 0; iter < 34; iter++) {
 let moved = false;
 if (iter < 18) {
 const pull = isOrbStage ? 0.955 : 0.958;
 for (let i = 0; i < positions.length; i++) {
 positions[i].x *= pull;
 positions[i].y *= pull;
 }
 }
 for (let i = 0; i < positions.length; i++) {
 for (let j = i + 1; j < positions.length; j++) {
 const a = positions[i], b = positions[j];
 if (isOrbStage) {
 const dx = b.x - a.x;
 const dy = b.y - a.y;
 const dist = Math.hypot(dx, dy) || 0.001;
 const minDist = ((a.w * (a.weight || 1)) * 0.5 + (b.w * (b.weight || 1)) * 0.5) + orbGap;
 if (dist < minDist) {
 moved = true;
 const push = (minDist - dist) * 0.52;
 const nx = dx / dist;
 const ny = dy / dist;
 a.x -= nx * push; a.y -= ny * push;
 b.x += nx * push; b.y += ny * push;
 }
 } else {
 const minDX = (a.w + b.w) * zoomFactor + padX;
 const minDY = (a.h + b.h) * zoomFactor + padY;
 const dx = b.x - a.x;
 const dy = b.y - a.y;
 const overlapX = minDX - Math.abs(dx);
 const overlapY = minDY - Math.abs(dy);
 if (overlapX > 0 && overlapY > 0) {
 moved = true;
 if (overlapX < overlapY) {
 const push = (overlapX * 0.52) * (dx >= 0 ? 1 : -1);
 a.x -= push; b.x += push;
 } else {
 const push = (overlapY * 0.52) * (dy >= 0 ? 1 : -1);
 a.y -= push; b.y += push;
 }
 }
 }
 }
 }
 if (!moved && iter >= 18) break;
 }

 // Schwerpunkt zentrieren
 if (positions.length) {
 const cx = positions.reduce((s, p) => s + p.x, 0) / positions.length;
 const cy = positions.reduce((s, p) => s + p.y, 0) / positions.length;
 positions.forEach((p) => { p.x -= cx; p.y -= cy; });
 }

 return positions;
 }

 let cloudTickFn = null;
 let cloudArenaW = 360;
 let cloudArenaH = 480;
 let cloudIdleFrames = 0;

 window.wakeCloudAnimation = function(refreshSize = false) {
 if (!cloudTickFn || !cloudBubbles.length) return;
 if (refreshSize) {
 const arena = document.getElementById("dialogCloudArena");
 if (arena) {
 cloudArenaW = Math.max(260, arena.clientWidth || window.innerWidth || 360);
 cloudArenaH = Math.max(260, arena.clientHeight || 460);
 }
 }
 cloudIdleFrames = 0;
 if (!cloudRafId) {
 cloudRafId = requestAnimationFrame(cloudTickFn);
 }
 };

 function startCloudAnimation(isOrbStage = false, catsList = null) {
 stopCloudAnimation();
 cloudTickFn = null;
 const arena = document.getElementById("dialogCloudArena");
 const canvas = document.getElementById("cloudCanvas");
 if (!arena || !canvas) return;

 const els = Array.from(canvas.querySelectorAll(".bubble-chip"));
 const positions = layoutOrganic2DPositions(els, isOrbStage, catsList);

 panX = 0;
 panY = 0;
 velX = 0;
 velY = 0;
 cloudIdleFrames = 0;

 // Arena-Größe EINMAL messen (nie 60x/Sek. im Animations-Loop!)
 cloudArenaW = Math.max(260, arena.clientWidth || window.innerWidth || 360);
 cloudArenaH = Math.max(260, arena.clientHeight || 460);

 let boundX = 95;
 let boundY = 95;

 cloudBubbles = els.map((el, i) => {
 const pos = positions[i] || { x: 0, y: 0, w: 120, h: 52, weight: 1 };
 const w = pos.w || 120;
 const h = pos.h || 52;
 boundX = Math.max(boundX, Math.abs(pos.x));
 boundY = Math.max(boundY, Math.abs(pos.y));
 // Einmalig sauber vorzentrieren -> im Loop reines translate3d(px, px, 0) ohne calc(-50% + ...)
 el.style.left = `${(-w * 0.5).toFixed(1)}px`;
 el.style.top = `${(-h * 0.5).toFixed(1)}px`;
 el.style.opacity = "1";
 return {
 el,
 isOrb: el.classList.contains("cat-bubble"),
 baseX: pos.x,
 baseY: pos.y,
 w,
 h,
 weight: pos.weight || 1,
 ox: 0, oy: 0, vx: 0, vy: 0,
 mass: 0.85 + (i % 5) * 0.11,
 lastTf: "",
 lastZ: -1
 };
 });

 maxPanX = Math.max(70, boundX + 26);
 maxPanY = Math.max(70, boundY + 38);

 const isLite = () => (typeof window.isLiteModeActive === "function")
 ? window.isLiteModeActive()
 : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
 const quadBg = document.getElementById("cloudQuadrantBg");
 let prevPanX = panX, prevPanY = panY;
 let lastQuadTf = "";
 let lastCanvasTf = "";
 let liteStaticReady = false;
 let lastFrameTs = 0;
 let slowFrameCount = 0;
 let slowDurationMs = 0;

 const resetBubblesForModeSwitch = (toLite) => {
 liteStaticReady = false;
 lastCanvasTf = "";
 lastQuadTf = "";
 slowFrameCount = 0;
 slowDurationMs = 0;
 lastFrameTs = 0;
 if (!toLite) {
 canvas.style.transform = "";
 } else if (quadBg) {
 quadBg.style.transform = "";
 }
 for (let i = 0; i < cloudBubbles.length; i++) {
 const b = cloudBubbles[i];
 b.ox = 0; b.oy = 0; b.vx = 0; b.vy = 0;
 b.lastTf = "";
 b.lastZ = -1;
 }
 };

 window.onLiteModeChanged = (nowLite) => {
 resetBubblesForModeSwitch(nowLite);
 if (typeof window.wakeCloudAnimation === "function") {
 window.wakeCloudAnimation(true);
 }
 };

 const renderOneFrame = () => {
 const ov = document.getElementById("dialogGraphOverlay");
 if (!ov || ov.classList.contains("hidden")) {
 stopCloudAnimation();
 cloudTickFn = null;
 return false;
 }

 const liteNow = isLite();
 let isMoving = isPanDragging;

 if (!isPanDragging) {
 const damp = liteNow ? 0.84 : 0.89;
 if (Math.abs(velX) >= 0.12 || Math.abs(velY) >= 0.12) {
 panX += velX;
 panY += velY;
 velX *= damp;
 velY *= damp;
 isMoving = true;
 } else {
 velX = 0;
 velY = 0;
 }

 if (liteNow) {
 if (panX > maxPanX) { panX = maxPanX; velX = 0; }
 if (panX < -maxPanX) { panX = -maxPanX; velX = 0; }
 if (panY > maxPanY) { panY = maxPanY; velY = 0; }
 if (panY < -maxPanY) { panY = -maxPanY; velY = 0; }
 } else {
 if (panX > maxPanX) { panX += (maxPanX - panX) * 0.18; if (Math.abs(panX - maxPanX) < 0.25) panX = maxPanX; else isMoving = true; }
 if (panX < -maxPanX) { panX += (-maxPanX - panX) * 0.18; if (Math.abs(panX + maxPanX) < 0.25) panX = -maxPanX; else isMoving = true; }
 if (panY > maxPanY) { panY += (maxPanY - panY) * 0.18; if (Math.abs(panY - maxPanY) < 0.25) panY = maxPanY; else isMoving = true; }
 if (panY < -maxPanY) { panY += (-maxPanY - panY) * 0.18; if (Math.abs(panY + maxPanY) < 0.25) panY = -maxPanY; else isMoving = true; }
 }
 }

 // LEICHTMODUS (Lenovo Tab One & ältere Smartphones):
 // Alle Bubbles gleich groß (scale 1), KEIN Fisheye, KEIN Feder-Nachschwingen,
 // KEIN O(n²)-Kollisionsloop pro Frame -> genau 1 GPU-Transform auf dem Container!
 if (liteNow) {
 if (!liteStaticReady) {
 for (let i = 0; i < cloudBubbles.length; i++) {
 const b = cloudBubbles[i];
 const tf = `translate3d(${b.baseX.toFixed(1)}px, ${b.baseY.toFixed(1)}px, 0)`;
 if (tf !== b.lastTf) {
 b.el.style.transform = tf;
 b.lastTf = tf;
 }
 if (b.lastZ !== 2) {
 b.el.style.zIndex = "2";
 b.lastZ = 2;
 }
 }
 if (quadBg && lastQuadTf !== "") {
 quadBg.style.transform = "";
 lastQuadTf = "";
 }
 liteStaticReady = true;
 }
 const cTf = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0)`;
 if (cTf !== lastCanvasTf) {
 canvas.style.transform = cTf;
 lastCanvasTf = cTf;
 }
 prevPanX = panX;
 prevPanY = panY;
 return isMoving;
 }

 // Falls zuvor im Leichtmodus: Container-Transform sauber zurücksetzen
 if (liteStaticReady || lastCanvasTf !== "") {
 canvas.style.transform = "";
 lastCanvasTf = "";
 liteStaticReady = false;
 }

 const dPanX = panX - prevPanX;
 const dPanY = panY - prevPanY;
 prevPanX = panX;
 prevPanY = panY;

 const rx = cloudArenaW * 0.44;
 const ry = cloudArenaH * 0.44;

 if (quadBg && !quadBg.classList.contains("hidden")) {
 const qTf = `translate3d(${(panX * 0.18).toFixed(1)}px, ${(panY * 0.18).toFixed(1)}px, 0)`;
 if (qTf !== lastQuadTf) {
 quadBg.style.transform = qTf;
 lastQuadTf = qTf;
 }
 }
 // v15.2: Sanfter 2D-Parallax für Achsenkreuz & Raster auf ALLEN Satz-Ebenen (nur volle Animationen)
 const pArena = canvas && canvas.parentElement;
 if (pArena) {
 const px = (panX * 0.18).toFixed(1) + "px";
 const py = (panY * 0.18).toFixed(1) + "px";
 if (pArena._lastPx !== px || pArena._lastPy !== py) {
 pArena.style.setProperty("--arena-px", px);
 pArena.style.setProperty("--arena-py", py);
 pArena._lastPx = px;
 pArena._lastPy = py;
 }
 }

 // 1. Trägheit & Feder-Nachschwingen (klingt sauber auf 0 aus)
 for (let i = 0; i < cloudBubbles.length; i++) {
 const b = cloudBubbles[i];
 if (Math.abs(dPanX) > 0.02 || Math.abs(dPanY) > 0.02 || Math.abs(b.ox) > 0.08 || Math.abs(b.oy) > 0.08 || Math.abs(b.vx) > 0.06 || Math.abs(b.vy) > 0.06) {
 b.vx += (-dPanX * 0.12 * b.mass - b.ox * 0.16);
 b.vy += (-dPanY * 0.12 * b.mass - b.oy * 0.16);
 b.vx *= 0.74;
 b.vy *= 0.74;
 b.ox = Math.max(-18, Math.min(18, b.ox + b.vx));
 b.oy = Math.max(-18, Math.min(18, b.oy + b.vy));
 if (Math.abs(b.ox) < 0.08 && Math.abs(b.vx) < 0.06) { b.ox = 0; b.vx = 0; }
 if (Math.abs(b.oy) < 0.08 && Math.abs(b.vy) < 0.06) { b.oy = 0; b.vy = 0; }
 if (b.ox !== 0 || b.oy !== 0 || b.vx !== 0 || b.vy !== 0) isMoving = true;
 }
 }

 // 2. Zielpositionen & Fisheye-Zoom (100% deckend, Tiefe über Größe & 3D-Kreuz)
 const framePos = new Array(cloudBubbles.length);
 for (let i = 0; i < cloudBubbles.length; i++) {
 const b = cloudBubbles[i];
 const rawX = b.baseX + panX + b.ox;
 const rawY = b.baseY + panY + b.oy;
 const distNorm = Math.hypot(rawX / rx, rawY / ry);
 const lens = Math.exp(-(distNorm * distNorm) * 1.75);
 const fisheye = b.isOrb
 ? (0.62 + lens * 0.60)
 : (0.68 + lens * 0.48);
 const finalScale = fisheye * b.weight;
 const spread = 1 + lens * (b.isOrb ? 0.11 : 0.08);
 const edgePull = distNorm > 1.08 ? 1 - Math.min(0.14, (distNorm - 1.08) * 0.10) : 1;
 framePos[i] = {
 b,
 sx: rawX * spread * edgePull,
 sy: rawY * spread * edgePull,
 scale: finalScale,
 lens
 };
 }

 // 2b. Wenn Numpad offen ist: Bubbles sanft aus dem Cluster-Bereich schieben
 if (window.isNumpadPopoutOpen) {
 const npGeom = window._numpadLayoutGeom;
 const isLeftNumpad = settings.numpadLeftHanded === true;
 const nCx = npGeom ? (npGeom.coreX - cloudArenaW * 0.5) : (isLeftNumpad ? -(cloudArenaW * 0.5 - 140) : (cloudArenaW * 0.5 - 140));
 const nCy = npGeom ? (npGeom.coreY - cloudArenaH * 0.5) : (cloudArenaH * 0.5 - 165);
 const nRad = npGeom ? npGeom.repelRadius : Math.min(205, Math.max(162, Math.min(cloudArenaW, cloudArenaH) * 0.48));
 for (let i = 0; i < framePos.length; i++) {
 const P = framePos[i];
 const dx = P.sx - nCx;
 const dy = P.sy - nCy;
 const dist = Math.hypot(dx, dy);
 const minD = nRad + Math.max(P.b.w, P.b.h) * P.scale * 0.36;
 if (dist < minD) {
 const nx = dist > 1 ? dx / dist : (isLeftNumpad ? 0.72 : -0.72);
 const ny = dist > 1 ? dy / dist : -0.69;
 const push = (minD - dist) * 0.92;
 P.sx += nx * push;
 P.sy += ny * push;
 }
 }
 }

 // 3. Überlappungen verhindern (v14.38: 2 ruhige radiale Kreis-Durchläufe für Orbs -> 0 Überlappung & 0 iPhone-Ruckeln!)
 for (let pass = 0; pass < 2; pass++) {
 for (let i = 0; i < framePos.length; i++) {
 for (let j = i + 1; j < framePos.length; j++) {
 const A = framePos[i], B = framePos[j];
 if (A.b.isOrb && B.b.isOrb) {
 const dx = B.sx - A.sx;
 const dy = B.sy - A.sy;
 const dist = Math.hypot(dx, dy) || 0.001;
 const minDist = (A.b.w * A.scale + B.b.w * B.scale) * 0.5 + 10;
 if (dist < minDist) {
 const push = (minDist - dist) * 0.5;
 const nx = dx / dist;
 const ny = dy / dist;
 A.sx -= nx * push; A.sy -= ny * push;
 B.sx += nx * push; B.sy += ny * push;
 }
 } else {
 const minDX = (A.b.w * A.scale + B.b.w * B.scale) * 0.5 + 9;
 const minDY = (A.b.h * A.scale + B.b.h * B.scale) * 0.5 + 9;
 const dx = B.sx - A.sx;
 const dy = B.sy - A.sy;
 const ovX = minDX - Math.abs(dx);
 const ovY = minDY - Math.abs(dy);
 if (ovX > 0 && ovY > 0) {
 if (ovX < ovY) {
 const p = (ovX * 0.5) * (dx >= 0 ? 1 : -1);
 A.sx -= p; B.sx += p;
 } else {
 const p = (ovY * 0.5) * (dy >= 0 ? 1 : -1);
 A.sy -= p; B.sy += p;
 }
 }
 }
 }
 }
 }

 // 4. Nur bei echter Änderung ins DOM schreiben (spart iOS WebKit GPU-Rasterisierung)
 for (let i = 0; i < framePos.length; i++) {
 const { b, sx, sy, scale, lens } = framePos[i];
 const tf = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
 if (tf !== b.lastTf) {
 b.el.style.transform = tf;
 b.lastTf = tf;
 }
 const zBucket = 1 + Math.round(lens * 5);
 if (zBucket !== b.lastZ) {
 b.el.style.zIndex = String(zBucket);
 b.lastZ = zBucket;
 }
 }

 return isMoving;
 };

 const tick = (nowTs) => {
 cloudRafId = null;
 const now = typeof nowTs === "number" ? nowTs : performance.now();
 const stillMoving = renderOneFrame();

 // Stille automatische Ruckel-Erkennung (nur im Modus "Auto" & solange Vollmodus läuft)
 if (!isLite() && (settings.motionMode || "auto") === "auto" && (stillMoving || isPanDragging)) {
 if (lastFrameTs > 0) {
 const dt = now - lastFrameTs;
 if (dt > 44 && dt < 250) {
 slowFrameCount++;
 slowDurationMs += dt;
 if (slowFrameCount >= 12 && slowDurationMs >= 750) {
 slowFrameCount = 0;
 slowDurationMs = 0;
 if (typeof window.triggerAutoLiteMode === "function") {
 window.triggerAutoLiteMode();
 }
 }
 } else if (dt > 0 && dt <= 32) {
 slowFrameCount = Math.max(0, slowFrameCount - 1);
 slowDurationMs = Math.max(0, slowDurationMs - 25);
 }
 }
 lastFrameTs = now;
 } else {
 lastFrameTs = 0;
 }

 if (stillMoving) {
 cloudIdleFrames = 0;
 cloudRafId = requestAnimationFrame(tick);
 } else {
 cloudIdleFrames++;
 // Nach 2 ruhigen Kontrollframes komplett schlafen legen (0% CPU & 0% GPU!)
 if (cloudIdleFrames < 2) {
 cloudRafId = requestAnimationFrame(tick);
 } else {
 lastFrameTs = 0;
 }
 }
 };

 cloudTickFn = tick;
 // Erstes Bild sofort synchron setzen -> kein Hüpfen beim Öffnen, Loop startet erst bei Bewegung!
 renderOneFrame();
 }

 const DIALOG_OVERLAY_DURATION_MS = 560;
 let dialogOverlayEndHandler = null;
 let dialogOpenAnimTimer = null;

 function clearDialogOverlayAnimWatchers(ov) {
 if (dialogCloseTimer) {
 clearTimeout(dialogCloseTimer);
 dialogCloseTimer = null;
 }
 if (dialogOpenAnimTimer) {
 clearTimeout(dialogOpenAnimTimer);
 dialogOpenAnimTimer = null;
 }
 if (ov && dialogOverlayEndHandler) {
 ov.removeEventListener("transitionend", dialogOverlayEndHandler);
 dialogOverlayEndHandler = null;
 }
 }

 function openDialogGraphOverlay() {
 const ov = document.getElementById("dialogGraphOverlay");
 if (!ov) return;
 clearDialogOverlayAnimWatchers(ov);
 ov.style.transition = "";
 ov.style.transform = "";
 ov.style.opacity = "";
 ov.classList.remove("hidden");
 if (cloudLevel === 0) {
 activeCategoryObj = null;
 activeRootNode = null;
 currentPhraseId = null;
 currentCustomText = null;
 currentCustomFollowups = [];
 dialogHistoryStack = [];
 }
 if (typeof applyNumpadHandedness === "function") applyNumpadHandedness();
 renderDialogOverlayView();

 document.body.classList.add("dialog-overlay-open");
 const reduceMotion = typeof window.isLiteModeActive === "function" ? window.isLiteModeActive() : false;
 if (reduceMotion) {
 ov.classList.add("is-open");
 document.body.classList.add("dialog-overlay-settled");
 return;
 }
 const finishOpen = () => {
 clearDialogOverlayAnimWatchers(ov);
 if (ov.classList.contains("is-open")) {
 document.body.classList.add("dialog-overlay-settled");
 }
 };
 dialogOverlayEndHandler = (ev) => {
 if (ev.target === ov && ev.propertyName === "transform") finishOpen();
 };
 ov.addEventListener("transitionend", dialogOverlayEndHandler);
 dialogOpenAnimTimer = setTimeout(finishOpen, DIALOG_OVERLAY_DURATION_MS + 80);

 // Doppeltes rAF sorgt dafür, dass Safari/Chrome/Brave erst den Startzustand malen (kein weißer Blitz)
 requestAnimationFrame(() => {
 requestAnimationFrame(() => {
 ov.classList.add("is-open");
 });
 });
 }

 function closeDialogGraphOverlay() {
 closeAllCloudPopouts(null);
 const ov = document.getElementById("dialogGraphOverlay");
 if (!ov || ov.classList.contains("hidden")) return;
 clearDialogOverlayAnimWatchers(ov);

 // Hintergrund sofort wieder sichtbar machen, bevor Overlay nach oben wegfährt
 document.body.classList.remove("dialog-overlay-settled");
 stopCloudAnimation();

 const finishClose = () => {
 clearDialogOverlayAnimWatchers(ov);
 document.body.classList.remove("dialog-overlay-open", "dialog-overlay-settled");
 ov.classList.add("hidden");
 ov.style.transition = "";
 ov.style.transform = "";
 ov.style.opacity = "";
 };

 const reduceMotion = typeof window.isLiteModeActive === "function" ? window.isLiteModeActive() : false;
 ov.style.transition = "";
 ov.classList.remove("is-open");
 if (reduceMotion) {
 finishClose();
 return;
 }
 dialogOverlayEndHandler = (ev) => {
 if (ev.target === ov && ev.propertyName === "transform") finishClose();
 };
 ov.addEventListener("transitionend", dialogOverlayEndHandler);
 dialogCloseTimer = setTimeout(finishClose, DIALOG_OVERLAY_DURATION_MS + 60);
 }

 function captureDialogSnapshot() {
 return {
 cloudLevel,
 activeCategoryObj,
 activeRootNode,
 currentStageIdx,
 currentPhraseId,
 currentTemplateVal,
 currentCustomText,
 currentCustomFollowups: [...currentCustomFollowups],
 currentAacItem: currentAacItem ? { ...currentAacItem } : null,
 activeBouquetId
 };
 }

 function restoreDialogSnapshot(snap) {
 if (!snap) return;
 cloudLevel = snap.cloudLevel;
 activeCategoryObj = snap.activeCategoryObj;
 activeRootNode = snap.activeRootNode;
 currentStageIdx = snap.currentStageIdx;
 currentPhraseId = snap.currentPhraseId;
 currentTemplateVal = snap.currentTemplateVal;
 currentCustomText = snap.currentCustomText;
 currentCustomFollowups = Array.isArray(snap.currentCustomFollowups) ? [...snap.currentCustomFollowups] : [];
 currentAacItem = snap.currentAacItem || null;
 activeBouquetId = snap.activeBouquetId || null;
 }

 function canDialogNavigateBack() {
 const atRoot = cloudLevel === 0 && !activeBouquetId && !dialogFilterQuery.trim();
 return !(atRoot && dialogHistoryStack.length === 0);
 }

 function canDialogNavigateForward() {
 return dialogForwardStack.length > 0;
 }

 function updateSemiNavButtons() {
 const backBtn = document.getElementById("semiNavBackBtn");
 const catsBtn = document.getElementById("semiNavCatsBtn");
 const fwdBtn = document.getElementById("semiNavFwdBtn");
 const atRoot = cloudLevel === 0 && !activeBouquetId && !dialogFilterQuery.trim();
 const canBack = canDialogNavigateBack();
 const canFwd = canDialogNavigateForward();
 if (backBtn) backBtn.disabled = !canBack;
 if (catsBtn) {
 // v14.35: Nie HTML-disabled setzen, damit Nach-oben-Ziehen zum Schließen auf JEDER Ebene funktioniert!
 catsBtn.disabled = false;
 catsBtn.classList.toggle("is-at-root", atRoot);
 }
 if (fwdBtn) fwdBtn.disabled = !canFwd;

 // 1A: Dezente Rand-Pfeile nur anzeigen, wenn Schritt tatsächlich möglich ist
 const cueL = document.getElementById("cloudEdgeCueLeft");
 const cueR = document.getElementById("cloudEdgeCueRight");
 cueL?.classList.toggle("is-available", canBack);
 cueR?.classList.toggle("is-available", canFwd);
 }

 function triggerCloudEdgeTapFeedback(side) {
 const reduceMotion = typeof window.isLiteModeActive === "function" ? window.isLiteModeActive() : false;
 if (reduceMotion) return;
 const wave = document.getElementById(side === "left" ? "cloudEdgeWaveLeft" : "cloudEdgeWaveRight");
 const cue = document.getElementById(side === "left" ? "cloudEdgeCueLeft" : "cloudEdgeCueRight");
 if (wave && typeof wave.animate === "function") {
 wave.getAnimations?.().forEach((a) => a.cancel());
 wave.animate(
 [
 { opacity: 0, transform: side === "left" ? "translateX(-14%)" : "translateX(14%)" },
 { opacity: 1, transform: "translateX(0%)", offset: 0.25 },
 { opacity: 0, transform: "translateX(0%)" }
 ],
 { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
 );
 }
 if (cue && typeof cue.animate === "function") {
 cue.getAnimations?.().forEach((a) => a.cancel());
 cue.animate(
 [
 { transform: "translateY(-50%) scale(1)", opacity: 0.55 },
 { transform: side === "left" ? "translateY(-50%) translateX(-4px) scale(1.24)" : "translateY(-50%) translateX(4px) scale(1.24)", opacity: 1, offset: 0.32 },
 { transform: "translateY(-50%) scale(1)", opacity: 0.55 }
 ],
 { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
 );
 }
 }

 function navigateDialogStepBack() {
 if (dialogFilterQuery.trim()) {
 dialogFilterQuery = "";
 const fInp = document.getElementById("dialogFilterInput");
 if (fInp) fInp.value = "";
 setDialogSearchOpen(false);
 renderDialogOverlayView();
 return;
 }
 if (activeBouquetId) {
 dialogForwardStack.push(captureDialogSnapshot());
 activeBouquetId = null;
 renderDialogOverlayView();
 return;
 }
 if (dialogHistoryStack.length) {
 dialogForwardStack.push(captureDialogSnapshot());
 restoreDialogSnapshot(dialogHistoryStack.pop());
 renderDialogOverlayView();
 return;
 }
 if (cloudLevel === 2) {
 dialogForwardStack.push(captureDialogSnapshot());
 cloudLevel = 1;
 activeRootNode = null;
 currentStageIdx = -1;
 currentPhraseId = null;
 currentTemplateVal = undefined;
 currentCustomText = null;
 currentCustomFollowups = [];
 setDialogActiveCardVisible(false);
 renderDialogOverlayView();
 return;
 }
 if (cloudLevel === 1) {
 dialogForwardStack.push(captureDialogSnapshot());
 cloudLevel = 0;
 activeCategoryObj = null;
 setDialogActiveCardVisible(false);
 renderDialogOverlayView();
 }
 }

 function navigateDialogStepForward() {
 if (!dialogForwardStack.length) return;
 dialogHistoryStack.push(captureDialogSnapshot());
 restoreDialogSnapshot(dialogForwardStack.pop());
 renderDialogOverlayView();
 }

 function resetToDialogCategories(saveForForward = false) {
 if (saveForForward && cloudLevel > 0) {
 dialogForwardStack.push(captureDialogSnapshot());
 } else if (!saveForForward) {
 dialogForwardStack = [];
 }
 cloudLevel = 0;
 activeCategoryObj = null;
 activeRootNode = null;
 currentStageIdx = -1;
 currentPhraseId = null;
 currentTemplateVal = undefined;
 currentCustomText = null;
 currentCustomFollowups = [];
 currentAacItem = null;
 activeBouquetId = null;
 dialogHistoryStack = [];
 dialogFilterQuery = "";
 const fInp = document.getElementById("dialogFilterInput");
 if (fInp) fInp.value = "";
 setDialogSearchOpen(false);
 setDialogActiveCardVisible(false);
 renderDialogOverlayView();
 }

 // v15.15: Kombiniert aktiven Satz + 1-Wort-Blumenstrauß 100 % offline in allen 17 Sprachen
 function combinePhraseWithWord(baseTxt, wordTxt) {
 const b = String(baseTxt || "").trim();
 const w = String(wordTxt || "").trim();
 if (!b) return w;
 if (!w) return b;
 if (/…|\.\.\./.test(b)) return b.replace(/…|\.\.\./, w);
 return `${b.replace(/[?.!؟]+$/, "")}: ${w}`;
 }

 function buildAacI18nMap(aacItem) {
 if (!aacItem || !aacItem.wordMap) return null;
 const out = {};
 Object.keys(aacItem.wordMap).forEach((lc) => {
 const w = aacItem.wordMap[lc];
 if (aacItem.basePhraseId) {
 const base = getDialogText(aacItem.basePhraseId, lc, aacItem.baseTemplateVal);
 out[lc] = combinePhraseWithWord(base, w);
 } else {
 out[lc] = w;
 }
 });
 return out;
 }

 function getCurrentActiveText(langCode) {
 if (currentCustomText) return currentCustomText;
 if (currentAacItem && currentAacItem.wordMap) {
 const w = currentAacItem.wordMap[langCode] || currentAacItem.wordMap.de || currentAacItem.wordMap.en || "";
 if (currentAacItem.basePhraseId) {
 const base = getDialogText(currentAacItem.basePhraseId, langCode, currentAacItem.baseTemplateVal);
 return combinePhraseWithWord(base, w);
 }
 return w;
 }
 if (!currentPhraseId) return "";
 return getDialogText(currentPhraseId, langCode, currentTemplateVal);
 }

 function getCurrentCardThreadCandidate() {
 const uiLang = AppState.appLang || "de";
 const tgtLang = AppState.defaultTargetLang || "en";
 const srcText = getCurrentActiveText(uiLang);
 const primaryStrong = document.querySelector("#dialogMultiLangGrid .ml-item.is-primary-target .ml-target-main");
 const tgtText = (primaryStrong?.textContent && primaryStrong.textContent !== "…")
 ? primaryStrong.textContent.trim()
 : getCurrentActiveText(tgtLang);
 const pronText = buildFastBubblePronunciation(tgtText, tgtLang);
 return {
 phraseId: currentAacItem ? null : (currentPhraseId || null),
 templateVal: currentAacItem ? null : (currentTemplateVal || null),
 i18n: currentAacItem ? buildAacI18nMap(currentAacItem) : null,
 srcLang: uiLang,
 tgtLang,
 srcText,
 tgtText,
 pronText
 };
 }

 function isCurrentPhrasePinned() {
 if (typeof window.findItemIndexInActiveThread === "function") {
 return window.findItemIndexInActiveThread(getCurrentCardThreadCandidate()) >= 0;
 }
 const txtDe = getCurrentActiveText("de");
 if (!txtDe) return false;
 return getQuickOwnPhrases().some((x) => (currentPhraseId && x.phraseId === currentPhraseId) || x.de === txtDe);
 }

 function setDialogActiveCardVisible(show) {
 const card = document.getElementById("dialogActiveCard");
 const ov = document.getElementById("dialogGraphOverlay");
 if (card) card.classList.toggle("hidden", !show);
 if (ov) ov.classList.toggle("has-active-card", !!show);
 }

 function updateDialogPinButtonState() {
 const btn = document.getElementById("dialogPinBtn");
 const badge = document.getElementById("dialogPinCountBadge");
 const card = document.getElementById("dialogActiveCard");
 const pill = document.getElementById("dialogThreadPillBtn");
 const pillTxt = document.getElementById("dialogThreadPillText");
 const pinned = isCurrentPhrasePinned();
 const th = typeof window.getActiveThread === "function" ? window.getActiveThread() : null;
 const count = th ? th.items.length : 0;

 if (btn) {
 btn.classList.toggle("active", pinned);
 btn.setAttribute("aria-pressed", pinned ? "true" : "false");
 btn.title = pinned ? "Im Faden angepinnt (erneut tippen zum Entfernen)" : "Satz an den aktiven Faden pinnen";
 }
 if (badge) {
 badge.textContent = String(count);
 badge.classList.toggle("hidden", count === 0);
 }
 if (card) {
 card.classList.toggle("is-pinned-in-thread", pinned);
 }
 if (pill && pillTxt) {
 document.getElementById("dialogCardThreadRow")?.classList.toggle("hidden", count === 0);
 pillTxt.textContent = `${window.getThreadDisplayName ? window.getThreadDisplayName(th) : (th?.name || t("threadDefaultName"))} · ${count}`;
 }
 }

 // =========================================================================
 // V14.16.1 (3A): OFFLINE ZAHLEN-ZU-WÖRTERN (16 SPRACHEN) & UMSCHRIFT (5 SCHRIFTEN)
 // =========================================================================
 const MB_NUM_DECIMAL_WORD = {
 de: "Komma", tr: "virgül", fr: "virgule", en: "point", ku: "komma", ary: "fasila",
 it: "virgola", es: "coma", pt: "vírgula", sq: "presje", bks: "zarez", pl: "przecinek",
 ta: "pulli", ti: "netbi", uk: "koma", ru: "zapyataya"
 };

 function mbIntToWords(n, lang) {
 n = Math.floor(Math.abs(Number(n)));
 if (!Number.isFinite(n)) return "";
 if (n > 999999) return String(n).split("").map((d) => mbIntToWords(Number(d), lang)).join(" ");

 const simpleDict = (z, ones, tens, hundFn, thouFn, joiner = " ", tenJoin = " ") => {
 if (n === 0) return z;
 const under1000 = (x) => {
 if (x === 0) return "";
 const parts = [];
 if (x >= 100) {
 parts.push(hundFn(Math.floor(x / 100)));
 x %= 100;
 }
 if (x > 0) {
 if (x < ones.length && ones[x]) {
 parts.push(ones[x]);
 } else {
 const t = Math.floor(x / 10);
 const u = x % 10;
 parts.push(u ? (tens[t] + tenJoin + ones[u]) : tens[t]);
 }
 }
 return parts.filter(Boolean).join(joiner);
 };
 if (n < 1000) return under1000(n);
 const th = Math.floor(n / 1000);
 const rem = n % 1000;
 return [thouFn(th, under1000), rem ? under1000(rem) : ""].filter(Boolean).join(" ");
 };

 switch (lang) {
 case "de": {
 if (n === 0) return "null";
 const o = ["", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun",
 "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
 const t = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
 const u1000 = (x) => {
 let s = "";
 if (x >= 100) {
 const h = Math.floor(x / 100);
 s += (h === 1 ? "ein" : o[h]) + "hundert";
 x %= 100;
 }
 if (x > 0) {
 if (x < 20) s += o[x];
 else {
 const u = x % 10, d = Math.floor(x / 10);
 s += u ? ((u === 1 ? "ein" : o[u]) + "und" + t[d]) : t[d];
 }
 }
 return s;
 };
 if (n < 1000) return u1000(n);
 const th = Math.floor(n / 1000), r = n % 1000;
 return (th === 1 ? "eintausend" : u1000(th) + "tausend") + (r ? u1000(r) : "");
 }
 case "en": {
 const o = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
 "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
 const t = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
 return simpleDict("zero", o, t, (h) => o[h] + " hundred", (th, u) => u(th) + " thousand", " ", "-");
 }
 case "fr": {
 if (n === 0) return "zéro";
 const o = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
 "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
 const t = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "septante", "huitante", "nonante"];
 const u100 = (x) => {
 if (x < 20) return o[x];
 if (x >= 70 && x < 80) return x === 71 ? "soixante et onze" : "soixante-" + o[x - 60];
 if (x >= 80 && x < 100) return x === 80 ? "quatre-vingts" : "quatre-vingt-" + o[x - 80];
 const d = Math.floor(x / 10), u = x % 10;
 if (u === 0) return t[d];
 if (u === 1) return t[d] + " et un";
 return t[d] + "-" + o[u];
 };
 const u1000 = (x) => {
 const p = [];
 if (x >= 100) {
 const h = Math.floor(x / 100);
 const rem = x % 100;
 p.push(h === 1 ? "cent" : o[h] + (rem === 0 ? " cents" : " cent"));
 x = rem;
 }
 if (x > 0) p.push(u100(x));
 return p.join(" ");
 };
 if (n < 1000) return u1000(n);
 const th = Math.floor(n / 1000), r = n % 1000;
 return [(th === 1 ? "mille" : u1000(th) + " mille"), r ? u1000(r) : ""].filter(Boolean).join(" ");
 }
 case "tr": {
 const o = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
 const t = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
 return simpleDict("sıfır", o, t, (h) => (h === 1 ? "yüz" : o[h] + " yüz"), (th, u) => (th === 1 ? "bin" : u(th) + " bin"));
 }
 case "ku": {
 const o = ["", "yek", "du", "sê", "çar", "pênc", "şeş", "heft", "heşt", "neh",
 "deh", "yazdeh", "duwazdeh", "sêzdeh", "çardeh", "pazdeh", "şazdeh", "hevdeh", "hejdeh", "nozdeh"];
 const t = ["", "", "bîst", "sî", "çil", "pêncî", "şêst", "heftê", "heştê", "nod"];
 return simpleDict("sifir", o, t, (h) => (h === 1 ? "sed" : o[h] + " sed"), (th, u) => (th === 1 ? "hezar" : u(th) + " hezar"), " û ", " û ");
 }
 case "ar": {
 if (n === 0) return "sifr";
 const o = ["", "wahid", "ithnan", "thalatha", "arbaa", "khamsa", "sitta", "saba", "thamaniya", "tisa",
 "ashara", "ahada ashar", "ithna ashar", "thalathata ashar", "arbaata ashar", "khamsata ashar", "sittata ashar", "sabata ashar", "thamaniyata ashar", "tisata ashar"];
 const t = ["", "", "ishrun", "thalathun", "arbaun", "khamsun", "sittun", "sabun", "thamanun", "tisun"];
 const u100 = (x) => {
 if (x < 20) return o[x];
 const d = Math.floor(x / 10), u = x % 10;
 return u ? (o[u] + " wa " + t[d]) : t[d];
 };
 const hNames = ["", "mia", "miatan", "thalathumia", "arbaumia", "khamsumia", "sittumia", "sabumia", "thamanumia", "tisumia"];
 const u1000 = (x) => {
 const p = [];
 if (x >= 100) { p.push(hNames[Math.floor(x / 100)]); x %= 100; }
 if (x > 0) p.push(u100(x));
 return p.join(" wa ");
 };
 if (n < 1000) return u1000(n);
 const th = Math.floor(n / 1000), r = n % 1000;
 const thPart = th === 1 ? "alf" : th === 2 ? "alfan" : (u1000(th) + " alaf");
 return r ? (thPart + " wa " + u1000(r)) : thPart;
 }
 case "ary": {
 if (n === 0) return "sifr";
 const o = ["", "wahed", "jouj", "tlata", "rabaa", "khamsa", "setta", "sebaa", "tmanya", "tsoud",
 "achra", "hdach", "tnach", "tltach", "rbatach", "khmstach", "settach", "sbatach", "tmntach", "tsatach"];
 const t = ["", "", "achrin", "tlatin", "rbaain", "khamsin", "settin", "sbaain", "tmanin", "tsain"];
 const u100 = (x) => {
 if (x < 20) return o[x];
 const d = Math.floor(x / 10), u = x % 10;
 return u ? (o[u] + " u " + t[d]) : t[d];
 };
 const hNames = ["", "mya", "mitayn", "tltmya", "rbaamya", "khamsmya", "settmya", "sbaamya", "tmnmya", "tsamya"];
 const u1000 = (x) => {
 const p = [];
 if (x >= 100) { p.push(hNames[Math.floor(x / 100)]); x %= 100; }
 if (x > 0) p.push(u100(x));
 return p.join(" u ");
 };
 if (n < 1000) return u1000(n);
 const th = Math.floor(n / 1000), r = n % 1000;
 const thStr = th === 1 ? "alf" : (th === 2 ? "alfayn" : u1000(th) + " alaf");
 return [thStr, r ? u1000(r) : ""].filter(Boolean).join(" u ");
 }
 case "it": {
 if (n === 0) return "zero";
 const o = ["", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove",
 "dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove"];
 const t = ["", "", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"];
 const u100 = (x) => {
 if (x < 20) return o[x];
 const d = Math.floor(x / 10), u = x % 10;
 if (!u) return t[d];
 const base = (u === 1 || u === 8) ? t[d].slice(0, -1) : t[d];
 return base + (u === 3 ? "tré" : o[u]);
 };
 const u1000 = (x) => {
 let s = "";
 if (x >= 100) {
 const h = Math.floor(x / 100);
 s += (h === 1 ? "cento" : o[h] + "cento");
 x %= 100;
 }
 if (x > 0) s += u100(x);
 return s;
 };
 if (n < 1000) return u1000(n);
 const th = Math.floor(n / 1000), r = n % 1000;
 return (th === 1 ? "mille" : u1000(th) + "mila") + (r ? u1000(r) : "");
 }
 case "es": {
 if (n === 0) return "cero";
 const o = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
 "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve",
 "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
 const t = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
 const hN = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
 const u1000 = (x) => {
 if (x === 100) return "cien";
 const p = [];
 if (x >= 100) { p.push(hN[Math.floor(x / 100)]); x %= 100; }
 if (x > 0) {
 if (x < 30) p.push(o[x]);
 else {
 const d = Math.floor(x / 10), u = x % 10;
 p.push(u ? (t[d] + " y " + o[u]) : t[d]);
 }
 }
 return p.join(" ");
 };
 if (n < 1000) return u1000(n);
 const th = Math.floor(n / 1000), r = n % 1000;
 return [(th === 1 ? "mil" : u1000(th) + " mil"), r ? u1000(r) : ""].filter(Boolean).join(" ");
 }
 case "pt": {
 if (n === 0) return "zero";
 const o = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove",
 "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
 const t = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
 const hN = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
 const u1000 = (x) => {
 if (x === 100) return "cem";
 const p = [];
 if (x >= 100) { p.push(hN[Math.floor(x / 100)]); x %= 100; }
 if (x > 0) {
 if (x < 20) p.push(o[x]);
 else {
 const d = Math.floor(x / 10), u = x % 10;
 p.push(u ? (t[d] + " e " + o[u]) : t[d]);
 }
 }
 return p.join(" e ");
 };
 if (n < 1000) return u1000(n);
 const th = Math.floor(n / 1000), r = n % 1000;
 return [(th === 1 ? "mil" : u1000(th) + " mil"), r ? u1000(r) : ""].filter(Boolean).join(" ");
 }
 case "sq": {
 const o = ["", "një", "dy", "tre", "katër", "pesë", "gjashtë", "shtatë", "tetë", "nëntë",
 "dhjetë", "njëmbëdhjetë", "dymbëdhjetë", "trembëdhjetë", "katërmbëdhjetë", "pesëmbëdhjetë", "gjashtëmbëdhjetë", "shtatëmbëdhjetë", "tetëmbëdhjetë", "nëntëmbëdhjetë"];
 const t = ["", "", "njëzet", "tridhjetë", "dyzet", "pesëdhjetë", "gjashtëdhjetë", "shtatëdhjetë", "tetëdhjetë", "nëntëdhjetë"];
 return simpleDict("zero", o, t, (h) => o[h] + "qind", (th, u) => u(th) + " mijë", " e ", " e ");
 }
 case "bks": {
 const o = ["", "jedan", "dva", "tri", "četiri", "pet", "šest", "sedam", "osam", "devet",
 "deset", "jedanaest", "dvanaest", "trinaest", "četrnaest", "petnaest", "šesnaest", "sedamnaest", "osamnaest", "devetnaest"];
 const t = ["", "", "dvadeset", "trideset", "četrdeset", "pedeset", "šezdeset", "sedamdeset", "osamdeset", "devedeset"];
 const hN = ["", "sto", "dvjesto", "tristo", "četiristo", "petsto", "šeststo", "sedamsto", "osamsto", "devetsto"];
 return simpleDict("nula", o, t, (h) => hN[h], (th, u) => (th === 1 ? "hiljadu" : u(th) + " hiljada"));
 }
 case "pl": {
 const o = ["", "jeden", "dwa", "trzy", "cztery", "pięć", "sześć", "siedem", "osiem", "dziewięć",
 "dziesięć", "jedenaście", "dwanaście", "trzynaście", "czternaście", "piętnaście", "szesnaście", "siedemnaście", "osiemnaście", "dziewiętnaście"];
 const t = ["", "", "dwadzieścia", "trzydzieści", "czterdzieści", "pięćdziesiąt", "sześćdziesiąt", "siedemdziesiąt", "osiemdziesiąt", "dziewięćdziesiąt"];
 const hN = ["", "sto", "dwieście", "trzysta", "czterysta", "pięćset", "sześćset", "siedemset", "osiemset", "dziewięćset"];
 return simpleDict("zero", o, t, (h) => hN[h], (th, u) => (th === 1 ? "tysiąc" : u(th) + " tysięcy"));
 }
 case "ru": {
 const o = ["", "odin", "dva", "tri", "chetyre", "pyat'", "shest'", "sem'", "vosem'", "devyat'",
 "desyat'", "odinnadtsat'", "dvenadtsat'", "trinadtsat'", "chetyrnadtsat'", "pyatnadtsat'", "shestnadtsat'", "semnadtsat'", "vosemnadtsat'", "devyatnadtsat'"];
 const t = ["", "", "dvadtsat'", "tridtsat'", "sorok", "pyat'desyat", "shest'desyat", "sem'desyat", "vosem'desyat", "devyanosto"];
 const hN = ["", "sto", "dvesti", "trista", "chetyresta", "pyat'sot", "shest'sot", "sem'sot", "vosem'sot", "devyat'sot"];
 return simpleDict("nol'", o, t, (h) => hN[h], (th, u) => (th === 1 ? "tysyacha" : u(th) + " tysyach"));
 }
 case "uk": {
 const o = ["", "odyn", "dva", "try", "chotyry", "p'yat'", "shist'", "sim", "visim", "dev'yat'",
 "desyat'", "odynadtsyat'", "dvanadtsyat'", "trynadtsyat'", "chotyrnadtsyat'", "p'yatnadtsyat'", "shistnadtsyat'", "simnadtsyat'", "visimnadtsyat'", "dev'yatnadtsyat'"];
 const t = ["", "", "dvadtsyat'", "trydtsyat'", "sorok", "p'yatdesyat", "shistdesyat", "simdesyat", "visimdesyat", "dev'yanosto"];
 const hN = ["", "sto", "dvisti", "trysta", "chotyrysta", "p'yatsot", "shistsot", "simsot", "visimsot", "dev'yatsot"];
 return simpleDict("nul'", o, t, (h) => hN[h], (th, u) => (th === 1 ? "tysyacha" : u(th) + " tysyach"));
 }
 case "ta": {
 const o = ["", "onru", "irandu", "moonru", "naanku", "ainthu", "aaru", "ezhu", "ettu", "onpathu",
 "patthu", "pathinonru", "pannirandu", "pathinmoonru", "pathinaanku", "pathinainthu", "pathinaaru", "pathinezhu", "pathinettu", "pathonpathu"];
 const t = ["", "", "irupathu", "muppathu", "naarpathu", "aimpathu", "arupathu", "ezhupathu", "enpathu", "thonnooru"];
 const hN = ["", "nooru", "irunooru", "munnooru", "naanooru", "ainooru", "arunooru", "ezhunooru", "ennooru", "thollayiram"];
 return simpleDict("poojiyam", o, t, (h) => hN[h], (th, u) => (th === 1 ? "aayiram" : u(th) + " aayiram"));
 }
 case "ti": {
 const o = ["", "hade", "kltte", "seleste", "arbaete", "hamushte", "shidushte", "shewaete", "shemonte", "teshaete",
 "aserte", "aserte-hade", "aserte-kltte", "aserte-seleste", "aserte-arbaete", "aserte-hamushte", "aserte-shidushte", "aserte-shewaete", "aserte-shemonte", "aserte-teshaete"];
 const t = ["", "", "isra", "selasa", "arbaa", "hamsa", "susa", "sebaa", "semanya", "tesaa"];
 return simpleDict("zero", o, t, (h) => (h === 1 ? "mi'iti" : o[h] + " mi'iti"), (th, u) => (th === 1 ? "shih" : u(th) + " shih"));
 }
 default:
 return String(n);
 }
 }

 function mbNumberTokenToWords(token, lang) {
 const clean = token.trim();
 // Uhrzeit z.B. 14:30
 if (/^\d{1,2}:\d{2}$/.test(clean)) {
 const [hh, mm] = clean.split(":").map((x) => parseInt(x, 10));
 const hW = mbIntToWords(hh, lang);
 const mW = mm === 0 ? "" : mbIntToWords(mm, lang);
 return mW ? `${hW} ${mW}` : hW;
 }
 // Dezimalzahl z.B. 2.5 oder 2,5
 if (/^\d+[.,]\d+$/.test(clean)) {
 const [intPart, decPart] = clean.split(/[.,]/);
 const decWord = MB_NUM_DECIMAL_WORD[lang] || "Komma";
 const decSpoken = decPart.length <= 2
 ? mbIntToWords(parseInt(decPart, 10), lang)
 : decPart.split("").map((d) => mbIntToWords(Number(d), lang)).join(" ");
 return `${mbIntToWords(parseInt(intPart, 10), lang)} ${decWord} ${decSpoken}`;
 }
 if (/^\d+$/.test(clean)) {
 return mbIntToWords(parseInt(clean, 10), lang);
 }
 return clean;
 }

 function mbExpandNumbersInText(text, lang) {
 if (!text) return "";
 // Ersetze Zahlen/Uhrzeiten/Dezimalzahlen durch gesprochene Wörter
 return String(text).replace(/\d{1,2}:\d{2}|\d+[.,]\d+|\d+/g, (match) => mbNumberTokenToWords(match, lang));
 }

 // Automatische lateinische Umschrift für die 5 fremden Schriften (ary, ru, uk, ta, ti)
 const MB_TRANSLIT_CYR_RU = {
 а:"a", б:"b", в:"v", г:"g", д:"d", е:"ye", ё:"yo", ж:"zh", з:"z", и:"i", й:"y",
 к:"k", л:"l", м:"m", н:"n", о:"o", п:"p", р:"r", с:"s", т:"t", у:"u", ф:"f",
 х:"kh", ц:"ts", ч:"ch", ш:"sh", щ:"shch", ъ:"", ы:"y", ь:"'", э:"e", ю:"yu", я:"ya"
 };
 const MB_TRANSLIT_CYR_UK = {
 а:"a", б:"b", в:"v", г:"h", ґ:"g", д:"d", е:"e", є:"ye", ж:"zh", з:"z", и:"y",
 і:"i", ї:"yi", й:"y", к:"k", л:"l", м:"m", н:"n", о:"o", п:"p", р:"r", с:"s",
 т:"t", у:"u", ф:"f", х:"kh", ц:"ts", ч:"ch", ш:"sh", щ:"shch", ь:"'", ю:"yu", я:"ya"
 };
 const MB_TRANSLIT_AR = {
 ا:"a", أ:"a", إ:"i", آ:"aa", ٱ:"a", ب:"b", ت:"t", ث:"th", ج:"j", ح:"h", خ:"kh",
 د:"d", ذ:"dh", ر:"r", ز:"z", س:"s", ش:"sh", ص:"s", ض:"d", ط:"t", ظ:"z", ع:"a",
 غ:"gh", ف:"f", ق:"q", ك:"k", ک:"k", ل:"l", م:"m", ن:"n", ه:"h", و:"w", ي:"y", ى:"a",
 ة:"a", ء:"'", ئ:"i", ؤ:"u", گ:"g", چ:"ch", پ:"p", ڤ:"v",
 "َ":"a", "ُ":"u", "ِ":"i", "ً":"an", "ٌ":"un", "ٍ":"in", "ْ":"", "ّ":""
 };
 const MB_TA_VOWELS = {
 "அ":"a","ஆ":"aa","இ":"i","ஈ":"ee","உ":"u","ஊ":"oo","எ":"e","ஏ":"ae","ஐ":"ai","ஒ":"o","ஓ":"oa","ஔ":"au"
 };
 const MB_TA_CONS = {
 "க":"k","ங":"ng","ச":"ch","ஞ":"nj","ட":"t","ண":"n","த":"th","ந":"n","ப":"p","ம":"m",
 "ய":"y","ர":"r","ல":"l","வ":"v","ழ":"zh","ள":"l","ற":"r","ன":"n","ஜ":"j","ஷ":"sh","ஸ":"s","ஹ":"h"
 };
 const MB_TA_SIGNS = {
 "ா":"aa","ி":"i","ீ":"ee","ு":"u","ூ":"oo","ெ":"e","ே":"ae","ை":"ai","ொ":"o","ோ":"oa","ௌ":"au","்":""
 };
 // Ge'ez / Tigrinya Silbenschrift (Basis-Konsonantenreihe * 7 Vokale: e, u, i, a, ie, -, o)
 const MB_TI_VOWELS = ["e", "u", "i", "a", "ie", "", "o", "wa"];
 const MB_TI_BASES = [
 [0x1200,"h"],[0x1208,"l"],[0x1210,"h"],[0x1218,"m"],[0x1220,"s"],[0x1228,"r"],
 [0x1230,"s"],[0x1238,"sh"],[0x1240,"q"],[0x1250,"qh"],[0x1260,"b"],[0x1268,"v"],
 [0x1270,"t"],[0x1278,"ch"],[0x1280,"h"],[0x1290,"n"],[0x1298,"ny"],[0x12A0,"a"],
 [0x12A8,"k"],[0x12B8,"kh"],[0x12C8,"w"],[0x12D0,"a"],[0x12D8,"z"],[0x12E0,"zh"],
 [0x12E8,"y"],[0x12F0,"d"],[0x1300,"j"],[0x1308,"g"],[0x1320,"t'"],[0x1328,"ch'"],
 [0x1330,"p'"],[0x1338,"ts"],[0x1340,"ts"],[0x1348,"f"],[0x1350,"p"]
 ];

 function mbTransliterateToLatin(text, lang) {
 if (!text) return "";
 if (lang === "ru" || lang === "uk") {
 const map = lang === "uk" ? MB_TRANSLIT_CYR_UK : MB_TRANSLIT_CYR_RU;
 let out = "";
 for (const ch of text) {
 const low = ch.toLowerCase();
 if (map[low] !== undefined) {
 const tr = map[low];
 out += (ch !== low && tr.length) ? (tr[0].toUpperCase() + tr.slice(1)) : tr;
 } else {
 out += ch;
 }
 }
 return out;
 }
 if (lang === "ar" || lang === "ary") {
 let out = "";
 for (const ch of text) {
 if (MB_TRANSLIT_AR[ch] !== undefined) out += MB_TRANSLIT_AR[ch];
 else if (ch === "؟") out += "?";
 else if (ch === "،") out += ",";
 else out += ch;
 }
 return out.replace(/\s+/g, " ").trim();
 }
 if (lang === "ta") {
 const chars = Array.from(text);
 let out = "";
 for (let i = 0; i < chars.length; i++) {
 const c = chars[i];
 if (MB_TA_VOWELS[c]) {
 out += MB_TA_VOWELS[c];
 } else if (MB_TA_CONS[c]) {
 const nxt = chars[i + 1];
 if (nxt && MB_TA_SIGNS[nxt] !== undefined) {
 out += MB_TA_CONS[c] + MB_TA_SIGNS[nxt];
 i++;
 } else {
 out += MB_TA_CONS[c] + "a";
 }
 } else {
 out += c;
 }
 }
 return out;
 }
 if (lang === "ti") {
 let out = "";
 for (const ch of text) {
 const cp = ch.codePointAt(0);
 if (cp >= 0x1200 && cp <= 0x1357) {
 let matched = false;
 for (let j = MB_TI_BASES.length - 1; j >= 0; j--) {
 const [base, cons] = MB_TI_BASES[j];
 if (cp >= base && cp < base + 8) {
 const v = MB_TI_VOWELS[cp - base] || "";
 out += (cons === "a" ? (v || "a") : (cons + v));
 matched = true;
 break;
 }
 }
 if (!matched) out += ch;
 } else if (cp === 0x1361) {
 out += " ";
 } else if (cp === 0x1362) {
 out += ".";
 } else if (cp === 0x1363) {
 out += ",";
 } else if (cp === 0x1367) {
 out += "?";
 } else {
 out += ch;
 }
 }
 return out.replace(/\s+/g, " ").trim();
 }
 return text;
 }

 function buildFastBubblePronunciation(text, langCode) {
 if (!text || text === "…") return "";
 const hasDigits = /\d/.test(text);
 const isNonLatin = ["ar", "ary", "ru", "uk", "ta", "ti"].includes(langCode);

 if (isNonLatin) {
 // Erst Zahlen in gesprochene Wörter wandeln, dann fremde Schrift in lateinische Lesehilfe
 const withNumWords = hasDigits ? mbExpandNumbersInText(text, langCode) : text;
 const latin = mbTransliterateToLatin(withNumWords, langCode).replace(/\s+/g, " ").trim();
 return latin && latin !== text ? latin : "";
 }

 // Bei lateinischen Schriften: Zahlen immer vollständig als Wörter ausschreiben
 if (hasDigits) {
 const expanded = mbExpandNumbersInText(text, langCode).replace(/\s+/g, " ").trim();
 return expanded && expanded !== text ? expanded : "";
 }
 return "";
 }

 function openFullscreenShowCard(mainText, langCode, subText) {
 // v14.37: Wenn der aktive Faden diesen Satz enthält (und >= 2 Sätze hat),
 // direkt im iPhone-Wecker-Rollrad ab diesem Satz öffnen!
 if (typeof window.getActiveThread === "function" && typeof window.openThreadWheelShowCard === "function") {
 const th = window.getActiveThread();
 if (th && th.items.length >= 2) {
 const idx = th.items.findIndex((it) => {
 const d = typeof window.getThreadItemDisplay === "function" ? window.getThreadItemDisplay(it) : it;
 return (d.tgtText === mainText) || (subText && d.srcText === subText);
 });
 if (idx >= 0) {
 window.openThreadWheelShowCard(th, idx);
 return;
 }
 }
 }
 if (typeof window.resetShowCardWheelState === "function") window.resetShowCardWheelState();
 const el = document.getElementById("fullscreenShowCard");
 const tag = document.getElementById("showCardLangTag");
 const main = document.getElementById("showCardMainText");
 const sub = document.getElementById("showCardSubText");
 const spk = document.getElementById("showCardSpeakBtn");
 const cpy = document.getElementById("showCardCopyBtn");
 if (!el || !main) return;

 if (tag) tag.textContent = LANG_META[langCode]?.name || langCode;
 main.dir = LANG_META[langCode]?.dir || "ltr";
 main.textContent = mainText;
 const pronEl = document.getElementById("showCardPronText");
 if (pronEl) {
 const pLine = buildFastBubblePronunciation(mainText, langCode);
 pronEl.textContent = pLine ? `🗣️ ${pLine}` : "";
 }
 if (sub) sub.textContent = subText || "";

 if (spk) {
 const canSpk = canSpeakLang(langCode);
 spk.classList.toggle("hidden", !canSpk);
 spk.onclick = (ev) => { ev.stopPropagation(); speakText(mainText, langCode); };
 }
 if (cpy) {
 cpy.onclick = (ev) => {
 ev.stopPropagation();
 navigator.clipboard?.writeText(mainText);
 showAppToast(t("statusCopied"));
 };
 }
 el.classList.remove("hidden");
 }

 function closeFullscreenShowCard() {
 if (typeof window.resetShowCardWheelState === "function") window.resetShowCardWheelState();
 document.getElementById("fullscreenShowCard")?.classList.add("hidden");
 }

 function jumpToTandemWithCurrentPhrase() {
 const srcLang = AppState.sourceLang;
 const tgtLang = AppState.defaultTargetLang;
 const srcTxt = getCurrentActiveText(srcLang);
 const tgtTxt = getCurrentActiveText(tgtLang);

 closeDialogGraphOverlay();
 switchTab("tandem");
 setTandemMode("180");

 if (srcTxt) {
 document.getElementById("meDisplay").textContent = srcTxt;
 document.getElementById("partnerDisplay").textContent = tgtTxt || srcTxt;
 document.getElementById("partnerSub").textContent = "";
 const jumpedPair = { [srcLang]: srcTxt, [tgtLang]: tgtTxt || srcTxt };
 lastMePair = jumpedPair;
 lastActiveTandemPair = jumpedPair;
 updateAudioControlsVisibility();
 }
 }

 let primaryCardSpeakLang = null;
 let primaryCardSpeakTextGetter = null;

 // v15.14/v15.15: Zentrale Popout-Steuerung — 123, Kernwörter, Fäden & Suche schließen sich immer garantiert gegenseitig
 function closeAllCloudPopouts(except) {
 if (except !== "numpad" && window.isNumpadPopoutOpen && typeof toggleNumpadPopout === "function") {
 toggleNumpadPopout(false);
 }
 if (except !== "threads" && typeof window.toggleCloudThreadPopout === "function") {
 const tPop = document.getElementById("cloudThreadPopout");
 if (tPop && !tPop.classList.contains("hidden")) window.toggleCloudThreadPopout(false);
 }
 if (except !== "core") {
 const cPop = document.getElementById("cloudCorePopout");
 if (cPop && !cPop.classList.contains("hidden")) toggleCoreWordsPopout(false);
 }
 if (except !== "search") {
 const sBar = document.getElementById("dialogFilterBar");
 if (sBar && !sBar.classList.contains("hidden")) setDialogSearchOpen(false);
 }
 }
 window.closeAllCloudPopouts = closeAllCloudPopouts;

 // v15.15: Festes Kernwörter-Popout (24 universelle Bausteine auf festen Motor-Planning-Plätzen)
 function renderCoreWordsPopout() {
 const grid = document.getElementById("cloudCoreGrid");
 const words = window.MERHABLAH_CORE_WORDS;
 if (!grid || !Array.isArray(words)) return;
 const uiLang = AppState.appLang || "de";
 const dir = LANG_META[uiLang]?.dir || "ltr";
 grid.innerHTML = "";
 words.forEach((cw) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = `cloud-core-cell grp-${cw.group || "resp"}`;
 btn.dir = dir;
 btn.textContent = cw.t?.[uiLang] || cw.t?.de || cw.id;
 btn.addEventListener("click", (ev) => {
 ev.stopPropagation();
 if (btn._longPressFiredAt && Date.now() - btn._longPressFiredAt < 650) return;
 currentAacItem = { wordMap: cw.t };
 currentCustomText = null;
 renderActiveDialogCard();
 triggerCardToolbarWave();
 toggleCoreWordsPopout(false);
 });
 attachBubbleLongPressPin(btn, () => {
 const tgtLang = AppState.defaultTargetLang || "en";
 const srcText = cw.t?.[uiLang] || cw.t?.de || "";
 const tgtText = cw.t?.[tgtLang] || cw.t?.en || srcText;
 return {
 phraseId: null,
 templateVal: null,
 i18n: { ...cw.t },
 srcLang: uiLang,
 tgtLang,
 srcText,
 tgtText,
 pronText: buildFastBubblePronunciation(tgtText, tgtLang)
 };
 });
 grid.appendChild(btn);
 });
 }

 function toggleCoreWordsPopout(forceOpen) {
 const pop = document.getElementById("cloudCorePopout");
 const btn = document.getElementById("cloudCoreMiniBtn");
 if (!pop) return;
 const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : pop.classList.contains("hidden");
 if (shouldOpen) {
 closeAllCloudPopouts("core");
 renderCoreWordsPopout();
 }
 pop.classList.toggle("hidden", !shouldOpen);
 btn?.classList.toggle("active", shouldOpen);
 btn?.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
 }
 window.toggleCoreWordsPopout = toggleCoreWordsPopout;

 function setDialogSearchOpen(open) {
 const bar = document.getElementById("dialogFilterBar");
 const btn = document.getElementById("cloudSearchToggleBtn");
 const inp = document.getElementById("dialogFilterInput");
 if (!bar) return;
 const shouldOpen = typeof open === "boolean" ? open : bar.classList.contains("hidden");
 if (shouldOpen) closeAllCloudPopouts("search");
 bar.classList.toggle("hidden", !shouldOpen);
 btn?.classList.toggle("active", shouldOpen);
 btn?.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
 if (shouldOpen) {
 setTimeout(() => inp?.focus(), 40);
 } else if (inp && dialogFilterQuery) {
 inp.value = "";
 dialogFilterQuery = "";
 renderDialogOverlayView();
 }
 }
 window.setDialogSearchOpen = setDialogSearchOpen;

 function renderActiveDialogCard() {
 const card = document.getElementById("dialogActiveCard");
 const srcTextEl = document.getElementById("dialogActiveSourceText");
 const gridEl = document.getElementById("dialogMultiLangGrid");
 const topSpeakBtn = document.getElementById("dialogCardSpeakBtn");
 if (!card || !srcTextEl || !gridEl) return;

 if (!currentPhraseId && !currentCustomText && !currentAacItem) {
 setDialogActiveCardVisible(false);
 return;
 }

 const uiLang = AppState.appLang;
 const heroTxt = getCurrentActiveText(uiLang);
 setDialogActiveCardVisible(true);
 srcTextEl.dir = LANG_META[uiLang]?.dir || "ltr";
 if (document.activeElement !== srcTextEl) {
 srcTextEl.value = heroTxt;
 }
 updateDialogPinButtonState();

 const displayLangs = getQuickCardLangs();
 // v14.34/v14.35: Zielsprache zuerst & prominent (eigene Muttersprache steht ruhig ganz unten)
 const targetOnlyLangs = displayLangs.filter((c) => c !== uiLang);
 const finalLangs = targetOnlyLangs.length ? targetOnlyLangs : displayLangs;
 gridEl.innerHTML = "";
 primaryCardSpeakLang = null;
 primaryCardSpeakTextGetter = null;
 topSpeakBtn?.classList.add("hidden");

 finalLangs.forEach((lCode, idx) => {
 const translated = getCurrentActiveText(lCode);
 const box = document.createElement("div");
 box.className = "ml-item" + (idx === 0 ? " is-primary-target" : "");
 box.dir = LANG_META[lCode]?.dir || "ltr";
 box.title = "Antippen für Vollbild-Vorzeigekarte";

 const txtWrap = document.createElement("div");
 txtWrap.className = "ml-item-text";
 const initialPron = (currentCustomText && lCode !== uiLang) ? "" : buildFastBubblePronunciation(translated, lCode);
 const nativeLangName = window.MERHABLAH_REGISTRY?.languages?.find((l) => l.code === lCode)?.native || LANG_META[lCode]?.name || lCode;
 txtWrap.innerHTML =
 `<span class="ml-lang-tag">${escapeHtml(nativeLangName)}</span>` +
 `<strong class="ml-target-main">${escapeHtml(translated)}</strong>` +
 `<span class="ml-pronunciation" dir="ltr">${initialPron ? escapeHtml("🗣️ " + initialPron) : ""}</span>`;
 box.appendChild(txtWrap);

 const updatePronEl = (finalTxt) => {
 const pronSpan = txtWrap.querySelector(".ml-pronunciation");
 if (!pronSpan) return;
 const pStr = buildFastBubblePronunciation(finalTxt, lCode);
 pronSpan.textContent = pStr ? `🗣️ ${pStr}` : "";
 };

 const openShow = () => {
 const curVal = txtWrap.querySelector("strong")?.textContent || translated;
 openFullscreenShowCard(curVal, lCode, lCode === uiLang ? "" : heroTxt);
 };
 box.addEventListener("click", openShow);

 if (canSpeakLang(lCode)) {
 if (idx === 0 && topSpeakBtn) {
 // v14.35: Haupt-Vorlese-Knopf prominent oben links in der Kopfzeile!
 primaryCardSpeakLang = lCode;
 primaryCardSpeakTextGetter = () => txtWrap.querySelector("strong")?.textContent || translated;
 topSpeakBtn.classList.remove("hidden");
 } else {
 const spkBtn = document.createElement("button");
 spkBtn.type = "button";
 spkBtn.className = "audio-icon-btn compact";
 spkBtn.title = t("btnSpeakTitle");
 spkBtn.setAttribute("aria-label", t("btnSpeakTitle"));
 spkBtn.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`;
 spkBtn.addEventListener("click", (ev) => {
 ev.stopPropagation();
 const curVal = txtWrap.querySelector("strong")?.textContent || translated;
 speakText(curVal, lCode);
 });
 box.appendChild(spkBtn);
 }
 }

 if (currentCustomText && lCode !== uiLang) {
 const strongEl = txtWrap.querySelector("strong");
 if (strongEl) strongEl.textContent = "…";
 translateCore(currentCustomText, uiLang, lCode, false)
 .then((res) => {
 const outTxt = res?.text || currentCustomText;
 if (strongEl) strongEl.textContent = outTxt;
 updatePronEl(outTxt);
 })
 .catch(() => {
 if (strongEl) strongEl.textContent = currentCustomText;
 updatePronEl(currentCustomText);
 });
 }

 gridEl.appendChild(box);
 });
 }

 function triggerCardToolbarWave() {
 if (typeof window.isLiteModeActive === "function" && window.isLiteModeActive()) return;
 const btns = document.querySelectorAll("#dialogActiveCard .dialog-card-toolbar button:not(.hidden)");
 btns.forEach((btn, idx) => {
 btn.classList.remove("is-toolbar-wave");
 clearTimeout(btn._waveStartTimer);
 clearTimeout(btn._waveEndTimer);
 btn._waveStartTimer = setTimeout(() => {
 btn.classList.add("is-toolbar-wave");
 btn._waveEndTimer = setTimeout(() => btn.classList.remove("is-toolbar-wave"), 440);
 }, idx * 55);
 });
 }

 async function selectPhraseStep({ phraseId, templateVal, customText, customFollowups = [], rootNode, stageIdx, pushHistory = true }) {
 dialogForwardStack = [];
 if (pushHistory && (currentPhraseId || currentCustomText)) {
 dialogHistoryStack.push({
 cloudLevel,
 activeCategoryObj,
 activeRootNode,
 currentStageIdx,
 currentPhraseId,
 currentTemplateVal,
 currentCustomText,
 currentCustomFollowups: [...currentCustomFollowups]
 });
 }

 cloudLevel = 2;
 if (rootNode !== undefined) activeRootNode = rootNode;
 currentStageIdx = typeof stageIdx === "number" ? stageIdx : -1;
 currentPhraseId = phraseId || null;
 currentTemplateVal = templateVal;
 currentCustomText = customText || null;
 currentAacItem = null;
 activeBouquetId = null;
 currentCustomFollowups = Array.isArray(customFollowups) ? customFollowups : [];
 if (typeof resetDialogNumpadState === "function") resetDialogNumpadState(false);

 trackPhraseUsage(phraseId || "custom", getCurrentActiveText("de"));

 // v14.36: Kein automatisches Überschreiben der Zwischenablage und kein „Kopieren“-Popup mehr!
 // Stattdessen dezente Aufleucht-Welle durch die Toolbar-Icons der Übersetzungs-Karte.
 renderDialogOverlayView();
 triggerCardToolbarWave();
 }

 function triggerHaptic(pattern) {
 try {
 if (navigator && typeof navigator.vibrate === "function") {
 navigator.vibrate(pattern);
 }
 } catch (_) {}
 }

 function attachBubbleLongPressPin(btn, getCandidate) {
 if (!btn || typeof getCandidate !== "function") return;
 let timer = null;
 let startX = 0;
 let startY = 0;
 let fired = false;

 const cancel = () => {
 if (timer) {
 clearTimeout(timer);
 timer = null;
 }
 };

 btn.addEventListener("pointerdown", (ev) => {
 if (ev.button && ev.button !== 0) return;
 if (ev.target.closest(".bubble-del-badge")) return;
 fired = false;
 startX = ev.clientX;
 startY = ev.clientY;
 cancel();
 timer = setTimeout(() => {
 timer = null;
 if (panMovedDist > 8) return;
 const cand = getCandidate();
 if (!cand || (!cand.tgtText && !cand.srcText)) return;
 if (typeof window.toggleItemInActiveThread !== "function") return;
 fired = true;
 btn._longPressFiredAt = Date.now();
 const res = window.toggleItemInActiveThread(cand);
 triggerHaptic(res.added ? 22 : [14, 30, 14]);
 btn.classList.remove("is-longpress-pinned");
 void btn.offsetWidth;
 btn.classList.add("is-longpress-pinned");
 clearTimeout(btn._lpFlashTimer);
 btn._lpFlashTimer = setTimeout(() => btn.classList.remove("is-longpress-pinned"), 520);
 const thName = window.getThreadDisplayName ? window.getThreadDisplayName(window.getActiveThread?.()) : (window.getActiveThread?.()?.name || t("threadDefaultName"));
 showAppToast(res.added
 ? t("toastPinnedToThread").replace("{name}", thName).replace("{n}", res.count)
 : t("toastUnpinnedFromThread").replace("{name}", thName));
 }, 480);
 });

 btn.addEventListener("pointermove", (ev) => {
 if (!timer) return;
 if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) {
 cancel();
 }
 });
 btn.addEventListener("pointerup", cancel);
 btn.addEventListener("pointercancel", cancel);
 btn.addEventListener("pointerleave", cancel);
 btn.addEventListener("contextmenu", (ev) => {
 if (fired) ev.preventDefault();
 });
 }

 function buildBubbleThreadCandidate({ phraseId = null, templateVal = null, customText = null }) {
 const srcLang = AppState.appLang || "de";
 const tgtLang = AppState.defaultTargetLang || "en";
 const srcText = customText || (phraseId ? getDialogText(phraseId, srcLang, templateVal) : "");
 const tgtText = customText || (phraseId ? getDialogText(phraseId, tgtLang, templateVal) : "");
 const pronText = customText ? "" : buildFastBubblePronunciation(tgtText, tgtLang);
 return { phraseId, templateVal, srcLang, tgtLang, srcText, tgtText, pronText };
 }

 function attachSafeBubbleClick(btn, handler) {
 btn.addEventListener("click", (ev) => {
 if (btn._longPressFiredAt && Date.now() - btn._longPressFiredAt < 650) {
 ev.preventDefault();
 ev.stopPropagation();
 return;
 }
 if (panMovedDist > 8) {
 ev.preventDefault();
 ev.stopPropagation();
 return;
 }
 handler(ev);
 });
 }

 function renderDialogOverlayView() {
 const canvas = document.getElementById("cloudCanvas");
 const quadBg = document.getElementById("cloudQuadrantBg");
 const toCatsBtn = document.getElementById("dialogToCatsBtn");
 const addCustomBtn = document.getElementById("dialogAddCustomBtn");
 const heading = document.getElementById("dialogOverlayHeading");
 if (!canvas) return;

 const tree = window.MERHABLAH_DIALOG_TREE || [];
 const uiLang = AppState.appLang;
 const q = dialogFilterQuery.trim().toLowerCase();
 canvas.innerHTML = "";
 quadBg?.classList.add("hidden");
 updateSemiNavButtons();

 const styleBubble = (btn, catId) => {
 const th = getCatTheme(catId);
 btn.style.setProperty("--b-c1", th.c1);
 btn.style.setProperty("--b-c2", th.c2);
 };

 // GLOBALE FILTERSUCHE (wenn Text im Filterfeld steht)
 if (q) {
 applyArenaTheme(activeCategoryObj?.id || "cat1");
 toCatsBtn?.classList.remove("hidden");
 addCustomBtn?.classList.add("hidden");
 if (heading) heading.textContent = `Filter: „${dialogFilterQuery.trim()}“`;
 setDialogActiveCardVisible(false);

 const matches = [];
 const uiPhrases = window.MERHABLAH_LANGS?.[uiLang]?.phrases || {};
 tree.forEach((cat) => {
 const catTitle = getDialogText(cat.id, uiLang);
 if (catTitle.toLowerCase().includes(q)) {
 matches.push({ type: "cat", cat, label: catTitle });
 }
 (cat.nodes || []).forEach((node) => {
 const txt = getDialogText(node.id, uiLang);
 if (txt.toLowerCase().includes(q) && matches.length < 18) {
 matches.push({ type: "node", cat, node, label: txt });
 }
 });
 // Auch eigene Sätze dieser Kategorie durchsuchen
 const customList = getCustomDialogNodes()[cat.id] || [];
 customList.forEach((cn) => {
 const tagsStr = Array.isArray(cn.tags) ? cn.tags.join(" ").toLowerCase() : "";
 if ((cn.text.toLowerCase().includes(q) || tagsStr.includes(q)) && matches.length < 18) {
 matches.push({ type: "custom", cat, cn, label: cn.text });
 }
 });
 });

 matches.slice(0, 16).forEach((m) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip " + (m.type === "custom" ? "custom-user-bubble" : "phrase-bubble");
 styleBubble(btn, m.cat.id);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.textContent = m.label;
 attachSafeBubbleClick(btn, () => {
 dialogFilterQuery = "";
 const fInp = document.getElementById("dialogFilterInput");
 if (fInp) fInp.value = "";
 setDialogSearchOpen(false);
 activeCategoryObj = m.cat;
 if (m.type === "cat") {
 cloudLevel = 1;
 renderDialogOverlayView();
 } else if (m.type === "custom") {
 selectPhraseStep({ customText: m.cn.text, customFollowups: m.cn.followups || [], rootNode: null, stageIdx: -1, pushHistory: false });
 } else {
 selectPhraseStep({ phraseId: m.node.id, rootNode: m.node, stageIdx: 0, pushHistory: false });
 }
 });
 if (m.type === "custom") {
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ customText: m.cn.text }));
 } else if (m.type === "node") {
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ phraseId: m.node.id }));
 }
 canvas.appendChild(btn);
 });

 if (!matches.length) {
 const empty = document.createElement("div");
 empty.className = "bubble-chip phrase-bubble";
 empty.textContent = "Keine Treffer gefunden";
 canvas.appendChild(empty);
 }
 startCloudAnimation(false);
 return;
 }

 // STUFE 0: 15 KATEGORIEN IM 4-QUADRANTEN 2D-FISHEYE-FELD
 if (cloudLevel === 0 || !activeCategoryObj) {
 applyArenaTheme(null);
 quadBg?.classList.remove("hidden");
 toCatsBtn?.classList.add("hidden");
 addCustomBtn?.classList.add("hidden");
 setDialogActiveCardVisible(false);
 if (heading) heading.textContent = t("dialogQuickHelpTitle");

 tree.forEach((cat) => {
 const th = getCatTheme(cat.id);
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip cat-bubble";
 styleBubble(btn, cat.id);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.innerHTML = `<span class="orb-bg-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${th.svg}</svg></span><span class="orb-label">${escapeHtml(getDialogText(cat.id, uiLang))}</span>`;
 attachSafeBubbleClick(btn, () => {
 dialogForwardStack = [];
 activeCategoryObj = cat;
 activeRootNode = null;
 currentStageIdx = -1;
 currentPhraseId = null;
 currentCustomText = null;
 currentCustomFollowups = [];
 dialogHistoryStack = [];
 cloudLevel = 1;
 renderDialogOverlayView();
 });
 canvas.appendChild(btn);
 });
 startCloudAnimation(true, tree);
 return;
 }

 applyArenaTheme(activeCategoryObj.id);
 toCatsBtn?.classList.remove("hidden");
 addCustomBtn?.classList.remove("hidden");
 if (heading) heading.textContent = getDialogText(activeCategoryObj.id, uiLang);

 // v15.15: Hilfsfunktionen für Kontext-Blumensträuße & PODD-Querverweise
 function appendBouquetWordBubble(canvas, wordObj, catId, uiLang, combineWithActive) {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip bouquet-word-bubble";
 styleBubble(btn, catId);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.textContent = wordObj.t?.[uiLang] || wordObj.t?.de || wordObj.id;
 attachSafeBubbleClick(btn, () => {
 currentAacItem = {
 wordMap: wordObj.t,
 basePhraseId: combineWithActive && currentPhraseId ? currentPhraseId : null,
 baseTemplateVal: combineWithActive && currentPhraseId ? currentTemplateVal : null
 };
 currentCustomText = null;
 renderActiveDialogCard();
 triggerCardToolbarWave();
 });
 attachBubbleLongPressPin(btn, () => {
 const tgtLang = AppState.defaultTargetLang || "en";
 const item = {
 wordMap: wordObj.t,
 basePhraseId: combineWithActive && currentPhraseId ? currentPhraseId : null,
 baseTemplateVal: combineWithActive && currentPhraseId ? currentTemplateVal : null
 };
 const map = buildAacI18nMap(item);
 const srcText = map?.[uiLang] || wordObj.t?.[uiLang] || "";
 const tgtText = map?.[tgtLang] || wordObj.t?.[tgtLang] || srcText;
 return {
 phraseId: null,
 templateVal: null,
 i18n: map,
 srcLang: uiLang,
 tgtLang,
 srcText,
 tgtText,
 pronText: buildFastBubblePronunciation(tgtText, tgtLang)
 };
 });
 canvas.appendChild(btn);
 }

 function appendPoddLinkBubbles(canvas, catId, uiLang) {
 const aacCfg = window.MERHABLAH_CATEGORY_AAC?.[catId];
 if (!aacCfg || !Array.isArray(aacCfg.links)) return;
 aacCfg.links.forEach((lk) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip podd-link-bubble";
 styleBubble(btn, lk.type === "cat" && lk.target ? lk.target : catId);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.textContent = lk.label?.[uiLang] || lk.label?.de || "↪";
 attachSafeBubbleClick(btn, () => {
 if (lk.type === "cat" && lk.target) {
 const targetObj = (window.MERHABLAH_DIALOG_TREE || []).find((c) => c.id === lk.target);
 if (targetObj) {
 dialogHistoryStack.push(captureDialogSnapshot());
 dialogForwardStack = [];
 activeCategoryObj = targetObj;
 activeBouquetId = null;
 cloudLevel = 1;
 activeRootNode = null;
 currentStageIdx = -1;
 currentPhraseId = null;
 currentCustomText = null;
 currentAacItem = null;
 setDialogActiveCardVisible(false);
 renderDialogOverlayView();
 }
 } else if (lk.type === "numpad") {
 toggleNumpadPopout(true);
 } else if (lk.type === "tandem") {
 jumpToTandemWithCurrentPhrase();
 }
 });
 canvas.appendChild(btn);
 });
 }

 // STUFE 1B (v15.15): GEÖFFNETER 1-WORT-BLUMENSTRAUSS (z. B. Zutaten & Lebensmittel)
 if (activeBouquetId && window.MERHABLAH_BOUQUETS?.[activeBouquetId]) {
 const bq = window.MERHABLAH_BOUQUETS[activeBouquetId];
 const bCatId = activeCategoryObj?.id || "cat5";
 applyArenaTheme(bCatId);
 quadBg?.classList.add("hidden");
 toCatsBtn?.classList.remove("hidden");
 addCustomBtn?.classList.add("hidden");
 if (heading) heading.textContent = `${bq.icon || ""} ${bq.label?.[uiLang] || bq.label?.de || activeBouquetId}`.trim();
 renderActiveDialogCard();
 (bq.words || []).forEach((w) => appendBouquetWordBubble(canvas, w, bCatId, uiLang, !!currentPhraseId));
 appendPoddLinkBubbles(canvas, bCatId, uiLang);
 startCloudAnimation(false);
 return;
 }

 // STUFE 1: EINSTIEGSSÄTZE DER KATEGORIE + EIGENE SÄTZE (GOLDENE UMRANDUNG)
 if (cloudLevel === 1) {
 setDialogActiveCardVisible(false);

 // Eigene Sätze in dieser Kategorie zuerst mit goldener Umrandung einbinden
 const customNodes = getCustomDialogNodes()[activeCategoryObj.id] || [];
 customNodes.forEach((cn) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip custom-user-bubble";
 styleBubble(btn, activeCategoryObj.id);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.innerHTML = `<span>${escapeHtml(cn.text)}</span><span class="bubble-del-badge" title="Löschen" aria-label="Löschen">✕</span>`;

 btn.querySelector(".bubble-del-badge")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 const map = getCustomDialogNodes();
 map[activeCategoryObj.id] = (map[activeCategoryObj.id] || []).filter((x) => x.id !== cn.id);
 saveCustomDialogNodes(map);
 showAppToast(t("toastCustomDeleted"));
 renderDialogOverlayView();
 });

 attachSafeBubbleClick(btn, () => {
 selectPhraseStep({
 customText: cn.text,
 customFollowups: cn.followups || [],
 rootNode: null,
 stageIdx: -1,
 pushHistory: false
 });
 });
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ customText: cn.text }));
 canvas.appendChild(btn);
 });

 activeCategoryObj.nodes.forEach((node) => {
 if (node.isQuantityHub && Array.isArray(node.quantities)) {
 // (v14.16.1: Alter doppelter Zahlenblock entfernt — durchgehendes 123-Numpad unten rechts/links ersetzt ihn)
 // Mengen-Wörter (Viel, Wenig, Alles, Nichts) als kompakte eigene Bubbles
 node.quantities.filter((qItem) => qItem.startsWith("q_")).forEach((qKey) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip hub-mini hub-wide quick-bubble";
 styleBubble(btn, activeCategoryObj.id);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.textContent = getDialogText(qKey, uiLang);
 attachSafeBubbleClick(btn, () => {
 selectPhraseStep({
 phraseId: qKey,
 customText: null,
 rootNode: node,
 stageIdx: 0,
 pushHistory: false
 });
 });
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ phraseId: qKey }));
 canvas.appendChild(btn);
 });
 return;
 }

 if (node.isPersonHub && Array.isArray(node.persons)) {
 node.persons.forEach((pCount) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip hub-mini hub-wide";
 styleBubble(btn, activeCategoryObj.id);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.textContent = getDialogText("p34_tpl", uiLang, pCount);
 attachSafeBubbleClick(btn, () => {
 selectPhraseStep({
 phraseId: "p34_tpl",
 templateVal: pCount,
 rootNode: node,
 stageIdx: 0,
 pushHistory: false
 });
 });
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ phraseId: "p34_tpl", templateVal: pCount }));
 canvas.appendChild(btn);
 });
 return;
 }

 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip phrase-bubble" + (node.isQuickChip ? " quick-bubble" : "");
 styleBubble(btn, activeCategoryObj.id);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.textContent = getDialogText(node.id, uiLang);
 attachSafeBubbleClick(btn, () => {
 selectPhraseStep({
 phraseId: node.id,
 rootNode: node,
 stageIdx: 0,
 pushHistory: false
 });
 });
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ phraseId: node.id }));
 canvas.appendChild(btn);
 });

 // v15.15: Für AAC-Test-Kategorien (cat5 Einkaufen, cat8 Wohnung/Küche) Blumenstrauß-Hubs & PODD-Querverweise anfügen
 const aacCfg1 = window.MERHABLAH_CATEGORY_AAC?.[activeCategoryObj.id];
 if (aacCfg1) {
 (aacCfg1.bouquets || []).forEach((bId) => {
 const bq = window.MERHABLAH_BOUQUETS?.[bId];
 if (!bq) return;
 const hub = document.createElement("button");
 hub.type = "button";
 hub.className = "bubble-chip bouquet-hub-bubble";
 styleBubble(hub, activeCategoryObj.id);
 hub.dir = LANG_META[uiLang]?.dir || "ltr";
 hub.textContent = `${bq.icon || "🌸"} ${bq.label?.[uiLang] || bq.label?.de || bId} (${(bq.words || []).length})`;
 attachSafeBubbleClick(hub, () => {
 dialogHistoryStack.push(captureDialogSnapshot());
 dialogForwardStack = [];
 activeBouquetId = bId;
 renderDialogOverlayView();
 });
 canvas.appendChild(hub);
 });
 appendPoddLinkBubbles(canvas, activeCategoryObj.id, uiLang);
 }

 startCloudAnimation(false);
 return;
 }

 // STUFE 2–4: AKTIVE VORZEIGEKARTE + FOLGE-WOLKE (INKL. EIGENER FOLGESÄTZE & TANDEM-ABSPRUNG)
 renderActiveDialogCard();

 const stages = activeRootNode?.stages || [];
 const nextStage = currentStageIdx >= 0 && currentStageIdx < stages.length ? stages[currentStageIdx] : null;
 const activeCatId = activeCategoryObj?.id || "cat1";

 // Eigene Folgesätze anzeigen (falls vorhanden)
 if (currentCustomFollowups.length) {
 currentCustomFollowups.forEach((fText) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "bubble-chip custom-user-bubble";
 btn.style.paddingInlineEnd = "18px";
 styleBubble(btn, activeCatId);
 btn.textContent = fText;
 attachSafeBubbleClick(btn, () => {
 selectPhraseStep({ customText: fText, customFollowups: [], rootNode: null, stageIdx: -1, pushHistory: true });
 });
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ customText: fText }));
 canvas.appendChild(btn);
 });
 }

 if (!nextStage || !nextStage.options?.length) {
 const tandemBtn = document.createElement("button");
 tandemBtn.type = "button";
 tandemBtn.className = "bubble-chip tandem-jump-bubble";
 styleBubble(tandemBtn, activeCatId);
 tandemBtn.textContent = t("dialogTandemJump");
 attachSafeBubbleClick(tandemBtn, jumpToTandemWithCurrentPhrase);
 canvas.appendChild(tandemBtn);

 const backCatBtn = document.createElement("button");
 backCatBtn.type = "button";
 backCatBtn.className = "bubble-chip phrase-bubble";
 styleBubble(backCatBtn, activeCatId);
 backCatBtn.textContent = t("dialogBackCats");
 attachSafeBubbleClick(backCatBtn, resetToDialogCategories);
 canvas.appendChild(backCatBtn);
 } else {
 nextStage.options.forEach((opt) => {
 const btn = document.createElement("button");
 btn.type = "button";
 if (opt.tandemJump) {
 btn.className = "bubble-chip tandem-jump-bubble";
 styleBubble(btn, activeCatId);
 btn.textContent = t("dialogTandemJump");
 attachSafeBubbleClick(btn, jumpToTandemWithCurrentPhrase);
 } else {
 btn.className = "bubble-chip followup-bubble";
 styleBubble(btn, activeCatId);
 btn.dir = LANG_META[uiLang]?.dir || "ltr";
 btn.textContent = getDialogText(opt.id, uiLang);
 attachSafeBubbleClick(btn, () => {
 selectPhraseStep({
 phraseId: opt.id,
 rootNode: activeRootNode,
 stageIdx: currentStageIdx + 1,
 pushHistory: true
 });
 });
 attachBubbleLongPressPin(btn, () => buildBubbleThreadCandidate({ phraseId: opt.id }));
 }
 canvas.appendChild(btn);
 });
 }

 // v15.15: Trichter-Ebene — in AAC-Kategorien blüht direkt der 1-Wort-Kontext-Blumenstrauß + PODD-Querverweise auf!
 const aacCfg2 = window.MERHABLAH_CATEGORY_AAC?.[activeCatId];
 if (aacCfg2) {
 (aacCfg2.bouquets || []).forEach((bId) => {
 const bq = window.MERHABLAH_BOUQUETS?.[bId];
 if (!bq || !Array.isArray(bq.words)) return;
 bq.words.slice(0, 8).forEach((w) => appendBouquetWordBubble(canvas, w, activeCatId, uiLang, true));
 });
 appendPoddLinkBubbles(canvas, activeCatId, uiLang);
 }

 startCloudAnimation(false);
 }

 function initDialogOverlayAndPullDown() {
 const overlay = document.getElementById("dialogGraphOverlay");
 const arena = document.getElementById("dialogCloudArena");
 const indicator = document.getElementById("pulldownIndicator");
 const indicatorText = document.getElementById("pulldownIndicatorText");
 const progressFill = document.getElementById("pulldownProgressFill");

 // --- 2D POINTER-PANNING IN DER BUBBLE-ARENA (TOUCH + MAUS + TRACKPAD) ---
 let dragLastX = 0, dragLastY = 0, dragStartX = 0, dragStartY = 0;

 arena?.addEventListener("pointerdown", (e) => {
 if (e.target.closest(".bubble-del-badge")) return;
 isPanDragging = true;
 panMovedDist = 0;
 dragStartX = dragLastX = e.clientX;
 dragStartY = dragLastY = e.clientY;
 velX = 0;
 velY = 0;
 arena.classList.add("is-dragging");
 if (typeof window.wakeCloudAnimation === "function") window.wakeCloudAnimation(false);
 });

 window.addEventListener("pointermove", (e) => {
 if (!isPanDragging) return;
 const dx = e.clientX - dragLastX;
 const dy = e.clientY - dragLastY;
 dragLastX = e.clientX;
 dragLastY = e.clientY;
 panMovedDist = Math.max(panMovedDist, Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY));

 // Rubber resistance outside bounds
 const resistX = Math.abs(panX) > maxPanX ? 0.35 : 1;
 const resistY = Math.abs(panY) > maxPanY ? 0.35 : 1;
 panX += dx * resistX;
 panY += dy * resistY;
 velX = dx * 0.72;
 velY = dy * 0.72;
 if (typeof window.wakeCloudAnimation === "function") window.wakeCloudAnimation(false);
 });

 const endPanDrag = () => {
 if (!isPanDragging) return;
 isPanDragging = false;
 arena?.classList.remove("is-dragging");
 if (typeof window.wakeCloudAnimation === "function") window.wakeCloudAnimation(false);
 setTimeout(() => { panMovedDist = 0; }, 50);
 };
 window.addEventListener("pointerup", endPanDrag);
 window.addEventListener("pointercancel", endPanDrag);

 // 2-Finger Trackpad / Mausrad Panning innerhalb der 2D-Arena (+ am unteren Rand weiter nach oben wischen schließt Overlay)
 arena?.addEventListener("wheel", (e) => {
 e.preventDefault();
 const prevPanY = panY;
 panX = Math.max(-maxPanX, Math.min(maxPanX, panX - e.deltaX * 0.85));
 panY = Math.max(-maxPanY, Math.min(maxPanY, panY - e.deltaY * 0.85));
 if (typeof window.wakeCloudAnimation === "function") window.wakeCloudAnimation(false);
 // Wenn bereits am unteren Rand der Bubble-Wolke und 2 Finger bewusst nach oben wischen (deltaY > 0):
 if (e.deltaY > 10 && Math.abs(e.deltaY) > Math.abs(e.deltaX) * 1.35 && prevPanY <= -maxPanY + 2 && panY <= -maxPanY + 2) {
 if (typeof window.feedOverlayCloseWheel === "function") window.feedOverlayCloseWheel(e.deltaY);
 }
 }, { passive: false });

 // Filtersuche im Overlay (v14.35: ✕-Button schließt Suchleiste sauber)
 const filterInp = document.getElementById("dialogFilterInput");
 filterInp?.addEventListener("input", (e) => {
 dialogFilterQuery = e.target.value;
 renderDialogOverlayView();
 });

 // Vollbild-Vorzeigekarte schließen per Klick
 document.getElementById("fullscreenShowCard")?.addEventListener("click", closeFullscreenShowCard);

 // Eigener Satz (+ Modal inkl. optionaler Such-Tags)
 const customModal = document.getElementById("customDialogPhraseModal");
 const openCustomModal = () => {
 if (!activeCategoryObj) return;
 const note = document.getElementById("customDialogCatNote");
 if (note) note.textContent = `Wird mit goldener Umrandung in „${getDialogText(activeCategoryObj.id, AppState.appLang)}“ ergänzt.`;
 document.getElementById("customDialogMainInput").value = "";
 const tagsEl = document.getElementById("customDialogTagsInput");
 if (tagsEl) tagsEl.value = "";
 document.getElementById("customDialogFollowupsInput").value = "";
 customModal?.classList.remove("hidden");
 setTimeout(() => document.getElementById("customDialogMainInput")?.focus(), 40);
 };
 const closeCustomModal = () => customModal?.classList.add("hidden");
 document.getElementById("dialogAddCustomBtn")?.addEventListener("click", openCustomModal);
 document.getElementById("closeCustomDialogPhraseBtn")?.addEventListener("click", closeCustomModal);
 document.getElementById("cancelCustomDialogPhraseBtn")?.addEventListener("click", closeCustomModal);
 customModal?.addEventListener("click", (e) => { if (e.target.id === "customDialogPhraseModal") closeCustomModal(); });
 document.getElementById("saveCustomDialogPhraseBtn")?.addEventListener("click", () => {
 if (!activeCategoryObj) return;
 const mainVal = document.getElementById("customDialogMainInput").value.trim();
 if (!mainVal) return;
 const tagsRaw = document.getElementById("customDialogTagsInput")?.value || "";
 const tags = tagsRaw.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean).slice(0, 10);
 const followRaw = document.getElementById("customDialogFollowupsInput").value || "";
 const followups = followRaw.split(/\r?\n+/).map((s) => s.trim()).filter(Boolean).slice(0, 5);
 const map = getCustomDialogNodes();
 if (!Array.isArray(map[activeCategoryObj.id])) map[activeCategoryObj.id] = [];
 map[activeCategoryObj.id].unshift({ id: "cd_" + Date.now(), text: mainVal, tags, followups });
 saveCustomDialogNodes(map);
 closeCustomModal();
 cloudLevel = 1;
 showAppToast(t("toastCustomAdded"));
 renderDialogOverlayView();
 });

 // Halbkreis-Schnellnavigation unten (ohne Canvas-Panning auszulösen)
 const semiNav = document.getElementById("cloudSemiNav");
 ["pointerdown", "touchstart", "mousedown"].forEach((evName) => {
 semiNav?.addEventListener(evName, (e) => e.stopPropagation(), { passive: true });
 });
 document.getElementById("semiNavBackBtn")?.addEventListener("click", (e) => {
 e.stopPropagation();
 navigateDialogStepBack();
 });
 document.getElementById("semiNavCatsBtn")?.addEventListener("click", (e) => {
 e.stopPropagation();
 resetToDialogCategories(true);
 });
 document.getElementById("semiNavFwdBtn")?.addEventListener("click", (e) => {
 e.stopPropagation();
 navigateDialogStepForward();
 });

 document.getElementById("dialogToCatsBtn")?.addEventListener("click", () => resetToDialogCategories(true));

 // Klick auf freien Hintergrund schließt Overlay
 overlay?.addEventListener("click", (e) => {
 if (e.target.id === "dialogGraphOverlay" || e.target.id === "dialogOverlayInner") {
 closeDialogGraphOverlay();
 }
 });

 // Inline-Ergänzung / Präzisierung direkt im Satzfeld oben (z. B. "Bin ich hier richtig für …?")
 let activeEditTimer = null;
 const applyInlineSourceEdit = () => {
 const inp = document.getElementById("dialogActiveSourceText");
 if (!inp) return;
 const val = inp.value.trim();
 if (!val) return;
 currentCustomText = val;
 currentPhraseId = null;
 currentTemplateVal = undefined;
 renderActiveDialogCard();
 };
 const activeSrcInp = document.getElementById("dialogActiveSourceText");
 activeSrcInp?.addEventListener("focus", () => {
 // Falls Platzhalter "…" im Satz steht, automatisch markieren zum sofortigen Überschreiben
 const v = activeSrcInp.value || "";
 const dotsIdx = v.indexOf("…");
 if (dotsIdx >= 0) {
 setTimeout(() => activeSrcInp.setSelectionRange(dotsIdx, dotsIdx + 1), 10);
 } else {
 const tripleIdx = v.indexOf("...");
 if (tripleIdx >= 0) {
 setTimeout(() => activeSrcInp.setSelectionRange(tripleIdx, tripleIdx + 3), 10);
 }
 }
 });
 activeSrcInp?.addEventListener("input", () => {
 clearTimeout(activeEditTimer);
 activeEditTimer = setTimeout(applyInlineSourceEdit, 550);
 });
 activeSrcInp?.addEventListener("keydown", (e) => {
 if (e.key === "Enter") {
 e.preventDefault();
 clearTimeout(activeEditTimer);
 applyInlineSourceEdit();
 activeSrcInp.blur();
 }
 });
 document.getElementById("dialogRetranslateBtn")?.addEventListener("click", () => {
 clearTimeout(activeEditTimer);
 applyInlineSourceEdit();
 });

 // === ZAHLEN- & MENGEN-CLUSTER (MEHRSTELLIG, EINHEITEN-RING, MINI-BUBBLE AUF ALLEN EBENEN) ===
 const NUMPAD_UNITS_TOP = ["g", "kg", "ml", "dl", "L", "cm", "m", "km"];
 const NUMPAD_UNITS_BOTTOM = ["stk", "CHF", "€", "min", "std", "uhr", "%"];
 const NUMPAD_UNIT_I18N = {
 de: { stk: ["Stk.", "Stück"], min: ["Min.", "Minuten"], std: ["Std.", "Stunden"], uhr: ["Uhr", "Uhr"] },
 tr: { stk: ["adet", "adet"], min: ["dk", "dakika"], std: ["saat", "saat"], uhr: ["saat", "saat"] },
 fr: { stk: ["pcs", "pièces"], min: ["min", "minutes"], std: ["h", "heures"], uhr: ["h", "heures"] },
 en: { stk: ["pcs", "pieces"], min: ["min", "minutes"], std: ["h", "hours"], uhr: ["o'clock", "o'clock"] },
 ku: { stk: ["heb", "heb"], min: ["dq", "deqe"], std: ["saet", "saet"], uhr: ["saet", "saet"] },
 ary: { stk: ["حبة", "حبات"], min: ["دق", "دقائق"], std: ["س", "ساعات"], uhr: ["ساعة", "ساعة"] },
 it: { stk: ["pz", "pezzi"], min: ["min", "minuti"], std: ["h", "ore"], uhr: ["ore", "ore"] },
 es: { stk: ["uds", "unidades"],min: ["min", "minutos"], std: ["h", "horas"], uhr: ["h", "horas"] },
 pt: { stk: ["un", "unidades"], min: ["min", "minutos"], std: ["h", "horas"], uhr: ["h", "horas"] },
 sq: { stk: ["copë", "copë"], min: ["min", "minuta"], std: ["orë", "orë"], uhr: ["ora", "ora"] },
 bks: { stk: ["kom", "komada"], min: ["min", "minuta"], std: ["h", "sati"], uhr: ["h", "sati"] },
 pl: { stk: ["szt.", "sztuk"], min: ["min", "minut"], std: ["godz.", "godzin"], uhr: ["godz.", "godz."] },
 ta: { stk: ["எண்", "எண்ணிக்கை"],min: ["நிமி", "நிமிடம்"], std: ["மணி", "மணி"], uhr: ["மணி", "மணி"] },
 ti: { stk: ["ፍረ", "ፍረ"], min: ["ደቒ", "ደቂቕ"], std: ["ሰዓ", "ሰዓት"], uhr: ["ሰዓት", "ሰዓት"] },
 uk: { stk: ["шт.", "штук"], min: ["хв", "хвилин"], std: ["год", "годин"], uhr: ["год", "год"] },
 ru: { stk: ["шт.", "штук"], min: ["мин", "минут"], std: ["ч", "часов"], uhr: ["ч", "часов"] }
 };
 let numpadDigits = "";
 let numpadUnit = "";
 let numpadBaseText = "";
 let numpadTranslateTimer = null;

 function getLocalizedUnitLabel(unitKey, forText = false) {
 if (!unitKey) return "";
 const map = NUMPAD_UNIT_I18N[AppState.appLang] || NUMPAD_UNIT_I18N.de;
 if (map[unitKey]) return map[unitKey][forText ? 1 : 0];
 return unitKey;
 }

 window.resetDialogNumpadState = function(closePopout = true) {
 numpadDigits = "";
 numpadUnit = "";
 numpadBaseText = "";
 if (closePopout) toggleNumpadPopout(false);
 updateNumpadPreviewUI();
 }
 window.toggleNumpadPopout = toggleNumpadPopout;;

 function updateNumpadPreviewUI() {
 const prev = document.getElementById("numpadPreviewText");
 const unitDisplay = getLocalizedUnitLabel(numpadUnit, false);
 const qtyStr = [numpadDigits, unitDisplay].filter(Boolean).join(" ").trim();
 if (prev) prev.textContent = qtyStr ? `(${qtyStr})` : t("numpadTitle");
 document.querySelectorAll(".numpad-unit-pill").forEach((pill) => {
 pill.textContent = getLocalizedUnitLabel(pill.dataset.unit, false);
 pill.classList.toggle("selected", pill.dataset.unit === numpadUnit);
 });
 }

 function applyNumpadToActiveSentence(immediate = false) {
 const uiLang = AppState.appLang;
 const srcInp = document.getElementById("dialogActiveSourceText");
 const unitForText = getLocalizedUnitLabel(numpadUnit, true);
 const qtyStr = [numpadDigits, unitForText].filter(Boolean).join(" ").trim();
 const combined = numpadBaseText
 ? (qtyStr ? `${numpadBaseText} (${qtyStr})` : numpadBaseText)
 : qtyStr;

 if (!combined) return;

 currentCustomText = combined;
 currentPhraseId = null;
 currentTemplateVal = undefined;

 const card = document.getElementById("dialogActiveCard");
 if (card) card.classList.remove("hidden");
 if (srcInp) {
 srcInp.dir = LANG_META[uiLang]?.dir || "ltr";
 srcInp.value = combined;
 }
 updateNumpadPreviewUI();

 clearTimeout(numpadTranslateTimer);
 if (immediate) {
 renderActiveDialogCard();
 } else {
 numpadTranslateTimer = setTimeout(() => renderActiveDialogCard(), 360);
 }
 }

 window.handleNumpadKey = function(keyStr) {
 const uiLang = AppState.appLang;
 const srcInp = document.getElementById("dialogActiveSourceText");

 // Basis-Satz beim ersten Tastendruck einfrieren (ohne alte Mengen-Klammer am Ende)
 if (!numpadDigits && !numpadUnit) {
 const existing = (srcInp && !document.getElementById("dialogActiveCard")?.classList.contains("hidden"))
 ? srcInp.value.trim()
 : (currentPhraseId || currentCustomText ? getCurrentActiveText(uiLang).trim() : "");
 numpadBaseText = existing.replace(/\s*\([^()]*\)\s*$/, "").trim();
 }

 if (keyStr === "⌫") {
 if (numpadUnit) {
 numpadUnit = "";
 } else if (numpadDigits.length) {
 numpadDigits = numpadDigits.slice(0, -1);
 }
 } else if (keyStr === ".") {
 if (!numpadDigits.includes(".")) {
 numpadDigits = numpadDigits ? numpadDigits + "." : "0.";
 }
 } else {
 if (numpadDigits.length < 10) {
 numpadDigits = (numpadDigits === "0") ? keyStr : (numpadDigits + keyStr);
 }
 }

 applyNumpadToActiveSentence(false);
 };

 function handleNumpadUnit(unitStr) {
 const uiLang = AppState.appLang;
 const srcInp = document.getElementById("dialogActiveSourceText");
 if (!numpadDigits && !numpadUnit) {
 const existing = (srcInp && !document.getElementById("dialogActiveCard")?.classList.contains("hidden"))
 ? srcInp.value.trim()
 : (currentPhraseId || currentCustomText ? getCurrentActiveText(uiLang).trim() : "");
 numpadBaseText = existing.replace(/\s*\([^()]*\)\s*$/, "").trim();
 }
 numpadUnit = (numpadUnit === unitStr) ? "" : unitStr;
 applyNumpadToActiveSentence(false);
 }

 window.isNumpadPopoutOpen = false;

 window.triggerBubbleSquish = function(el) {
 if (!el) return;
 if (typeof window.isLiteModeActive === "function" && window.isLiteModeActive()) return;
 el.classList.remove("is-squish");
 void el.offsetWidth;
 el.classList.add("is-squish");
 clearTimeout(el._squishTimer);
 el._squishTimer = setTimeout(() => el.classList.remove("is-squish"), 380);
 };

 function layoutNumpadRadial() {
 const arena = document.getElementById("dialogCloudArena");
 const pop = document.getElementById("cloudNumpadPopout");
 const radialBox = document.getElementById("numpadRadialUnits");
 if (!arena || !pop || !radialBox) return;

 const isLeft = settings.numpadLeftHanded === true;
 arena.classList.toggle("numpad-left-handed", isLeft);

 const arenaW = arena.clientWidth || window.innerWidth || 390;
 const arenaH = arena.clientHeight || Math.max(420, window.innerHeight - 190);

 // Ergonomische Daumen-Größen nach Bildschirmklasse (Smartphone / Tablet / Desktop)
 let keyW, keyH, gap, pad, pillH, pillHW, coreRad;
 if (arenaW <= 440) {
 keyW = 54; keyH = 48; gap = 8; pad = 16; pillH = 36; pillHW = 26; coreRad = 44;
 } else if (arenaW <= 920) {
 keyW = 64; keyH = 56; gap = 10; pad = 20; pillH = 40; pillHW = 29; coreRad = 52;
 } else {
 keyW = 58; keyH = 52; gap = 9; pad = 18; pillH = 38; pillHW = 27; coreRad = 48;
 }

 const gridW = 3 * keyW + 2 * gap;
 const gridH = 4 * keyH + 3 * gap;
 const coreW = gridW + pad * 2;
 const coreH = gridH + pad * 2;
 const gridHW = gridW / 2;
 const gridHH = gridH / 2;
 const pillHH = pillH / 2;

 pop.style.setProperty("--np-key-w", `${keyW}px`);
 pop.style.setProperty("--np-key-h", `${keyH}px`);
 pop.style.setProperty("--np-gap", `${gap}px`);
 pop.style.setProperty("--np-pad", `${pad}px`);
 pop.style.setProperty("--np-core-w", `${coreW}px`);
 pop.style.setProperty("--np-core-h", `${coreH}px`);
 pop.style.setProperty("--np-core-rad", `${coreRad}px`);
 pop.style.setProperty("--np-pill-h", `${pillH}px`);
 pop.style.setProperty("--np-pill-minw", `${pillHW * 2 - 4}px`);

 // Startpunkt der Pop-Animation (Mitte des 123-Buttons unten rechts bzw. unten links)
 const anchorX = isLeft ? 39 : (arenaW - 39);
 const anchorY = arenaH - 39;
 pop.style.setProperty("--anchor-x", `${Math.round(anchorX)}px`);
 pop.style.setProperty("--anchor-y", `${Math.round(anchorY)}px`);

 // Bequeme Daumen-Position ohne Handgelenk-Verbiegen
 const marginSide = arenaW <= 440 ? 10 : 28;
 const marginBottom = arenaW <= 440 ? 70 : 78;
 const coreX = isLeft ? (marginSide + coreW / 2) : (arenaW - marginSide - coreW / 2);
 let coreY = arenaH - marginBottom - coreH / 2;
 coreY = Math.min(arenaH - coreH / 2 - 12, Math.max(coreH / 2 + 78, coreY));
 if (coreY + coreH / 2 > arenaH - 8) coreY = arenaH - coreH / 2 - 8;

 pop.style.setProperty("--core-x", `${Math.round(coreX)}px`);
 pop.style.setProperty("--core-y", `${Math.round(coreY)}px`);

 // Abgerundetes Rechteck direkt am Außenrand des Ziffernblocks -> 0 px Überlappung mit Zifferntasten!
 const bx1 = gridHW + pillHW + 8;
 const by1 = gridHH + pillHH + 8;
 const availInX = isLeft ? (arenaW - coreX - pillHW - 6) : (coreX - pillHW - 6);
 const availTopY = coreY - pillHH - 8;
 const bx2 = Math.min(bx1 + pillHW * 2 + 4, Math.max(bx1 + 36, availInX));
 const by2 = Math.min(by1 + pillHH * 2 + 8, Math.max(by1 + 36, availTopY));

 const roundedRectPt = (hw, hh, cr, rad) => {
 const c = Math.cos(rad);
 const s = Math.sin(rad);
 const tx = Math.abs(c) > 1e-6 ? hw / Math.abs(c) : 1e9;
 const ty = Math.abs(s) > 1e-6 ? hh / Math.abs(s) : 1e9;
 const t = Math.min(tx, ty);
 let x = t * c;
 let y = t * s;
 const ix = hw - cr;
 const iy = hh - cr;
 const ax = Math.abs(x);
 const ay = Math.abs(y);
 if (ax > ix && ay > iy) {
 const dx = ax - ix;
 const dy = ay - iy;
 const d = Math.hypot(dx, dy);
 if (d > cr) {
 x = Math.sign(x) * (ix + (dx / d) * cr);
 y = Math.sign(y) * (iy + (dy / d) * cr);
 }
 }
 return [x, y];
 };

 const innerDeg = [-66, -88, -110, -132, -154, -176, -198, -220];
 const outerDeg = [-78, -99, -120, -141, -162, -183, -204];
 const anchors = Array.from(radialBox.querySelectorAll(".numpad-unit-anchor"));

 anchors.forEach((anchor, idx) => {
 const isInner = idx < NUMPAD_UNITS_TOP.length;
 const subIdx = isInner ? idx : (idx - NUMPAD_UNITS_TOP.length);
 const rawDeg = isInner ? (innerDeg[subIdx] ?? (-66 - subIdx * 22)) : (outerDeg[subIdx] ?? (-78 - subIdx * 21));
 const deg = isLeft ? (180 - rawDeg) : rawDeg;
 const [ox, oy] = roundedRectPt(isInner ? bx1 : bx2, isInner ? by1 : by2, isInner ? 24 : 42, (deg * Math.PI) / 180);
 const px = Math.round(Math.max(pillHW + 6, Math.min(arenaW - pillHW - 6, coreX + ox)));
 const py = Math.round(Math.max(pillHH + 6, Math.min(arenaH - pillHH - 6, coreY + oy)));
 anchor.style.setProperty("--tx", `${px}px`);
 anchor.style.setProperty("--ty", `${py}px`);
 });

 window._numpadLayoutGeom = {
 coreX,
 coreY,
 repelRadius: Math.max(bx2, by2) * 0.88
 };
 }

 window.applyNumpadHandedness = function() {
 layoutNumpadRadial();
 };

 function toggleNumpadPopout(forceOpen) {
 const pop = document.getElementById("cloudNumpadPopout");
 const mini = document.getElementById("cloudNumpadMiniBtn");
 const stat = document.getElementById("numpadFloatingStatus");
 if (!pop) return;
 const open = typeof forceOpen === "boolean" ? forceOpen : !pop.classList.contains("is-open");
 if (open) {
 closeAllCloudPopouts("numpad");
 layoutNumpadRadial();
 }
 window.isNumpadPopoutOpen = open;
 if (typeof window.wakeCloudAnimation === "function") window.wakeCloudAnimation(true);
 pop.classList.toggle("is-open", open);
 pop.setAttribute("aria-hidden", open ? "false" : "true");
 stat?.classList.toggle("is-open", open);
 if (mini) {
 mini.classList.toggle("active", open);
 mini.textContent = open ? "✕" : "123";
 triggerBubbleSquish(mini);
 }
 if (!open && (numpadDigits || numpadUnit)) {
 applyNumpadToActiveSentence(true);
 }
 updateNumpadPreviewUI();
 }
 window.toggleNumpadPopout = toggleNumpadPopout;

 (() => {
 // 1. Ziffern-Bubbles im ergonomischen Kern mit Stagger-Pop-Out
 const popGrid = document.getElementById("numpadPopoutGrid");
 if (popGrid && !popGrid.childElementCount) {
 ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "⌫"].forEach((kStr, idx) => {
 const slot = document.createElement("div");
 slot.className = "calc-key-slot";
 slot.style.setProperty("--pop-del", `${24 + idx * 12}ms`);

 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "calc-key-btn" + (kStr === "⌫" ? " fn-key" : "");
 btn.textContent = kStr;
 btn.addEventListener("click", (ev) => {
 ev.stopPropagation();
 triggerBubbleSquish(btn);
 handleNumpadKey(kStr);
 });
 slot.appendChild(btn);
 popGrid.appendChild(slot);
 });
 }

 // 2. Mengenangaben-Pills erzeugen (Positionierung erfolgt dynamisch per layoutNumpadRadial)
 const radialBox = document.getElementById("numpadRadialUnits");
 if (radialBox && !radialBox.childElementCount) {
 const spawnUnitBubble = (u, orderIdx) => {
 const anchor = document.createElement("div");
 anchor.className = "numpad-unit-anchor";
 anchor.style.setProperty("--pop-del", `${40 + orderIdx * 14}ms`);

 const floater = document.createElement("div");
 floater.className = "numpad-unit-float";
 floater.style.setProperty("--f-dur", `${(4.0 + (orderIdx % 6) * 0.42).toFixed(2)}s`);
 floater.style.setProperty("--f-del", `${-((orderIdx * 0.61) % 3.8).toFixed(2)}s`);

 const pill = document.createElement("button");
 pill.type = "button";
 pill.className = "numpad-unit-pill";
 pill.dataset.unit = u;
 pill.textContent = getLocalizedUnitLabel(u, false);
 pill.addEventListener("click", (ev) => {
 ev.stopPropagation();
 triggerBubbleSquish(pill);
 handleNumpadUnit(u);
 });

 floater.appendChild(pill);
 anchor.appendChild(floater);
 radialBox.appendChild(anchor);
 };

 NUMPAD_UNITS_TOP.forEach((u, i) => spawnUnitBubble(u, i));
 NUMPAD_UNITS_BOTTOM.forEach((u, i) => spawnUnitBubble(u, NUMPAD_UNITS_TOP.length + i));
 }

 layoutNumpadRadial();
 window.addEventListener("resize", () => {
 if (window.isNumpadPopoutOpen) layoutNumpadRadial();
 if (typeof window.wakeCloudAnimation === "function") window.wakeCloudAnimation(true);
 }, { passive: true });

 document.getElementById("cloudNumpadMiniBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 toggleNumpadPopout();
 });
 document.getElementById("numpadDoneBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 toggleNumpadPopout(false);
 });
 ["cloudNumpadPopout", "cloudNumpadMiniBtn", "numpadFloatingStatus", "cloudSearchToggleBtn", "cloudThreadMiniBtn", "cloudThreadPopout", "cloudCoreMiniBtn", "cloudCorePopout", "dialogFilterBar"].forEach((id) => {
 document.getElementById(id)?.addEventListener("pointerdown", (ev) => {
 ev.stopPropagation();
 });
 });
 document.getElementById("cloudCoreMiniBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 toggleCoreWordsPopout();
 });
 document.getElementById("cloudCoreCloseBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 toggleCoreWordsPopout(false);
 });
 document.addEventListener("click", (ev) => {
 const cPop = document.getElementById("cloudCorePopout");
 if (!cPop || cPop.classList.contains("hidden")) return;
 if (ev.target.closest("#cloudCorePopout, #cloudCoreMiniBtn")) return;
 toggleCoreWordsPopout(false);
 });
 document.getElementById("cloudSearchToggleBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 setDialogSearchOpen();
 });
 document.getElementById("dialogFilterClearBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 setDialogSearchOpen(false);
 });
 document.getElementById("dialogCardSpeakBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 if (primaryCardSpeakLang && typeof primaryCardSpeakTextGetter === "function") {
 speakText(primaryCardSpeakTextGetter(), primaryCardSpeakLang);
 }
 });

 // 1A: Expliziter Tap ins leere Bubble-Feld: links = Zurück, rechts = Vorwärts (+ sanfte Rand-Lichtwelle)
 document.getElementById("dialogCloudArena")?.addEventListener("click", (ev) => {
 if (panMovedDist > 8) return; // Keine Navigation nach Pan-/Streichgeste
 const pop = document.getElementById("cloudNumpadPopout");
 if (pop && pop.classList.contains("is-open")) return;
 if (ev.target.closest(".cloud-bubble, button, input, textarea, .cloud-semi-nav, #cloudNumpadPopout, #cloudNumpadMiniBtn, #cloudSearchToggleBtn, #cloudThreadMiniBtn, #cloudThreadPopout, #dialogActiveCard")) return;
 const arenaEl = document.getElementById("dialogCloudArena");
 if (!arenaEl) return;
 const rect = arenaEl.getBoundingClientRect();
 const midX = rect.left + rect.width / 2;
 if (ev.clientX < midX) {
 if (canDialogNavigateBack()) {
 triggerCloudEdgeTapFeedback("left");
 if (typeof navigateDialogStepBack === "function") navigateDialogStepBack();
 }
 } else {
 if (canDialogNavigateForward()) {
 triggerCloudEdgeTapFeedback("right");
 if (typeof navigateDialogStepForward === "function") navigateDialogStepForward();
 }
 }
 });

 // Intuitives Schließen per Klick ins restliche Bubble-Feld (mit Sicherheitsabstand)
 document.getElementById("dialogCloudArena")?.addEventListener("pointerdown", (ev) => {
 const pop = document.getElementById("cloudNumpadPopout");
 if (!pop || !pop.classList.contains("is-open")) return;
 if (ev.target.closest("#cloudNumpadPopout, #cloudNumpadMiniBtn, #numpadFloatingStatus")) return;
 const x = ev.clientX;
 const y = ev.clientY;
 const SAFE_PAD = 34; // großzügiger Puffer gegen versehentliches Schließen beim Danebentippen
 const protectedEls = Array.from(pop.querySelectorAll(".numpad-core-anchor, .numpad-unit-anchor"));
 const isNearControl = protectedEls.some((el) => {
 const r = el.getBoundingClientRect();
 return x >= r.left - SAFE_PAD && x <= r.right + SAFE_PAD &&
 y >= r.top - SAFE_PAD && y <= r.bottom + SAFE_PAD;
 });
 if (!isNearControl) {
 toggleNumpadPopout(false);
 }
 });
 })();

 document.getElementById("dialogCopyAgainBtn")?.addEventListener("click", async () => {
 const txt = getCurrentActiveText(AppState.defaultTargetLang) || getCurrentActiveText(AppState.appLang);
 if (!txt) return;
 try { await navigator.clipboard?.writeText(txt); } catch (_) {}
 showAppToast(`${t("dialogCopyBtn")}: „${txt}“`);
 });

 // Anpinnen / Entpinnen direkt in den aktiven Faden (v14.37)
 document.getElementById("dialogPinBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 const cand = getCurrentCardThreadCandidate();
 if (!cand.tgtText && !cand.srcText) return;
 if (typeof window.toggleItemInActiveThread === "function") {
 const res = window.toggleItemInActiveThread(cand);
 const thName = window.getActiveThread?.()?.name || t("navThreads");
 showAppToast(res.added
 ? t("toastPinnedToThread").replace("{name}", thName).replace("{n}", res.count)
 : t("toastUnpinnedFromThread").replace("{name}", thName));
 }
 });
 document.getElementById("dialogThreadPillBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 if (typeof window.openThreadWheelShowCard === "function" && typeof window.getActiveThread === "function") {
 const th = window.getActiveThread();
 const idx = Math.max(0, window.findItemIndexInActiveThread?.(getCurrentCardThreadCandidate()) ?? 0);
 window.openThreadWheelShowCard(th, idx);
 }
 });

 document.getElementById("dialogActiveCard")?.addEventListener("pointerdown", (ev) => {
 ev.stopPropagation();
 });
 document.getElementById("dialogCardCloseBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 setDialogActiveCardVisible(false);
 });
 document.getElementById("dialogCardAddBtn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 openCustomModal();
 });

 // Bottom-Nav Klicks verbinden
 document.querySelectorAll(".bn-btn[data-tab]").forEach((btn) => {
 btn.addEventListener("click", () => switchTab(btn.dataset.tab));
 });
 document.getElementById("bottomMenuBtn")?.addEventListener("click", (e) => {
 e.stopPropagation();
 toggleBookmarkMenu();
 });

 // --- SWIPE-UP ZUM SCHLIESSEN DES OVERLAYS (UNTERER HANDLE + DOPPELFUNKTION AUF ⊞-BUTTON) ---
 const closeHandle = document.getElementById("dialogSwipeCloseHandle");
 const semiCatsBtn = document.getElementById("semiNavCatsBtn");
 let semiCatsDraggedUp = false;

 const bindSwipeUpClose = (targetEl, isCatsDoubleBtn) => {
 if (!targetEl) return;
 let startY = null;
 let lastDy = 0;

 const onStart = (clientY) => {
 startY = clientY;
 lastDy = 0;
 if (isCatsDoubleBtn) semiCatsDraggedUp = false;
 };
 const onMove = (clientY) => {
 if (startY === null || !overlay) return;
 const dy = clientY - startY;
 if (dy < -12) {
 lastDy = dy;
 if (isCatsDoubleBtn) semiCatsDraggedUp = true;
 const damped = Math.max(-220, dy * 0.72);
 overlay.style.transition = "none";
 overlay.style.transform = `translateY(${damped}px)`;
 overlay.style.opacity = String(Math.max(0.4, 1 + damped / 360));
 }
 };
 const onEnd = () => {
 if (startY === null || !overlay) return;
 overlay.style.transition = "";
 if (lastDy <= -65) {
 closeDialogGraphOverlay();
 } else if (lastDy < 0) {
 overlay.style.transform = "";
 overlay.style.opacity = "";
 }
 startY = null;
 lastDy = 0;
 };

 targetEl.addEventListener("touchstart", (e) => {
 onStart(e.touches[0]?.clientY ?? null);
 }, { passive: true });
 targetEl.addEventListener("touchmove", (e) => {
 if (startY === null) return;
 onMove(e.touches[0]?.clientY ?? startY);
 }, { passive: true });
 targetEl.addEventListener("touchend", onEnd, { passive: true });
 targetEl.addEventListener("touchcancel", onEnd, { passive: true });

 // Auch für Maus/Trackpad auf Tablet & Desktop
 targetEl.addEventListener("pointerdown", (e) => {
 if (e.pointerType === "touch") return;
 onStart(e.clientY);
 const moveFn = (ev) => onMove(ev.clientY);
 const upFn = () => {
 window.removeEventListener("pointermove", moveFn);
 window.removeEventListener("pointerup", upFn);
 window.removeEventListener("pointercancel", upFn);
 onEnd();
 };
 window.addEventListener("pointermove", moveFn);
 window.addEventListener("pointerup", upFn);
 window.addEventListener("pointercancel", upFn);
 });
 };

 bindSwipeUpClose(closeHandle, false);
 bindSwipeUpClose(semiCatsBtn, true);
 closeHandle?.addEventListener("click", closeDialogGraphOverlay);
 semiCatsBtn?.addEventListener("click", (e) => {
 if (semiCatsDraggedUp) {
 e.preventDefault();
 e.stopImmediatePropagation();
 semiCatsDraggedUp = false;
 } else if (semiCatsBtn.classList.contains("is-at-root")) {
 e.stopImmediatePropagation();
 }
 }, true);

 // --- VERFEINERTE 2-ZONEN PULL-DOWN-GESTE (OBEN 35 %: BUBBLES + RELOAD | UNTEN 65 %: NUR BUBBLES) ---
 let pullStartY = null;
 let pullStartX = null;
 let pullStartTime = 0;
 let pullPeakDy = 0;
 let pullStage = 0; // 0 = aus, 1 = Fast Bubbles, 2 = Seite neu laden
 let pullAllowRefresh = false;

 const PULL_MIN_SHOW = 18;
 const PULL_TRIGGER_TOP_PX = 86;
 const PULL_TRIGGER_LOWER_PX = 68;
 const PULL_MIN_TOP_MS = 70;
 const PULL_MIN_LOWER_MS = 50;
 const getRefreshThresholdPx = () => Math.max(250, Math.round((window.innerHeight || 720) * 0.55));

 const hasScrolledAncestor = (el) => {
 let node = el;
 while (node && node !== document.body && node !== document.documentElement) {
 if (node.scrollHeight > node.clientHeight + 4 && node.scrollTop > 4) {
 const ov = window.getComputedStyle?.(node)?.overflowY;
 if (ov === "auto" || ov === "scroll") return true;
 }
 node = node.parentElement;
 }
 return false;
 };

 const resetPullUI = () => {
 indicator?.classList.remove("visible", "armed", "is-refresh-armed");
 if (progressFill) progressFill.style.width = "0%";
 pullStage = 0;
 pullPeakDy = 0;
 pullAllowRefresh = false;
 };

 window.addEventListener("touchstart", (e) => {
 const overlayOpen = !overlay?.classList.contains("hidden");
 const modalOpen = !document.getElementById("onboardingModal")?.classList.contains("hidden") ||
 !document.getElementById("settingsModal")?.classList.contains("hidden") ||
 !document.getElementById("bookmarkPanel")?.classList.contains("hidden") ||
 !document.getElementById("fullscreenShowCard")?.classList.contains("hidden") ||
 document.body.classList.contains("room-focus-active");
 // Edge-Guard: im geöffneten Fast-Bubbles-Overlay äußerste 28 px links/rechts blockieren (gegen Browser-Zurück/Vor)
 if (overlayOpen && e.touches?.length) {
 const tx = e.touches[0].clientX;
 if ((tx <= 28 || tx >= window.innerWidth - 28) && e.cancelable) {
 e.preventDefault();
 }
 return;
 }
 if (modalOpen || settings.pullDownEnabled === false) return;
 const touch = e.touches?.[0];
 if (!touch) return;
 const startY = touch.clientY;
 const startX = touch.clientX;
 const vh = window.innerHeight || 720;
 // Sichere Innenzone: nicht in OS-Rändern (oben >= 36px, links/rechts >= 28px) und nicht in Textfeldern
 const inSafeZone = startY >= 36 && startX >= 28 && startX <= (window.innerWidth - 28);
 const inEditable = !!e.target?.closest("input, textarea, select, [contenteditable]");
 if (window.scrollY <= 12 && !hasScrolledAncestor(e.target) && inSafeZone && !inEditable) {
 pullStartY = startY;
 pullStartX = startX;
 pullStartTime = performance.now();
 pullPeakDy = 0;
 pullStage = 0;
 // Oberes Drittel (~35 %): Fast Bubbles + tiefes Neu-Laden | Untere ~65 %: NUR Fast Bubbles!
 pullAllowRefresh = startY <= vh * 0.35;
 } else {
 pullStartY = null;
 pullAllowRefresh = false;
 }
 }, { passive: false });

 window.addEventListener("touchmove", (e) => {
 if (pullStartY === null) return;
 const curY = e.touches[0]?.clientY ?? pullStartY;
 const curX = e.touches[0]?.clientX ?? pullStartX;
 const dy = curY - pullStartY;
 const dx = Math.abs(curX - pullStartX);
 const elapsed = performance.now() - pullStartTime;

 if (dy > 8 && dy > dx * 0.65 && window.scrollY <= 12) {
 // Verhindert den weißen Browser-Rubberband-Streifen oben
 if (e.cancelable) e.preventDefault();
 pullPeakDy = Math.max(pullPeakDy, dy);
 const effectiveDy = Math.max(dy, pullPeakDy * 0.88);

 if (effectiveDy > PULL_MIN_SHOW) {
 const triggerPx = pullAllowRefresh ? PULL_TRIGGER_TOP_PX : PULL_TRIGGER_LOWER_PX;
 const minMs = pullAllowRefresh ? PULL_MIN_TOP_MS : PULL_MIN_LOWER_MS;
 const refreshPx = getRefreshThresholdPx();
 const barDenom = pullAllowRefresh ? (refreshPx - PULL_MIN_SHOW) : (triggerPx - PULL_MIN_SHOW);
 const pct = Math.min(100, Math.round(((effectiveDy - PULL_MIN_SHOW) / Math.max(20, barDenom)) * 100));
 indicator?.classList.add("visible");
 if (progressFill) progressFill.style.width = `${pct}%`;

 if (pullAllowRefresh && dy >= refreshPx && elapsed >= 240) {
 if (pullStage !== 2) triggerHaptic([14, 35, 22]);
 pullStage = 2;
 indicator?.classList.add("armed", "is-refresh-armed");
 if (indicatorText) indicatorText.textContent = "↻ Loslassen zum Neu-Laden";
 } else if (effectiveDy >= triggerPx && elapsed >= minMs) {
 if (pullStage === 0) triggerHaptic(12);
 pullStage = 1;
 indicator?.classList.add("armed");
 indicator?.classList.remove("is-refresh-armed");
 if (indicatorText) indicatorText.textContent = "✓ Loslassen für Schnellwahl";
 } else {
 pullStage = 0;
 indicator?.classList.remove("armed", "is-refresh-armed");
 if (indicatorText) indicatorText.textContent = "↓ Weiterziehen…";
 }
 }
 } else if (dy < 4) {
 const keepAllow = pullAllowRefresh;
 resetPullUI();
 pullAllowRefresh = keepAllow;
 }
 }, { passive: false });

 window.addEventListener("touchend", () => {
 const stage = pullStage;
 resetPullUI();
 pullStartY = null;
 if (stage === 2) {
 window.location.reload();
 } else if (stage === 1) {
 resetToDialogCategories();
 openDialogGraphOverlay();
 }
 }, { passive: true });

 // Desktop-Ergänzung: 2-Finger-Wisch nach unten öffnet Fast Bubbles; 2-Finger-Wisch nach oben schließt sie wieder
 let wheelPullAccum = 0;
 let wheelResetTimer = null;
 let wheelCloseAccum = 0;
 let wheelCloseResetTimer = null;

 const resetCloseWheelFeedback = () => {
 wheelCloseAccum = 0;
 if (overlay && !overlay.classList.contains("hidden")) {
 overlay.style.transition = "";
 overlay.style.transform = "";
 }
 };

 window.feedOverlayCloseWheel = function(deltaY) {
 const overlayOpen = !overlay?.classList.contains("hidden");
 const showCardOpen = !document.getElementById("fullscreenShowCard")?.classList.contains("hidden");
 const customOpen = !document.getElementById("customDialogPhraseModal")?.classList.contains("hidden");
 if (!overlayOpen || showCardOpen || customOpen) return;
 wheelCloseAccum += Math.max(0, deltaY);
 const pullUpPx = Math.min(72, Math.round(wheelCloseAccum * 0.28));
 if (overlay && !(typeof window.isLiteModeActive === "function" && window.isLiteModeActive())) {
 overlay.style.transition = "none";
 overlay.style.transform = `translateY(-${pullUpPx}px)`;
 }
 clearTimeout(wheelCloseResetTimer);
 wheelCloseResetTimer = setTimeout(() => {
 if (overlay && !overlay.classList.contains("hidden")) {
 overlay.style.transition = "transform 0.22s ease";
 overlay.style.transform = "";
 }
 wheelCloseAccum = 0;
 }, 360);
 if (wheelCloseAccum >= 210) {
 clearTimeout(wheelCloseResetTimer);
 wheelCloseAccum = 0;
 if (overlay) {
 overlay.style.transition = "";
 overlay.style.transform = "";
 }
 closeDialogGraphOverlay();
 }
 };

 window.addEventListener("wheel", (e) => {
 const overlayOpen = !overlay?.classList.contains("hidden");
 const modalOpen = !document.getElementById("onboardingModal")?.classList.contains("hidden") ||
 !document.getElementById("settingsModal")?.classList.contains("hidden") ||
 !document.getElementById("bookmarkPanel")?.classList.contains("hidden") ||
 !document.getElementById("fullscreenShowCard")?.classList.contains("hidden") ||
 !document.getElementById("customDialogPhraseModal")?.classList.contains("hidden") ||
 document.body.classList.contains("room-focus-active");
 if (modalOpen) return;

 if (overlayOpen) {
 // Innerhalb scrollbarer Pop-outs, des Übersetzer-Kastens oder der Arena (die ihr eigenes Wheel-Panning hat) nicht doppelt zählen
 if (e.target?.closest("#dialogCloudArena, #dialogActiveCard, #cloudThreadPopout, #cloudNumpadPopout")) return;
 if (e.deltaY > 10 && Math.abs(e.deltaY) > Math.abs(e.deltaX) * 1.2) {
 window.feedOverlayCloseWheel(e.deltaY);
 } else if (e.deltaY < -6 && wheelCloseAccum > 0) {
 resetCloseWheelFeedback();
 }
 return;
 }

 if (settings.pullDownEnabled === false) return;
 if (window.scrollY <= 4 && e.deltaY < -18) {
 wheelPullAccum += Math.abs(e.deltaY);
 const pct = Math.min(100, Math.round((wheelPullAccum / 240) * 100));
 indicator?.classList.add("visible");
 if (progressFill) progressFill.style.width = `${pct}%`;
 clearTimeout(wheelResetTimer);
 wheelResetTimer = setTimeout(() => {
 wheelPullAccum = 0;
 resetPullUI();
 }, 420);
 if (wheelPullAccum >= 240) {
 wheelPullAccum = 0;
 resetPullUI();
 resetToDialogCategories();
 openDialogGraphOverlay();
 }
 }
 }, { passive: true });
 }


