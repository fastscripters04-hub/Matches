(function () {
'use strict';
if (window.shaka && window.shaka.polyfill) { try { window.shaka.polyfill.installAll(); } catch (_) {} }

const A = window.Atlas || {};
const esc = A.esc, safeUrl = A.safeUrl, mark = A.mark, BRANDS = A.BRANDS, readLS = A.readLS, toast = A.toast || (() => {});
const slugForMatch = A.slugForMatch, buildUrlWithMatch = A.buildUrlWithMatch, clearMatchParam = A.clearMatchParam;

let cur = null, curStream = -1, hlsPlayer = null, shakaPlayer = null, failed = new Set(), failCount = 0, playerTrigger = null;
let fsLocked = false, fsGuardUntil = 0, fsTimer = null;
let skMatch = null, skDetailTimer = null;
const V = document.getElementById('video');
const P = document.getElementById('player');
const stage = document.getElementById('pStage');

function cleanupPlayers() {
  if (hlsPlayer) { try { hlsPlayer.stopLoad(); } catch (_) {} try { hlsPlayer.detachMedia(); } catch (_) {} try { hlsPlayer.destroy(); } catch (_) {} hlsPlayer = null; }
  if (shakaPlayer) { try { shakaPlayer.unload(); } catch (_) {} try { shakaPlayer.detach(); } catch (_) {} try { shakaPlayer.destroy(); } catch (_) {} shakaPlayer = null; }
  try { V.pause(); } catch (_) {}
  try { V.src = ''; } catch (_) {}
  V.removeAttribute('src');
  try { V.load(); } catch (_) {}
}
function hideBuffer() { document.getElementById('pBuffer').classList.add('hidden'); }
function showBuffer() { document.getElementById('pBuffer').classList.remove('hidden'); }
function panel(show, icon, msg, sub) {
  const p = document.getElementById('pPanel');
  p.classList.toggle('hidden', !show);
  document.getElementById('pPanelIcon').textContent = icon;
  document.getElementById('pPanelMsg').textContent = msg;
  document.getElementById('pPanelSub').textContent = sub || '';
}

function openPlayer(m, trigger, preferredBrand) {
  cur = m;
  cur._preferredBrand = preferredBrand && preferredBrand !== 'all' ? preferredBrand : null;
  failed.clear(); failCount = 0;
  playerTrigger = trigger || document.activeElement;
  P.classList.remove('hidden');
  document.body.classList.add('player-open');
  const slug = slugForMatch(m, cur._preferredBrand || 'all');
  const newUrl = buildUrlWithMatch(slug);
  const curUrl = location.pathname + location.search + location.hash;
  if (newUrl !== curUrl) { try { history.pushState({ match: slug }, '', newUrl); } catch (_) {} }
  document.getElementById('pTitle').textContent = m.title;
  document.getElementById('pSub').textContent = `${m.category || 'Sports'} • ${m.streams.length} streams`;
  document.getElementById('pLive').classList.toggle('hidden', m.status !== 'live');
  const first = cur._preferredBrand || [...m.brands][0];
  const pBrand = document.getElementById('pBrand');
  pBrand.innerHTML = first ? mark(first) : '';
  pBrand.style.background = first ? BRANDS[first].bg : '#111';
  renderStreams();
  let idx = -1;
  if (cur._preferredBrand) idx = m.streams.findIndex(s => s.brand === cur._preferredBrand && s.url);
  if (idx < 0) idx = m.streams.findIndex(s => s.url);
  selectStream(idx < 0 ? 0 : idx);
  loadPlayerScore(m);
  setTimeout(() => { try { document.getElementById('pBack').focus(); } catch (_) {} }, 60);
}

function renderStreams() {
  const box = document.getElementById('pStreams');
  if (!box) return;
  box.innerHTML = '';
  if (!cur) return;
  cur.streams.forEach((s, i) => {
    const b = document.createElement('button');
    const bad = failed.has(i);
    const active = i === curStream;
    b.className = 'stream-pill' + (active ? ' active' : '') + (bad ? ' fail' : '');
    b.setAttribute('role', 'option');
    b.setAttribute('aria-selected', active ? 'true' : 'false');
    b.dataset.i = String(i);
    const logo = s.brand && BRANDS[s.brand] ? `<span class="sp-logo" style="background:${BRANDS[s.brand].bg}">${mark(s.brand)}</span>` : '';
    const typeCls = s.type === 'mpd' ? '' : 'hls';
    b.innerHTML = `${logo}<span class="sp-name">${esc(s.name)}</span><span class="sp-type ${typeCls}">${esc((s.type || '').toUpperCase())}</span>${bad ? '⚠' : ''}`;
    b.onclick = () => selectStream(i);
    box.appendChild(b);
  });
  const cnt = document.getElementById('pStreamCount');
  if (cnt) cnt.textContent = cur.streams.length ? `${curStream + 1}/${cur.streams.length}` : '';
  const activeEl = box.querySelector('.stream-pill.active');
  if (activeEl && activeEl.scrollIntoView) {
    try { activeEl.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (_) {}
  }
  const meta = document.getElementById('pStreamMeta');
  if (meta) {
    const a = cur.streams[curStream];
    meta.textContent = a ? `Playing: ${a.name}${a.brand ? ' · ' + BRANDS[a.brand].name : ''} · ${(a.type || '').toUpperCase()}` : '';
  }
}

function parseClearKeys(drmKey) {
  if (!drmKey || typeof drmKey !== 'string') return null;
  const obj = {};
  const toHex = b64 => { try { const bin = atob(b64); return [...new Uint8Array(bin)].map(b => b.toString(16).padStart(2, '0')).join(''); } catch (_) { return null; } };
  drmKey.split(',').map(x => x.trim()).filter(Boolean).forEach(pair => {
    const parts = pair.split(':').map(x => x.trim()).filter(Boolean);
    if (parts.length !== 2) return;
    let [kid, key] = parts; kid = kid.toLowerCase(); key = key.toLowerCase();
    if (/^[0-9a-f]{32}$/.test(kid) && /^[0-9a-f]{32}$/.test(key)) obj[kid] = key;
    else { const hk = toHex(kid), hkey = toHex(key); if (hk && hkey && /^[0-9a-f]{32}$/.test(hk) && /^[0-9a-f]{32}$/.test(hkey)) obj[hk] = hkey; }
  });
  return Object.keys(obj).length ? obj : null;
}

function selectStream(i) {
  if (!cur || i < 0 || !cur.streams[i]) return;
  curStream = i;
  renderStreams();
  const s = cur.streams[i];
  cleanupPlayers();
  panel(false, '', '', '');
  showBuffer();
  document.getElementById('pTime').textContent = '● LIVE';
  if (!s.url) { hideBuffer(); panel(true, '📵', 'No stream URL', 'Is source ne link publish nahi kiya. Doosra server try karo.'); return; }
  const cleanUrl = s.url.split('?')[0].toLowerCase();
  const isDash = s.type === 'mpd' || cleanUrl.endsWith('.mpd');
  setTimeout(() => { if (isDash) playDash(s.url, s); else playHls(s.url); }, 100);
}
  function playHls(url) {
  if (window.Hls && Hls.isSupported()) {
    hlsPlayer = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 90 });
    hlsPlayer.loadSource(url);
    hlsPlayer.attachMedia(V);
    hlsPlayer.on(Hls.Events.MANIFEST_PARSED, () => { hideBuffer(); V.muted = true; V.play().catch(() => {}); });
    hlsPlayer.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) onStreamFail(curStream); });
  } else if (V.canPlayType('application/vnd.apple.mpegurl')) {
    V.src = url;
    V.addEventListener('loadedmetadata', () => { hideBuffer(); V.play().catch(() => {}); }, { once: true });
    V.addEventListener('error', () => onStreamFail(curStream), { once: true });
  } else { hideBuffer(); panel(true, '⚠️', 'HLS supported nahi hai is browser mein', ''); }
}

async function playDash(url, stream) {
  try {
    if (!window.shaka || !window.shaka.Player) throw new Error('Shaka library not loaded');
    const clearKeys = parseClearKeys(stream.kidkey);
    const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (clearKeys && !secure) { hideBuffer(); panel(true, '🔒', 'ClearKey DRM ke liye HTTPS zaroori hai', 'MPD ClearKey sirf HTTPS ya localhost par chalta hai. GitHub Pages HTTPS par deploy karo.'); return; }
    shakaPlayer = new window.shaka.Player();
    await shakaPlayer.attach(V);
    const cfg = { streaming: { retryParameters: { maxAttempts: 2, baseDelay: 500, backoffFactor: 2, timeout: 15000 } } };
    if (clearKeys) cfg.drm = { clearKeys, retryParameters: { maxAttempts: 2, baseDelay: 500 } };
    shakaPlayer.configure(cfg);
    try { shakaPlayer.addEventListener('error', () => onStreamFail(curStream)); } catch (_) {}
    await shakaPlayer.load(url);
    hideBuffer();
    V.muted = true;
    await V.play().catch(() => {});
  } catch (err) {
    hideBuffer();
    const code = err && err.code;
    const msg = (err && err.message) || '';
    if (code === 4000 || code === 4001 || code === 4002 || code === 4003 || /key system|EME|DRM/i.test(msg)) {
      panel(true, '🔒', 'DRM / ClearKey issue', 'Browser ClearKey support nahi kar raha ya key invalid hai. Chrome / Edge / Firefox (HTTPS par) try karo. Safari ClearKey support nahi karta.');
    } else if (code === 1002 || code === 1003 || /HTTP|CORS|network/i.test(msg)) {
      panel(true, '📡', 'Network / CORS error', 'Stream server block kar raha hai ya geo-restricted hai. Doosra server try karo ya HLS stream use karo.');
    } else {
      panel(true, '📡', 'Stream load nahi hua', (msg || 'Unknown error') + ' — doosra server try karo ya Retry.');
    }
  }
}

let lastFailAt = 0, lastFailIdx = -1;
function onStreamFail(i) {
  if (!cur) return;
  if (Date.now() < fsGuardUntil) return; /* fullscreen transition ke transient errors ignore */
  const now = Date.now();
  if (i === lastFailIdx && now - lastFailAt < 1200) return;
  lastFailIdx = i; lastFailAt = now;
  failed.add(i);
  renderStreams();
  const auto = document.getElementById('pAuto').checked;
  const next = cur.streams.findIndex((s, x) => x !== i && s.url && !failed.has(x));
  if (auto && next >= 0) {
    failCount++;
    const delay = Math.min(1000 * Math.pow(2, failCount - 1), 8000);
    toast(`⚡ Auto-switching in ${delay / 1000}s…`);
    setTimeout(() => { if (cur && curStream === i) selectStream(next); }, delay);
  } else {
    failCount = 0;
    panel(true, '📡', 'Stream load nahi ho saka', 'Server down ya geo-blocked ho sakta hai. Doosra server choose karo ya retry karo.');
  }
}

/* ================= SCOREBOARD ================= */
function stopPlayerScore() {
  clearInterval(skDetailTimer); skDetailTimer = null;
  skMatch = null;
  const el = document.getElementById('pScore');
  if (el) { el.classList.add('hidden'); el.innerHTML = ''; }
}
function renderPlayerScore(data, sk) {
  const el = document.getElementById('pScore');
  if (!el) return;
  let strip = data && data.score_strip ? data.score_strip : null;
  if (!strip && sk) {
    strip = [
      { name: sk.t1, short_name: sk.t1Key, score: sk.t1Score, team_flag: sk.t1Flag, currently_batting: sk.currentlyBatting && sk.currentlyBatting.toLowerCase() === sk.t1.toLowerCase() },
      { name: sk.t2, short_name: sk.t2Key, score: sk.t2Score, team_flag: sk.t2Flag, currently_batting: sk.currentlyBatting && sk.currentlyBatting.toLowerCase() === sk.t2.toLowerCase() }
    ];
  }
  if (!strip || !strip.length) { el.classList.add('hidden'); return; }
  const info = (data && (data.info || data.secondary_info)) || (sk && (sk.result || sk.info)) || '';
  el.classList.remove('hidden');
  el.innerHTML = strip.map(t => `<div class="p-score-row">
      ${t.team_flag ? `<img class="p-score-flag" src="${safeUrl(t.team_flag)}" onerror="this.style.visibility='hidden'">` : ''}
      <span class="p-score-team">${esc(t.name || t.short_name || '')}</span>
      <span class="p-score-val ${t.currently_batting ? 'batting' : ''}">${esc(t.score || '')}</span>
    </div>`).join('') + (info ? `<div class="p-score-info">${esc(info)}</div>` : '');
}
async function loadPlayerScore(m) {
  stopPlayerScore();
  if (!m || !A.findSkMatch) return;
  const sk = A.findSkMatch(m);
  if (!sk) return;
  skMatch = sk;
  renderPlayerScore(null, sk);
  const pull = async () => {
    if (!skMatch) return;
    const d = await A.fetchSkDetail(skMatch);
    if (!skMatch) return;
    renderPlayerScore(d || null, skMatch);
  };
  pull();
  skDetailTimer = setInterval(pull, 20000);
}
function refreshPlayerScore() {
  if (!cur || skMatch) return;
  loadPlayerScore(cur);
}

document.getElementById('pRetry').onclick = () => { failed.delete(curStream); selectStream(curStream); };
document.getElementById('pCopy').onclick = () => {
  const s = cur?.streams[curStream];
  if (s?.url) navigator.clipboard.writeText(s.url).then(() => toast('📋 Stream URL copied')).catch(() => toast('Copy fail'));
};
document.getElementById('pBack').onclick = () => closePlayer(false);

function closePlayer(fromPop) {
  P.classList.add('hidden');
  document.body.classList.remove('player-open');
  stopPlayerScore();
  cleanupPlayers();
  if (!fromPop) { try { history.replaceState({ match: null }, '', clearMatchParam()); } catch (_) {} }
  try { playerTrigger?.focus?.(); } catch (_) {}
  playerTrigger = null;
  cur = null;
}

document.getElementById('pCenter').onclick = () => V.paused ? V.play() : V.pause();
document.getElementById('pPlay').onclick = () => V.paused ? V.play() : V.pause();
V.onplay = () => { document.getElementById('pCenter').classList.add('hidden'); document.getElementById('pPlayIcon').innerHTML = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>'; };
V.onpause = () => { document.getElementById('pCenter').classList.remove('hidden'); document.getElementById('pPlayIcon').innerHTML = '<path d="M8 5v14l11-7z"/>'; };
V.onwaiting = () => showBuffer();
V.onplaying = () => { hideBuffer(); failCount = 0; };
V.onerror = () => { if (curStream >= 0 && !hlsPlayer && !shakaPlayer) onStreamFail(curStream); };
V.ontimeupdate = () => {
  if (!V.duration || !isFinite(V.duration)) document.getElementById('pTime').textContent = '● LIVE';
  else {
    const f = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    document.getElementById('pTime').textContent = `${f(V.currentTime)} / ${f(V.duration)}`;
  }
};

const volLS = readLS('atlas_vol', null);
if (volLS !== null) V.volume = +volLS;
document.getElementById('pVol').value = V.volume;
document.getElementById('pVol').oninput = e => { V.volume = +e.target.value; V.muted = V.volume === 0; localStorage.setItem('atlas_vol', V.volume); };
function syncMuteIcon() {
  document.getElementById('pMuteIcon').innerHTML = V.muted
    ? '<path d="M3 10v4h4l5 5V5L7 10H3z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2"/>'
    : '<path d="M3 10v4h4l5 5V5L7 10H3z"/>';
}
document.getElementById('pMute').onclick = () => { V.muted = !V.muted; syncMuteIcon(); };
V.onvolumechange = syncMuteIcon;
syncMuteIcon();

/* ================= FULLSCREEN (loop-safe) ================= */
function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function onFsChange() {
  clearTimeout(fsTimer);
  if (isFs()) {
    fsGuardUntil = Date.now() + 2000;
    fsTimer = setTimeout(() => {
      if (!fsLocked && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').then(() => { fsLocked = true; }).catch(() => {});
      }
      if (V.paused) V.play().catch(() => {});
      setTimeout(() => { if (V.paused && isFs()) V.play().catch(() => {}); }, 500);
    }, 300);
  } else {
    fsGuardUntil = Date.now() + 1200;
    if (fsLocked) {
      fsLocked = false;
      if (screen.orientation && screen.orientation.unlock) { try { screen.orientation.unlock(); } catch (_) {} }
    }
    setTimeout(() => { if (!isFs() && V.paused) V.play().catch(() => {}); }, 250);
  }
}
document.addEventListener('fullscreenchange', onFsChange);
document.addEventListener('webkitfullscreenchange', onFsChange);

async function toggleFullscreen() {
  if (isFs()) {
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch (_) {}
    return;
  }
  fsGuardUntil = Date.now() + 2000;
  try {
    if (stage.requestFullscreen) await stage.requestFullscreen();
    else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
    else toast('Fullscreen supported nahi');
  } catch (_) { toast('Fullscreen fail'); }
}
document.getElementById('pFull').onclick = toggleFullscreen;

document.getElementById('pPip').onclick = async () => {
  try { document.pictureInPictureElement ? await document.exitPictureInPicture() : await V.requestPictureInPicture(); }
  catch (_) { toast('PiP supported nahi'); }
};

document.addEventListener('keydown', e => {
  const isInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
  if (P.classList.contains('hidden')) return;
  if (e.key === 'Escape') closePlayer(false);
  if (e.key === ' ' && !isInput) { e.preventDefault(); V.paused ? V.play() : V.pause(); }
  if (e.key === 'm') document.getElementById('pMute').click();
  if (e.key === 'f') document.getElementById('pFull').click();
});

if (window.Atlas) {
  window.Atlas.openPlayer = openPlayer;
  window.Atlas.closePlayer = closePlayer;
  window.Atlas.refreshPlayerScore = refreshPlayerScore;
}
})();
