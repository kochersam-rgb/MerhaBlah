// =========================================================================
// MERHABLAH v14.32 — js/app-room.js
// Gruppengespräch & Meeting-Modus, Supabase EU-Live-Sync, 24h-Cache,
// 100 % Offline ISO-QR, Traktanden, Lesefokus, Reaktionen, Formatierung,
// Tabellen-Baukasten & Protokoll-Studio / 10-Farben-PDF-Engine
// =========================================================================

 // --- GRUPPENGESPRÄCH & MEETING-MODUS (v14.26: SUPABASE EU-LIVE-SYNC + 100 % OFFLINE ISO-QR) ---
 let roomMeetingMode = false;
 let roomPollTimer = null;
 let roomSyncInFlight = false;
 let roomQrDockPinned = false;
 let roomLastPresencePushAt = 0;
 let roomSyncState = { status: "idle", detail: "", lastOkAt: 0 };

 function roomStorageKey(code) { return "merhablah_room_" + code; }

 function generateSecureRoomCode() {
 const alpha = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
 const pick = (n) => {
 let out = "";
 if (window.crypto && typeof window.crypto.getRandomValues === "function") {
 const arr = new Uint8Array(n);
 window.crypto.getRandomValues(arr);
 for (let i = 0; i < n; i++) out += alpha[arr[i] % alpha.length];
 } else {
 for (let i = 0; i < n; i++) out += alpha[Math.floor(Math.random() * alpha.length)];
 }
 return out;
 };
 return `MB-${pick(4)}-${pick(4)}`;
 }

 function getEffectiveSupabaseConfig() {
 if (!isSupabaseSyncAllowed()) {
 return { url: "", key: "", isDefault: false, disabledReason: settings.offlineOnlyMode ? "offline" : "privacy" };
 }
 const customUrl = String(settings.sbUrl || "").trim().replace(/\/+$/, "");
 const customKey = String(settings.sbAnonKey || "").trim();
 if (customUrl && customKey) {
 return { url: customUrl, key: customKey, isDefault: false, disabledReason: "" };
 }
 if (!settings.sbCleared) {
 return { url: DEFAULT_SB_URL, key: DEFAULT_SB_KEY, isDefault: true, disabledReason: "" };
 }
 return { url: "", key: "", isDefault: false, disabledReason: "cleared" };
 }

 function isSupabaseConfigured() {
 const cfg = getEffectiveSupabaseConfig();
 return !!(cfg.url && cfg.key && /^https?:\/\//i.test(cfg.url));
 }

 // Neues Supabase Publishable-Key-Format (sb_publishable_…) ist kein JWT:
 // Nur bei klassischen Legacy-JWTs (eyJ…) zusätzlich Authorization: Bearer senden.
 function buildSupabaseHeaders(extra = {}) {
 const cfg = getEffectiveSupabaseConfig();
 const headers = { apikey: cfg.key, ...extra };
 if (cfg.key && cfg.key.startsWith("eyJ") && cfg.key.split(".").length === 3) {
 headers.Authorization = `Bearer ${cfg.key}`;
 }
 return headers;
 }

 function describeSupabaseError(err) {
 const raw = String(err?.message || err || "");
 if (typeof navigator !== "undefined" && navigator.onLine === false) {
 return "Kein Internet — Beiträge werden lokal zwischengespeichert.";
 }
 if (/Timeout|AbortError|Zeitüberschreitung/i.test(raw)) {
 return "Server antwortet langsam (schwaches WLAN) — tippe auf „Neu laden“.";
 }
 if (/HTTP 401|HTTP 403/i.test(raw)) {
 return "Zugriff vom Server abgelehnt (Key oder Berechtigung prüfen).";
 }
 if (/HTTP 400|HTTP 422/i.test(raw)) {
 return "Ungültige Anfrage (Raum-Code muss 4–32 Zeichen lang sein).";
 }
 if (/HTTP 429/i.test(raw)) {
 return "Zu viele Anfragen gleichzeitig — kurz warten und neu laden.";
 }
 if (/HTTP 5\d\d/i.test(raw)) {
 return "Supabase-Server kurz nicht erreichbar — wird automatisch wiederholt.";
 }
 if (/Failed to fetch|NetworkError|Load failed|TypeError/i.test(raw)) {
 return "Verbindung blockiert oder kein Netz (prüfe WLAN oder Browser-Blocker wie Brave Shields).";
 }
 return raw ? `Verbindung gestört (${raw}).` : "Verbindung gestört — lokal weiterarbeiten möglich.";
 }

 let roomLastActiveCount = 1;

 function refreshRoomStatusChipLabel() {
 const badge = document.getElementById("roomStatusBadge");
 if (!badge) return;
 badge.classList.remove("is-online", "is-error", "is-local");
 const cntPart = activeRoomCode ? ` · 👥 ${Math.max(roomLastActiveCount || 1, 1)}` : "";
 if (!activeRoomCode || roomSyncState.status === "idle") {
 badge.innerHTML = `<span class="status-dot" aria-hidden="true"></span><span>${escapeHtml(t("roomNoActive"))}</span>`;
 badge.title = "Noch kein Raum aktiv";
 } else if (roomSyncState.status === "online") {
 badge.classList.add("is-online");
 badge.innerHTML = `<span class="status-dot" aria-hidden="true"></span><span>Online${cntPart}</span>`;
 const tStr = roomSyncState.lastOkAt ? new Date(roomSyncState.lastOkAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "";
 badge.title = `Live verbunden (EU-Frankfurt)${tStr ? " · " + tStr : ""} — Antippen für Details`;
 } else if (roomSyncState.status === "error") {
 badge.classList.add("is-error");
 badge.innerHTML = `<span class="status-dot" aria-hidden="true"></span><span>Gestört${cntPart}</span>`;
 badge.title = roomSyncState.detail || "Verbindung gestört — Antippen für Details";
 } else {
 badge.classList.add("is-local");
 badge.innerHTML = `<span class="status-dot" aria-hidden="true"></span><span>Lokal${cntPart}</span>`;
 badge.title = roomSyncState.detail || "Nur lokal auf diesem Gerät — Antippen für Details";
 }
 }

 function setRoomSyncStatus(status, detail = "") {
 roomSyncState.status = status;
 roomSyncState.detail = detail;
 if (status === "online") roomSyncState.lastOkAt = Date.now();
 refreshRoomStatusChipLabel();
 const errBar = document.getElementById("roomSyncErrorBar");
 const errTxt = document.getElementById("roomSyncErrorText");
 if (errBar && errTxt) {
 if (status === "error" && activeRoomCode) {
 errTxt.textContent = detail || "Verbindung blockiert oder gestört — Beiträge bleiben lokal gesichert.";
 errBar.classList.remove("hidden");
 } else {
 errBar.classList.add("hidden");
 }
 }
 if (!document.getElementById("roomInfoPopover")?.classList.contains("hidden")) {
 renderRoomInfoPopoverContent();
 }
 }

 function renderRoomInfoPopoverContent() {
 const body = document.getElementById("roomInfoPopBody");
 if (!body || !activeRoomCode) return;
 const cfg = getEffectiveSupabaseConfig();
 const srv = roomSyncState.status === "online"
 ? (cfg.isDefault ? "MerhaBlah EU-Server (Frankfurt)" : "Eigener Supabase-Server")
 : (roomSyncState.status === "error" ? (roomSyncState.detail || "Verbindung gestört") : (roomSyncState.detail || "Nur lokal (Offline / kein Sync)"));
 const lastStr = roomSyncState.lastOkAt
 ? new Date(roomSyncState.lastOkAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
 : "–";
 const cacheTxt = roomSharedCacheHits > 0 ? `${roomSharedCacheHits}× Gruppen-Cache genutzt` : "Gruppen-Cache bereit (24h)";
 body.innerHTML =
 `<div><strong>Raum-Code:</strong> <code>${escapeHtml(activeRoomCode)}</code></div>` +
 `<div><strong>Aktiv online:</strong> 👥 ${Math.max(roomLastActiveCount || 1, 1)} Person(en)</div>` +
 `<div><strong>Verbindung:</strong> ${escapeHtml(srv)}</div>` +
 `<div><strong>Abgleich &amp; Cache:</strong> ${escapeHtml(lastStr)} · ${escapeHtml(cacheTxt)}</div>` +
 `<div style="grid-column:1/-1;color:var(--muted);font-size:0.75rem;">Datenschutz: Online-Daten im Raum werden nach 24 Std. automatisch gelöscht. Max. 3 reguläre Chat-Nachrichten/Minute für einen ruhigen Feed (Protokoll ungebremst).</div>`;
 }

 function toggleRoomInfoPopover(forceOpen) {
 const pop = document.getElementById("roomInfoPopover");
 if (!pop) return;
 if (!activeRoomCode) {
 pop.classList.add("hidden");
 return;
 }
 const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : pop.classList.contains("hidden");
 if (shouldOpen) renderRoomInfoPopoverContent();
 pop.classList.toggle("hidden", !shouldOpen);
 }

 function showRoomSyncStatusInfo() {
 if (!activeRoomCode) return;
 toggleRoomInfoPopover();
 }

 function handleSupabaseSyncError(err, toastHint = "") {
 const msg = describeSupabaseError(err);
 setRoomSyncStatus("error", msg);
 if (toastHint) showAppToast(toastHint);
 }

 function markLocalRoomMessageSynced(code, msgId) {
 const key = roomStorageKey(code);
 try {
 const msgs = JSON.parse(localStorage.getItem(key) || "[]");
 const target = msgs.find((m) => m.id === msgId);
 if (target && target._pendingSync) {
 delete target._pendingSync;
 localStorage.setItem(key, JSON.stringify(msgs));
 }
 } catch (_) {}
 }

 async function supabaseFetchRoomMessages(code) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_messages?room_code=eq.${encodeURIComponent(code)}&select=id,room_code,session_id,sender,pronouns,role,lang,text,meta,created_at,edited_at&order=created_at.asc&limit=300`;
 const res = await fetchWithTimeout(url, { headers: buildSupabaseHeaders() }, 7000);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 const rows = await res.json();
 return (Array.isArray(rows) ? rows : []).map((r) => ({
 id: r.id || ("m_" + (r.created_at ? Date.parse(r.created_at) : Date.now())),
 sessionId: r.session_id || "",
 lang: r.lang || "de",
 sender: r.sender || "",
 pronouns: r.pronouns || "",
 role: r.role === "interpreter" ? "interpreter" : "participant",
 text: r.text || "",
 meta: (r.meta && typeof r.meta === "object") ? r.meta : {},
 ts: r.created_at ? Date.parse(r.created_at) : Date.now(),
 editedAt: r.edited_at ? Date.parse(r.edited_at) : 0
 }));
 }

 async function supabaseUpdateRoomMessageMeta(code, msgId, metaObj) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_messages?id=eq.${encodeURIComponent(msgId)}&room_code=eq.${encodeURIComponent(code)}`;
 const res = await fetchWithTimeout(url, {
 method: "PATCH",
 headers: buildSupabaseHeaders({
 "Content-Type": "application/json",
 Prefer: "return=minimal"
 }),
 body: JSON.stringify({ meta: metaObj || {} })
 }, 6500);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 }

 async function supabaseFetchSingleMessageMeta(code, msgId) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_messages?id=eq.${encodeURIComponent(msgId)}&room_code=eq.${encodeURIComponent(code)}&select=meta&limit=1`;
 const res = await fetchWithTimeout(url, { headers: buildSupabaseHeaders() }, 6000);
 if (!res.ok) return null;
 const rows = await res.json();
 if (Array.isArray(rows) && rows[0] && rows[0].meta && typeof rows[0].meta === "object") {
 return rows[0].meta;
 }
 return {};
 }

 // --- PORTION 3.3: GEMEINSAMER RAUMGEBUNDENER 24h-ÜBERSETZUNGS-CACHE (SUPABASE) ---
 const roomSharedTransCache = new Map();
 let roomSharedCacheHits = 0;

 function buildRoomTranslationCacheKey(text, srcLang, tgtLang, kind = "p") {
 const s = String(text || "").trim();
 let h1 = 2166136261 >>> 0;
 let h2 = 1469598103 >>> 0;
 for (let i = 0; i < s.length; i++) {
 const c = s.charCodeAt(i);
 h1 ^= c;
 h1 = Math.imul(h1, 16777619) >>> 0;
 h2 ^= (c + i) & 0xFFFF;
 h2 = Math.imul(h2, 2246822519) >>> 0;
 }
 const hex = h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
 const sl = String(srcLang || "de").slice(0, 8);
 const tl = String(tgtLang || "de").slice(0, 8);
 return `v1|${kind}|${sl}|${tl}|${hex}|${s.length}`.slice(0, 120);
 }

 async function supabaseFetchRoomTranslations(code) {
 if (!code || !isSupabaseConfigured()) return 0;
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_translations?room_code=eq.${encodeURIComponent(code)}&select=cache_key,translated_text&limit=1000`;
 try {
 const res = await fetchWithTimeout(url, { headers: buildSupabaseHeaders() }, 6500);
 if (!res.ok) return 0;
 const rows = await res.json();
 if (!Array.isArray(rows)) return 0;
 rows.forEach((r) => {
 if (r && r.cache_key && r.translated_text) {
 roomSharedTransCache.set(`${code}|${r.cache_key}`, r.translated_text);
 }
 });
 return rows.length;
 } catch (_) {
 return 0;
 }
 }

 async function supabaseInsertRoomTranslation(code, cacheKey, srcLang, tgtLang, translatedText) {
 if (!code || !cacheKey || !translatedText || !isSupabaseConfigured()) return;
 const cleanOut = String(translatedText).trim().slice(0, 8000);
 if (!cleanOut) return;
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_translations?on_conflict=room_code,cache_key`;
 try {
 await fetchWithTimeout(url, {
 method: "POST",
 headers: buildSupabaseHeaders({
 "Content-Type": "application/json",
 Prefer: "resolution=ignore-duplicates,return=minimal"
 }),
 body: JSON.stringify({
 room_code: code,
 cache_key: String(cacheKey).slice(0, 128),
 src_lang: String(srcLang || "de").slice(0, 10),
 tgt_lang: String(tgtLang || "de").slice(0, 10),
 translated_text: cleanOut
 })
 }, 6500);
 } catch (_) {}
 }

 async function supabaseInsertRoomMessage(code, msgObj) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_messages`;
 const res = await fetchWithTimeout(url, {
 method: "POST",
 headers: buildSupabaseHeaders({
 "Content-Type": "application/json",
 Prefer: "return=minimal"
 }),
 body: JSON.stringify({
 id: String(msgObj.id).slice(0, 64),
 room_code: code,
 session_id: String(msgObj.sessionId || roomSessionId).slice(0, 64),
 sender: String(msgObj.sender || "").slice(0, 80),
 pronouns: String(msgObj.pronouns || "").slice(0, 40),
 role: msgObj.role === "interpreter" ? "interpreter" : "participant",
 lang: String(msgObj.lang || "de").slice(0, 10),
 text: String(msgObj.text || "").trim().slice(0, 6000),
 meta: (msgObj.meta && typeof msgObj.meta === "object") ? msgObj.meta : {}
 })
 }, 7500);
 if (!res.ok && res.status !== 409) throw new Error(`HTTP ${res.status}`);
 }

 async function supabaseUpdateRoomMessage(code, msgId, newText, newRole) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_messages?id=eq.${encodeURIComponent(msgId)}&room_code=eq.${encodeURIComponent(code)}`;
 const res = await fetchWithTimeout(url, {
 method: "PATCH",
 headers: buildSupabaseHeaders({
 "Content-Type": "application/json",
 Prefer: "return=minimal"
 }),
 body: JSON.stringify({
 text: String(newText || "").trim().slice(0, 6000),
 role: newRole === "interpreter" ? "interpreter" : "participant",
 edited_at: new Date().toISOString()
 })
 }, 7500);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 }

 async function supabaseFetchRoomAgenda(code) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_agenda?room_code=eq.${encodeURIComponent(code)}&select=id,room_code,text,done,sort_order,updated_at&order=sort_order.asc,created_at.asc&limit=100`;
 const res = await fetchWithTimeout(url, { headers: buildSupabaseHeaders() }, 7000);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 const rows = await res.json();
 return (Array.isArray(rows) ? rows : []).map((r) => ({
 id: r.id,
 text: r.text || "",
 done: !!r.done,
 sortOrder: Number(r.sort_order) || 0,
 updatedAt: r.updated_at ? Date.parse(r.updated_at) : 0
 }));
 }

 async function supabaseInsertRoomAgendaItem(code, item, sortOrder = 0) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_agenda`;
 const res = await fetchWithTimeout(url, {
 method: "POST",
 headers: buildSupabaseHeaders({
 "Content-Type": "application/json",
 Prefer: "return=minimal"
 }),
 body: JSON.stringify({
 id: String(item.id).slice(0, 64),
 room_code: code,
 text: String(item.text || "").trim().slice(0, 500),
 done: !!item.done,
 sort_order: Number(sortOrder) || 0,
 meta: {}
 })
 }, 7000);
 if (!res.ok && res.status !== 409) throw new Error(`HTTP ${res.status}`);
 }

 async function supabaseUpdateRoomAgendaItem(code, itemId, patchObj) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_agenda?id=eq.${encodeURIComponent(itemId)}&room_code=eq.${encodeURIComponent(code)}`;
 const body = { updated_at: new Date().toISOString() };
 if (typeof patchObj.text === "string") body.text = patchObj.text.trim().slice(0, 500);
 if (typeof patchObj.done === "boolean") body.done = patchObj.done;
 const res = await fetchWithTimeout(url, {
 method: "PATCH",
 headers: buildSupabaseHeaders({
 "Content-Type": "application/json",
 Prefer: "return=minimal"
 }),
 body: JSON.stringify(body)
 }, 7000);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 }

 async function supabaseDeleteRoomAgendaItem(code, itemId) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_agenda?id=eq.${encodeURIComponent(itemId)}&room_code=eq.${encodeURIComponent(code)}`;
 const res = await fetchWithTimeout(url, {
 method: "DELETE",
 headers: buildSupabaseHeaders({ Prefer: "return=minimal" })
 }, 7000);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 }

 async function supabaseUpsertRoomPresence(code, prof) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_presence?on_conflict=room_code,session_id`;
 const nowIso = new Date().toISOString();
 const expIso = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
 const res = await fetchWithTimeout(url, {
 method: "POST",
 headers: buildSupabaseHeaders({
 "Content-Type": "application/json",
 Prefer: "resolution=merge-duplicates,return=minimal"
 }),
 body: JSON.stringify({
 room_code: code,
 session_id: String(prof.sessionId || roomSessionId).slice(0, 64),
 name: String(prof.name || "Anonym").slice(0, 80),
 pronouns: String(prof.pronouns || "").slice(0, 40),
 lang: String(prof.lang || "de").slice(0, 10),
 role: prof.role === "interpreter" ? "interpreter" : "participant",
 typing: !!prof.typing,
 last_seen: nowIso,
 expires_at: expIso
 })
 }, 6500);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 }

 async function supabaseFetchRoomPresence(code) {
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_presence?room_code=eq.${encodeURIComponent(code)}&select=session_id,name,pronouns,lang,role,typing,last_seen&order=last_seen.desc&limit=60`;
 const res = await fetchWithTimeout(url, { headers: buildSupabaseHeaders() }, 6500);
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 const rows = await res.json();
 const now = Date.now();
 return (Array.isArray(rows) ? rows : [])
 .map((r) => ({
 sessionId: r.session_id || "",
 name: r.name || "Anonym",
 pronouns: r.pronouns || "",
 lang: r.lang || "de",
 role: r.role === "interpreter" ? "interpreter" : "participant",
 typing: !!r.typing,
 ts: r.last_seen ? Date.parse(r.last_seen) : 0
 }))
 .filter((p) => p.sessionId && (now - p.ts) < 35000);
 }

 async function supabaseDeleteRoomPresence(code, sid, useKeepalive = false) {
 if (!code || !sid || !isSupabaseConfigured()) return;
 const cfg = getEffectiveSupabaseConfig();
 const url = `${cfg.url}/rest/v1/merhablah_room_presence?room_code=eq.${encodeURIComponent(code)}&session_id=eq.${encodeURIComponent(sid)}`;
 try {
 await fetch(url, {
 method: "DELETE",
 headers: buildSupabaseHeaders({ Prefer: "return=minimal" }),
 keepalive: !!useKeepalive
 });
 } catch (_) {}
 }

 // =========================================================================
 // 100 % OFFLINE ISO/IEC 18004 QR-CODE GENERATOR (LEVEL M · VERSIONEN 1–10)
 // Reed-Solomon GF(256), BCH Format/Version & 8-Masken-Optimierung
 // =========================================================================
 const MB_QR_SPECS_M = [
 null,
 { ec: 10, blocks: [[1, 16]], align: [] },
 { ec: 16, blocks: [[1, 28]], align: [6, 18] },
 { ec: 26, blocks: [[1, 44]], align: [6, 22] },
 { ec: 18, blocks: [[2, 32]], align: [6, 26] },
 { ec: 24, blocks: [[2, 43]], align: [6, 30] },
 { ec: 16, blocks: [[4, 27]], align: [6, 34] },
 { ec: 18, blocks: [[4, 31]], align: [6, 22, 38] },
 { ec: 22, blocks: [[2, 38], [2, 39]], align: [6, 24, 42] },
 { ec: 22, blocks: [[3, 36], [2, 37]], align: [6, 26, 46] },
 { ec: 26, blocks: [[4, 43], [1, 44]], align: [6, 28, 50] }
 ];

 function encodeMerhaBlahQr(text) {
 const raw = typeof TextEncoder !== "undefined"
 ? Array.from(new TextEncoder().encode(String(text || "")))
 : Array.from(unescape(encodeURIComponent(String(text || ""))), (ch) => ch.charCodeAt(0));

 let ver = 0;
 for (let v = 1; v < MB_QR_SPECS_M.length; v++) {
 const cap = MB_QR_SPECS_M[v].blocks.reduce((s, b) => s + b[0] * b[1], 0);
 const ccBits = v <= 9 ? 8 : 16;
 if (4 + ccBits + raw.length * 8 <= cap * 8) { ver = v; break; }
 }
 if (!ver) return null;

 const spec = MB_QR_SPECS_M[ver];
 const dataCap = spec.blocks.reduce((s, b) => s + b[0] * b[1], 0);
 const ccBits = ver <= 9 ? 8 : 16;

 const gfMul = (x, y) => {
 let r = 0;
 for (let i = 0; i < 8; i++) {
 if (y & 1) r ^= x;
 const hi = x & 0x80;
 x = (x << 1) & 0xFF;
 if (hi) x ^= 0x1D;
 y >>= 1;
 }
 return r;
 };
 const rsGen = (deg) => {
 let poly = [1];
 let root = 1;
 for (let d = 0; d < deg; d++) {
 const nxt = new Array(poly.length + 1).fill(0);
 for (let i = 0; i < poly.length; i++) {
 nxt[i] ^= poly[i];
 nxt[i + 1] ^= gfMul(poly[i], root);
 }
 poly = nxt;
 root = gfMul(root, 2);
 }
 return poly;
 };
 const rsEc = (data, ecLen) => {
 const gen = rsGen(ecLen);
 const rem = new Array(ecLen).fill(0);
 for (let k = 0; k < data.length; k++) {
 const factor = data[k] ^ rem[0];
 rem.shift();
 rem.push(0);
 for (let i = 0; i < ecLen; i++) rem[i] ^= gfMul(gen[i + 1], factor);
 }
 return rem;
 };
 const bchFormat = (ecBits, mask) => {
 const data = (ecBits << 3) | mask;
 let rem = data;
 for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
 return ((data << 10) | rem) ^ 0x5412;
 };
 const bchVersion = (v) => {
 let rem = v;
 for (let i = 0; i < 12; i++) rem = (rem << 1) ^ (((rem >> 11) & 1) * 0x1F25);
 return (v << 12) | rem;
 };

 const bits = [];
 const pushBits = (val, len) => {
 for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
 };
 pushBits(4, 4); // Byte mode 0100
 pushBits(raw.length, ccBits);
 for (let i = 0; i < raw.length; i++) pushBits(raw[i], 8);
 pushBits(0, Math.min(4, dataCap * 8 - bits.length));
 while (bits.length % 8 !== 0) bits.push(0);

 const dataCw = [];
 for (let i = 0; i < bits.length; i += 8) {
 let b = 0;
 for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
 dataCw.push(b);
 }
 const pad = [0xEC, 0x11];
 for (let p = 0; dataCw.length < dataCap; p++) dataCw.push(pad[p % 2]);

 const dBlocks = [];
 const eBlocks = [];
 let off = 0;
 spec.blocks.forEach(([cnt, sz]) => {
 for (let i = 0; i < cnt; i++) {
 const blk = dataCw.slice(off, off + sz);
 off += sz;
 dBlocks.push(blk);
 eBlocks.push(rsEc(blk, spec.ec));
 }
 });

 const finalCw = [];
 const maxLen = Math.max(...dBlocks.map((b) => b.length));
 for (let i = 0; i < maxLen; i++) dBlocks.forEach((b) => { if (i < b.length) finalCw.push(b[i]); });
 for (let i = 0; i < spec.ec; i++) eBlocks.forEach((b) => finalCw.push(b[i]));

 const size = ver * 4 + 17;
 const mod = Array.from({ length: size }, () => new Array(size).fill(false));
 const fn = Array.from({ length: size }, () => new Array(size).fill(false));
 const setFn = (r, c, v) => {
 if (r >= 0 && r < size && c >= 0 && c < size) { mod[r][c] = !!v; fn[r][c] = true; }
 };

 for (let i = 0; i < size; i++) {
 setFn(6, i, i % 2 === 0);
 setFn(i, 6, i % 2 === 0);
 }
 const drawFinder = (r0, c0) => {
 for (let dr = -1; dr <= 7; dr++) {
 for (let dc = -1; dc <= 7; dc++) {
 const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
 const dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
 setFn(r0 + dr, c0 + dc, dark);
 }
 }
 };
 drawFinder(0, 0);
 drawFinder(0, size - 7);
 drawFinder(size - 7, 0);

 const al = spec.align;
 for (let i = 0; i < al.length; i++) {
 for (let j = 0; j < al.length; j++) {
 if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
 for (let dr = -2; dr <= 2; dr++) {
 for (let dc = -2; dc <= 2; dc++) setFn(al[i] + dr, al[j] + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
 }
 }
 }

 for (let i = 0; i < 9; i++) { if (i !== 6) { setFn(8, i, false); setFn(i, 8, false); } }
 for (let i = 0; i < 8; i++) { setFn(8, size - 1 - i, false); setFn(size - 1 - i, 8, false); }
 setFn(size - 8, 8, true);

 if (ver >= 7) {
 const vb = bchVersion(ver);
 for (let i = 0; i < 18; i++) {
 const bit = ((vb >> i) & 1) === 1;
 const r = Math.floor(i / 3);
 const c = size - 11 + (i % 3);
 setFn(r, c, bit);
 setFn(c, r, bit);
 }
 }

 const allBits = [];
 for (let k = 0; k < finalCw.length; k++) {
 for (let i = 7; i >= 0; i--) allBits.push(((finalCw[k] >> i) & 1) === 1);
 }
 let bIdx = 0;
 let up = true;
 for (let col = size - 1; col > 0; col -= 2) {
 if (col === 6) col--;
 for (let i = 0; i < size; i++) {
 const r = up ? (size - 1 - i) : i;
 for (let dc = 0; dc >= -1; dc--) {
 const c = col + dc;
 if (!fn[r][c]) {
 mod[r][c] = bIdx < allBits.length ? allBits[bIdx++] : false;
 }
 }
 }
 up = !up;
 }

 const maskCond = (m, r, c) => {
 if (m === 0) return (r + c) % 2 === 0;
 if (m === 1) return r % 2 === 0;
 if (m === 2) return c % 3 === 0;
 if (m === 3) return (r + c) % 3 === 0;
 if (m === 4) return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
 if (m === 5) return ((r * c) % 2) + ((r * c) % 3) === 0;
 if (m === 6) return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
 return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
 };
 const applyFmt = (g, m) => {
 const fb = bchFormat(0, m); // Level M = 00
 for (let i = 0; i < 6; i++) g[i][8] = ((fb >> i) & 1) === 1;
 g[7][8] = ((fb >> 6) & 1) === 1;
 g[8][8] = ((fb >> 7) & 1) === 1;
 g[8][7] = ((fb >> 8) & 1) === 1;
 for (let i = 9; i < 15; i++) g[8][14 - i] = ((fb >> i) & 1) === 1;
 for (let i = 0; i < 8; i++) g[8][size - 1 - i] = ((fb >> i) & 1) === 1;
 for (let i = 8; i < 15; i++) g[size - 15 + i][8] = ((fb >> i) & 1) === 1;
 g[size - 8][8] = true;
 };
 const penalty = (g) => {
 let p = 0;
 for (let r = 0; r < size; r++) {
 let runC = g[r][0], runL = 1;
 for (let c = 1; c < size; c++) {
 if (g[r][c] === runC) { runL++; if (runL === 5) p += 3; else if (runL > 5) p += 1; }
 else { runC = g[r][c]; runL = 1; }
 }
 }
 for (let c = 0; c < size; c++) {
 let runC = g[0][c], runL = 1;
 for (let r = 1; r < size; r++) {
 if (g[r][c] === runC) { runL++; if (runL === 5) p += 3; else if (runL > 5) p += 1; }
 else { runC = g[r][c]; runL = 1; }
 }
 }
 for (let r = 0; r < size - 1; r++) {
 for (let c = 0; c < size - 1; c++) {
 const v = g[r][c];
 if (g[r][c + 1] === v && g[r + 1][c] === v && g[r + 1][c + 1] === v) p += 3;
 }
 }
 let dark = 0;
 for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (g[r][c]) dark++;
 p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
 return p;
 };

 let best = null;
 let bestPen = 1e9;
 for (let m = 0; m < 8; m++) {
 const g = mod.map((row, r) => row.map((v, c) => (!fn[r][c] && maskCond(m, r, c)) ? !v : v));
 applyFmt(g, m);
 const pen = penalty(g);
 if (pen < bestPen) { bestPen = pen; best = g; }
 }
 return best;
 }

 function buildMerhaBlahQrSvg(payload) {
 const grid = encodeMerhaBlahQr(payload);
 if (!grid) return "";
 const n = grid.length;
 const q = 4; // ISO/IEC 18004 Quiet Zone (4 Module)
 const total = n + q * 2;
 let d = "";
 for (let r = 0; r < n; r++) {
 for (let c = 0; c < n; c++) {
 if (grid[r][c]) d += `M${c + q},${r + q}h1v1h-1z`;
 }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="QR-Code ${escapeHtml(activeRoomCode || "")}"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${d}" fill="#0c1017"/></svg>`;
 }

 function getActiveRoomJoinInfo() {
 const code = activeRoomCode || "";
 const isWeb = /^https?:/i.test(window.location.protocol);
 const url = isWeb ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(code)}` : "";
 return {
 code,
 isWeb,
 url,
 qrPayload: url || code
 };
 }

 function renderRoomQrDisplays() {
 if (!activeRoomCode) return;
 const info = getActiveRoomJoinInfo();
 const svg = buildMerhaBlahQrSvg(info.qrPayload);
 const hintText = info.isWeb
 ? "Kamera scannen oder Link/Code für Laptop teilen · 24h-Auto-Löschung."
 : "Direkt als Datei geöffnet: Der QR-Code enthält den Raum-Code. Online öffnet er direkt den Raum-Link.";

 const targets = [
 { svgId: "roomQrModalSvg", codeId: "roomQrModalCode", urlId: "roomQrModalUrl", hintId: "roomQrModalHint" },
 { svgId: "roomQrDockSvg", codeId: "roomQrDockCode", urlId: "roomQrDockUrl", hintId: "roomQrDockHint" }
 ];
 targets.forEach(({ svgId, codeId, urlId, hintId }) => {
 const sEl = document.getElementById(svgId);
 const cEl = document.getElementById(codeId);
 const uEl = document.getElementById(urlId);
 const hEl = document.getElementById(hintId);
 if (sEl) sEl.innerHTML = svg;
 if (cEl) cEl.textContent = info.code;
 if (uEl) {
 uEl.textContent = info.url || `Lokal geöffnet · Raum-Code: ${info.code}`;
 }
 if (hEl) {
 hEl.textContent = hintText;
 if (hintId === "roomQrDockHint") hEl.classList.toggle("hidden", info.isWeb);
 }
 });

 const pinBtn = document.getElementById("roomQrPinToggleBtn");
 if (pinBtn) {
 pinBtn.textContent = roomQrDockPinned ? "📌 Ausblenden" : "📌 Dauerhaft zeigen";
 pinBtn.classList.toggle("active", roomQrDockPinned);
 }
 const shareBtn = document.getElementById("roomShareBtn");
 if (shareBtn) {
 shareBtn.classList.toggle("active", roomQrDockPinned);
 }
 }

 function toggleRoomQrDock(show) {
 if (!activeRoomCode) return;
 roomQrDockPinned = typeof show === "boolean" ? show : !roomQrDockPinned;
 const dock = document.getElementById("roomQrDock");
 const grid = document.getElementById("roomStageGrid");
 dock?.classList.toggle("hidden", !roomQrDockPinned);
 grid?.classList.toggle("has-qr-dock", roomQrDockPinned);
 renderRoomQrDisplays();
 }

 function openRoomQrModal() {
 if (!activeRoomCode) return;
 renderRoomQrDisplays();
 document.getElementById("roomQrModal")?.classList.remove("hidden");
 }

 function closeRoomQrModal() {
 document.getElementById("roomQrModal")?.classList.add("hidden");
 }

 function toggleRoomQrView() {
 if (!activeRoomCode) return;
 if (window.innerWidth >= 900) {
 toggleRoomQrDock(!roomQrDockPinned);
 } else {
 openRoomQrModal();
 }
 }

 async function copyRoomShareLink() {
 const info = getActiveRoomJoinInfo();
 if (!info.code) return;
 const text = info.url || info.code;
 try {
 await navigator.clipboard?.writeText(text);
 showAppToast(info.url ? t("toastLinkCopied") : `${t("toastCodeCopied")}: ${info.code} ✓`);
 } catch (_) {
 showAppToast(text);
 }
 }

 async function copyRoomShareCode() {
 if (!activeRoomCode) return;
 try {
 await navigator.clipboard?.writeText(activeRoomCode);
 showAppToast(`${t("toastCodeCopied")}: ${activeRoomCode} ✓`);
 } catch (_) {
 showAppToast(activeRoomCode);
 }
 }

 async function shareActiveRoomNative() {
 const info = getActiveRoomJoinInfo();
 if (!info.code) return;
 if (navigator.share && info.url) {
 try {
 await navigator.share({
 title: `MerhaBlah · Raum ${info.code}`,
 text: `MerhaBlah Gruppengespräch · Raum-Code: ${info.code}`,
 url: info.url
 });
 return;
 } catch (_) {}
 }
 await copyRoomShareLink();
 }

 function escapeHtml(str) {
 return String(str || "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
 }

 const ROOM_MAX_MESSAGES = 500;
 let roomSessionId = "s_" + Math.random().toString(36).slice(2, 10);
 const ROOM_CHAT_RATE_MAX = 3;
 const ROOM_CHAT_RATE_WINDOW_MS = 60000;
 let roomChatSendTimestamps = [];
 let roomChatCooldownTimer = null;

 function roomChatRateKey(code) { return "merhablah_chat_rate_" + (code || "default"); }
 function loadRoomChatSendTimestamps(code) {
 roomChatSendTimestamps = [];
 try {
 const arr = JSON.parse(sessionStorage.getItem(roomChatRateKey(code)) || "[]");
 const cutoff = Date.now() - ROOM_CHAT_RATE_WINDOW_MS;
 if (Array.isArray(arr)) roomChatSendTimestamps = arr.filter((t) => typeof t === "number" && t > cutoff);
 } catch (_) {}
 }
 function recordRoomChatSendTimestamp() {
 const now = Date.now();
 const cutoff = now - ROOM_CHAT_RATE_WINDOW_MS;
 roomChatSendTimestamps = roomChatSendTimestamps.filter((t) => t > cutoff);
 roomChatSendTimestamps.push(now);
 try { sessionStorage.setItem(roomChatRateKey(activeRoomCode), JSON.stringify(roomChatSendTimestamps)); } catch (_) {}
 updateRoomSendCooldownUI();
 }
 function getRoomChatCooldownRemainingMs() {
 if (roomComposerRole === "interpreter") return 0;
 const now = Date.now();
 const cutoff = now - ROOM_CHAT_RATE_WINDOW_MS;
 roomChatSendTimestamps = roomChatSendTimestamps.filter((t) => t > cutoff);
 if (roomChatSendTimestamps.length < ROOM_CHAT_RATE_MAX) return 0;
 return Math.max(0, ROOM_CHAT_RATE_WINDOW_MS - (now - roomChatSendTimestamps[0]));
 }
 function updateRoomSendCooldownUI() {
 const btn = document.getElementById("roomSendBtn");
 if (!btn) return;
 const waitMs = getRoomChatCooldownRemainingMs();
 if (waitMs > 0) {
 btn.disabled = true;
 btn.textContent = `Warten (${Math.ceil(waitMs / 1000)}s)`;
 if (!roomChatCooldownTimer) {
 roomChatCooldownTimer = setInterval(() => {
 if (getRoomChatCooldownRemainingMs() <= 0) {
 clearInterval(roomChatCooldownTimer);
 roomChatCooldownTimer = null;
 }
 updateRoomSendCooldownUI();
 }, 500);
 }
 } else {
 btn.disabled = false;
 btn.textContent = "Senden";
 if (roomChatCooldownTimer) {
 clearInterval(roomChatCooldownTimer);
 roomChatCooldownTimer = null;
 }
 }
 }
 const roomPresenceMap = new Map();
 const roomTranslationCache = new Map();
 const roomTranslationInFlight = new Map();
 let roomPresenceTimer = null;

 function getSharedCachedRoomTranslation(text, srcLang, tgtLang, kind = "p") {
 if (!activeRoomCode) return null;
 const remoteKey = buildRoomTranslationCacheKey(text, srcLang, tgtLang, kind);
 const val = roomSharedTransCache.get(`${activeRoomCode}|${remoteKey}`);
 return val || null;
 }

 function storeSharedCachedRoomTranslation(text, srcLang, tgtLang, translated, kind = "p") {
 if (!activeRoomCode || !translated || srcLang === tgtLang) return;
 const remoteKey = buildRoomTranslationCacheKey(text, srcLang, tgtLang, kind);
 const mapKey = `${activeRoomCode}|${remoteKey}`;
 if (roomSharedTransCache.has(mapKey)) return;
 roomSharedTransCache.set(mapKey, translated);
 if (isSupabaseConfigured()) {
 supabaseInsertRoomTranslation(activeRoomCode, remoteKey, srcLang, tgtLang, translated);
 }
 }

 function translateRoomMessageCached(text, srcLang, tgtLang) {
 const cacheKey = `${srcLang}|${tgtLang}|${text}`;
 if (roomTranslationCache.has(cacheKey)) {
 return Promise.resolve(roomTranslationCache.get(cacheKey));
 }
 const sharedHit = getSharedCachedRoomTranslation(text, srcLang, tgtLang, "p");
 if (sharedHit) {
 roomTranslationCache.set(cacheKey, sharedHit);
 roomSharedCacheHits++;
 return Promise.resolve(sharedHit);
 }
 if (roomTranslationInFlight.has(cacheKey)) {
 return roomTranslationInFlight.get(cacheKey);
 }
 const promise = translateCore(text, srcLang, tgtLang, false)
 .then((res) => {
 const out = res?.text || "";
 if (out) {
 roomTranslationCache.set(cacheKey, out);
 storeSharedCachedRoomTranslation(text, srcLang, tgtLang, out, "p");
 }
 return out;
 })
 .catch(() => "")
 .finally(() => {
 roomTranslationInFlight.delete(cacheKey);
 });
 roomTranslationInFlight.set(cacheKey, promise);
 return promise;
 }

 const ROOM_LAST_SESSION_KEY = "merhablah_last_active_room";
 let roomComposerRole = "participant";
 let roomActiveFilter = "all";
 let roomSetupCollapsed = false;
 let roomWlanHintDismissed = false;
 let roomLastRenderSig = "";
 let roomLastMsgCount = 0;

 const ROOM_PRONOUN_EXAMPLES = [
 "they/them",
 "she/her",
 "he/him",
 "she/they",
 "he/they",
 "any / optional"
 ];
 let roomPronounCycleIdx = 0;
 let roomPronounTimer = null;

 function startRoomPronounPlaceholderCycle() {
 if (roomPronounTimer) return;
 roomPronounTimer = setInterval(() => {
 const view = document.getElementById("view-room");
 const inp = document.getElementById("roomPronounsInput");
 if (!view || !view.classList.contains("active") || !inp) return;
 if (inp.value.trim() || document.activeElement === inp) return;
 roomPronounCycleIdx = (roomPronounCycleIdx + 1) % ROOM_PRONOUN_EXAMPLES.length;
 inp.placeholder = `Pronomen: ${ROOM_PRONOUN_EXAMPLES[roomPronounCycleIdx]}`;
 }, 2400);
 }

 function getMyRoomProfile(isTyping = false) {
 const senderInp = document.getElementById("roomSenderInput");
 const pronInp = document.getElementById("roomPronounsInput");
 const rawName = (senderInp?.value || settings.userName || "").trim();
 const rawPron = (pronInp?.value || settings.userPronouns || "").trim();
 return {
 sessionId: roomSessionId,
 name: rawName || "Anonym",
 pronouns: rawPron,
 lang: AppState.sourceLang || "de",
 role: roomComposerRole,
 typing: !!isTyping,
 ts: Date.now()
 };
 }

 function setRoomComposerRole(role) {
 roomComposerRole = role === "interpreter" ? "interpreter" : "participant";
 const btn = document.getElementById("roomRoleQuickBtn");
 const sel = document.getElementById("roomMeetingRoleSelect");
 if (sel) sel.value = roomComposerRole;
 if (btn) {
 const isProto = roomComposerRole === "interpreter";
 btn.classList.toggle("is-protocol", isProto);
 btn.textContent = isProto ? `📋 ${t("roomFilterProto")}` : "💬 Chat";
 const fmtBar = document.getElementById("roomFormatBar");
 const fmtBtn = document.getElementById("roomFormatToggleBtn");
 if (isProto && fmtBar) {
 fmtBar.classList.remove("hidden");
 fmtBtn?.classList.add("active");
 }
 }
 updateRoomSendCooldownUI();
 if (activeRoomCode) {
 broadcastRoomPresence(false, true);
 renderRoomFeed({ force: true, skipRemote: true });
 }
 }

 function toggleRoomSetupPanel(forceOpen) {
 const panel = document.getElementById("roomSetupPanel");
 const btn = document.getElementById("roomSetupToggleBtn");
 if (!panel) return;
 const shouldShow = typeof forceOpen === "boolean" ? forceOpen : panel.classList.contains("hidden");
 roomSetupCollapsed = !shouldShow;
 panel.classList.toggle("hidden", !shouldShow);
 if (btn) {
 btn.setAttribute("aria-expanded", shouldShow ? "true" : "false");
 btn.classList.toggle("active", shouldShow && !!activeRoomCode);
 }
 }

 function updateRoomWlanHintVisibility() {
 const hint = document.getElementById("roomWlanHint");
 if (!hint) return;
 const show = !!activeRoomCode && !roomWlanHintDismissed && (settings.provider || "mymemory") === "mymemory";
 hint.classList.toggle("hidden", !show);
 }

 function saveLastRoomSessionMeta() {
 if (!activeRoomCode) return;
 try {
 localStorage.setItem(ROOM_LAST_SESSION_KEY, JSON.stringify({
 code: activeRoomCode,
 meetingMode: !!roomMeetingMode,
 role: roomComposerRole,
 updatedAt: Date.now()
 }));
 } catch (_) {}
 }

 function checkRoomRecoveryOffer() {
 const bar = document.getElementById("roomRecoveryBar");
 const txt = document.getElementById("roomRecoveryText");
 if (!bar || activeRoomCode) {
 bar?.classList.add("hidden");
 return;
 }
 try {
 const meta = JSON.parse(localStorage.getItem(ROOM_LAST_SESSION_KEY) || "null");
 if (!meta?.code) { bar.classList.add("hidden"); return; }
 const msgs = JSON.parse(localStorage.getItem(roomStorageKey(meta.code)) || "[]");
 if (!Array.isArray(msgs) || msgs.length === 0) { bar.classList.add("hidden"); return; }
 if (txt) txt.textContent = `Letzte Sitzung (${meta.code} · ${msgs.length} Beiträge) lokal gesichert.`;
 bar.classList.remove("hidden");
 } catch (_) {
 bar.classList.add("hidden");
 }
 }

 function recoverLastRoomSession() {
 try {
 const meta = JSON.parse(localStorage.getItem(ROOM_LAST_SESSION_KEY) || "null");
 if (!meta?.code) return;
 roomMeetingMode = !!meta.meetingMode;
 const mBtn = document.getElementById("roomMeetingToggleBtn");
 if (mBtn) {
 mBtn.classList.toggle("active", roomMeetingMode);
 mBtn.textContent = roomMeetingMode ? t("roomMeetingOn") : t("roomMeetingOff");
 }
 setRoomComposerRole(meta.role || "participant");
 joinRoom(meta.code);
 showAppToast(`Sitzung ${meta.code} wiederhergestellt ✓`);
 } catch (_) {}
 }

 function dismissRoomRecoveryBanner() {
 document.getElementById("roomRecoveryBar")?.classList.add("hidden");
 try { localStorage.removeItem(ROOM_LAST_SESSION_KEY); } catch (_) {}
 }

 function initRoomDeepLinkOrRecovery() {
 // Name & Pronomen automatisch vorbefüllen (sofern noch leer)
 const senderInp = document.getElementById("roomSenderInput");
 if (senderInp && !senderInp.value.trim() && settings.userName) {
 senderInp.value = settings.userName;
 }
 const pronInp = document.getElementById("roomPronounsInput");
 if (pronInp && !pronInp.value.trim() && settings.userPronouns) {
 pronInp.value = settings.userPronouns;
 }
 startRoomPronounPlaceholderCycle();
 // Direktlink ?room=MRK-482 oder #room=MRK-482 prüfen
 let urlRoom = "";
 try {
 const params = new URLSearchParams(window.location.search);
 urlRoom = (params.get("room") || "").trim();
 if (!urlRoom && window.location.hash) {
 const hm = window.location.hash.match(/room=([A-Za-z0-9_-]{4,32})/i);
 if (hm) urlRoom = hm[1];
 }
 } catch (_) {}
 if (urlRoom) {
 switchTab("room");
 joinRoom(urlRoom);
 showAppToast(`Raum ${urlRoom.toUpperCase()} per Link geöffnet ✓`);
 } else {
 checkRoomRecoveryOffer();
 }
 }

 let roomLastTypingSent = null;
 function broadcastRoomPresence(isTyping = false, forceRemote = false) {
 if (!activeRoomCode) return;
 const prof = getMyRoomProfile(isTyping);
 roomPresenceMap.set(roomSessionId, prof);
 if (roomChannel) {
 try { roomChannel.postMessage({ type: "presence", profile: prof }); } catch (_) {}
 }
 renderRoomParticipantsStrip();

 if (isSupabaseConfigured()) {
 const now = Date.now();
 const typingChanged = roomLastTypingSent !== !!isTyping;
 if (forceRemote || typingChanged || (now - roomLastPresencePushAt) > 10000) {
 roomLastPresencePushAt = now;
 roomLastTypingSent = !!isTyping;
 supabaseUpsertRoomPresence(activeRoomCode, prof).catch((err) => {
 if (roomSyncState.status !== "error") handleSupabaseSyncError(err);
 });
 }
 }
 }

 const ROOM_PERSON_PALETTE = [
 { dk: "#ff7a45", lt: "#c2410c" },
 { dk: "#38bdf8", lt: "#0369a1" },
 { dk: "#c084fc", lt: "#7e22ce" },
 { dk: "#4ade80", lt: "#15803d" },
 { dk: "#f472b6", lt: "#be185d" },
 { dk: "#fbbf24", lt: "#b45309" },
 { dk: "#22d3ee", lt: "#0e7490" },
 { dk: "#fb7185", lt: "#be123c" },
 { dk: "#a3e635", lt: "#4d7c0f" },
 { dk: "#818cf8", lt: "#4338ca" },
 { dk: "#e879f9", lt: "#a21caf" },
 { dk: "#34d399", lt: "#047857" },
 { dk: "#fdba74", lt: "#9a3412" },
 { dk: "#60a5fa", lt: "#1d4ed8" },
 { dk: "#d8b4fe", lt: "#6b21a8" },
 { dk: "#facc15", lt: "#a16207" },
 { dk: "#fda4af", lt: "#9f1239" },
 { dk: "#2dd4bf", lt: "#0f766e" },
 { dk: "#bef264", lt: "#3f6212" },
 { dk: "#a5b4fc", lt: "#3730a3" },
 { dk: "#f9a8d4", lt: "#9d174d" },
 { dk: "#67e8f9", lt: "#155e75" },
 { dk: "#fca5a5", lt: "#b91c1c" },
 { dk: "#fde047", lt: "#854d0e" }
 ];

 function getRoomPersonColorIndex(roomCode, sessionId, senderName) {
 const m = typeof sessionId === "string" ? sessionId.match(/^c(\d{2})_/) : null;
 if (m) return parseInt(m[1], 10) % ROOM_PERSON_PALETTE.length;
 const idPart = sessionId || ("name:" + String(senderName || "anon").trim().toLowerCase());
 const seed = `${String(roomCode || "").toUpperCase()}|${idPart}`;
 let h = 2166136261;
 for (let i = 0; i < seed.length; i++) {
 h ^= seed.charCodeAt(i);
 h = Math.imul(h, 16777619);
 }
 return (h >>> 0) % ROOM_PERSON_PALETTE.length;
 }

 function getRoomPersonColor(roomCode, sessionId, senderName) {
 return ROOM_PERSON_PALETTE[getRoomPersonColorIndex(roomCode, sessionId, senderName)];
 }

 async function assignUniqueRoomSessionId(code, isCreator = false) {
 const storeKey = "merhablah_room_sid_" + code;
 try {
 const existing = sessionStorage.getItem(storeKey);
 if (existing && /^c\d{2}_/.test(existing)) {
 roomSessionId = existing;
 return roomSessionId;
 }
 } catch (_) {}

 const usedCounts = new Array(ROOM_PERSON_PALETTE.length).fill(0);
 if (!isCreator) {
 try {
 const localMsgs = JSON.parse(localStorage.getItem(roomStorageKey(code)) || "[]");
 const seenSids = new Set();
 localMsgs.forEach((m) => {
 const key = m.sessionId || ("n:" + (m.sender || ""));
 if (key && !seenSids.has(key)) {
 seenSids.add(key);
 usedCounts[getRoomPersonColorIndex(code, m.sessionId, m.sender)]++;
 }
 });
 } catch (_) {}
 if (isSupabaseConfigured()) {
 try {
 const remotePres = await Promise.race([
 supabaseFetchRoomPresence(code),
 new Promise((res) => setTimeout(() => res([]), 1500))
 ]);
 (remotePres || []).forEach((p) => {
 if (p.sessionId) usedCounts[getRoomPersonColorIndex(code, p.sessionId, p.name)] += 2;
 });
 } catch (_) {}
 }
 }
 const minCount = Math.min(...usedCounts);
 const candidates = [];
 usedCounts.forEach((c, idx) => { if (c === minCount) candidates.push(idx); });
 const chosenIdx = candidates[Math.floor(Math.random() * candidates.length)] || 0;
 const token = Math.random().toString(36).slice(2, 9);
 roomSessionId = `c${String(chosenIdx).padStart(2, "0")}_${token}`;
 try { sessionStorage.setItem(storeKey, roomSessionId); } catch (_) {}
 return roomSessionId;
 }

 function renderRoomParticipantsStrip() {
 const strip = document.getElementById("roomParticipantsStrip");
 const badge = document.getElementById("roomParticipantsBadge");
 if (!activeRoomCode) {
 strip?.classList.add("hidden");
 badge?.classList.add("hidden");
 roomLastActiveCount = 0;
 refreshRoomStatusChipLabel();
 return;
 }
 const now = Date.now();
 for (const [sid, val] of roomPresenceMap.entries()) {
 const ts = typeof val === "number" ? val : (val?.ts || 0);
 if (sid !== roomSessionId && now - ts > 35000) roomPresenceMap.delete(sid);
 }
 if (!roomPresenceMap.has(roomSessionId)) {
 roomPresenceMap.set(roomSessionId, getMyRoomProfile(false));
 }

 const list = [];
 for (const [sid, val] of roomPresenceMap.entries()) {
 const prof = typeof val === "object" ? val : { sessionId: sid, name: "Gast", pronouns: "", lang: "", typing: false };
 list.push({
 sessionId: sid,
 name: prof.name || "Anonym",
 pronouns: prof.pronouns || "",
 lang: prof.lang || "",
 isMe: sid === roomSessionId,
 typing: !!prof.typing && sid !== roomSessionId
 });
 }
 list.sort((a, b) => (a.isMe === b.isMe ? a.name.localeCompare(b.name) : (a.isMe ? -1 : 1)));

 const activeCount = Math.max(list.length, 1);
 roomLastActiveCount = activeCount;
 if (badge) {
 badge.textContent = `👥 ${activeCount}`;
 }
 refreshRoomStatusChipLabel();
 if (!strip) return;
 strip.classList.remove("hidden");
 strip.innerHTML = "";
 list.slice(0, 24).forEach((p) => {
 const chip = document.createElement("span");
 chip.className = "room-p-bubble" + (p.isMe ? " is-me" : "");
 const col = getRoomPersonColor(activeRoomCode, p.sessionId, p.name);
 chip.style.setProperty("--p-dk", col.dk);
 chip.style.setProperty("--p-lt", col.lt);
 const initials = (p.name || "?").trim().slice(0, 2).toUpperCase();
 const pronTag = p.pronouns ? ` <span class="room-pron-tag">(${escapeHtml(p.pronouns)})</span>` : "";
 const langTag = p.lang ? ` · ${escapeHtml(p.lang.toUpperCase())}` : "";
 const typingHtml = p.typing ? `<span class="room-typing-dots" aria-label="schreibt"><i></i><i></i><i></i></span>` : "";
 chip.innerHTML = `<span class="room-p-avatar">${escapeHtml(initials)}</span><span>${escapeHtml(p.name)}${pronTag}${p.isMe ? ` (${escapeHtml(t("roomYouTag"))})` : ""}${langTag}</span>${typingHtml}`;
 strip.appendChild(chip);
 });
 }

 function updateRoomParticipantsBadge(msgs = []) {
 renderRoomParticipantsStrip(msgs);
 }

 function shareActiveRoom() {
 openRoomQrModal();
 }

 function leaveRoom() {
 if (!activeRoomCode) return;
 const oldCode = activeRoomCode;
 if (roomChannel) {
 try { roomChannel.postMessage({ type: "leave", sessionId: roomSessionId }); } catch (_) {}
 }
 if (isSupabaseConfigured()) {
 supabaseDeleteRoomPresence(oldCode, roomSessionId, true);
 }
 activeRoomCode = "";
 roomLastRenderSig = "";
 roomLastMsgCount = 0;
 roomQrDockPinned = false;
 roomLastTypingSent = null;
 if (roomChannel) { try { roomChannel.close(); } catch (_) {} roomChannel = null; }
 if (roomPollTimer) { clearInterval(roomPollTimer); roomPollTimer = null; }
 if (roomPresenceTimer) { clearInterval(roomPresenceTimer); roomPresenceTimer = null; }
 roomPresenceMap.clear();

 exitRoomFocusMode(false);
 closeRoomQrModal();
 document.getElementById("roomQrDock")?.classList.add("hidden");
 document.getElementById("roomStageGrid")?.classList.remove("has-qr-dock");
 document.getElementById("roomShellCard")?.classList.remove("has-room");
 document.getElementById("roomActiveCodePill")?.classList.add("hidden");
 document.getElementById("roomShareBtn")?.classList.add("hidden");
 document.getElementById("roomShareBtn")?.classList.remove("active");
 document.getElementById("roomAgendaTopBtn")?.classList.add("hidden");
 document.getElementById("roomAgendaTopBtn")?.classList.remove("active");
 document.getElementById("roomRefreshBtn")?.classList.add("hidden");
 document.getElementById("roomLeaveBtn")?.classList.add("hidden");
 document.getElementById("roomParticipantsStrip")?.classList.add("hidden");
 document.getElementById("roomAgendaBox")?.classList.add("hidden");
 document.getElementById("roomParticipantsBadge")?.classList.add("hidden");
 document.getElementById("roomWlanHint")?.classList.add("hidden");
 document.getElementById("roomNewMsgsBtn")?.classList.add("hidden");
 document.getElementById("roomSyncErrorBar")?.classList.add("hidden");
 toggleRoomInfoPopover(false);
 roomChatSendTimestamps = [];
 updateRoomSendCooldownUI();
 setRoomSyncStatus("idle", "");
 toggleRoomSetupPanel(true);
 renderRoomFeed({ force: true, skipRemote: true });
 checkRoomRecoveryOffer();
 showAppToast(`Raum ${oldCode} verlassen (Verlauf bleibt lokal gesichert).`);
 }

 window.addEventListener("pagehide", () => {
 if (activeRoomCode && roomChannel) {
 try { roomChannel.postMessage({ type: "leave", sessionId: roomSessionId }); } catch (_) {}
 }
 if (activeRoomCode && isSupabaseConfigured()) {
 supabaseDeleteRoomPresence(activeRoomCode, roomSessionId, true);
 }
 });

 document.addEventListener("visibilitychange", () => {
 if (document.visibilityState === "visible" && activeRoomCode) {
 broadcastRoomPresence(false, true);
 if (document.getElementById("view-room")?.classList.contains("active")) {
 renderRoomFeed();
 }
 }
 });

 function canEditRoomMessage(m) {
 if (!m) return false;
 if (!isSupabaseConfigured()) return true;
 if (m.sessionId && m.sessionId === roomSessionId) return true;
 if (roomComposerRole === "interpreter" && m.role === "interpreter") return true;
 return false;
 }

 function mergeRoomMessages(remoteMsgs, localMsgs) {
 const byId = new Map();
 (remoteMsgs || []).forEach((m) => { if (m && m.id) byId.set(m.id, m); });
 (localMsgs || []).forEach((m) => {
 if (!m || !m.id) return;
 if (m._pendingSync && !byId.has(m.id)) {
 byId.set(m.id, m);
 }
 });
 return Array.from(byId.values()).sort((a, b) => (a.ts || 0) - (b.ts || 0)).slice(-ROOM_MAX_MESSAGES);
 }

 async function flushPendingLocalMessages(code) {
 if (!code || !isSupabaseConfigured()) return;
 const key = roomStorageKey(code);
 let msgs = [];
 try { msgs = JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) {}
 const pending = msgs.filter((m) => m && m._pendingSync);
 for (let i = 0; i < pending.length; i++) {
 try {
 await supabaseInsertRoomMessage(code, pending[i]);
 delete pending[i]._pendingSync;
 } catch (_) {
 break;
 }
 }
 if (pending.length) {
 try { localStorage.setItem(key, JSON.stringify(msgs)); } catch (_) {}
 }
 }

 async function syncRoomFromSupabase(code, opts = {}) {
 if (!code || !isSupabaseConfigured() || roomSyncInFlight) return null;
 roomSyncInFlight = true;
 const refBtn = document.getElementById("roomRefreshBtn");
 if (opts.showSpinner) refBtn?.classList.add("is-syncing");
 try {
 await flushPendingLocalMessages(code);
 const [remoteMsgs, remoteAgenda, remotePresence] = await Promise.all([
 supabaseFetchRoomMessages(code),
 supabaseFetchRoomAgenda(code),
 supabaseFetchRoomPresence(code),
 supabaseFetchRoomTranslations(code)
 ]);

 // 1. Nachrichten sauber zusammenführen (lokale Warteschlange erhalten)
 let localMsgs = [];
 try { localMsgs = JSON.parse(localStorage.getItem(roomStorageKey(code)) || "[]"); } catch (_) {}
 const mergedMsgs = mergeRoomMessages(remoteMsgs, localMsgs);
 try { localStorage.setItem(roomStorageKey(code), JSON.stringify(mergedMsgs)); } catch (_) {}

 // 2. Traktandenliste übernehmen (solange Nutzer nicht gerade inline tippt)
 if (roomAgendaEditingIdx === -1) {
 try { localStorage.setItem(roomAgendaStorageKey(code), JSON.stringify(remoteAgenda.slice(0, 60))); } catch (_) {}
 renderRoomAgenda();
 }

 // 3. Teilnehmenden-Anwesenheit & 3-Punkte-Schreibanzeige übernehmen
 const myProf = { ...(roomPresenceMap.get(roomSessionId) || getMyRoomProfile(false)), ts: Date.now() };
 roomPresenceMap.clear();
 roomPresenceMap.set(roomSessionId, myProf);
 remotePresence.forEach((p) => {
 if (p.sessionId && p.sessionId !== roomSessionId) {
 roomPresenceMap.set(p.sessionId, p);
 }
 });

 setRoomSyncStatus("online", "");
 return mergedMsgs;
 } catch (err) {
 handleSupabaseSyncError(err);
 return null;
 } finally {
 roomSyncInFlight = false;
 refBtn?.classList.remove("is-syncing");
 }
 }

 async function manualRefreshRoom() {
 if (!activeRoomCode) return;
 if (isSupabaseConfigured()) {
 broadcastRoomPresence(false, true);
 await renderRoomFeed({ force: true, showSpinner: true });
 if (roomSyncState.status === "online") showAppToast(t("toastRefreshed"));
 } else {
 renderRoomFeed({ force: true, skipRemote: true });
 renderRoomAgenda();
 showAppToast(t("toastLocalRefreshed"));
 }
 }

 function restartRoomPollingIfNeeded() {
 if (roomPollTimer) { clearInterval(roomPollTimer); roomPollTimer = null; }
 if (!activeRoomCode) return;
 if (isSupabaseConfigured()) {
 broadcastRoomPresence(false, true);
 roomPollTimer = setInterval(() => {
 if (!activeRoomCode) return;
 if (document.visibilityState === "hidden") return;
 if (document.getElementById("view-room")?.classList.contains("active")) {
 renderRoomFeed();
 }
 }, 4000);
 renderRoomFeed({ force: true });
 } else {
 const cfg = getEffectiveSupabaseConfig();
 const reason = cfg.disabledReason === "offline"
 ? "Offline-Modus aktiv — nur lokal auf diesem Gerät."
 : cfg.disabledReason === "privacy"
 ? "Online-Gruppenchat in den Datenschutz-Einstellungen ausgeschaltet."
 : "Nur lokal aktiv (EU-Standard in Einstellungen jederzeit aktivierbar).";
 setRoomSyncStatus("local", reason);
 }
 }

 async function renderRoomFeed(opts = {}) {
 const feed = document.getElementById("roomFeed");
 const countHint = document.getElementById("roomMsgCountHint");
 if (!feed) return;
 if (!activeRoomCode) {
 feed.innerHTML = `<div class="room-empty-state">${escapeHtml(t("roomEmptyState"))}</div>`;
 if (countHint) countHint.textContent = "";
 renderRoomParticipantsStrip([]);
 return;
 }

 let msgs = [];
 try { msgs = JSON.parse(localStorage.getItem(roomStorageKey(activeRoomCode)) || "[]"); } catch (_) {}
 if (isSupabaseConfigured() && !opts.skipRemote) {
 const synced = await syncRoomFromSupabase(activeRoomCode, { showSpinner: !!opts.showSpinner });
 if (Array.isArray(synced)) msgs = synced;
 } else if (!isSupabaseConfigured()) {
 const cfg = getEffectiveSupabaseConfig();
 setRoomSyncStatus("local", cfg.disabledReason === "offline" ? "Offline-Modus aktiv." : "Nur lokal aktiv.");
 }

 renderRoomParticipantsStrip(msgs);

 const myLang = AppState.sourceLang;
 const filterType = roomActiveFilter || "all";
 const filtered = msgs.filter((m) => filterType === "all" || (m.role || "participant") === filterType);
 const lastItem = filtered[filtered.length - 1];
 const lastEdited = filtered.reduce((mx, m) => Math.max(mx, m.editedAt || 0), 0);
 const pendingCnt = filtered.filter((m) => m._pendingSync).length;
 const reactSig = filtered.map((m) => {
 const r = m.meta?.reactions;
 if (!r) return "";
 return `${(r.heart || []).length},${(r.flower || []).length},${(r.thumb || []).length}`;
 }).join(";");
 const sig = `${activeRoomCode}|${myLang}|${filterType}|${roomComposerRole}|${filtered.length}|${lastItem?.id || lastItem?.ts || ""}|${lastEdited}|${pendingCnt}|${reactSig}`;

 if (countHint) {
 countHint.textContent = filtered.length ? `${filtered.length} ${filtered.length === 1 ? "Beitrag" : "Beiträge"}` : "";
 }

 // Kein unnötiger DOM-Neuaufbau beim 4-Sek.-Polling, wenn sich nichts geändert hat -> 0 Flackern, 0 Scroll-Sprung!
 if (!opts.force && sig === roomLastRenderSig) return;

 const prevScrollTop = feed.scrollTop;
 const wasNearBottom = opts.scrollToBottom || roomLastRenderSig === "" || (feed.scrollHeight - feed.scrollTop - feed.clientHeight) < 64;
 const hasNewArrival = !opts.scrollToBottom && roomLastMsgCount > 0 && filtered.length > roomLastMsgCount;

 roomLastRenderSig = sig;
 roomLastMsgCount = filtered.length;

 feed.innerHTML = "";
 if (!filtered.length) {
 const emptyText = msgs.length
 ? "Keine Beiträge für diesen Filter."
 : `Raum <strong>${escapeHtml(activeRoomCode)}</strong> ist bereit. Schreib den ersten Beitrag oder teile den Link oben.`;
 feed.innerHTML = `<div class="room-empty-state">${emptyText}</div>`;
 document.getElementById("roomNewMsgsBtn")?.classList.add("hidden");
 return;
 }

 filtered.forEach((m) => {
 const isProto = m.role === "interpreter";
 const isMine = !!(m.sessionId && m.sessionId === roomSessionId);
 const hasTrans = m.lang !== myLang;
 const div = document.createElement("div");
 div.className = "room-msg" + (isProto ? " is-protocol" : "") + (isMine ? " is-mine" : "") + (hasTrans ? " has-trans" : "");
 const pCol = getRoomPersonColor(activeRoomCode, m.sessionId, m.sender);
 div.style.setProperty("--p-dk", pCol.dk);
 div.style.setProperty("--p-lt", pCol.lt);
 const timeStr = m.ts ? new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
 const senderTag = m.sender
 ? ` · <span class="room-sender-badge"><span class="room-sender-dot" aria-hidden="true"></span>${escapeHtml(m.sender)}</span>`
 : ` · <span class="room-sender-badge"><span class="room-sender-dot" aria-hidden="true"></span>Anonym</span>`;
 const meBadge = isMine ? `<span class="room-me-pill">Du</span>` : "";
 const pronTag = m.pronouns ? ` <span class="room-pron-tag">(${escapeHtml(m.pronouns)})</span>` : "";
 const roleTag = isProto ? "📋 Protokoll" : "💬 Chat";
 const langName = LANG_META[m.lang]?.name || m.lang;
 const richCacheKey = getRoomRichCacheKey(m.text, m.lang, myLang);
 const isRichMsg = hasRoomRichFormatting(m.text) || String(m.text || "").includes("\n");
 let cached = m.lang === myLang ? "" : (roomTranslationCache.get(richCacheKey) || null);
 if (m.lang !== myLang && !cached) {
 const sharedVal = getSharedCachedRoomTranslation(m.text, m.lang, myLang, isRichMsg ? "r" : "p");
 if (sharedVal) {
 roomTranslationCache.set(richCacheKey, sharedVal);
 roomSharedCacheHits++;
 cached = sharedVal;
 }
 }
 const speakLang = m.lang === myLang ? m.lang : myLang;
 const showSpeak = canSpeakLang(speakLang);
 const allowEdit = canEditRoomMessage(m);
 const pendingTag = m._pendingSync ? `<span class="room-msg-pending" title="Wartet auf Verbindung">⏳ lokal</span>` : "";
 const renderTransInner = (txt) =>
 `<div class="room-msg-trans-content">${formatRoomRichTextHtml(txt)}</div>`;

 const msgBodyInner = hasTrans
 ? `<div class="room-msg-trans" dir="${LANG_META[myLang]?.dir || "ltr"}" data-room-src="${escapeHtml(m.lang)}">${cached ? renderTransInner(cached) : `<span class="room-msg-trans-loading">Übersetze…</span>`}</div>` +
 `<div class="room-msg-orig-ref" dir="${LANG_META[m.lang]?.dir || "ltr"}"><span class="room-orig-lang-chip">${escapeHtml((m.lang || "").toUpperCase())}</span><div class="room-msg-text">${formatRoomRichTextHtml(m.text)}</div></div>`
 : `<div class="room-msg-text" dir="${LANG_META[m.lang]?.dir || "ltr"}">${formatRoomRichTextHtml(m.text)}</div>`;

 div.innerHTML =
 `<div class="room-msg-meta">` +
 `<span><span class="room-role-tag">${roleTag}</span>${senderTag}${meBadge}${pronTag} · ${escapeHtml(langName)}${m.editedAt ? " · bearbeitet" : ""}${pendingTag}</span>` +
 `<span>${timeStr}</span>` +
 `</div>` +
 `<div class="room-msg-foot">` +
 `<div class="room-msg-body">` +
 msgBodyInner +
 `</div>` +
 `<div class="room-msg-actions">` +
 (allowEdit
 ? `<button type="button" class="room-speak-btn room-edit-btn" title="Bearbeiten &amp; formatieren" aria-label="Beitrag bearbeiten" style="color:var(--muted);"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>`
 : "") +
 (showSpeak
 ? `<button type="button" class="room-speak-btn room-play-btn" title="Vorlesen" aria-label="Beitrag vorlesen"><svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button>`
 : "") +
 `</div>` +
 `</div>` +
 buildRoomReactionsRowHtml(m);

 if (roomOpenReactionMsgId && roomOpenReactionMsgId === m.id) {
 div.classList.add("is-react-open");
 }
 div.addEventListener("click", (ev) => {
 if (ev.target.closest("button, a, input, textarea, select")) return;
 const selText = window.getSelection ? String(window.getSelection()).trim() : "";
 if (selText) return;
 const willOpen = !div.classList.contains("is-react-open");
 feed.querySelectorAll(".room-msg.is-react-open").forEach((el) => el.classList.remove("is-react-open"));
 roomOpenReactionMsgId = willOpen ? m.id : null;
 if (willOpen) div.classList.add("is-react-open");
 });
 div.querySelectorAll("[data-react-kind]").forEach((rBtn) => {
 rBtn.addEventListener("click", (ev) => {
 ev.stopPropagation();
 toggleRoomMessageReaction(m.id, rBtn.dataset.reactKind);
 });
 });

 div.querySelector(".room-edit-btn")?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 openRoomEditMsgModal(m.id);
 });

 if (showSpeak) {
 const spkBtn = div.querySelector(".room-play-btn");
 spkBtn?.addEventListener("click", (ev) => {
 ev.stopPropagation();
 if (m.lang === myLang) {
 speakText(stripRoomFormattingForSpeech(m.text), m.lang);
 } else {
 const cur = roomTranslationCache.get(richCacheKey) || div.querySelector(".room-msg-trans-content")?.textContent || m.text;
 speakText(stripRoomFormattingForSpeech(cur === "…" ? m.text : cur), myLang);
 }
 });
 }

 if (m.lang !== myLang && !cached) {
 translateRoomRichTextCached(m.text, m.lang, myLang).then((translated) => {
 const sub = div.querySelector("[data-room-src]");
 if (sub && translated) sub.innerHTML = renderTransInner(translated);
 });
 }
 feed.appendChild(div);
 });

 if (wasNearBottom) {
 feed.scrollTop = feed.scrollHeight;
 document.getElementById("roomNewMsgsBtn")?.classList.add("hidden");
 } else {
 feed.scrollTop = prevScrollTop;
 if (hasNewArrival) {
 document.getElementById("roomNewMsgsBtn")?.classList.remove("hidden");
 }
 }
 }

 async function joinRoom(code, opts = {}) {
 const clean = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 32);
 if (clean.length < 4) {
 showAppToast("Raum-Code muss mindestens 4 Zeichen lang sein (oder „Neuer Raum“ wählen).");
 return;
 }
 if (activeRoomCode && activeRoomCode !== clean && isSupabaseConfigured()) {
 supabaseDeleteRoomPresence(activeRoomCode, roomSessionId, false);
 }
 activeRoomCode = clean;
 await assignUniqueRoomSessionId(clean, !!opts.isCreator);
 loadRoomChatSendTimestamps(clean);
 updateRoomSendCooldownUI();
 toggleRoomInfoPopover(false);
 roomLastRenderSig = "";
 roomLastMsgCount = 0;
 roomLastTypingSent = null;
 roomLastPresencePushAt = 0;

 const codeInp = document.getElementById("roomCodeInput");
 if (codeInp) codeInp.value = activeRoomCode;
 const senderInp = document.getElementById("roomSenderInput");
 if (senderInp && !senderInp.value.trim() && settings.userName) {
 senderInp.value = settings.userName;
 }
 syncAllLanguageControls();

 const codePill = document.getElementById("roomActiveCodePill");
 if (codePill) {
 codePill.textContent = activeRoomCode;
 codePill.classList.remove("hidden");
 }
 document.getElementById("roomShellCard")?.classList.add("has-room");
 document.getElementById("roomShareBtn")?.classList.remove("hidden");
 document.getElementById("roomAgendaTopBtn")?.classList.remove("hidden");
 document.getElementById("roomRefreshBtn")?.classList.remove("hidden");
 document.getElementById("roomLeaveBtn")?.classList.remove("hidden");
 document.getElementById("roomRecoveryBar")?.classList.add("hidden");

 // Setup-Karte & Traktanden-Blatt nach dem Beitreten ruhig einklappen -> voller Fokus auf den Feed!
 toggleRoomSetupPanel(false);
 toggleRoomAgendaPanel(false);
 updateRoomWlanHintVisibility();
 saveLastRoomSessionMeta();
 renderRoomAgenda();

 // Wenn Gruppenersteller*in auf großem Display neuen Raum erstellt: QR & Link direkt angedockt zeigen (jederzeit ausblendbar)
 if (opts.isCreator && window.innerWidth >= 900) {
 toggleRoomQrDock(true);
 } else {
 toggleRoomQrDock(false);
 }

 if (roomChannel) { try { roomChannel.close(); } catch (_) {} }
 if (roomPollTimer) { clearInterval(roomPollTimer); roomPollTimer = null; }
 if (roomPresenceTimer) { clearInterval(roomPresenceTimer); roomPresenceTimer = null; }
 roomPresenceMap.clear();
 roomPresenceMap.set(roomSessionId, getMyRoomProfile(false));

 if ("BroadcastChannel" in window) {
 roomChannel = new BroadcastChannel(roomStorageKey(activeRoomCode));
 roomChannel.onmessage = (ev) => {
 const data = ev?.data;
 if (!data || typeof data !== "object") { renderRoomFeed({ skipRemote: true }); return; }
 if (data.type === "ping" || data.type === "presence") {
 const prof = data.profile || { sessionId: data.sessionId, name: "Gast", lang: "", typing: false, ts: Date.now() };
 if (prof.sessionId) roomPresenceMap.set(prof.sessionId, { ...prof, ts: Date.now() });
 if (data.type === "ping") {
 roomChannel.postMessage({ type: "pong", profile: getMyRoomProfile(false) });
 }
 renderRoomParticipantsStrip();
 return;
 }
 if (data.type === "pong") {
 const prof = data.profile || { sessionId: data.sessionId, name: "Gast", lang: "", typing: false, ts: Date.now() };
 if (prof.sessionId) roomPresenceMap.set(prof.sessionId, { ...prof, ts: Date.now() });
 renderRoomParticipantsStrip();
 return;
 }
 if (data.type === "leave") {
 if (data.sessionId && data.sessionId !== roomSessionId) {
 roomPresenceMap.delete(data.sessionId);
 renderRoomParticipantsStrip();
 }
 return;
 }
 if (data.type === "agenda") {
 renderRoomAgenda();
 return;
 }
 renderRoomFeed({ force: data.type === "edit" || data.type === "react", skipRemote: true });
 };
 roomChannel.postMessage({ type: "ping", profile: getMyRoomProfile(false) });
 }
 roomPresenceTimer = setInterval(() => {
 if (!activeRoomCode) return;
 if (roomChannel) {
 try { roomChannel.postMessage({ type: "ping", profile: getMyRoomProfile(false) }); } catch (_) {}
 }
 if (isSupabaseConfigured() && document.visibilityState !== "hidden") {
 broadcastRoomPresence(false, true);
 }
 }, 14000);

 restartRoomPollingIfNeeded();
 renderRoomFeed({ force: true, scrollToBottom: true });
 }

 window.addEventListener("storage", (e) => {
 if (!activeRoomCode) return;
 if (e.key === roomStorageKey(activeRoomCode)) {
 renderRoomFeed();
 } else if (e.key === roomAgendaStorageKey(activeRoomCode)) {
 renderRoomAgenda();
 }
 });

 // --- V14.30: PROTOKOLL-STUDIO (WORKSPACE + 10 FARB-PRESETS + MODUS A/B + PDF/TXT/MD/CSV) ---
 let roomExportSelectedLangs = new Set();

 const PROTO_COLOR_PRESETS = [
 { id: "orange", group: "bold", name: "Signal Orange", hex: "#FF4F00", ink: "#FFFFFF", tint: "#FFF5F0", border: "#FF4F00" },
 { id: "lime", group: "bold", name: "Acid Lime", hex: "#B6FF00", ink: "#111111", tint: "#F7FFE0", border: "#65A30D" },
 { id: "magenta", group: "bold", name: "Cyber Magenta", hex: "#FF006E", ink: "#FFFFFF", tint: "#FFF0F6", border: "#FF006E" },
 { id: "cobalt", group: "bold", name: "Cobalt Volt", hex: "#0044FF", ink: "#FFFFFF", tint: "#EFF4FF", border: "#0044FF" },
 { id: "yellow", group: "bold", name: "Solar Yellow", hex: "#FFD600", ink: "#111111", tint: "#FFFBE6", border: "#CA8A04" },
 { id: "p_apricot", group: "pastel", name: "Soft Apricot", hex: "#FFCCB3", ink: "#111111", tint: "#FFF8F4", border: "#D95D24" },
 { id: "p_sage", group: "pastel", name: "Soft Sage", hex: "#DDF7A8", ink: "#111111", tint: "#F6FCEB", border: "#4D7C0F" },
 { id: "p_rose", group: "pastel", name: "Soft Rose", hex: "#FFC2DC", ink: "#111111", tint: "#FFF5F9", border: "#BE185D" },
 { id: "p_sky", group: "pastel", name: "Soft Sky", hex: "#C7DCFF", ink: "#111111", tint: "#F2F7FF", border: "#1D4ED8" },
 { id: "p_butter", group: "pastel", name: "Soft Butter", hex: "#FFF0A6", ink: "#111111", tint: "#FFFDF0", border: "#B45309" }
 ];

 const PROTO_PDF_I18N = {
 de: { doc: "Sitzungsprotokoll", index: "Dossier-Sprach-Index", lang: "Sprache", date: "Datum / Ort", org: "Gruppe", mod: "Moderation", writer: "Protokoll", att: "Anwesende", tldr: "TL;DR // Was die Runde entschieden hat", agenda: "Traktanden", general: "Allgemein / Weitere Beiträge", decision: "Beschluss", action: "Aufgabe / Nächster Schritt", tension: "Spannungsfeld / Kompromiss", extraDec: "Beschlüsse & Aufgaben", footer: "Schlussnotiz / Nächster Termin", when: "Wann / Start", where: "Ort / Treffpunkt", cost: "Kosten", info: "Hinweis / Ende", roleProto: "Protokoll", roleChat: "Chat", owner: "Wer / Abstimmung", due: "Bis" },
 en: { doc: "Meeting Minutes", index: "Dossier Language Index", lang: "Language", date: "Date / Place", org: "Group", mod: "Moderation", writer: "Minutes", att: "Attendees", tldr: "TL;DR // Key Decisions & Actions", agenda: "Agenda", general: "General / Further Notes", decision: "Decision", action: "Next Move / Action", tension: "Tension / Compromise", extraDec: "Decisions & Actions", footer: "Closing Note / Next Meeting", when: "When / Start", where: "Place", cost: "Cost", info: "Info / End", roleProto: "Minutes", roleChat: "Chat", owner: "Owner / Vote", due: "Due" },
 fr: { doc: "Procès-verbal", index: "Index des langues", lang: "Langue", date: "Date / Lieu", org: "Groupe", mod: "Modération", writer: "Rédaction", att: "Présent·e·s", tldr: "En bref // Décisions & actions", agenda: "Ordre du jour", general: "Général / Autres points", decision: "Décision", action: "Prochaine étape", tension: "Point de tension / Compromis", extraDec: "Décisions & tâches", footer: "Note finale / Prochaine rencontre", when: "Quand", where: "Lieu", cost: "Coût", info: "Info / Fin", roleProto: "PV", roleChat: "Chat", owner: "Responsable / Vote", due: "Échéance" },
 tr: { doc: "Toplantı Tutanağı", index: "Dil Dizini", lang: "Dil", date: "Tarih / Yer", org: "Grup", mod: "Moderasyon", writer: "Tutanak", att: "Katılımcılar", tldr: "Özet // Alınan Kararlar ve Görevler", agenda: "Gündem", general: "Genel / Diğer Notlar", decision: "Karar", action: "Yapılacak / Sonraki Adım", tension: "Görüş Ayrılığı / Uzlaşma", extraDec: "Kararlar ve Görevler", footer: "Son Not / Sonraki Buluşma", when: "Ne Zaman", where: "Yer", cost: "Ücret", info: "Bilgi / Bitiş", roleProto: "Tutanak", roleChat: "Sohbet", owner: "Kim / Oylama", due: "Tarih" },
 es: { doc: "Acta de reunión", index: "Índice de idiomas", lang: "Idioma", date: "Fecha / Lugar", org: "Grupo", mod: "Moderación", writer: "Acta", att: "Asistentes", tldr: "Resumen // Decisiones y tareas", agenda: "Orden del día", general: "General / Otros aportes", decision: "Decisión", action: "Próximo paso", tension: "Tensión / Compromiso", extraDec: "Decisiones y tareas", footer: "Nota final / Próxima reunión", when: "Cuándo", where: "Lugar", cost: "Costo", info: "Info / Fin", roleProto: "Acta", roleChat: "Chat", owner: "Responsable / Voto", due: "Fecha" },
 it: { doc: "Verbale di riunione", index: "Indice delle lingue", lang: "Lingua", date: "Data / Luogo", org: "Gruppo", mod: "Moderazione", writer: "Verbale", att: "Presenti", tldr: "In breve // Decisioni e compiti", agenda: "Ordine del giorno", general: "Generale / Altri punti", decision: "Decisione", action: "Prossimo passo", tension: "Tensione / Compromesso", extraDec: "Decisioni e compiti", footer: "Nota finale / Prossimo incontro", when: "Quando", where: "Luogo", cost: "Costi", info: "Info / Fine", roleProto: "Verbale", roleChat: "Chat", owner: "Chi / Voto", due: "Entro" },
 pt: { doc: "Ata da reunião", index: "Índice de idiomas", lang: "Idioma", date: "Data / Local", org: "Grupo", mod: "Moderação", writer: "Ata", att: "Presentes", tldr: "Resumo // Decisões e tarefas", agenda: "Ordem do dia", general: "Geral / Outras notas", decision: "Decisão", action: "Próximo passo", tension: "Tensão / Compromisso", extraDec: "Decisões e tarefas", footer: "Nota final / Próxima reunião", when: "Quando", where: "Local", cost: "Custo", info: "Info / Fim", roleProto: "Ata", roleChat: "Chat", owner: "Responsável / Voto", due: "Prazo" },
 ku: { doc: "Protokola Civînê", index: "Lîsteya Zimanan", lang: "Ziman", date: "Dîrok / Cih", org: "Kom", mod: "Moderasyon", writer: "Protokol", att: "Beşdar", tldr: "Kurte // Biryar û Erk", agenda: "Rojev", general: "Giştî / Nîşeyên din", decision: "Biryar", action: "Gava din / Erk", tension: "Nakokî / Lihevkirin", extraDec: "Biryar û Erk", footer: "Nîşeya dawî / Civîna din", when: "Kengî", where: "Cih", cost: "Mesref", info: "Agahî", roleProto: "Protokol", roleChat: "Sohbet", owner: "Kî / Dengdan", due: "Heta" },
 ar: { doc: "محضر الاجتماع", index: "فهرس اللغات", lang: "اللغة", date: "التاريخ / المكان", org: "المجموعة", mod: "التسيير", writer: "المحضر", att: "الحاضرون", tldr: "ملخص // القرارات والمهام", agenda: "جدول الأعمال", general: "عام / ملاحظات أخرى", decision: "قرار", action: "الخطوة القادمة", tension: "نقطة نقاش / توافق", extraDec: "القرارات والمهام", footer: "ملاحظة ختامية / الموعد القادم", when: "متى", where: "أين", cost: "التكلفة", info: "معلومة", roleProto: "محضر", roleChat: "دردشة", owner: "المسؤول / التصويت", due: "قبل" },
 ary: { doc: "محضر الاجتماع", index: "فهرس اللغات", lang: "اللغة", date: "التاريخ / المكان", org: "المجموعة", mod: "التسيير", writer: "المحضر", att: "الحاضرون", tldr: "ملخص // القرارات والمهام", agenda: "جدول الأعمال", general: "عام / ملاحظات أخرى", decision: "قرار", action: "الخطوة القادمة", tension: "نقطة نقاش / توافق", extraDec: "القرارات والمهام", footer: "ملاحظة ختامية / الموعد القادم", when: "فوقاش", where: "فين", cost: "الثمن", info: "معلومة", roleProto: "محضر", roleChat: "دردشة", owner: "شكون / التصويت", due: "قبل" },
 sq: { doc: "Procesverbali", index: "Indeksi i gjuhëve", lang: "Gjuha", date: "Data / Vendi", org: "Grupi", mod: "Moderimi", writer: "Procesverbali", att: "Të pranishmit", tldr: "Përmbledhje // Vendime & detyra", agenda: "Rendi i ditës", general: "Të përgjithshme", decision: "Vendim", action: "Hapi tjetër", tension: "Pikë diskutimi / Kompromis", extraDec: "Vendime & detyra", footer: "Shënim përfundimtar", when: "Kur", where: "Ku", cost: "Kostoja", info: "Info", roleProto: "Protokoll", roleChat: "Chat", owner: "Kush / Votimi", due: "Deri" },
 bks: { doc: "Zapisnik sastanka", index: "Indeks jezika", lang: "Jezik", date: "Datum / Mjesto", org: "Grupa", mod: "Moderacija", writer: "Zapisnik", att: "Prisutni", tldr: "Sažetak // Odluke i zadaci", agenda: "Dnevni red", general: "Opšte / Ostalo", decision: "Odluka", action: "Sljedeći korak", tension: "Napetost / Kompromis", extraDec: "Odluke i zadaci", footer: "Završna napomena", when: "Kada", where: "Mjesto", cost: "Trošak", info: "Info", roleProto: "Zapisnik", roleChat: "Chat", owner: "Ko / Glasanje", due: "Rok" },
 pl: { doc: "Protokół spotkania", index: "Indeks języków", lang: "Język", date: "Data / Miejsce", org: "Grupa", mod: "Moderacja", writer: "Protokół", att: "Obecni", tldr: "Podsumowanie // Decyzje i zadania", agenda: "Porządek obrad", general: "Ogólne / Inne wpisy", decision: "Decyzja", action: "Następny krok", tension: "Napięcie / Kompromis", extraDec: "Decyzje i zadania", footer: "Uwaga końcowa / Następne spotkanie", when: "Kiedy", where: "Miejsce", cost: "Koszt", info: "Info", roleProto: "Protokół", roleChat: "Czat", owner: "Kto / Głosowanie", due: "Termin" },
 uk: { doc: "Протокол зустрічі", index: "Індекс мов", lang: "Мова", date: "Дата / Місце", org: "Група", mod: "Модерація", writer: "Протокол", att: "Присутні", tldr: "Коротко // Рішення та кроки", agenda: "Порядок денний", general: "Загальне / Інші нотатки", decision: "Рішення", action: "Наступний крок", tension: "Дискусія / Компроміс", extraDec: "Рішення та завдання", footer: "Підсумок / Наступна зустріч", when: "Коли", where: "Де", cost: "Вартість", info: "Інфо", roleProto: "Протокол", roleChat: "Чат", owner: "Хто / Голосування", due: "До" },
 ru: { doc: "Протокол встречи", index: "Индекс языков", lang: "Язык", date: "Дата / Место", org: "Группа", mod: "Модерация", writer: "Протокол", att: "Участники", tldr: "Кратко // Решения и задачи", agenda: "Повестка", general: "Общее / Другие записи", decision: "Решение", action: "Следующий шаг", tension: "Спорный момент / Компромисс", extraDec: "Решения и задачи", footer: "Итоговая заметка / Следующая встреча", when: "Когда", where: "Где", cost: "Стоимость", info: "Инфо", roleProto: "Протокол", roleChat: "Чат", owner: "Кто / Голосование", due: "Срок" },
 ta: { doc: "கூட்டக் குறிப்பு", index: "மொழி அட்டவணை", lang: "மொழி", date: "தேதி / இடம்", org: "குழு", mod: "நெறியாளர்", writer: "குறிப்பு", att: "பங்கேற்பாளர்கள்", tldr: "சுருக்கம் // முடிவுகள் & பணிகள்", agenda: "நிகழ்ச்சி நிரல்", general: "பொது / பிற குறிப்புகள்", decision: "முடிவு", action: "அடுத்த படி", tension: "கருத்து வேறுபாடு / சமரசம்", extraDec: "முடிவுகள் & பணிகள்", footer: "இறுதி குறிப்பு", when: "எப்போது", where: "இடம்", cost: "செலவு", info: "தகவல்", roleProto: "குறிப்பு", roleChat: "அரட்டை", owner: "யார் / வாக்கு", due: "கெடு" },
 ti: { doc: "ቃለ ጉባኤ", index: "ዝርዝር ቋንቋታት", lang: "ቋንቋ", date: "ዕለት / ቦታ", org: "ጉጅለ", mod: "መራሒ", writer: "ጸሓፊ", att: "ተሳተፍቲ", tldr: "ጽማቕ // ውሳነታትን ዕማማትን", agenda: "ኣጀንዳ", general: "ሓፈሻዊ / ካልኦት ነጥብታት", decision: "ውሳነ", action: "ዝቕጽል ስጉምቲ", tension: "ፍልልይ / ምርድዳእ", extraDec: "ውሳነታትን ዕማማትን", footer: "ናይ መወዳእታ ሓበሬታ", when: "መዓስ", where: "ቦታ", cost: "ዋጋ", info: "ሓበሬታ", roleProto: "ቃለ ጉባኤ", roleChat: "ዝርርብ", owner: "መን / ድምጺ", due: "ክሳብ" }
 };

 function getProtoPdfStrings(langCode) {
 return PROTO_PDF_I18N[langCode] || PROTO_PDF_I18N.en;
 }
 function getProtoColorPreset(id) {
 return PROTO_COLOR_PRESETS.find((p) => p.id === id) || PROTO_COLOR_PRESETS[0];
 }

 function roomProtoDraftStorageKey(code) { return "merhablah_room_proto_draft_" + (code || "default"); }

 function getRoomProtoDraft(code) {
 if (!code) return { items: [] };
 try {
 const obj = JSON.parse(localStorage.getItem(roomProtoDraftStorageKey(code)) || "null");
 if (obj && Array.isArray(obj.items)) return obj;
 } catch (_) {}
 return { items: [] };
 }

 function saveRoomProtoDraft(code, draft) {
 if (!code) return;
 try { localStorage.setItem(roomProtoDraftStorageKey(code), JSON.stringify(draft)); } catch (_) {}
 }

 function syncProtocolDraftWithRoomMessages(forceSyncText = false) {
 if (!activeRoomCode) return { items: [] };
 const draft = getRoomProtoDraft(activeRoomCode);
 let msgs = [];
 try { msgs = JSON.parse(localStorage.getItem(roomStorageKey(activeRoomCode)) || "[]"); } catch (_) {}
 const bySourceId = new Map();
 draft.items.forEach((it) => { if (it.sourceMsgId) bySourceId.set(it.sourceMsgId, it); });
 const agendaItems = getRoomAgendaItems(activeRoomCode);

 msgs.forEach((m) => {
 if (!m || !m.id) return;
 const existing = bySourceId.get(m.id);
 if (!existing) {
 let matchedAgendaId = "";
 const raw = String(m.text || "");
 for (let aIdx = 0; aIdx < agendaItems.length; aIdx++) {
 const ag = agendaItems[aIdx];
 if (ag && ag.text && raw.includes(ag.text)) {
 matchedAgendaId = ag.id || ("ag_" + aIdx);
 break;
 }
 }
 draft.items.push({
 id: "ws_" + m.id,
 sourceMsgId: m.id,
 manual: false,
 included: true,
 kind: "note",
 agendaId: matchedAgendaId,
 text: raw,
 lang: m.lang || "de",
 role: m.role === "interpreter" ? "interpreter" : "participant",
 sender: m.sender || "",
 pronouns: m.pronouns || "",
 ts: m.ts || Date.now(),
 owner: "",
 due: ""
 });
 } else if (forceSyncText && !existing.userEdited) {
 existing.text = String(m.text || "");
 existing.role = m.role === "interpreter" ? "interpreter" : "participant";
 }
 });
 saveRoomProtoDraft(activeRoomCode, draft);
 return draft;
 }

 function renderProtoAgendaSelectOptions(selEl, selectedVal = "") {
 if (!selEl) return;
 const agendaItems = getRoomAgendaItems(activeRoomCode);
 selEl.innerHTML = `<option value="">${escapeHtml(t("protoGeneralAgenda"))}</option>`;
 agendaItems.forEach((ag, idx) => {
 const agId = ag.id || ("ag_" + idx);
 const opt = document.createElement("option");
 opt.value = agId;
 opt.textContent = `${String(idx + 1).padStart(2, "0")} · ${String(ag.text || "").slice(0, 46)}`;
 if (agId === selectedVal) opt.selected = true;
 selEl.appendChild(opt);
 });
 }

 function renderProtoWorkspaceList() {
 const box = document.getElementById("protoWorkspaceList");
 const addAgSel = document.getElementById("protoAddAgendaSelect");
 renderProtoAgendaSelectOptions(addAgSel, addAgSel?.value || "");
 if (!box || !activeRoomCode) return;
 const draft = getRoomProtoDraft(activeRoomCode);
 box.innerHTML = "";
 if (!draft.items.length) {
 box.innerHTML = `<div class="small" style="padding:10px;text-align:center;color:var(--muted);">${escapeHtml(t("protoWsEmpty"))}</div>`;
 return;
 }

 draft.items.forEach((it, idx) => {
 const card = document.createElement("div");
 card.className = `proto-ws-item kind-${it.kind || "note"}${it.included === false ? " is-excluded" : ""}`;

 const top = document.createElement("div");
 top.className = "proto-ws-item-top";

 const chk = document.createElement("input");
 chk.type = "checkbox";
 chk.checked = it.included !== false;
 chk.title = "In Export aufnehmen";
 chk.addEventListener("change", () => {
 it.included = chk.checked;
 card.classList.toggle("is-excluded", !it.included);
 saveRoomProtoDraft(activeRoomCode, draft);
 updateProtoCharEstimate();
 });

 const kindSel = document.createElement("select");
 kindSel.className = "proto-ws-mini-sel";
 kindSel.innerHTML =
 `<option value="note">${escapeHtml(t("protoKindNote"))}</option>` +
 `<option value="decision">${escapeHtml(t("protoKindDec"))}</option>` +
 `<option value="action">${escapeHtml(t("protoKindAct"))}</option>` +
 `<option value="tension">${escapeHtml(t("protoKindTens"))}</option>`;
 kindSel.value = it.kind || "note";
 kindSel.addEventListener("change", () => {
 it.kind = kindSel.value;
 saveRoomProtoDraft(activeRoomCode, draft);
 renderProtoWorkspaceList();
 });

 const agSel = document.createElement("select");
 agSel.className = "proto-ws-mini-sel";
 renderProtoAgendaSelectOptions(agSel, it.agendaId || "");
 agSel.addEventListener("change", () => {
 it.agendaId = agSel.value;
 saveRoomProtoDraft(activeRoomCode, draft);
 });

 const moveGrp = document.createElement("div");
 moveGrp.className = "proto-ws-move-group";

 const upBtn = document.createElement("button");
 upBtn.type = "button";
 upBtn.className = "proto-ws-mini-btn";
 upBtn.textContent = "↑";
 upBtn.title = "Nach oben schieben";
 upBtn.disabled = idx === 0;
 upBtn.addEventListener("click", () => {
 if (idx <= 0) return;
 const tmp = draft.items[idx - 1];
 draft.items[idx - 1] = draft.items[idx];
 draft.items[idx] = tmp;
 saveRoomProtoDraft(activeRoomCode, draft);
 renderProtoWorkspaceList();
 });

 const dnBtn = document.createElement("button");
 dnBtn.type = "button";
 dnBtn.className = "proto-ws-mini-btn";
 dnBtn.textContent = "↓";
 dnBtn.title = "Nach unten schieben";
 dnBtn.disabled = idx === draft.items.length - 1;
 dnBtn.addEventListener("click", () => {
 if (idx >= draft.items.length - 1) return;
 const tmp = draft.items[idx + 1];
 draft.items[idx + 1] = draft.items[idx];
 draft.items[idx] = tmp;
 saveRoomProtoDraft(activeRoomCode, draft);
 renderProtoWorkspaceList();
 });

 moveGrp.append(upBtn, dnBtn);
 if (it.manual) {
 const delBtn = document.createElement("button");
 delBtn.type = "button";
 delBtn.className = "proto-ws-mini-btn";
 delBtn.textContent = "✕";
 delBtn.title = "Manuellen Eintrag entfernen";
 delBtn.addEventListener("click", () => {
 draft.items.splice(idx, 1);
 saveRoomProtoDraft(activeRoomCode, draft);
 renderProtoWorkspaceList();
 updateProtoCharEstimate();
 });
 moveGrp.appendChild(delBtn);
 }

 top.append(chk, kindSel, agSel, moveGrp);

 const metaInfo = document.createElement("div");
 metaInfo.className = "small";
 metaInfo.style.fontSize = "0.72rem";
 const who = it.manual ? t("protoManualTag") : `${it.role === "interpreter" ? `📋 ${t("roomFilterProto")}` : "💬 Chat"}${it.sender ? " · " + it.sender : ""} · ${(it.lang || "de").toUpperCase()}`;
 const tStr = it.ts ? new Date(it.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
 metaInfo.textContent = tStr ? `${who} · ${tStr}` : who;

 const ta = document.createElement("textarea");
 ta.className = "proto-ws-text-edit";
 ta.rows = 2;
 ta.value = it.text || "";
 ta.addEventListener("input", () => {
 it.text = ta.value;
 it.userEdited = true;
 saveRoomProtoDraft(activeRoomCode, draft);
 });

 card.append(top, metaInfo, ta);

 if (it.kind === "decision" || it.kind === "action") {
 const mRow = document.createElement("div");
 mRow.className = "proto-ws-meta-row";
 const inpOwner = document.createElement("input");
 inpOwner.type = "text";
 inpOwner.value = it.owner || "";
 inpOwner.placeholder = it.kind === "decision" ? "Abstimmung (z. B. Ja 18 · Nein 2)" : "Wer? (z. B. Orga-Team)";
 inpOwner.addEventListener("input", () => {
 it.owner = inpOwner.value;
 saveRoomProtoDraft(activeRoomCode, draft);
 });
 const inpDue = document.createElement("input");
 inpDue.type = "text";
 inpDue.value = it.due || "";
 inpDue.placeholder = it.kind === "decision" ? "Optional: Vermerk / Status" : "Bis wann? (z. B. 10.06.)";
 inpDue.addEventListener("input", () => {
 it.due = inpDue.value;
 saveRoomProtoDraft(activeRoomCode, draft);
 });
 mRow.append(inpOwner, inpDue);
 card.appendChild(mRow);
 }

 box.appendChild(card);
 });
 }

 function applyProtoFilterQuickSelect() {
 if (!activeRoomCode) return;
 const fVal = document.getElementById("roomExportFilterSelect")?.value || "all";
 const draft = getRoomProtoDraft(activeRoomCode);
 draft.items.forEach((it) => {
 if (it.manual) return;
 it.included = (fVal === "all" || (it.role || "participant") === fVal);
 });
 saveRoomProtoDraft(activeRoomCode, draft);
 renderProtoWorkspaceList();
 updateProtoCharEstimate();
 }

 function addQuickAgendaFromStudio() {
 if (!activeRoomCode) return;
 const inp = document.getElementById("protoQuickAgendaInput");
 const txt = (inp?.value || "").trim().slice(0, 500);
 if (!txt) return;
 const items = getRoomAgendaItems(activeRoomCode);
 const newItem = { id: "ag_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), text: txt, done: false };
 items.push(newItem);
 saveRoomAgendaItems(activeRoomCode, items);
 if (isSupabaseConfigured()) {
 supabaseInsertRoomAgendaItem(activeRoomCode, newItem, items.length - 1).catch(() => {});
 }
 inp.value = "";
 renderRoomAgenda();
 renderProtoWorkspaceList();
 const addAgSel = document.getElementById("protoAddAgendaSelect");
 if (addAgSel) addAgSel.value = newItem.id;
 showAppToast(t("toastAgendaAdded"));
 }

 function addManualProtocolItem() {
 if (!activeRoomCode) return;
 const ta = document.getElementById("protoAddTextInput");
 const txt = (ta?.value || "").trim();
 if (!txt) {
 showAppToast(t("toastEnterTextFirst"));
 return;
 }
 const kind = document.getElementById("protoAddKindSelect")?.value || "note";
 const agendaId = document.getElementById("protoAddAgendaSelect")?.value || "";
 const owner = (document.getElementById("protoAddOwnerInput")?.value || "").trim();
 const due = (document.getElementById("protoAddDueInput")?.value || "").trim();
 const draft = getRoomProtoDraft(activeRoomCode);
 draft.items.push({
 id: "ws_man_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
 sourceMsgId: "",
 manual: true,
 included: true,
 kind,
 agendaId,
 text: txt,
 lang: AppState.sourceLang || "de",
 role: "interpreter",
 sender: (document.getElementById("roomTplWriterInput")?.value || settings.userName || "Protokoll").trim(),
 pronouns: "",
 ts: Date.now(),
 owner,
 due
 });
 saveRoomProtoDraft(activeRoomCode, draft);
 ta.value = "";
 const ow = document.getElementById("protoAddOwnerInput");
 const du = document.getElementById("protoAddDueInput");
 if (ow) ow.value = "";
 if (du) du.value = "";
 renderProtoWorkspaceList();
 updateProtoCharEstimate();
 showAppToast("Manueller Eintrag ins Protokoll übernommen ✓");
 }

 function renderProtoColorPickers(selectedId) {
 const boldBox = document.getElementById("protoColorGridBold");
 const pastelBox = document.getElementById("protoColorGridPastel");
 if (!boldBox || !pastelBox) return;
 boldBox.innerHTML = "";
 pastelBox.innerHTML = "";
 PROTO_COLOR_PRESETS.forEach((p) => {
 const btn = document.createElement("button");
 btn.type = "button";
 btn.className = "proto-color-swatch" + (p.id === selectedId ? " selected" : "");
 btn.innerHTML = `<span class="proto-swatch-bar" style="background:${p.hex};color:${p.ink};">${p.group === "bold" ? "KNALL" : "PASTELL"}</span><span>${escapeHtml(p.name)}</span>`;
 btn.addEventListener("click", () => {
 const tpl = saveRoomTemplateFromUI();
 tpl.colorPreset = p.id;
 saveRoomTemplateDirect(tpl);
 updateProtoStudioDesignUI(tpl);
 });
 (p.group === "bold" ? boldBox : pastelBox).appendChild(btn);
 });
 }

 function updateProtoStudioDesignUI(tpl) {
 renderProtoColorPickers(tpl.colorPreset || "orange");
 const mode = tpl.layoutMode === "B" ? "B" : "A";
 document.querySelectorAll("#protoLayoutModeGrid .proto-mode-card").forEach((c) => {
 c.classList.toggle("selected", c.dataset.layoutMode === mode);
 });
 const tldrEl = document.getElementById("protoModTldrToggle");
 const pictoEl = document.getElementById("protoModPictoToggle");
 if (tldrEl) tldrEl.checked = tpl.modTldr !== false;
 if (pictoEl) pictoEl.checked = tpl.modPictoTension !== false;
 const sumEl = document.getElementById("roomExportTemplateSummary");
 if (sumEl) {
 const colObj = getProtoColorPreset(tpl.colorPreset);
 const draft = getRoomProtoDraft(activeRoomCode);
 const activeCnt = draft.items.filter((x) => x.included !== false && String(x.text || "").trim()).length;
 const titlePart = tpl.title ? `„${tpl.title}“` : `${t("protoSummaryRoom")} ${activeRoomCode}`;
 sumEl.textContent = `${titlePart} · ${activeCnt} ${t("protoSummaryItems")} · ${colObj.name} · ${t("protoSummaryMode")} ${mode}`;
 }
 updateProtoCharEstimate();
 }

 function switchProtoStudioTab(tabName) {
 const isExport = tabName === "export";
 document.getElementById("protoTabContentBtn")?.classList.toggle("active", !isExport);
 document.getElementById("protoTabExportBtn")?.classList.toggle("active", isExport);
 document.getElementById("protoTabContentBtn")?.setAttribute("aria-selected", !isExport ? "true" : "false");
 document.getElementById("protoTabExportBtn")?.setAttribute("aria-selected", isExport ? "true" : "false");
 document.getElementById("protoPanelContent")?.classList.toggle("hidden", isExport);
 document.getElementById("protoPanelExport")?.classList.toggle("hidden", !isExport);
 if (isExport) {
 const tpl = saveRoomTemplateFromUI();
 updateProtoStudioDesignUI(tpl);
 }
 }

 function updateProtoCharEstimate() {
 const box = document.getElementById("protoCharEstimateBox");
 if (!box || !activeRoomCode) return;
 const targetLangs = Array.from(roomExportSelectedLangs);
 if (targetLangs.length < 4) {
 box.classList.add("hidden");
 box.innerHTML = "";
 return;
 }
 const tpl = getRoomTemplateForActive();
 const draft = getRoomProtoDraft(activeRoomCode);
 const activeItems = draft.items.filter((x) => x.included !== false && String(x.text || "").trim());
 const agendaItems = tpl.includeAgenda ? getRoomAgendaItems(activeRoomCode) : [];
 const srcFallback = AppState.sourceLang || "de";

 let uncachedChars = 0;
 const checkBlock = (txt, srcLang) => {
 const clean = String(txt || "").trim();
 if (!clean) return;
 targetLangs.forEach((tl) => {
 if (tl === srcLang) return;
 const k = getRoomRichCacheKey(clean, srcLang, tl);
 const kind = (hasRoomRichFormatting(clean) || clean.includes("\n")) ? "r" : "p";
 if (!roomTranslationCache.has(k) && !getSharedCachedRoomTranslation(clean, srcLang, tl, kind)) {
 uncachedChars += clean.length;
 }
 });
 };

 activeItems.forEach((it) => checkBlock(it.text, it.lang || srcFallback));
 agendaItems.forEach((ag) => checkBlock(ag.text, srcFallback));
 checkBlock(tpl.title, srcFallback);
 checkBlock(tpl.decisions, srcFallback);
 checkBlock(tpl.footer, srcFallback);
 [tpl.factWhen, tpl.factWhere, tpl.factCost, tpl.factNote].forEach((f) => checkBlock(f, srcFallback));

 const isMyMemory = (settings.provider || "mymemory") === "mymemory";
 const limitNote = isMyMemory && uncachedChars > 4000
 ? " Achtung: Bei MyMemory ohne E-Mail liegt das gemeinsame WLAN-Tageslimit bei ~5.000 Zeichen (mit eigener E-Mail ~50.000)."
 : "";
 const modeHint = tpl.layoutMode !== "B"
 ? `<div class="row between" style="gap:6px;"><span>Bei ${targetLangs.length} Sprachen ist <strong>Modus B (Dossier mit Sprach-Index)</strong> meist übersichtlicher.</span><button type="button" class="teal" id="protoSwitchToDossierBtn" style="padding:4px 9px;font-size:0.74rem;white-space:nowrap;">Auf Dossier stellen</button></div>`
 : `<span>Modus B (Dossier mit Sprach-Index) ist aktiv — jede Sprache startet sauber auf einer eigenen Seite.</span>`;

 box.innerHTML =
 `<div><strong>Geschätzter Übersetzungsbedarf (${targetLangs.length} Sprachen):</strong> ca. <strong>${uncachedChars.toLocaleString()} Zeichen</strong> neu zu übersetzen (bereits gecachte Blöcke gratis).${escapeHtml(limitNote)}</div>` +
 modeHint;
 box.classList.remove("hidden");
 box.querySelector("#protoSwitchToDossierBtn")?.addEventListener("click", () => {
 const cur = saveRoomTemplateFromUI();
 cur.layoutMode = "B";
 saveRoomTemplateDirect(cur);
 updateProtoStudioDesignUI(cur);
 });
 }

 function openProtocolStudio(initialTab = "export") {
 if (!activeRoomCode) {
 showAppToast(t("toastJoinRoomFirst"));
 return;
 }
 const modal = document.getElementById("roomExportModal");
 const grid = document.getElementById("roomExportLangGrid");
 const progWrap = document.getElementById("protoProgressWrap");
 if (!modal || !grid) return;

 if (progWrap) progWrap.classList.add("hidden");
 renderRoomTemplatePresetSelect("");
 const tpl = getRoomTemplateForActive();
 writeRoomTemplateToUI(tpl);
 syncProtocolDraftWithRoomMessages(false);
 renderProtoWorkspaceList();

 if (!roomExportSelectedLangs.size) {
 roomExportSelectedLangs.add(AppState.sourceLang || "de");
 }

 grid.innerHTML = "";
 const langs = [...(window.MERHABLAH_REGISTRY?.languages || [])].sort((a, b) =>
 String(a.native || a.label || a.code).localeCompare(String(b.native || b.label || b.code), undefined, { sensitivity: "base" })
 );
 langs.forEach((lg) => {
 const chip = document.createElement("button");
 chip.type = "button";
 chip.className = "export-lang-chip" + (roomExportSelectedLangs.has(lg.code) ? " selected" : "");
 chip.textContent = lg.native || lg.label || lg.code;
 chip.addEventListener("click", () => {
 if (roomExportSelectedLangs.has(lg.code)) roomExportSelectedLangs.delete(lg.code);
 else roomExportSelectedLangs.add(lg.code);
 chip.classList.toggle("selected", roomExportSelectedLangs.has(lg.code));
 updateProtoCharEstimate();
 });
 grid.appendChild(chip);
 });

 updateProtoStudioDesignUI(tpl);
 switchProtoStudioTab(initialTab);
 modal.classList.remove("hidden");
 }

 function openRoomExportModal() {
 openProtocolStudio("export");
 }

 function closeRoomExportModal() {
 document.getElementById("roomExportModal")?.classList.add("hidden");
 }

 function downloadTextFile(filename, content, mimeType) {
 const blob = new Blob([content], { type: mimeType });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");
 a.href = url;
 a.download = filename;
 document.body.appendChild(a);
 a.click();
 a.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1200);
 }

 function setProtoProgress(done, total, labelText = "") {
 const wrap = document.getElementById("protoProgressWrap");
 const lbl = document.getElementById("roomExportProgress");
 const pctEl = document.getElementById("protoProgressPct");
 const fill = document.getElementById("protoProgressFill");
 if (!wrap) return;
 if (total <= 0) {
 wrap.classList.add("hidden");
 return;
 }
 wrap.classList.remove("hidden");
 const pct = Math.min(100, Math.round((done / total) * 100));
 if (lbl) lbl.textContent = labelText || `Übersetze Protokoll-Blöcke (${done}/${total})…`;
 if (pctEl) pctEl.textContent = `${pct} %`;
 if (fill) fill.style.width = `${pct}%`;
 }

 async function runRoomExport(format) {
 if (!activeRoomCode) return;
 const tpl = saveRoomTemplateFromUI();
 const draft = syncProtocolDraftWithRoomMessages(false);
 const activeItems = draft.items.filter((it) => it.included !== false && String(it.text || "").trim());
 const agendaItems = tpl.includeAgenda ? getRoomAgendaItems(activeRoomCode) : [];
 const hasClosingOnly = Boolean(tpl.decisions.trim() || tpl.footer.trim() || agendaItems.length);
 if (!activeItems.length && !hasClosingOnly) {
 showAppToast(t("toastProtoNoItems"));
 return;
 }

 const srcFallback = AppState.sourceLang || "de";
 const targetLangs = roomExportSelectedLangs.size ? Array.from(roomExportSelectedLangs) : [srcFallback];

 if (isSupabaseConfigured()) {
 await supabaseFetchRoomTranslations(activeRoomCode);
 }

 const translationTasks = [];
 const addTask = (text, srcLang, setter) => {
 const clean = String(text || "").trim();
 if (!clean) {
 targetLangs.forEach((tl) => setter(tl, ""));
 return;
 }
 targetLangs.forEach((tl) => {
 if (tl === srcLang) {
 setter(tl, clean);
 } else {
 translationTasks.push({ text: clean, srcLang, tgtLang: tl, setter });
 }
 });
 };

 const trHeader = { title: {}, decisions: {}, footer: {}, facts: { when: {}, where: {}, cost: {}, note: {} } };
 addTask(tpl.title, srcFallback, (tl, v) => { trHeader.title[tl] = v; });
 addTask(tpl.decisions, srcFallback, (tl, v) => { trHeader.decisions[tl] = v; });
 addTask(tpl.footer, srcFallback, (tl, v) => { trHeader.footer[tl] = v; });
 addTask(tpl.factWhen, srcFallback, (tl, v) => { trHeader.facts.when[tl] = v; });
 addTask(tpl.factWhere, srcFallback, (tl, v) => { trHeader.facts.where[tl] = v; });
 addTask(tpl.factCost, srcFallback, (tl, v) => { trHeader.facts.cost[tl] = v; });
 addTask(tpl.factNote, srcFallback, (tl, v) => { trHeader.facts.note[tl] = v; });

 const enrichedAgenda = agendaItems.map((ag, idx) => {
 const obj = { id: ag.id || ("ag_" + idx), text: ag.text || "", done: !!ag.done, translations: {} };
 addTask(obj.text, srcFallback, (tl, v) => { obj.translations[tl] = v; });
 return obj;
 });

 const enrichedItems = activeItems.map((it) => {
 const obj = { ...it, translations: {}, ownerTr: {} };
 addTask(it.text, it.lang || srcFallback, (tl, v) => { obj.translations[tl] = v; });
 if (it.owner && it.owner.trim()) {
 addTask(it.owner, srcFallback, (tl, v) => { obj.ownerTr[tl] = v; });
 }
 return obj;
 });

 const totalTasks = translationTasks.length;
 if (totalTasks > 0) {
 setProtoProgress(0, totalTasks, `Übersetze Protokoll-Blöcke (0/${totalTasks})…`);
 for (let i = 0; i < totalTasks; i++) {
 const tk = translationTasks[i];
 const k = getRoomRichCacheKey(tk.text, tk.srcLang, tk.tgtLang);
 let val = roomTranslationCache.get(k) || null;
 if (!val) {
 const kind = (hasRoomRichFormatting(tk.text) || tk.text.includes("\n")) ? "r" : "p";
 const shared = getSharedCachedRoomTranslation(tk.text, tk.srcLang, tk.tgtLang, kind);
 if (shared) {
 roomTranslationCache.set(k, shared);
 val = shared;
 } else {
 val = await translateRoomRichTextCached(tk.text, tk.srcLang, tk.tgtLang);
 }
 }
 tk.setter(tk.tgtLang, val || tk.text);
 setProtoProgress(i + 1, totalTasks, `Übersetze Protokoll-Blöcke (${i + 1}/${totalTasks})…`);
 }
 }
 setProtoProgress(0, 0);

 const groupedSections = [];
 const usedItemIds = new Set();
 enrichedAgenda.forEach((ag, idx) => {
 const itemsHere = enrichedItems.filter((it) => it.agendaId === ag.id);
 itemsHere.forEach((it) => usedItemIds.add(it.id));
 groupedSections.push({ num: idx + 1, agenda: ag, items: itemsHere });
 });
 const ungrouped = enrichedItems.filter((it) => !usedItemIds.has(it.id));
 if (ungrouped.length || !groupedSections.length) {
 groupedSections.push({ num: groupedSections.length + 1, agenda: null, items: ungrouped });
 }

 const dateIso = new Date().toISOString().slice(0, 10);
 const dateDisplay = tpl.datePlace || new Date().toLocaleDateString();
 const baseDocTitle = tpl.title || `Sitzungsprotokoll (${activeRoomCode})`;
 const baseName = `MerhaBlah_${activeRoomCode}_${dateIso}`;

 let decCounter = 0;
 let actCounter = 0;
 const tldrItems = [];
 enrichedItems.forEach((it) => {
 if (it.kind === "decision") {
 decCounter++;
 it._code = `DEC-${String(decCounter).padStart(2, "0")}`;
 tldrItems.push(it);
 } else if (it.kind === "action") {
 actCounter++;
 it._code = `ACT-${String(actCounter).padStart(2, "0")}`;
 tldrItems.push(it);
 }
 });

 if (format === "pdf") {
 const win = window.open("", "_blank");
 if (!win) { showAppToast("Pop-up blockiert — bitte für Druckansicht erlauben."); return; }

 const col = getProtoColorPreset(tpl.colorPreset);
 const mode = tpl.layoutMode === "B" ? "B" : "A";
 const showTldr = tpl.modTldr !== false;
 const showPicto = tpl.modPictoTension !== false;

 const renderLangBadge = (lc) => `<span class="lang-chip">${escapeHtml(lc.toUpperCase())}</span>`;
 const renderItemMetaLine = (it, ui) => {
 const parts = [];
 if (tpl.colTime && it.ts) parts.push(new Date(it.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
 if (tpl.colRole && !it.manual) parts.push(it.role === "interpreter" ? ui.roleProto : ui.roleChat);
 if (tpl.colSender && it.sender) parts.push(it.pronouns ? `${it.sender} (${it.pronouns})` : it.sender);
 if (tpl.colLang && it.lang) parts.push(it.lang.toUpperCase());
 return parts.length ? `<div class="entry-meta">${escapeHtml(parts.join(" · "))}</div>` : "";
 };

 const renderFactCards = (langsForBlock, primaryUi) => {
 if (!showPicto) return "";
 const facts = [
 { ico: "⏰", k: "when", lbl: primaryUi.when, raw: tpl.factWhen },
 { ico: "📍", k: "where", lbl: primaryUi.where, raw: tpl.factWhere },
 { ico: "💰", k: "cost", lbl: primaryUi.cost, raw: tpl.factCost },
 { ico: "🏁", k: "note", lbl: primaryUi.info, raw: tpl.factNote }
 ].filter((f) => String(f.raw || "").trim());
 if (!facts.length) return "";
 return `<div class="picto-strip">${facts.map((f) => {
 const vals = langsForBlock.map((lc) => {
 const txt = trHeader.facts[f.k][lc] || f.raw;
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<div class="picto-val" dir="${dir}">${langsForBlock.length > 1 ? renderLangBadge(lc) : ""}${escapeHtml(txt)}</div>`;
 }).join("");
 return `<div class="picto-card"><div class="picto-k">${f.ico} ${escapeHtml(f.lbl)}</div>${vals}</div>`;
 }).join("")}</div>`;
 };

 const renderTldrBox = (langsForBlock, primaryUi) => {
 if (!showTldr || !tldrItems.length) return "";
 const rows = tldrItems.map((it) => {
 const linesHtml = langsForBlock.map((lc) => {
 const txt = it.translations[lc] || it.text;
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<div class="tldr-line" dir="${dir}">${langsForBlock.length > 1 ? renderLangBadge(lc) : ""}${escapeHtml(stripRoomFormattingForSpeech(txt))}</div>`;
 }).join("");
 const metaBits = [it.ownerTr[langsForBlock[0]] || it.owner, it.due].filter(Boolean).join(" · ");
 return `<div class="tldr-row"><span class="code-tag ${it.kind === "decision" ? "is-dec" : "is-act"}">[${it._code}]</span><div class="tldr-body">${linesHtml}</div>${metaBits ? `<span class="tldr-meta">${escapeHtml(metaBits)}</span>` : ""}</div>`;
 }).join("");
 return `<div class="tldr-box"><div class="tldr-head">${escapeHtml(primaryUi.tldr)}</div>${rows}</div>`;
 };

 const renderAgendaOverview = (langsForBlock, primaryUi) => {
 if (!tpl.includeAgenda || !enrichedAgenda.length) return "";
 const lis = enrichedAgenda.map((ag, idx) => {
 const tLines = langsForBlock.map((lc) => {
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<span dir="${dir}">${langsForBlock.length > 1 ? `<strong>[${lc.toUpperCase()}]</strong> ` : ""}${escapeHtml(ag.translations[lc] || ag.text)}</span>`;
 }).join(" / ");
 return `<li><span class="ag-num">${String(idx + 1).padStart(2, "0")}</span><span>${ag.done ? "✓ " : ""}${tLines}</span></li>`;
 }).join("");
 return `<div class="agenda-overview"><div class="sec-kicker">${escapeHtml(primaryUi.agenda)}</div><ul class="ag-list">${lis}</ul></div>`;
 };

 const renderSectionsForLangs = (langsForBlock, primaryUi) => {
 return groupedSections.map((sec) => {
 if (!sec.agenda && !sec.items.length) return "";
 const secTitle = sec.agenda
 ? langsForBlock.map((lc) => {
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<span dir="${dir}">${langsForBlock.length > 1 ? `<span class="lang-chip-inv">${lc.toUpperCase()}</span> ` : ""}${escapeHtml(sec.agenda.translations[lc] || sec.agenda.text)}</span>`;
 }).join(" <span class=\"sep\">//</span> ")
 : escapeHtml(primaryUi.general);

 const entriesHtml = sec.items.map((it) => {
 const textBlocks = langsForBlock.map((lc) => {
 const txt = it.translations[lc] || it.text;
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<div class="entry-lang-row" dir="${dir}">${langsForBlock.length > 1 ? renderLangBadge(lc) : ""}<div class="entry-rich">${formatRoomRichTextHtml(txt)}</div></div>`;
 }).join("");

 if (it.kind === "tension") {
 if (!showPicto) {
 return `<div class="entry-note">${renderItemMetaLine(it, primaryUi)}${textBlocks}</div>`;
 }
 return `<div class="box-tension"><div class="box-tag">⚡ ${escapeHtml(primaryUi.tension)}</div>${textBlocks}</div>`;
 }
 if (it.kind === "decision") {
 const voteInfo = it.ownerTr[langsForBlock[0]] || it.owner || "";
 const extraInfo = [voteInfo, it.due].filter(Boolean).join(" · ");
 return `<div class="box-decision"><div class="box-head"><span>■ ${escapeHtml(primaryUi.decision)} ${it._code ? `[${it._code}]` : ""}</span>${extraInfo ? `<span class="box-meta">${escapeHtml(extraInfo)}</span>` : ""}</div>${textBlocks}</div>`;
 }
 if (it.kind === "action") {
 const ownerInfo = it.ownerTr[langsForBlock[0]] || it.owner || "";
 const extraInfo = [ownerInfo ? `${primaryUi.owner}: ${ownerInfo}` : "", it.due ? `${primaryUi.due}: ${it.due}` : ""].filter(Boolean).join(" · ");
 return `<div class="box-action"><div class="box-head"><span>→ ${escapeHtml(primaryUi.action)} ${it._code ? `[${it._code}]` : ""}</span>${extraInfo ? `<span class="box-meta">${escapeHtml(extraInfo)}</span>` : ""}</div>${textBlocks}</div>`;
 }
 return `<div class="entry-note">${renderItemMetaLine(it, primaryUi)}${textBlocks}</div>`;
 }).join("");

 return `<section class="topic-block"><div class="topic-head"><span class="topic-num">${String(sec.num).padStart(2, "0")}</span><div class="topic-title">${secTitle}</div></div><div class="topic-body">${entriesHtml || `<div class="empty-note">–</div>`}</div></section>`;
 }).join("");
 };

 const renderClosingBlocks = (langsForBlock, primaryUi) => {
 let out = "";
 if (tpl.decisions.trim()) {
 const decHtml = langsForBlock.map((lc) => {
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<div class="entry-lang-row" dir="${dir}">${langsForBlock.length > 1 ? renderLangBadge(lc) : ""}<div class="entry-rich">${formatRoomRichTextHtml(trHeader.decisions[lc] || tpl.decisions)}</div></div>`;
 }).join("");
 out += `<div class="closing-box"><div class="sec-kicker">${escapeHtml(primaryUi.extraDec)}</div>${decHtml}</div>`;
 }
 if (tpl.footer.trim()) {
 const footHtml = langsForBlock.map((lc) => {
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<div class="entry-lang-row" dir="${dir}">${langsForBlock.length > 1 ? renderLangBadge(lc) : ""}<div>${escapeHtml(trHeader.footer[lc] || tpl.footer)}</div></div>`;
 }).join("");
 out += `<div class="footer-note"><strong>${escapeHtml(primaryUi.footer)}:</strong>${footHtml}</div>`;
 }
 return out;
 };

 const renderPageHeader = (langsForBlock, primaryUi, dossierMeta = null) => {
 const titleLine = langsForBlock.map((lc) => {
 const dir = LANG_META[lc]?.dir || "ltr";
 return `<span dir="${dir}">${escapeHtml(trHeader.title[lc] || baseDocTitle)}</span>`;
 }).join(" // ");
 const subOrg = [tpl.org, activeRoomCode].filter(Boolean).join(" // ");
 const metaCells = [
 [primaryUi.date, dateDisplay],
 [primaryUi.mod, tpl.moderation],
 [primaryUi.writer, tpl.writer],
 [primaryUi.att, tpl.attendees]
 ].filter(([, v]) => String(v || "").trim());
 const channelBadge = dossierMeta
 ? `${primaryUi.lang} // ${dossierMeta.code.toUpperCase()} [${String(dossierMeta.idx + 1).padStart(2, "0")}/${String(dossierMeta.total).padStart(2, "0")}]`
 : `${langsForBlock.map((l) => l.toUpperCase()).join(" · ")}`;

 const indexBar = dossierMeta
 ? `<div class="dossier-index"><span class="idx-lbl">${escapeHtml(primaryUi.index)}:</span> ${targetLangs.map((lc, i) => `<span class="idx-pill${lc === dossierMeta.code ? " is-active" : ""}">${escapeHtml(lc.toUpperCase())} [${i + 1}/${targetLangs.length}]</span>`).join("")}</div>`
 : "";

 return `<div class="doc-header">
 <div class="doc-topbar"><span>${escapeHtml(subOrg || "MERHABLAH")}</span><span>${escapeHtml(channelBadge)}</span></div>
 <h1 class="doc-title">${titleLine}</h1>
 ${indexBar}
 ${metaCells.length ? `<div class="meta-strip">${metaCells.map(([k, v]) => `<div class="meta-cell"><span class="meta-k">${escapeHtml(k)}</span><span class="meta-v">${escapeHtml(v)}</span></div>`).join("")}</div>` : ""}
 </div>`;
 };

 let pagesHtml = "";
 if (mode === "B" && targetLangs.length > 1) {
 pagesHtml = targetLangs.map((lc, idx) => {
 const ui = getProtoPdfStrings(lc);
 const pageDir = LANG_META[lc]?.dir || "ltr";
 return `<article class="doc-page${idx > 0 ? " page-break" : ""}" dir="${pageDir}">
 ${renderPageHeader([lc], ui, { code: lc, idx, total: targetLangs.length })}
 ${renderFactCards([lc], ui)}
 ${renderTldrBox([lc], ui)}
 ${renderAgendaOverview([lc], ui)}
 ${renderSectionsForLangs([lc], ui)}
 ${renderClosingBlocks([lc], ui)}
 <div class="doc-footline"><span>MERHABLAH · ${escapeHtml(L.doc.toUpperCase())}</span><span>${escapeHtml(col.name.toUpperCase())} · ${escapeHtml(lc.toUpperCase())} [${idx + 1}/${targetLangs.length}]</span></div>
 </article>`;
 }).join("");
 } else {
 const primaryLang = targetLangs[0] || srcFallback;
 const ui = getProtoPdfStrings(primaryLang);
 const pageDir = targetLangs.length === 1 ? (LANG_META[primaryLang]?.dir || "ltr") : "ltr";
 pagesHtml = `<article class="doc-page" dir="${pageDir}">
 ${renderPageHeader(targetLangs, ui, null)}
 ${renderFactCards(targetLangs, ui)}
 ${renderTldrBox(targetLangs, ui)}
 ${renderAgendaOverview(targetLangs, ui)}
 ${renderSectionsForLangs(targetLangs, ui)}
 ${renderClosingBlocks(targetLangs, ui)}
 <div class="doc-footline"><span>MERHABLAH · ${escapeHtml(L.doc.toUpperCase())}</span><span>${escapeHtml(col.name.toUpperCase())} · ${mode}</span></div>
 </article>`;
 }

 const pdfCss = `
 @page { size: A4; margin: 12mm; }
 * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
 body { margin: 0; padding: 14px; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif; color: #111111; background: #F4F4F2; line-height: 1.44; font-size: 12.5px; }
 .no-print-bar { max-width: 820px; margin: 0 auto 14px; padding: 10px 14px; background: #111111; color: #FFFFFF; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-size: 12.5px; }
 .no-print-bar button { background: #FF4F00; color: #FFFFFF; border: none; padding: 7px 14px; border-radius: 8px; font-weight: 800; cursor: pointer; font-size: 12.5px; }
 .doc-page { max-width: 820px; margin: 0 auto 18px; background: #FFFFFF; border: 2px solid #111111; padding: 18px 20px; }
 .page-break { page-break-before: always; break-before: page; }
 .doc-header { border-bottom: 2px solid #111111; padding-bottom: 12px; margin-bottom: 12px; }
 .doc-topbar { display: flex; justify-content: space-between; align-items: center; gap: 8px; background: ${col.hex}; color: ${col.ink}; padding: 6px 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; border: 1.5px solid #111111; margin-bottom: 10px; }
 .doc-title { margin: 0 0 8px; font-size: 22px; font-weight: 900; line-height: 1.18; letter-spacing: -0.02em; color: #111111; }
 .dossier-index { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-bottom: 9px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; }
 .idx-lbl { font-weight: 800; text-transform: uppercase; margin-inline-end: 3px; }
 .idx-pill { padding: 2px 7px; border: 1px solid #111111; background: #F5F5F3; font-weight: 700; }
 .idx-pill.is-active { background: ${col.hex}; color: ${col.ink}; font-weight: 900; }
 .meta-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px; margin-top: 6px; }
 .meta-cell { background: #F7F7F5; border: 1px solid #D4D4D0; padding: 5px 8px; }
 .meta-k { display: block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 9.5px; font-weight: 800; text-transform: uppercase; color: #525252; }
 .meta-v { font-size: 12px; font-weight: 700; color: #111111; }
 .picto-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 8px; margin-bottom: 12px; }
 .picto-card { background: ${col.tint}; border: 1.5px solid ${col.border}; padding: 8px 10px; }
 .picto-k { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; font-weight: 800; text-transform: uppercase; color: #111111; margin-bottom: 3px; }
 .picto-val { font-size: 13px; font-weight: 800; color: #111111; }
 .tldr-box { background: ${col.tint}; border: 2px solid #111111; border-inline-start: 6px solid ${col.border}; padding: 10px 12px; margin-bottom: 12px; }
 .tldr-head { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; color: #111111; }
 .tldr-row { display: flex; align-items: baseline; gap: 8px; padding: 4px 0; border-top: 1px dashed #BDBDB8; }
 .tldr-row:first-of-type { border-top: none; }
 .code-tag { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; font-weight: 900; padding: 1px 6px; background: ${col.hex}; color: ${col.ink}; border: 1px solid #111111; flex-shrink: 0; }
 .code-tag.is-act { background: #111111; color: #FFFFFF; }
 .tldr-body { flex: 1; font-weight: 700; }
 .tldr-meta { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; font-weight: 700; color: #333333; flex-shrink: 0; }
 .agenda-overview { border: 1px solid #D4D4D0; background: #FAFAF8; padding: 9px 11px; margin-bottom: 12px; }
 .sec-kicker { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; color: #111111; }
 .ag-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
 .ag-list li { display: flex; gap: 7px; align-items: baseline; font-size: 12px; }
 .ag-num { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 900; background: #111111; color: #FFFFFF; padding: 0 5px; font-size: 10.5px; }
 .topic-block { border: 1.5px solid #111111; margin-bottom: 12px; page-break-inside: avoid; break-inside: avoid; }
 .topic-head { display: flex; align-items: stretch; border-bottom: 1.5px solid #111111; background: #F5F5F3; }
 .topic-num { background: ${col.hex}; color: ${col.ink}; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 14px; font-weight: 900; padding: 7px 11px; display: flex; align-items: center; border-inline-end: 1.5px solid #111111; }
 .topic-title { padding: 7px 11px; font-size: 14px; font-weight: 800; flex: 1; }
 .topic-title .sep { opacity: 0.45; font-weight: 400; }
 .topic-body { padding: 9px 11px; display: flex; flex-direction: column; gap: 8px; }
 .entry-note { padding-bottom: 6px; border-bottom: 1px solid #E5E5E0; }
 .entry-note:last-child { border-bottom: none; padding-bottom: 0; }
 .entry-meta { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; color: #525252; margin-bottom: 3px; }
 .entry-lang-row { display: flex; align-items: baseline; gap: 6px; margin-bottom: 3px; }
 .entry-lang-row:last-child { margin-bottom: 0; }
 .entry-rich { flex: 1; min-width: 0; }
 .lang-chip { display: inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 9.5px; font-weight: 900; padding: 1px 5px; background: #111111; color: #FFFFFF; flex-shrink: 0; }
 .lang-chip-inv { display: inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 9.5px; font-weight: 900; padding: 0 4px; background: ${col.hex}; color: ${col.ink}; border: 1px solid #111111; }
 .box-tension { background: #FAFAF5; border: 1.5px dashed #111111; border-inline-start: 5px solid #111111; padding: 7px 10px; }
 .box-tag { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; font-weight: 900; text-transform: uppercase; margin-bottom: 4px; }
 .box-decision { background: ${col.tint}; border: 1.5px solid #111111; border-inline-start: 6px solid ${col.border}; padding: 8px 10px; }
 .box-action { background: #F4F7FA; border: 1.5px solid #111111; border-inline-start: 6px solid #111111; padding: 8px 10px; }
 .box-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; font-weight: 900; text-transform: uppercase; margin-bottom: 4px; }
 .box-meta { font-weight: 700; color: #222222; }
 .closing-box { border: 1.5px solid #111111; background: ${col.tint}; padding: 9px 11px; margin-top: 10px; page-break-inside: avoid; }
 .footer-note { margin-top: 10px; padding-top: 8px; border-top: 1.5px solid #111111; font-size: 12px; }
 .doc-footline { margin-top: 14px; padding-top: 6px; border-top: 1px solid #111111; display: flex; justify-content: space-between; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 9.5px; font-weight: 800; color: #444444; }
 .room-rich-h1 { font-size: 15px; font-weight: 800; margin: 2px 0; }
 .room-rich-h2 { font-size: 13.5px; font-weight: 700; margin: 2px 0; }
 .room-rich-list { margin: 2px 0 2px 18px; padding: 0; }
 .room-rich-table { width: 100%; border-collapse: collapse; margin: 4px 0; }
 .room-rich-table th, .room-rich-table td { border: 1px solid #555555; padding: 3px 6px; text-align: start; }
 @media print {
 body { background: #FFFFFF; padding: 0; }
 .no-print-bar { display: none !important; }
 .doc-page { border: 1.5px solid #111111; margin: 0; max-width: none; }
 }`;

 win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(baseDocTitle)}</title><style>${pdfCss}</style></head><body><div class="no-print-bar"><span><strong>${escapeHtml(t("roomStudioTitle"))}</strong> · ${escapeHtml(t("protoPrintTip"))}</span><button type="button" onclick="window.print()">${escapeHtml(t("protoBtnPdf"))}</button></div>${pagesHtml}</body></html>`);
 win.document.close();
 win.focus();
 setTimeout(() => { try { win.print(); } catch (_) {} }, 250);
 closeRoomExportModal();
 return;
 }

 const L = getProtoPdfStrings(AppState.appLang || targetLangs[0] || "de");
 const metaPairs = [
 [L.doc, baseDocTitle],
 ["ID", activeRoomCode],
 [L.date, dateDisplay],
 [L.org, tpl.org],
 [L.mod, tpl.moderation],
 [L.writer, tpl.writer],
 [L.att, tpl.attendees]
 ].filter(([, v]) => String(v || "").trim());

 if (format === "txt") {
 const out = [baseDocTitle.toUpperCase(), "=".repeat(64)];
 metaPairs.forEach(([k, v]) => out.push(`${k}: ${v}`));
 out.push("");
 if (tpl.modPictoTension !== false) {
 [[L.when, tpl.factWhen], [L.where, tpl.factWhere], [L.cost, tpl.factCost], [L.info, tpl.factNote]].forEach(([k, v]) => {
 if (String(v || "").trim()) out.push(`${k}: ${v}`);
 });
 out.push("");
 }
 if (tpl.modTldr !== false && tldrItems.length) {
 out.push(`${L.tldr.toUpperCase()}:`);
 tldrItems.forEach((it) => {
 out.push(` [${it._code}] ${stripRoomFormattingForSpeech(it.text)}${it.owner ? " (" + it.owner + ")" : ""}${it.due ? ` · ${L.due}: ` + it.due : ""}`);
 targetLangs.forEach((lc) => {
 if (lc !== it.lang && it.translations[lc]) out.push(` -> [${lc.toUpperCase()}] ${stripRoomFormattingForSpeech(it.translations[lc])}`);
 });
 });
 out.push("");
 }
 groupedSections.forEach((sec) => {
 const head = sec.agenda ? `${String(sec.num).padStart(2, "0")}. ${sec.agenda.text}` : L.general.toUpperCase();
 out.push(head, "-".repeat(48));
 if (sec.agenda) {
 targetLangs.forEach((lc) => {
 if (lc !== srcFallback && sec.agenda.translations[lc]) out.push(` [${lc.toUpperCase()}] ${sec.agenda.translations[lc]}`);
 });
 }
 sec.items.forEach((it) => {
 const tag = it.kind === "decision" ? `[${L.decision.toUpperCase()}]` : it.kind === "action" ? `[${L.action.toUpperCase()}]` : it.kind === "tension" ? `[${L.tension.toUpperCase()}]` : "";
 const ts = it.ts ? new Date(it.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
 const hp = [tag, tpl.colTime ? `[${ts}]` : "", tpl.colSender && it.sender ? it.sender : "", tpl.colLang ? `(${(it.lang || "").toUpperCase()})` : ""].filter(Boolean);
 out.push(hp.join(" "));
 out.push(` ${it.text}`);
 targetLangs.forEach((lc) => {
 if (lc !== it.lang && it.translations[lc]) out.push(` -> [${lc.toUpperCase()}] ${it.translations[lc]}`);
 });
 if (it.owner || it.due) out.push(` (${[it.owner, it.due].filter(Boolean).join(" · ")})`);
 out.push("");
 });
 });
 if (tpl.decisions.trim()) {
 out.push(`${L.extraDec.toUpperCase()}:`, tpl.decisions.trim());
 targetLangs.forEach((lc) => {
 if (lc !== srcFallback && trHeader.decisions[lc]) out.push(` -> [${lc.toUpperCase()}] ${trHeader.decisions[lc]}`);
 });
 out.push("");
 }
 if (tpl.footer.trim()) {
 out.push(`${L.footer.toUpperCase()}: ${tpl.footer.trim()}`);
 targetLangs.forEach((lc) => {
 if (lc !== srcFallback && trHeader.footer[lc]) out.push(` -> [${lc.toUpperCase()}] ${trHeader.footer[lc]}`);
 });
 }
 downloadTextFile(`${baseName}.txt`, out.join("\n"), "text/plain;charset=utf-8");
 showAppToast(t("toastTxtDone"));
 closeRoomExportModal();
 return;
 }

 if (format === "md") {
 const L = getProtoPdfStrings(AppState.appLang || targetLangs[0] || "de");
 const out = [`# ${baseDocTitle}`, ""];
 metaPairs.forEach(([k, v]) => out.push(`- **${k}:** ${v}`));
 out.push("");
 if (tpl.modTldr !== false && tldrItems.length) {
 out.push(`## ${L.tldr}`, "");
 tldrItems.forEach((it) => {
 out.push(`- **[${it._code}]** ${stripRoomFormattingForSpeech(it.text)}${it.owner ? ` _(${it.owner})_` : ""}${it.due ? ` · ${L.due}: ${it.due}` : ""}`);
 targetLangs.forEach((lc) => {
 if (lc !== it.lang && it.translations[lc]) out.push(` > **${lc.toUpperCase()}:** ${stripRoomFormattingForSpeech(it.translations[lc])}`);
 });
 });
 out.push("");
 }
 groupedSections.forEach((sec) => {
 const head = sec.agenda ? `${String(sec.num).padStart(2, "0")}. ${sec.agenda.text}` : L.general;
 out.push(`## ${head}`, "");
 if (sec.agenda) {
 targetLangs.forEach((lc) => {
 if (lc !== srcFallback && sec.agenda.translations[lc]) out.push(`> **${lc.toUpperCase()}:** ${sec.agenda.translations[lc]}`);
 });
 out.push("");
 }
 sec.items.forEach((it) => {
 const tag = it.kind === "decision" ? `**■ ${L.decision}**` : it.kind === "action" ? `**→ ${L.action}**` : it.kind === "tension" ? `**⚡ ${L.tension}**` : (it.role === "interpreter" ? `**${L.roleProto}**` : L.roleChat);
 const ts = it.ts ? new Date(it.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
 const hp = [tag, tpl.colTime ? ts : "", tpl.colSender && it.sender ? it.sender : ""].filter(Boolean);
 out.push(`### ${hp.join(" · ")}`, it.text);
 targetLangs.forEach((lc) => {
 if (lc !== it.lang && it.translations[lc]) out.push(`> **${LANG_META[lc]?.name || lc.toUpperCase()}:** ${it.translations[lc]}`);
 });
 if (it.owner || it.due) out.push(`_${[it.owner, it.due].filter(Boolean).join(" · ")}_`);
 out.push("");
 });
 });
 if (tpl.decisions.trim()) {
 out.push(`## ${L.extraDec}`, "", tpl.decisions.trim());
 targetLangs.forEach((lc) => {
 if (lc !== srcFallback && trHeader.decisions[lc]) out.push(`> **${lc.toUpperCase()}:** ${trHeader.decisions[lc]}`);
 });
 out.push("");
 }
 if (tpl.footer.trim()) {
 out.push("---", "", `**${L.footer}:** ${tpl.footer.trim()}`);
 targetLangs.forEach((lc) => {
 if (lc !== srcFallback && trHeader.footer[lc]) out.push(`> **${lc.toUpperCase()}:** ${trHeader.footer[lc]}`);
 });
 }
 downloadTextFile(`${baseName}.md`, out.join("\n"), "text/markdown;charset=utf-8");
 showAppToast(t("toastMdDone"));
 closeRoomExportModal();
 return;
 }

 if (format === "csv") {
 const L = getProtoPdfStrings(AppState.appLang || targetLangs[0] || "de");
 const csvEsc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
 const header = [L.agenda, "Type"];
 if (tpl.colTime) header.push(L.when);
 if (tpl.colSender) header.push(L.att);
 if (tpl.colLang) header.push(L.lang);
 header.push("Original", L.owner, L.due);
 targetLangs.forEach((lc) => header.push(lc.toUpperCase()));

 const linesCsv = [header.map(csvEsc).join(";")];
 groupedSections.forEach((sec) => {
 const agName = sec.agenda ? `${String(sec.num).padStart(2, "0")} ${sec.agenda.text}` : L.general;
 sec.items.forEach((it) => {
 const ts = it.ts ? new Date(it.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
 const row = [agName, it.kind || "note"];
 if (tpl.colTime) row.push(ts);
 if (tpl.colSender) row.push(it.sender || "–");
 if (tpl.colLang) row.push((it.lang || "").toUpperCase());
 row.push(it.text, it.owner || "", it.due || "");
 targetLangs.forEach((lc) => row.push(it.translations[lc] || ""));
 linesCsv.push(row.map(csvEsc).join(";"));
 });
 });
 if (tpl.decisions.trim()) {
 const row = [L.extraDec, "decisions"];
 if (tpl.colTime) row.push("");
 if (tpl.colSender) row.push("");
 if (tpl.colLang) row.push(srcFallback.toUpperCase());
 row.push(tpl.decisions.trim(), "", "");
 targetLangs.forEach((lc) => row.push(trHeader.decisions[lc] || ""));
 linesCsv.push(row.map(csvEsc).join(";"));
 }
 if (tpl.footer.trim()) {
 const row = [L.footer, "footer"];
 if (tpl.colTime) row.push("");
 if (tpl.colSender) row.push("");
 if (tpl.colLang) row.push(srcFallback.toUpperCase());
 row.push(tpl.footer.trim(), "", "");
 targetLangs.forEach((lc) => row.push(trHeader.footer[lc] || ""));
 linesCsv.push(row.map(csvEsc).join(";"));
 }
 downloadTextFile(`${baseName}.csv`, "\uFEFF" + linesCsv.join("\n"), "text/csv;charset=utf-8");
 showAppToast(t("toastCsvDone"));
 closeRoomExportModal();
 }
 }

 function exportRoomPdf() {
 openRoomExportModal();
 }

 // --- V14.21: GEMEINSAME TRAKTANDENLISTE (EINKLAPPBAR, PRO RAUM GESPEICHERT) ---
 function roomAgendaStorageKey(code) { return "merhablah_room_agenda_" + code; }

 function getRoomAgendaItems(code) {
 if (!code) return [];
 try {
 const list = JSON.parse(localStorage.getItem(roomAgendaStorageKey(code)) || "[]");
 return Array.isArray(list) ? list : [];
 } catch (_) { return []; }
 }

 function saveRoomAgendaItems(code, items) {
 if (!code) return;
 try { localStorage.setItem(roomAgendaStorageKey(code), JSON.stringify(items.slice(0, 60))); } catch (_) {}
 if (roomChannel) {
 try { roomChannel.postMessage({ type: "agenda", sessionId: roomSessionId }); } catch (_) {}
 }
 }

 // --- V14.27: RUHIGER LESEFOKUS, HANDY-TASTATUR-SCHUTZ & KONSTRUKTIVE REAKTIONEN (❤️ 🌸 👍) ---
 let roomAgendaEditingIdx = -1;
 let roomOpenReactionMsgId = null;

 const ROOM_REACTION_DEFS = [
 { key: "heart", emoji: "❤️", label: "Herz" },
 { key: "flower", emoji: "🌸", label: "Blume" },
 { key: "thumb", emoji: "👍", label: "Daumen hoch" }
 ];

 function normalizeMessageReactions(metaObj) {
 const raw = (metaObj && typeof metaObj === "object" && metaObj.reactions && typeof metaObj.reactions === "object")
 ? metaObj.reactions
 : {};
 const out = { heart: [], flower: [], thumb: [] };
 ROOM_REACTION_DEFS.forEach(({ key }) => {
 if (Array.isArray(raw[key])) {
 out[key] = Array.from(new Set(raw[key].map((v) => String(v || "").trim()).filter(Boolean))).slice(0, 120);
 }
 });
 return out;
 }

 function buildRoomReactionsRowHtml(m) {
 const r = normalizeMessageReactions(m.meta);
 const countPills = ROOM_REACTION_DEFS.map(({ key, emoji, label }) => {
 const list = r[key];
 if (!list.length) return "";
 const voted = list.includes(roomSessionId);
 return `<button type="button" class="room-react-pill${voted ? " is-voted" : ""}" data-react-kind="${key}" title="${label} (${list.length})" aria-pressed="${voted ? "true" : "false"}"><span>${emoji}</span><span>${list.length}</span></button>`;
 }).filter(Boolean).join("");

 const pickerBtns = ROOM_REACTION_DEFS.map(({ key, emoji, label }) => {
 const voted = r[key].includes(roomSessionId);
 return `<button type="button" class="room-react-pick-btn${voted ? " is-voted" : ""}" data-react-kind="${key}" title="${label}" aria-label="${label}" aria-pressed="${voted ? "true" : "false"}">${emoji}</button>`;
 }).join("");

 return `<div class="room-msg-react-row">` +
 `<div class="room-react-counts">${countPills}</div>` +
 `<div class="room-react-picker" role="group" aria-label="Reaktion wählen">${pickerBtns}</div>` +
 `</div>`;
 }

 async function toggleRoomMessageReaction(msgId, kind) {
 if (!activeRoomCode || !msgId || !["heart", "flower", "thumb"].includes(kind)) return;
 const key = roomStorageKey(activeRoomCode);
 let msgs = [];
 try { msgs = JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) {}
 const idx = msgs.findIndex((m) => m.id === msgId);
 if (idx < 0) return;

 const curMeta = (msgs[idx].meta && typeof msgs[idx].meta === "object") ? { ...msgs[idx].meta } : {};
 const reactions = normalizeMessageReactions(curMeta);
 const set = new Set(reactions[kind]);
 const willAdd = !set.has(roomSessionId);
 if (willAdd) set.add(roomSessionId);
 else set.delete(roomSessionId);
 reactions[kind] = Array.from(set);
 curMeta.reactions = reactions;
 msgs[idx].meta = curMeta;

 roomOpenReactionMsgId = null;
 try { localStorage.setItem(key, JSON.stringify(msgs)); } catch (_) {}
 roomChannel?.postMessage({ type: "react", sessionId: roomSessionId });
 renderRoomFeed({ force: true, skipRemote: true });

 if (isSupabaseConfigured()) {
 try {
 const freshMeta = await supabaseFetchSingleMessageMeta(activeRoomCode, msgId);
 const mergedMeta = (freshMeta && typeof freshMeta === "object") ? { ...freshMeta } : {};
 const mergedReacts = normalizeMessageReactions(mergedMeta);
 const mSet = new Set(mergedReacts[kind]);
 if (willAdd) mSet.add(roomSessionId);
 else mSet.delete(roomSessionId);
 mergedReacts[kind] = Array.from(mSet);
 mergedMeta.reactions = mergedReacts;
 await supabaseUpdateRoomMessageMeta(activeRoomCode, msgId, mergedMeta);
 try {
 const curList = JSON.parse(localStorage.getItem(key) || "[]");
 const cIdx = curList.findIndex((m) => m.id === msgId);
 if (cIdx >= 0) {
 curList[cIdx].meta = mergedMeta;
 localStorage.setItem(key, JSON.stringify(curList));
 }
 } catch (_) {}
 setRoomSyncStatus("online", "");
 renderRoomFeed({ force: true, skipRemote: true });
 } catch (err) {
 handleSupabaseSyncError(err);
 }
 }
 }

 function isRoomFocusActive() {
 return document.body.classList.contains("room-focus-active");
 }

 function syncRoomFocusPrefUI() {
 const btn = document.getElementById("roomFocusPrefBtn");
 if (!btn) return;
 const on = isRoomFocusActive();
 btn.classList.toggle("is-on", on);
 btn.setAttribute("aria-pressed", on ? "true" : "false");
 }

 function updateMobileKeyboardState() {
 const activeTag = document.activeElement?.tagName;
 const isEditing = activeTag === "INPUT" || activeTag === "TEXTAREA";
 const vv = window.visualViewport;
 const kbLikelyOpen = isEditing && vv && window.innerWidth <= 900 && (vv.height < window.innerHeight * 0.8);
 document.body.classList.toggle("kb-open", !!kbLikelyOpen);
 if (kbLikelyOpen && document.activeElement && document.activeElement.id === "roomMsgInput") {
 try { document.activeElement.scrollIntoView({ block: "nearest" }); } catch (_) {}
 }
 }

 function initRoomFocusViewportSync() {
 if (window.visualViewport) {
 window.visualViewport.addEventListener("resize", updateMobileKeyboardState);
 }
 document.addEventListener("focusin", () => setTimeout(updateMobileKeyboardState, 180));
 document.addEventListener("focusout", () => setTimeout(updateMobileKeyboardState, 180));
 window.addEventListener("keydown", (e) => {
 if (e.key !== "Escape" || !isRoomFocusActive()) return;
 const higherModalOpen =
 !document.getElementById("roomTableBuilderModal")?.classList.contains("hidden") ||
 !document.getElementById("roomEditMsgModal")?.classList.contains("hidden") ||
 !document.getElementById("audioHelpModal")?.classList.contains("hidden") ||
 !document.getElementById("settingsModal")?.classList.contains("hidden");
 if (!higherModalOpen) {
 e.preventDefault();
 exitRoomFocusMode(false);
 }
 });
 }

 function enterRoomFocusMode() {
 if (!activeRoomCode) {
 showAppToast(t("toastJoinRoomFirst"));
 return;
 }
 if (isRoomFocusActive()) return;
 document.activeElement?.blur?.();
 const codeLbl = document.getElementById("roomFocusCodeLabel");
 if (codeLbl) codeLbl.textContent = activeRoomCode;
 document.getElementById("roomFocusBackdrop")?.classList.remove("hidden");
 document.body.classList.add("room-focus-active");
 syncRoomFocusPrefUI();
 requestAnimationFrame(() => {
 const feed = document.getElementById("roomFeed");
 if (feed) feed.scrollTop = feed.scrollHeight;
 });
 }

 function exitRoomFocusMode(blurInput = false) {
 if (!isRoomFocusActive()) return;
 document.body.classList.remove("room-focus-active");
 document.getElementById("roomFocusBackdrop")?.classList.add("hidden");
 syncRoomFocusPrefUI();
 if (blurInput) {
 document.getElementById("roomMsgInput")?.blur();
 }
 }

 function toggleRoomAgendaPanel(forceOpen) {
 const box = document.getElementById("roomAgendaBox");
 const topBtn = document.getElementById("roomAgendaTopBtn");
 const headBtn = document.getElementById("roomAgendaToggleBtn");
 if (!box || !activeRoomCode) return;
 const open = typeof forceOpen === "boolean" ? forceOpen : box.classList.contains("hidden");
 box.classList.toggle("hidden", !open);
 topBtn?.classList.toggle("active", open);
 topBtn?.setAttribute("aria-expanded", open ? "true" : "false");
 headBtn?.setAttribute("aria-expanded", open ? "true" : "false");
 if (open) {
 renderRoomAgenda();
 } else {
 roomAgendaEditingIdx = -1;
 }
 }

 async function postAgendaItemAsTopic(item, idx) {
 if (!activeRoomCode || !item?.text) return;
 const topicText = `## 📌 Traktandum ${idx + 1}: ${item.text}`;
 const msgObj = {
 id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
 sessionId: roomSessionId,
 lang: AppState.sourceLang,
 sender: document.getElementById("roomSenderInput")?.value.trim() || "",
 pronouns: document.getElementById("roomPronounsInput")?.value.trim() || "",
 role: "interpreter",
 text: topicText,
 ts: Date.now()
 };
 const key = roomStorageKey(activeRoomCode);
 try {
 const msgs = JSON.parse(localStorage.getItem(key) || "[]");
 msgs.push(msgObj);
 localStorage.setItem(key, JSON.stringify(msgs.slice(-ROOM_MAX_MESSAGES)));
 saveLastRoomSessionMeta();
 } catch (_) {}
 if (isSupabaseConfigured()) {
 try {
 await supabaseInsertRoomMessage(activeRoomCode, msgObj);
 setRoomSyncStatus("online", "");
 } catch (err) {
 handleSupabaseSyncError(err, "Traktandum lokal gespeichert — wird später synchronisiert.");
 }
 }
 roomChannel?.postMessage({ type: "sync", sessionId: roomSessionId });
 toggleRoomAgendaPanel(false);
 renderRoomFeed({ force: true, scrollToBottom: true });
 showAppToast(`Traktandum ${idx + 1} als Thema in den Chat gesetzt ✓`);
 }

 function renderRoomAgenda() {
 const listEl = document.getElementById("roomAgendaList");
 const badge = document.getElementById("roomAgendaCountBadge");
 const topCount = document.getElementById("roomAgendaTopCount");
 if (!listEl || !activeRoomCode) return;
 const items = getRoomAgendaItems(activeRoomCode);
 const doneCount = items.filter((i) => i.done).length;
 const countText = items.length ? `${doneCount}/${items.length}` : "0";
 if (badge) badge.textContent = countText;
 if (topCount) {
 topCount.textContent = items.length ? String(items.length) : "0";
 topCount.classList.toggle("is-empty", items.length === 0);
 }
 listEl.innerHTML = "";
 if (!items.length) {
 listEl.innerHTML = `<span class="small" style="padding:2px 4px;">${escapeHtml(t("roomAgendaEmpty"))}</span>`;
 return;
 }
 items.forEach((item, idx) => {
 const row = document.createElement("div");
 row.className = "room-agenda-item" + (item.done ? " is-done" : "");

 if (roomAgendaEditingIdx === idx) {
 row.innerHTML =
 `<input type="text" class="room-agenda-edit-input" value="${escapeHtml(item.text)}" aria-label="Traktandenpunkt bearbeiten" />` +
 `<button type="button" class="room-agenda-mini-btn send-topic" data-ag-save="1" title="Speichern" aria-label="Speichern">✓</button>` +
 `<button type="button" class="room-agenda-mini-btn" data-ag-cancel="1" title="Abbrechen" aria-label="Abbrechen">✕</button>`;
 const edInp = row.querySelector(".room-agenda-edit-input");
 const commitEdit = () => {
 const nextVal = (edInp?.value || "").trim().slice(0, 500);
 if (nextVal) {
 const next = getRoomAgendaItems(activeRoomCode);
 if (next[idx]) {
 next[idx].text = nextVal;
 const targetId = next[idx].id;
 saveRoomAgendaItems(activeRoomCode, next);
 if (isSupabaseConfigured() && targetId) {
 supabaseUpdateRoomAgendaItem(activeRoomCode, targetId, { text: nextVal }).catch((err) => handleSupabaseSyncError(err));
 }
 }
 }
 roomAgendaEditingIdx = -1;
 renderRoomAgenda();
 };
 row.querySelector('[data-ag-save]')?.addEventListener("click", commitEdit);
 row.querySelector('[data-ag-cancel]')?.addEventListener("click", () => {
 roomAgendaEditingIdx = -1;
 renderRoomAgenda();
 });
 edInp?.addEventListener("keydown", (e) => {
 if (e.key === "Enter") { e.preventDefault(); commitEdit(); }
 else if (e.key === "Escape") { e.preventDefault(); roomAgendaEditingIdx = -1; renderRoomAgenda(); }
 });
 setTimeout(() => { edInp?.focus(); edInp?.select(); }, 20);
 listEl.appendChild(row);
 return;
 }

 row.innerHTML =
 `<input type="checkbox" ${item.done ? "checked" : ""} aria-label="Punkt erledigt" />` +
 `<span class="room-agenda-text">${idx + 1}. ${escapeHtml(item.text)}</span>` +
 `<div class="room-agenda-item-actions">` +
 `<button type="button" class="room-agenda-mini-btn send-topic" data-ag-topic="1" title="Als Thema in den Chat senden" aria-label="Als Thema in den Chat senden">↳</button>` +
 `<button type="button" class="room-agenda-mini-btn" data-ag-edit="1" title="Punkt bearbeiten" aria-label="Punkt bearbeiten">✎</button>` +
 `<button type="button" class="room-agenda-mini-btn" data-ag-del="1" title="Entfernen" aria-label="Punkt entfernen">✕</button>` +
 `</div>`;
 row.querySelector('input[type="checkbox"]')?.addEventListener("change", (e) => {
 const next = getRoomAgendaItems(activeRoomCode);
 if (next[idx]) {
 next[idx].done = !!e.target.checked;
 const targetId = next[idx].id;
 saveRoomAgendaItems(activeRoomCode, next);
 if (isSupabaseConfigured() && targetId) {
 supabaseUpdateRoomAgendaItem(activeRoomCode, targetId, { done: next[idx].done }).catch((err) => handleSupabaseSyncError(err));
 }
 }
 renderRoomAgenda();
 });
 row.querySelector('[data-ag-topic]')?.addEventListener("click", () => postAgendaItemAsTopic(item, idx));
 row.querySelector('[data-ag-edit]')?.addEventListener("click", () => {
 roomAgendaEditingIdx = idx;
 renderRoomAgenda();
 });
 row.querySelector('[data-ag-del]')?.addEventListener("click", () => {
 const current = getRoomAgendaItems(activeRoomCode);
 const removedId = current[idx]?.id;
 const next = current.filter((_, i) => i !== idx);
 roomAgendaEditingIdx = -1;
 saveRoomAgendaItems(activeRoomCode, next);
 renderRoomAgenda();
 if (isSupabaseConfigured() && removedId) {
 supabaseDeleteRoomAgendaItem(activeRoomCode, removedId).catch((err) => handleSupabaseSyncError(err));
 }
 });
 listEl.appendChild(row);
 });
 }

 function addRoomAgendaItem() {
 if (!activeRoomCode) return;
 const inp = document.getElementById("roomAgendaInput");
 const val = (inp?.value || "").trim().slice(0, 500);
 if (!val) return;
 inp.value = "";
 const items = getRoomAgendaItems(activeRoomCode);
 const newItem = { id: "ag_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), text: val, done: false };
 items.push(newItem);
 saveRoomAgendaItems(activeRoomCode, items);
 renderRoomAgenda();
 toggleRoomAgendaPanel(true);
 if (isSupabaseConfigured()) {
 supabaseInsertRoomAgendaItem(activeRoomCode, newItem, items.length - 1).catch((err) => handleSupabaseSyncError(err));
 }
 }

 // --- V14.24: TEXT-FORMATIERUNG (1A), LISTEN-AUTOMATIK, LIVE-VORSCHAU, TABELLEN-BAUKASTEN & SAUBERE ÜBERSETZUNG ---
 function hasRoomRichFormatting(rawText) {
 const s = String(rawText || "");
 return /(^|\n)\s*(#{1,2}\s+|[-•*]\s+|\d+\.\s+|\|[^\n]+\|)/.test(s) ||
 /\*\*[^*\n]+\*\*/.test(s) ||
 /__[^_\n]+__/.test(s);
 }

 function updateRoomPreviewBox(textareaId, boxId, bodyId) {
 const ta = document.getElementById(textareaId);
 const box = document.getElementById(boxId);
 const body = document.getElementById(bodyId);
 if (!ta || !box || !body) return;
 const txt = ta.value || "";
 const show = txt.trim().length > 0 && hasRoomRichFormatting(txt);
 box.classList.toggle("hidden", !show);
 if (show) {
 body.innerHTML = formatRoomRichTextHtml(txt);
 } else {
 body.innerHTML = "";
 }
 }

 function updateRoomComposerPreview() {
 updateRoomPreviewBox("roomMsgInput", "roomComposerPreview", "roomComposerPreviewBody");
 }

 function updateRoomEditPreview() {
 updateRoomPreviewBox("roomEditMsgTextarea", "roomEditPreview", "roomEditPreviewBody");
 }

 function handleSmartListEnter(textarea, ev) {
 if (!textarea) return false;
 const start = textarea.selectionStart ?? textarea.value.length;
 const end = textarea.selectionEnd ?? textarea.value.length;
 if (start !== end) return false;
 const val = textarea.value;
 const lineStart = val.lastIndexOf("\n", start - 1) + 1;
 const beforeCursor = val.slice(lineStart, start);

 // Leere Listen-Zeile ("- " oder "2. ") -> Liste sauber beenden
 const emptyUl = beforeCursor.match(/^(\s*)[-•*]\s*$/);
 if (emptyUl) {
 ev.preventDefault();
 textarea.value = val.slice(0, lineStart) + val.slice(end);
 textarea.setSelectionRange(lineStart, lineStart);
 textarea.dispatchEvent(new Event("input"));
 return true;
 }
 const emptyOl = beforeCursor.match(/^(\s*)(\d+)\.\s*$/);
 if (emptyOl) {
 ev.preventDefault();
 textarea.value = val.slice(0, lineStart) + val.slice(end);
 textarea.setSelectionRange(lineStart, lineStart);
 textarea.dispatchEvent(new Event("input"));
 return true;
 }

 // Befüllte Aufzählung -> automatisch nächster Punkt
 const ulMatch = beforeCursor.match(/^(\s*)([-•*])\s+(.+)$/);
 if (ulMatch) {
 ev.preventDefault();
 const ins = "\n" + ulMatch[1] + "- ";
 textarea.value = val.slice(0, start) + ins + val.slice(end);
 const pos = start + ins.length;
 textarea.setSelectionRange(pos, pos);
 textarea.dispatchEvent(new Event("input"));
 return true;
 }

 // Befüllte Nummerierung -> automatisch hochzählen (1. -> 2. -> 3.)
 const olMatch = beforeCursor.match(/^(\s*)(\d+)\.\s+(.+)$/);
 if (olMatch) {
 ev.preventDefault();
 const nextNum = parseInt(olMatch[2], 10) + 1;
 const ins = `\n${olMatch[1]}${nextNum}. `;
 textarea.value = val.slice(0, start) + ins + val.slice(end);
 const pos = start + ins.length;
 textarea.setSelectionRange(pos, pos);
 textarea.dispatchEvent(new Event("input"));
 return true;
 }
 return false;
 }

 // --- TABELLEN-BAUKASTEN (EINFACHES RASTER STATT ROHEN | STRICHEN) ---
 let roomTbTargetTextarea = null;
 let roomTbCols = 2;
 let roomTbRows = 2;
 let roomTbHeaders = ["Spalte 1", "Spalte 2"];
 let roomTbBody = [["", ""], ["", ""]];

 function syncRoomTbDataFromInputs() {
 const tbl = document.getElementById("roomTbGridTable");
 if (!tbl) return;
 const headInputs = tbl.querySelectorAll("thead input");
 headInputs.forEach((inp, c) => { roomTbHeaders[c] = inp.value; });
 const bodyRows = tbl.querySelectorAll("tbody tr");
 bodyRows.forEach((tr, r) => {
 if (!roomTbBody[r]) roomTbBody[r] = [];
 tr.querySelectorAll("input").forEach((inp, c) => { roomTbBody[r][c] = inp.value; });
 });
 }

 function renderRoomTableBuilderGrid() {
 const tbl = document.getElementById("roomTbGridTable");
 const colBadge = document.getElementById("roomTbColCount");
 const rowBadge = document.getElementById("roomTbRowCount");
 if (!tbl) return;
 if (colBadge) colBadge.textContent = String(roomTbCols);
 if (rowBadge) rowBadge.textContent = String(roomTbRows);

 const ths = [];
 for (let c = 0; c < roomTbCols; c++) {
 const val = roomTbHeaders[c] ?? `Spalte ${c + 1}`;
 ths.push(`<th><input type="text" value="${escapeHtml(val)}" placeholder="Spalte ${c + 1}" aria-label="Spaltentitel ${c + 1}" /></th>`);
 }
 const trs = [];
 for (let r = 0; r < roomTbRows; r++) {
 const tds = [];
 for (let c = 0; c < roomTbCols; c++) {
 const val = (roomTbBody[r] && roomTbBody[r][c]) || "";
 tds.push(`<td><input type="text" value="${escapeHtml(val)}" placeholder="Eintrag" aria-label="Zeile ${r + 1} Spalte ${c + 1}" /></td>`);
 }
 trs.push(`<tr>${tds.join("")}</tr>`);
 }
 tbl.innerHTML = `<thead><tr>${ths.join("")}</tr></thead><tbody>${trs.join("")}</tbody>`;
 }

 function openRoomTableBuilder(textarea) {
 roomTbTargetTextarea = textarea || document.getElementById("roomMsgInput");
 roomTbCols = 2;
 roomTbRows = 2;
 roomTbHeaders = ["Spalte 1", "Spalte 2"];
 roomTbBody = [["", ""], ["", ""]];
 renderRoomTableBuilderGrid();
 document.getElementById("roomTableBuilderModal")?.classList.remove("hidden");
 setTimeout(() => {
 const firstInp = document.querySelector("#roomTbGridTable thead input");
 firstInp?.focus();
 firstInp?.select();
 }, 30);
 }

 function closeRoomTableBuilder() {
 document.getElementById("roomTableBuilderModal")?.classList.add("hidden");
 roomTbTargetTextarea?.focus();
 }

 function resizeRoomTableBuilder(dRows, dCols) {
 syncRoomTbDataFromInputs();
 const nextCols = Math.min(5, Math.max(2, roomTbCols + dCols));
 const nextRows = Math.min(8, Math.max(1, roomTbRows + dRows));
 roomTbCols = nextCols;
 roomTbRows = nextRows;
 while (roomTbHeaders.length < roomTbCols) roomTbHeaders.push(`Spalte ${roomTbHeaders.length + 1}`);
 roomTbHeaders = roomTbHeaders.slice(0, roomTbCols);
 while (roomTbBody.length < roomTbRows) roomTbBody.push(Array(roomTbCols).fill(""));
 roomTbBody = roomTbBody.slice(0, roomTbRows).map((row) => {
 const copy = row.slice(0, roomTbCols);
 while (copy.length < roomTbCols) copy.push("");
 return copy;
 });
 renderRoomTableBuilderGrid();
 }

 function insertRoomTableFromBuilder() {
 syncRoomTbDataFromInputs();
 const cleanCell = (s, fallback) => {
 const v = String(s || "").replace(/\|/g, "/").replace(/\r?\n/g, " ").trim();
 return v || fallback;
 };
 const headLine = "| " + roomTbHeaders.slice(0, roomTbCols).map((h, i) => cleanCell(h, `Spalte ${i + 1}`)).join(" | ") + " |";
 const sepLine = "| " + Array(roomTbCols).fill("---").join(" | ") + " |";
 const bodyLines = roomTbBody.slice(0, roomTbRows).map((row) =>
 "| " + row.slice(0, roomTbCols).map((c) => cleanCell(c, "–")).join(" | ") + " |"
 );
 const mdTable = [headLine, sepLine, ...bodyLines].join("\n");
 const ta = roomTbTargetTextarea || document.getElementById("roomMsgInput");
 if (ta) {
 const start = ta.selectionStart ?? ta.value.length;
 const end = ta.selectionEnd ?? ta.value.length;
 const val = ta.value;
 const prefix = start > 0 && val[start - 1] !== "\n" ? "\n" : "";
 const suffix = end < val.length && val[end] !== "\n" ? "\n" : "\n";
 const insert = prefix + mdTable + suffix;
 ta.value = val.slice(0, start) + insert + val.slice(end);
 const pos = start + insert.length;
 document.getElementById("roomTableBuilderModal")?.classList.add("hidden");
 ta.focus();
 try { ta.setSelectionRange(pos, pos); } catch (_) {}
 ta.dispatchEvent(new Event("input"));
 } else {
 closeRoomTableBuilder();
 }
 }

 function applyRoomTextFormat(textarea, fmt) {
 if (!textarea) return;
 if (fmt === "table") {
 openRoomTableBuilder(textarea);
 return;
 }
 const start = textarea.selectionStart ?? textarea.value.length;
 const end = textarea.selectionEnd ?? textarea.value.length;
 const val = textarea.value;
 const sel = val.slice(start, end);

 // Inline-Formate: Fett & Unterstrichen (sauberes Ein-/Ausschalten + Platzhalter markieren)
 if (fmt === "bold" || fmt === "underline") {
 const marker = fmt === "bold" ? "**" : "__";
 const mLen = marker.length;

 // Fall 1: Marker sitzen direkt außerhalb der Auswahl -> sauber entfernen
 if (sel && start >= mLen && val.slice(start - mLen, start) === marker && val.slice(end, end + mLen) === marker) {
 textarea.value = val.slice(0, start - mLen) + sel + val.slice(end + mLen);
 textarea.focus();
 try { textarea.setSelectionRange(start - mLen, end - mLen); } catch (_) {}
 textarea.dispatchEvent(new Event("input"));
 return;
 }
 // Fall 2: Marker sitzen innerhalb der Auswahl -> sauber entfernen
 if (sel && sel.length >= mLen * 2 && sel.startsWith(marker) && sel.endsWith(marker)) {
 const inner = sel.slice(mLen, sel.length - mLen);
 textarea.value = val.slice(0, start) + inner + val.slice(end);
 textarea.focus();
 try { textarea.setSelectionRange(start, start + inner.length); } catch (_) {}
 textarea.dispatchEvent(new Event("input"));
 return;
 }
 // Fall 3: Auswahl einrahmen oder Platzhalter "Text" einfügen & direkt markieren
 const innerText = sel || "Text";
 const wrapped = marker + innerText + marker;
 textarea.value = val.slice(0, start) + wrapped + val.slice(end);
 textarea.focus();
 try { textarea.setSelectionRange(start + mLen, start + mLen + innerText.length); } catch (_) {}
 textarea.dispatchEvent(new Event("input"));
 return;
 }

 // Zeilen-Formate: T1, T2, • Liste, 1. Liste -> wirken immer auf volle Zeilen (zerreißen nie Sätze!)
 const lineStart = val.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
 const lineEndIdx = val.indexOf("\n", end);
 const lineEnd = lineEndIdx === -1 ? val.length : lineEndIdx;
 const block = val.slice(lineStart, lineEnd);
 const lines = block.split("\n");

 const stripAnyBlockPrefix = (ln) => ln.replace(/^(\s*)(#{1,2}\s+|[-•*]\s+|\d+\.\s+)/, "$1");
 const allHave = (re) => lines.every((ln) => re.test(ln));

 let nextLines;
 if (fmt === "h1") {
 nextLines = allHave(/^\s*#\s+/)
 ? lines.map((ln) => ln.replace(/^(\s*)#\s+/, "$1"))
 : lines.map((ln) => stripAnyBlockPrefix(ln).replace(/^(\s*)/, "$1# "));
 } else if (fmt === "h2") {
 nextLines = allHave(/^\s*##\s+/)
 ? lines.map((ln) => ln.replace(/^(\s*)##\s+/, "$1"))
 : lines.map((ln) => stripAnyBlockPrefix(ln).replace(/^(\s*)/, "$1## "));
 } else if (fmt === "ul") {
 nextLines = allHave(/^\s*[-•*]\s+/)
 ? lines.map((ln) => ln.replace(/^(\s*)[-•*]\s+/, "$1"))
 : lines.map((ln) => stripAnyBlockPrefix(ln).replace(/^(\s*)/, "$1- "));
 } else if (fmt === "ol") {
 nextLines = allHave(/^\s*\d+\.\s+/)
 ? lines.map((ln) => ln.replace(/^(\s*)\d+\.\s+/, "$1"))
 : lines.map((ln, idx) => stripAnyBlockPrefix(ln).replace(/^(\s*)/, `$1${idx + 1}. `));
 } else {
 return;
 }

 const replacement = nextLines.join("\n");
 textarea.value = val.slice(0, lineStart) + replacement + val.slice(lineEnd);
 textarea.focus();
 const newEnd = lineStart + replacement.length;
 try {
 if (lines.length === 1 && !sel) {
 textarea.setSelectionRange(newEnd, newEnd);
 } else {
 textarea.setSelectionRange(lineStart, newEnd);
 }
 } catch (_) {}
 textarea.dispatchEvent(new Event("input"));
 }

 function formatInlineRichText(escapedLine) {
 return escapedLine
 .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
 .replace(/__(.+?)__/g, "<u>$1</u>");
 }

 function isRoomTableCandidateLine(line) {
 const t = String(line || "").trim();
 if (!t.includes("|")) return false;
 const pipeCount = (t.match(/\|/g) || []).length;
 return (t.startsWith("|") && pipeCount >= 2) || pipeCount >= 2;
 }

 function isRoomTableSepLine(line) {
 const t = String(line || "").trim();
 return /^\|?[\s:\-|]+\|?$/.test(t) && t.includes("-") && t.includes("|");
 }

 function splitRoomTableCells(line) {
 let t = String(line || "").trim();
 if (t.startsWith("|")) t = t.slice(1);
 if (t.endsWith("|")) t = t.slice(0, -1);
 return t.split("|").map((c) => c.trim());
 }

 function formatRoomRichTextHtml(rawText) {
 const lines = String(rawText || "").split(/\r?\n/);
 const out = [];
 let i = 0;

 while (i < lines.length) {
 const line = lines[i];
 const trim = line.trim();

 // Fehlertolerante Tabellen-Erkennung (auch bei fehlendem Schluss-Strich |)
 const nextLine = i + 1 < lines.length ? lines[i + 1] : "";
 if (isRoomTableCandidateLine(trim) && (trim.startsWith("|") || isRoomTableSepLine(nextLine))) {
 const tblLines = [];
 while (i < lines.length && isRoomTableCandidateLine(lines[i])) {
 tblLines.push(lines[i].trim());
 i++;
 }
 const rows = tblLines
 .filter((rl) => !isRoomTableSepLine(rl))
 .map((rl) => splitRoomTableCells(rl).map((c) => formatInlineRichText(escapeHtml(c))));
 if (rows.length) {
 const maxCols = rows.reduce((mx, r) => Math.max(mx, r.length), 1);
 const normRow = (r) => {
 const copy = r.slice();
 while (copy.length < maxCols) copy.push("");
 return copy;
 };
 const headRow = normRow(rows[0]);
 const bodyRows = rows.slice(1).map(normRow);
 const thead = `<thead><tr>${headRow.map((c) => `<th>${c}</th>`).join("")}</tr></thead>`;
 const tbody = bodyRows.length
 ? `<tbody>${bodyRows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`
 : "";
 out.push(`<div class="room-rich-table-wrap"><table class="room-rich-table">${thead}${tbody}</table></div>`);
 }
 continue;
 }

 if (/^[-•*]\s+/.test(trim)) {
 const items = [];
 while (i < lines.length && /^[-•*]\s+/.test(lines[i].trim())) {
 items.push(`<li>${formatInlineRichText(escapeHtml(lines[i].trim().replace(/^[-•*]\s+/, "")))}</li>`);
 i++;
 }
 out.push(`<ul class="room-rich-list">${items.join("")}</ul>`);
 continue;
 }

 if (/^\d+\.\s+/.test(trim)) {
 const items = [];
 while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
 items.push(`<li>${formatInlineRichText(escapeHtml(lines[i].trim().replace(/^\d+\.\s+/, "")))}</li>`);
 i++;
 }
 out.push(`<ol class="room-rich-list">${items.join("")}</ol>`);
 continue;
 }

 if (trim.startsWith("## ")) {
 out.push(`<div class="room-rich-h2">${formatInlineRichText(escapeHtml(trim.slice(3)))}</div>`);
 i++;
 continue;
 }

 if (trim.startsWith("# ")) {
 out.push(`<div class="room-rich-h1">${formatInlineRichText(escapeHtml(trim.slice(2)))}</div>`);
 i++;
 continue;
 }

 if (trim === "") {
 out.push("<br>");
 } else {
 out.push(`<div>${formatInlineRichText(escapeHtml(line))}</div>`);
 }
 i++;
 }

 return out.join("");
 }

 // Sauberer Klartext für Vorlesen (ohne **, __, #, | --- |)
 function stripRoomFormattingForSpeech(rawText) {
 return String(rawText || "")
 .split(/\r?\n/)
 .filter((ln) => !isRoomTableSepLine(ln))
 .map((ln) => {
 let s = ln.trim();
 if (isRoomTableCandidateLine(s)) {
 s = splitRoomTableCells(s).filter((c) => c && c !== "–" && c !== "-").join(", ");
 }
 return s
 .replace(/^#{1,2}\s+/, "")
 .replace(/^[-•*]\s+/, "")
 .replace(/\*\*(.+?)\*\*/g, "$1")
 .replace(/__(.+?)__/g, "$1");
 })
 .filter(Boolean)
 .join(". ");
 }

 function getRoomRichCacheKey(rawText, srcLang, tgtLang) {
 const s = String(rawText || "");
 const isRich = hasRoomRichFormatting(s) || s.includes("\n");
 return isRich ? `rich|${srcLang}|${tgtLang}|${s}` : `${srcLang}|${tgtLang}|${s}`;
 }

 async function translateInlineRichSegment(text, srcLang, tgtLang) {
 const clean = String(text || "").trim();
 if (!clean || clean === "–" || clean === "-") return clean;
 if (!/\*\*[^*]+\*\*|__[^_]+__/.test(clean)) {
 const res = await translateRoomMessageCached(clean, srcLang, tgtLang);
 return res || clean;
 }
 // Inline-Segmente mit Fett/Unterstrichen stückweise übersetzen, damit Marker erhalten bleiben
 const tokens = [];
 const re = /(\*{2}[^*]+\*{2}|__[^_]+__)/g;
 let lastIdx = 0;
 let m;
 while ((m = re.exec(clean)) !== null) {
 if (m.index > lastIdx) tokens.push({ type: "plain", text: clean.slice(lastIdx, m.index) });
 const raw = m[0];
 const marker = raw.startsWith("**") ? "**" : "__";
 tokens.push({ type: "marked", marker, text: raw.slice(2, -2) });
 lastIdx = m.index + raw.length;
 }
 if (lastIdx < clean.length) tokens.push({ type: "plain", text: clean.slice(lastIdx) });

 const parts = [];
 for (let i = 0; i < tokens.length; i++) {
 const tk = tokens[i];
 const lead = tk.text.match(/^\s*/)?.[0] || "";
 const trail = tk.text.match(/\s*$/)?.[0] || "";
 const core = tk.text.trim();
 if (!core) {
 parts.push(tk.text);
 continue;
 }
 const tr = (await translateRoomMessageCached(core, srcLang, tgtLang)) || core;
 if (tk.type === "marked") {
 parts.push(`${lead}${tk.marker}${tr}${tk.marker}${trail}`);
 } else {
 parts.push(`${lead}${tr}${trail}`);
 }
 }
 return parts.join("");
 }

 async function translateRoomRichTextCached(rawText, srcLang, tgtLang) {
 const s = String(rawText || "");
 if (!s.trim() || srcLang === tgtLang) return s;
 const cacheKey = getRoomRichCacheKey(s, srcLang, tgtLang);
 if (roomTranslationCache.has(cacheKey)) return roomTranslationCache.get(cacheKey);
 if (!hasRoomRichFormatting(s) && !s.includes("\n")) {
 return translateRoomMessageCached(s, srcLang, tgtLang);
 }
 const sharedRich = getSharedCachedRoomTranslation(s, srcLang, tgtLang, "r");
 if (sharedRich) {
 roomTranslationCache.set(cacheKey, sharedRich);
 roomSharedCacheHits++;
 return sharedRich;
 }
 if (roomTranslationInFlight.has(cacheKey)) return roomTranslationInFlight.get(cacheKey);

 const promise = (async () => {
 const lines = s.split(/\r?\n/);
 const outLines = [];
 for (let i = 0; i < lines.length; i++) {
 const line = lines[i];
 const trim = line.trim();
 if (!trim) {
 outLines.push("");
 continue;
 }
 if (isRoomTableSepLine(trim)) {
 outLines.push(trim);
 continue;
 }
 if (isRoomTableCandidateLine(trim) && (trim.startsWith("|") || (i + 1 < lines.length && isRoomTableSepLine(lines[i + 1])))) {
 const cells = splitRoomTableCells(trim);
 const trCells = [];
 for (let c = 0; c < cells.length; c++) {
 trCells.push(await translateInlineRichSegment(cells[c], srcLang, tgtLang));
 }
 outLines.push("| " + trCells.join(" | ") + " |");
 continue;
 }
 const h2 = trim.match(/^##\s+(.+)$/);
 if (h2) {
 outLines.push("## " + await translateInlineRichSegment(h2[1], srcLang, tgtLang));
 continue;
 }
 const h1 = trim.match(/^#\s+(.+)$/);
 if (h1) {
 outLines.push("# " + await translateInlineRichSegment(h1[1], srcLang, tgtLang));
 continue;
 }
 const ul = trim.match(/^[-•*]\s+(.+)$/);
 if (ul) {
 outLines.push("- " + await translateInlineRichSegment(ul[1], srcLang, tgtLang));
 continue;
 }
 const ol = trim.match(/^(\d+\.)\s+(.+)$/);
 if (ol) {
 outLines.push(ol[1] + " " + await translateInlineRichSegment(ol[2], srcLang, tgtLang));
 continue;
 }
 outLines.push(await translateInlineRichSegment(trim, srcLang, tgtLang));
 }
 const joined = outLines.join("\n");
 if (joined) {
 roomTranslationCache.set(cacheKey, joined);
 storeSharedCachedRoomTranslation(s, srcLang, tgtLang, joined, "r");
 }
 return joined;
 })()
 .catch(() => "")
 .finally(() => {
 roomTranslationInFlight.delete(cacheKey);
 });

 roomTranslationInFlight.set(cacheKey, promise);
 return promise;
 }


 // --- V14.21: BEITRAG NACHBEARBEITEN (WÄHREND / NACH DEM MEETING) ---
 let editingRoomMsgId = null;

 function openRoomEditMsgModal(msgId) {
 if (!activeRoomCode || !msgId) return;
 let msgs = [];
 try { msgs = JSON.parse(localStorage.getItem(roomStorageKey(activeRoomCode)) || "[]"); } catch (_) {}
 const target = msgs.find((m) => m.id === msgId);
 if (!target) return;
 if (!canEditRoomMessage(target)) {
 showAppToast("Fremde Wortmeldungen können nicht bearbeitet werden.");
 return;
 }
 editingRoomMsgId = msgId;
 const ta = document.getElementById("roomEditMsgTextarea");
 const roleSel = document.getElementById("roomEditMsgRoleSelect");
 if (ta) ta.value = target.text || "";
 if (roleSel) roleSel.value = target.role === "interpreter" ? "interpreter" : "participant";
 updateRoomEditPreview();
 document.getElementById("roomEditMsgModal")?.classList.remove("hidden");
 ta?.focus();
 }

 function closeRoomEditMsgModal() {
 editingRoomMsgId = null;
 document.getElementById("roomEditMsgModal")?.classList.add("hidden");
 }

 async function saveEditedRoomMessage() {
 if (!activeRoomCode || !editingRoomMsgId) return;
 const ta = document.getElementById("roomEditMsgTextarea");
 const roleSel = document.getElementById("roomEditMsgRoleSelect");
 const newText = (ta?.value || "").trim().slice(0, 6000);
 if (!newText) return;
 const targetId = editingRoomMsgId;
 const nextRole = roleSel?.value === "interpreter" ? "interpreter" : "participant";
 const key = roomStorageKey(activeRoomCode);
 let msgs = [];
 try { msgs = JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) {}
 const idx = msgs.findIndex((m) => m.id === targetId);
 if (idx >= 0) {
 if (!canEditRoomMessage(msgs[idx])) {
 closeRoomEditMsgModal();
 return;
 }
 msgs[idx].text = newText;
 msgs[idx].role = nextRole;
 msgs[idx].editedAt = Date.now();
 try { localStorage.setItem(key, JSON.stringify(msgs)); } catch (_) {}
 roomChannel?.postMessage({ type: "edit", sessionId: roomSessionId });
 renderRoomFeed({ force: true, skipRemote: true });
 if (isSupabaseConfigured()) {
 try {
 await supabaseUpdateRoomMessage(activeRoomCode, targetId, newText, nextRole);
 setRoomSyncStatus("online", "");
 showAppToast(t("toastMsgUpdated"));
 } catch (err) {
 handleSupabaseSyncError(err, "Änderung lokal gespeichert — Online-Update fehlgeschlagen.");
 }
 } else {
 showAppToast(t("toastMsgUpdated"));
 }
 }
 closeRoomEditMsgModal();
 }

 // --- V14.30: PROTOKOLL-STUDIO VORLAGEN & LOKALE PRESETS (OHNE ALTE PROTOKOLLARTEN) ---
 const ROOM_TPL_PRESETS_KEY = "merhablah_protocol_presets_v1";
 function roomTemplateStorageKey(code) { return "merhablah_room_tpl_" + (code || "default"); }

 function getDefaultRoomTemplate() {
 return {
 title: "",
 org: "",
 datePlace: new Date().toLocaleDateString(),
 moderation: "",
 writer: settings.userName || "",
 attendees: "",
 factWhen: "",
 factWhere: "",
 factCost: "",
 factNote: "",
 decisions: "",
 footer: "",
 colorPreset: "orange",
 layoutMode: "A",
 modTldr: true,
 modPictoTension: true,
 colTime: true,
 colRole: true,
 colSender: true,
 colLang: true,
 includeAgenda: true
 };
 }

 function getRoomTemplateForActive() {
 const def = getDefaultRoomTemplate();
 try {
 const saved = JSON.parse(localStorage.getItem(roomTemplateStorageKey(activeRoomCode)) || "null");
 return saved ? { ...def, ...saved } : def;
 } catch (_) { return def; }
 }

 function saveRoomTemplateDirect(tpl) {
 try { localStorage.setItem(roomTemplateStorageKey(activeRoomCode), JSON.stringify(tpl)); } catch (_) {}
 return tpl;
 }

 function writeRoomTemplateToUI(tpl) {
 const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ""; };
 const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v !== false; };
 setVal("roomTplTitleInput", tpl.title);
 setVal("roomTplOrgInput", tpl.org);
 setVal("roomTplDatePlaceInput", tpl.datePlace);
 setVal("roomTplModInput", tpl.moderation);
 setVal("roomTplWriterInput", tpl.writer);
 setVal("roomTplAttendeesInput", tpl.attendees);
 setVal("roomTplFactWhen", tpl.factWhen);
 setVal("roomTplFactWhere", tpl.factWhere);
 setVal("roomTplFactCost", tpl.factCost);
 setVal("roomTplFactNote", tpl.factNote);
 setVal("roomTplDecisionsInput", tpl.decisions);
 setVal("roomTplFooterInput", tpl.footer);
 setChk("protoModTldrToggle", tpl.modTldr);
 setChk("protoModPictoToggle", tpl.modPictoTension);
 setChk("roomTplColTime", tpl.colTime);
 setChk("roomTplColRole", tpl.colRole);
 setChk("roomTplColSender", tpl.colSender);
 setChk("roomTplColLang", tpl.colLang);
 setChk("roomTplIncludeAgenda", tpl.includeAgenda);
 }

 function readRoomTemplateFromUI() {
 const cur = getRoomTemplateForActive();
 const getVal = (id) => (document.getElementById(id)?.value || "").trim();
 const getChk = (id) => !!document.getElementById(id)?.checked;
 return {
 ...cur,
 title: getVal("roomTplTitleInput"),
 org: getVal("roomTplOrgInput"),
 datePlace: getVal("roomTplDatePlaceInput"),
 moderation: getVal("roomTplModInput"),
 writer: getVal("roomTplWriterInput"),
 attendees: getVal("roomTplAttendeesInput"),
 factWhen: getVal("roomTplFactWhen"),
 factWhere: getVal("roomTplFactWhere"),
 factCost: getVal("roomTplFactCost"),
 factNote: getVal("roomTplFactNote"),
 decisions: document.getElementById("roomTplDecisionsInput")?.value || "",
 footer: getVal("roomTplFooterInput"),
 modTldr: getChk("protoModTldrToggle"),
 modPictoTension: getChk("protoModPictoToggle"),
 colTime: getChk("roomTplColTime"),
 colRole: getChk("roomTplColRole"),
 colSender: getChk("roomTplColSender"),
 colLang: getChk("roomTplColLang"),
 includeAgenda: getChk("roomTplIncludeAgenda")
 };
 }

 function saveRoomTemplateFromUI() {
 return saveRoomTemplateDirect(readRoomTemplateFromUI());
 }

 function getRoomTemplatePresets() {
 try {
 const obj = JSON.parse(localStorage.getItem(ROOM_TPL_PRESETS_KEY) || "{}");
 return (obj && typeof obj === "object") ? obj : {};
 } catch (_) { return {}; }
 }

 function renderRoomTemplatePresetSelect(selectedName = "") {
 const sel = document.getElementById("roomTplPresetSelect");
 if (!sel) return;
 const presets = getRoomTemplatePresets();
 sel.innerHTML = `<option value="">${escapeHtml(t("protoCurrentSession"))}</option>`;
 Object.keys(presets).sort().forEach((name) => {
 const opt = document.createElement("option");
 opt.value = name;
 opt.textContent = name;
 if (name === selectedName) opt.selected = true;
 sel.appendChild(opt);
 });
 }

 function openRoomTemplateModal() {
 openProtocolStudio("content");
 }

 function closeRoomTemplateModal() {
 closeRoomExportModal();
 }

 function resetRoomTemplateToDefault() {
 const def = getDefaultRoomTemplate();
 writeRoomTemplateToUI(def);
 saveRoomTemplateDirect(def);
 updateProtoStudioDesignUI(def);
 showAppToast(t("toastTplReset"));
 }

 function fillRoomTemplateAttendees() {
 const names = new Set();
 for (const [, val] of roomPresenceMap.entries()) {
 if (val && typeof val === "object" && val.name) {
 names.add(val.pronouns ? `${val.name} (${val.pronouns})` : val.name);
 }
 }
 if (activeRoomCode) {
 try {
 const msgs = JSON.parse(localStorage.getItem(roomStorageKey(activeRoomCode)) || "[]");
 msgs.forEach((m) => {
 if (m.sender) names.add(m.pronouns ? `${m.sender} (${m.pronouns})` : m.sender);
 });
 } catch (_) {}
 }
 const inp = document.getElementById("roomTplAttendeesInput");
 if (inp) inp.value = Array.from(names).join(", ");
 showAppToast(names.size ? `${names.size} Person(en) übernommen ✓` : "Noch keine Namen im Raum vorhanden.");
 }

 function saveCurrentRoomTemplateAsPreset() {
 const name = prompt("Name für dieses Vorlagen-Preset (z. B. Quartiertreff, Elternabend):");
 if (!name || !name.trim()) return;
 const clean = name.trim().slice(0, 48);
 const tpl = saveRoomTemplateFromUI();
 const presets = getRoomTemplatePresets();
 presets[clean] = tpl;
 try { localStorage.setItem(ROOM_TPL_PRESETS_KEY, JSON.stringify(presets)); } catch (_) {}
 renderRoomTemplatePresetSelect(clean);
 showAppToast(`Preset „${clean}“ gespeichert ✓`);
 }

 function loadRoomTemplatePresetByName(name) {
 if (!name) {
 const cur = getRoomTemplateForActive();
 writeRoomTemplateToUI(cur);
 updateProtoStudioDesignUI(cur);
 return;
 }
 const presets = getRoomTemplatePresets();
 if (presets[name]) {
 const merged = { ...getDefaultRoomTemplate(), ...presets[name] };
 writeRoomTemplateToUI(merged);
 saveRoomTemplateDirect(merged);
 updateProtoStudioDesignUI(merged);
 showAppToast(`Preset „${name}“ geladen.`);
 }
 }

 function deleteSelectedRoomTemplatePreset() {
 const sel = document.getElementById("roomTplPresetSelect");
 const name = sel?.value || "";
 if (!name) { showAppToast("Bitte zuerst ein gespeichertes Preset auswählen."); return; }
 const presets = getRoomTemplatePresets();
 delete presets[name];
 try { localStorage.setItem(ROOM_TPL_PRESETS_KEY, JSON.stringify(presets)); } catch (_) {}
 renderRoomTemplatePresetSelect("");
 showAppToast(`Preset „${name}“ gelöscht.`);
 }

 function exportRoomTemplateJson() {
 const tpl = saveRoomTemplateFromUI();
 const safeTitle = (tpl.title || "Vorlage").replace(/[^A-Za-z0-9_-]+/g, "_").slice(0, 32);
 downloadTextFile(`MerhaBlah_Vorlage_${safeTitle}.json`, JSON.stringify({ merhablahProtocolTemplate: 2, template: tpl }, null, 2), "application/json;charset=utf-8");
 showAppToast("Vorlage heruntergeladen ✓");
 }

 function importRoomTemplateJson(ev) {
 const file = ev.target?.files?.[0];
 if (!file) return;
 const reader = new FileReader();
 reader.onload = () => {
 try {
 const parsed = JSON.parse(String(reader.result || "{}"));
 const tpl = parsed.template || parsed;
 if (!tpl || typeof tpl !== "object") throw new Error("Ungültige Datei");
 const merged = { ...getDefaultRoomTemplate(), ...tpl };
 writeRoomTemplateToUI(merged);
 saveRoomTemplateDirect(merged);
 updateProtoStudioDesignUI(merged);
 showAppToast("Vorlage geladen ✓");
 } catch (_) {
 showAppToast("Datei konnte nicht als Protokollvorlage gelesen werden.");
 }
 ev.target.value = "";
 };
 reader.readAsText(file);
 }


