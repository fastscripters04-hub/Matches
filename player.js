(function () {
'use strict';

if (window.shaka && window.shaka.polyfill) { try { window.shaka.polyfill.installAll(); } catch (_) {} }

const A = window.Atlas || {};
const esc = A.esc, safeUrl = A.safeUrl, mark = A.mark, BRANDS = A.BRANDS, readLS = A.readLS, toast = A.toast || (() => {});
const slugForMatch = A.slugForMatch, buildUrlWithMatch = A.buildUrlWithMatch, clearMatchParam = A.clearMatchParam;

let cur = null, curStream = -1, hlsPlayer = null, shakaPlayer = null, failed = new Set(), failCount = 0, playerTrigger = null, pushedState = false;
const V = document.getElementById('video');
const P = document.getElementById('player');

function cleanupPlayers() {
  if (hlsPlayer) { try { hlsPlayer.stopLoad(); } catch (_) {} try { hlsPlayer.detachMedia(); } catch (_) {} try { hlsPlayer.destroy(); } catch (_) {} hlsPlayer = null; }
  if (shakaPlayer) { try { shakaPlayer.unload(); } catch (_) {} try { shakaPlayer.detach(); } catch (_) {} try { shakaPlayer.destroy(); } catch (_) {} shakaPlayer = null; }
  try { V.pause(); } catch (_) {}
  try { V.src = ''; } catch (_) {}
  V.removeAttribute('src');
  try { V.load(); } catch (_) {}
}
function hideBuffer() { document.getElementById('pBuffer').classList.add('hidden'); }
function panel(show, icon, msg, sub) {
  const p = document.getElementById('pPanel');
  p.classList.toggle('hidden', !show);
  p.classList.toggle('flex', show);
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
  // URL update — ?match=slug (refresh nahi hoga)
  const slug = slugForMatch(m, cur._preferredBrand || 'all');
  const newUrl = buildUrlWithMatch(slug);
  try { history.pushState({ match: slug }, '', newUrl); pushedState = true; } catch (_) { pushedState = false; }
  document.getElementById('pTitle').textContent = m.title;
  document.getElementById('pSub').textContent = `${m.category || 'Sports'} • ${m.streams.length} streams`;
  document.getElementById('pLive').classList.toggle('hidden', m.status !== 'live');
  const first = cur._preferredBrand || [...m.brands][0];
  document.getElementById('pBrand').innerHTML = first ? mark(first, 'w-full h-full') : '';
  document.getElementById('pBrand').style.background = first ? BRANDS[first].bg : '#111';
  renderStreams();
  let idx = -1;
  if (cur._preferredBrand) idx = m.streams.findIndex(s => s.brand === cur._preferredBrand && s.url);
  if (idx < 0) idx = m.streams.findIndex(s => s.url);
  selectStream(idx < 0 ? 0 : idx);
  setTimeout(() => document.getElementById('pBack').focus(), 50);
}

function renderStreams() {
  const sel = document.getElementById('pStreams');
  if (!sel) return;
  sel.innerHTML = '';
  if (!cur) return;
  cur.streams.forEach((s, i) => {
    const opt = document.createElement('option');
    const bad = failed.has(i);
    const brandName = s.brand && BRANDS[s.brand] ? BRANDS[s.brand].name + ' · ' : '';
    opt.value = String(i);
    opt.textContent = `${brandName}${s.name} [${(s.type || '').toUpperCase()}]${bad ? ' ⚠' : ''}`;
    if (bad) opt.style.color = '#f87171';
    sel.appendChild(opt);
  });
  sel.value = String(curStream);
  const meta = document.getElementById('pStreamMeta');
  if (meta) {
    const active = cur.streams[curStream];
    meta.textContent = active
      ? `${cur.streams.length} servers • Playing: ${active.name}${active.brand ? ' (' + BRANDS[active.brand].name + ')' : ''}`
      : `${cur.streams.length} servers`;
  }
}

function parseClearKeys(drmKey) {
  if (!drmKey || typeof drmKey !== 'string') return null;
  const obj = {};
  const pairs = drmKey.split(',').map(x => x.trim()).filter(Boolean);
  const toHex = b64 => {
    try {
      const bin = atob(b64);
      return [...new Uint8Array(bin)].map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (_) { return null; }
  };
  for (const pair of pairs) {
    const parts = pair.split(':').map(x => x.trim()).filter(Boolean);
    if (parts.length !== 2) continue;
    let [kid, key] = parts;
    kid = kid.toLowerCase(); key = key.toLowerCase();
    if (/^[0-9a-f]{32}$/.test(kid) && /^[0-9a-f]{32}$/.test(key)) {
      obj[kid] = key;
    } else {
      const hk = toHex(kid), hkey = toHex(key);
      if (hk && hkey && /^[0-9a-f]{32}$/.test(hk) && /^[0-9a-f]{32}$/.test(hkey)) obj[hk] = hkey;
    }
  }
  return Object.keys(obj).length ? obj : null;
}

function selectStream(i) {
  if (!cur || i < 0 || !cur.streams[i]) return;
  curStream = i;
  renderStreams();
  const sel = document.getElementById('pStreams');
  if (sel) sel.value = String(i);
  const s = cur.streams[i];
  cleanupPlayers();
  panel(false);
  document.getElementById('pBuffer').classList.remove('hidden');
  document.getElementById('pTime').textContent = '● LIVE';

  if (!s.url) {
    hideBuffer();
    panel(true, '📵', 'No stream URL', 'Is source ne link publish nahi kiya. Doosra server try karo.');
    return;
  }
  const cleanUrl = s.url.split('?')[0].toLowerCase();
  const isDash = s.type === 'mpd' || cleanUrl.endsWith('.mpd');
  const isHls = s.type === 'm3u8' || cleanUrl.endsWith('.m3u8');

  setTimeout(() => {
    if (isDash) playDash(s.url, s);
    else if (isHls) playHls(s.url);
    else playHls(s.url);
  }, 120);
}
  function playHls(url) {
  if (window.Hls && Hls.isSupported()) {
    hlsPlayer = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 90 });
    hlsPlayer.loadSource(url);
    hlsPlayer.attachMedia(V);
    hlsPlayer.on(Hls.Events.MANIFEST_PARSED, () => {
      hideBuffer();
      V.muted = true;
      V.play().catch(() => {});
    });
    hlsPlayer.on(Hls.Events.ERROR, (_, d) => {
      if (d.fatal) onStreamFail(curStream);
    });
  } else if (V.canPlayType('application/vnd.apple.mpegurl')) {
    V.src = url;
    V.addEventListener('loadedmetadata', () => { hideBuffer(); V.play().catch(() => {}); }, { once: true });
    V.addEventListener('error', () => onStreamFail(curStream), { once: true });
  } else {
    hideBuffer();
    panel(true, '⚠️', 'HLS supported nahi hai is browser mein', '');
  }
}

async function playDash(url, stream) {
  try {
    if (!window.shaka || !window.shaka.Player) throw new Error('Shaka library not loaded');
    const clearKeys = parseClearKeys(stream.kidkey);
    const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (clearKeys && !secure) {
      hideBuffer();
      panel(true, '🔒', 'ClearKey DRM ke liye HTTPS zaroori hai',
        'Abhi aap non-HTTPS (http / file://) par hain. MPD ClearKey sirf HTTPS ya localhost par chalta hai. GitHub Pages HTTPS par deploy karo.');
      return;
    }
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
      panel(true, '🔒', 'DRM / ClearKey issue',
        'Browser ClearKey support nahi kar raha ya key invalid hai. Chrome / Edge / Firefox (HTTPS par) try karo. Safari ClearKey support nahi karta.');
    } else if (code === 1002 || code === 1003 || /HTTP|CORS|network/i.test(msg)) {
      panel(true, '📡', 'Network / CORS error',
        'Stream server block kar raha hai ya geo-restricted hai. Doosra server try karo ya HLS stream use karo.');
    } else {
      panel(true, '📡', 'Stream load nahi hua', (msg || 'Unknown error') + ' — doosra server try karo ya Retry.');
    }
  }
}

let lastFailAt = 0, lastFailIdx = -1;
function onStreamFail(i) {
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

document.getElementById('pRetry').onclick = () => { failed.delete(curStream); selectStream(curStream); };
document.getElementById('pCopy').onclick = () => {
  const s = cur?.streams[curStream];
  if (s?.url) navigator.clipboard.writeText(s.url).then(() => toast('📋 Stream URL copied')).catch(() => toast('Copy fail'));
};
document.getElementById('pBack').onclick = () => closePlayer(false);

/* Close — URL se ?match= hatao, page reload nahi */
function closePlayer(fromPop) {
  P.classList.add('hidden');
  document.body.classList.remove('player-open');
  cleanupPlayers();
  if (!fromPop) {
    const clean = clearMatchParam();
    try { history.pushState({ match: null }, '', clean); } catch (_) {}
    pushedState = false;
  }
  playerTrigger?.focus?.();
  playerTrigger = null;
}

document.getElementById('pCenter').onclick = () => V.paused ? V.play() : V.pause();
document.getElementById('pPlay').onclick = () => V.paused ? V.play() : V.pause();
V.onplay = () => {
  document.getElementById('pCenter').classList.add('hidden');
  document.getElementById('pPlayIcon').innerHTML = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>';
};
V.onpause = () => {
  document.getElementById('pCenter').classList.remove('hidden');
  document.getElementById('pPlayIcon').innerHTML = '<path d="M8 5v14l11-7z"/>';
};
V.onwaiting = () => document.getElementById('pBuffer').classList.remove('hidden');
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

document.getElementById('pFull').onclick = async () => {
  try {
    if (document.fullscreenElement) {
      if (screen.orientation && screen.orientation.unlock) { try { screen.orientation.unlock(); } catch(_){} }
      await document.exitFullscreen();
    } else {
      await P.requestFullscreen();
      if (screen.orientation && screen.orientation.lock) {
        try { await screen.orientation.lock('landscape'); } catch (_) {}
      }
    }
  } catch (_) { toast('Fullscreen fail'); }
};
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

/* Select change handler — dropdown se stream switch */
const selEl = document.getElementById('pStreams');
if (selEl) {
  selEl.addEventListener('change', () => {
    const i = parseInt(selEl.value, 10);
    if (!isNaN(i)) selectStream(i);
  });
}

/* Expose to Atlas for popstate handling */
if (window.Atlas) {
  window.Atlas.openPlayer = openPlayer;
  window.Atlas.closePlayer = closePlayer;
}

})();
