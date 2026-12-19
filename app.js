window.Atlas = (function () {
'use strict';

const DEV_MODE = false;
const IS_DEV = DEV_MODE || location.search.includes('dev=1') || location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.protocol === 'file:';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
const readLS = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } };
const fetchJson = (url, ms = 8000) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return fetch(url, { signal: c.signal, cache: 'no-store' })
    .finally(() => clearTimeout(t))
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
};

function initGuard() {
  if (IS_DEV) return;
  if (location.protocol === 'http:') {
    location.replace('https://' + location.host + location.pathname + location.search);
    return;
  }
  if (!window.isSecureContext) return;
  document.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    const blocked = e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && ['i','j','c','k'].includes(k)) ||
      (e.ctrlKey && ['u','s'].includes(k)) ||
      (e.metaKey && e.altKey && ['i','j','c','k'].includes(k));
    if (blocked) { e.preventDefault(); e.stopPropagation(); return false; }
  }, true);
  try {
    ['log','info','warn','error','debug','table','dir','dirxml','trace','clear','group','groupEnd','time','timeEnd','profile','profileEnd','count','assert'].forEach(m => { try { console[m] = () => {}; } catch(_) {} });
  } catch(_) {}
  let flagged = false;
  const check = () => {
    const wDiff = Math.abs(window.outerWidth - window.innerWidth);
    const hDiff = Math.abs(window.outerHeight - window.innerHeight);
    if (wDiff > 160 || hDiff > 160) flagged = true;
    if (flagged) {
      const v = document.getElementById('video');
      if (v) try { v.pause(); } catch(_) {}
      document.documentElement.style.filter = 'blur(12px)';
      if (!document.getElementById('devtools-block')) {
        const d = document.createElement('div');
        d.id = 'devtools-block';
        d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;color:#f43f5e;display:flex;align-items:center;justify-content:center;font-family:Outfit,sans-serif;font-weight:800;font-size:18px;text-align:center;padding:24px;';
        d.textContent = 'DevTools detected. Close developer tools to continue.';
        document.body.appendChild(d);
      }
    }
  };
  setInterval(check, 1000);
  window.addEventListener('resize', check);
  setInterval(() => {
    const start = performance.now();
    debugger;
    if (performance.now() - start > 120) { flagged = true; check(); }
  }, 4000);
  if (window.top !== window.self) {
    try { window.top.location = window.self.location; } catch(_) { document.body.innerHTML = ''; }
  }
}

/* ================= BRANDS ================= */
const R = 'https://raw.githubusercontent.com/tv-logo/tv-logos/main/countries/';
const SVG = {
  dazn: `<svg viewBox="0 0 64 64" class="w-full h-full"><rect width="64" height="64" rx="10" fill="#0b0b0b"/><text x="32" y="39" text-anchor="middle" font-family="Outfit,Arial" font-weight="800" font-size="17" fill="#fff" letter-spacing="1">DAZN</text></svg>`,
  peacock: `<svg viewBox="0 0 64 64" class="w-full h-full"><g transform="translate(32,44)">${['#F6C700','#F08000','#E4002B','#7B2FBE','#0085CA','#00A651'].map((c,i)=>`<path d="M0 0 C -5 -14 -4 -26 0 -32 C 4 -26 5 -14 0 0" fill="${c}" transform="rotate(${-62+i*25})"/>`).join('')}</g><circle cx="32" cy="46" r="3.4" fill="#fff"/></svg>`,
  hotstar: `<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#85DAFF"/><stop offset="1" stop-color="#0064FF"/></linearGradient></defs><path d="M32 10 L36 24 L50 28 L36 32 L32 46 L28 32 L14 28 L28 24 Z" fill="url(#hg)"/><text x="32" y="57" text-anchor="middle" font-family="Outfit,Arial" font-weight="800" font-size="11" fill="#fff">Hotstar</text></svg>`,
  fancode: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M26 20 L44 30 L26 40 Z" fill="#1CE783"/><text x="32" y="54" text-anchor="middle" font-family="Outfit,Arial" font-weight="800" font-size="11" fill="#fff" letter-spacing=".5">FANCODE</text></svg>`
};
const BRANDS = {
  willow: { name: 'Willow', img: R + 'united-states/willow-us.png', bg: 'linear-gradient(160deg,#062b22,#04150f)' },
  fox: { name: 'Fox', img: R + 'united-states/fox-sports-1-us.png', bg: 'linear-gradient(160deg,#001a3d,#000c1f)' },
  sky: { name: 'Sky', img: R + 'united-kingdom/sky-sports-icon-uk.png', bg: 'linear-gradient(160deg,#00263f,#00101c)' },
  tnt: { name: 'TNT', img: R + 'united-kingdom/tnt-sports-1-uk.png', bg: 'linear-gradient(160deg,#1a0008,#000)' },
  hotstar: { name: 'Hotstar', svg: SVG.hotstar, bg: 'linear-gradient(160deg,#0b1030,#05060f)' },
  fancode: { name: 'FanCode', svg: SVG.fancode, bg: 'linear-gradient(160deg,#001a10,#000)' },
  sony: { name: 'Sony', img: R + 'india/sony-ten-1-in.png', bg: 'linear-gradient(160deg,#00141a,#000)' },
  dazn: { name: 'DAZN', svg: SVG.dazn, bg: 'linear-gradient(160deg,#0a0a0a,#000)' },
  peacock: { name: 'Peacock', svg: SVG.peacock, bg: 'linear-gradient(160deg,#0a0714,#000)' },
  paramount: { name: 'Paramount+', img: R + 'united-states/paramount-plus-us.png', bg: 'linear-gradient(160deg,#001a3d,#000a1f)' }
};
const mark = (id, cls) => {
  const b = BRANDS[id];
  if (!b) return '';
  return b.svg
    ? `<span class="${cls} block">${b.svg}</span>`
    : `<img src="${safeUrl(b.img)}" alt="${esc(b.name)}" class="${cls} object-contain" loading="lazy" onerror="this.style.display='none'">`;
};
const detectBrand = (s, src) => {
  const n = (s.name || '').toUpperCase();
  if (n.includes('WILLOW')) return 'willow';
  if (n.includes('FOX')) return 'fox';
  if (n.includes('SKY')) return 'sky';
  if (n.includes('TNT') || n.includes('BT SPORT')) return 'tnt';
  if (n.includes('HOTSTAR') || n.startsWith('STAR')) return 'hotstar';
  if (n.includes('FANCODE')) return 'fancode';
  if (n.includes('TEN SPORTS') || n.includes('SONY') || n.includes('SS HIN') || n.includes('SPORTS TEN')) return 'sony';
  if (n.includes('DAZN')) return 'dazn';
  if (n.includes('PEACOCK')) return 'peacock';
  if (n.includes('PARAMOUNT')) return 'paramount';
  if (src === 'willow') return 'willow';
  if (src === 'sonyliv') return 'sony';
  return null;
};

/* ================= SOURCES ================= */
const SOURCES = [
  { id: 'allinone', url: 'https://sonujson-v6.pages.dev/Data/events/allinone.json' },
  { id: 'willow', url: 'https://raw.githubusercontent.com/srhady/willow-event/refs/heads/main/live_sports.json' },
  { id: 'monirul', url: 'https://raw.githubusercontent.com/sm-monirulislam/Upcoming-and-Live-Sports-Data/main/Sports_data.json' },
  { id: 'sonyliv', url: 'https://raw.githubusercontent.com/drmlive/sliv-live-events/refs/heads/main/sonyliv.json' }
];

const normStatus = s => { s = (s || '').toLowerCase(); return s.includes('live') ? 'live' : s.includes('end') ? 'ended' : 'upcoming'; };
const ALIAS = { IND:'INDIA', SL:'SRI LANKA', SRI:'SRI LANKA', AUS:'AUSTRALIA', NZ:'NEW ZEALAND', ENG:'ENGLAND', SA:'SOUTH AFRICA', PAK:'PAKISTAN', WI:'WEST INDIES', BAN:'BANGLADESH', THU:'SYDNEY THUNDER', SIX:'SYDNEY SIXERS' };
const normTeam = t => (t || '').toUpperCase().replace(/\s+/g,' ').replace(/ WOMEN$/,'').trim().split(' ').map(w => ALIAS[w] || w).join(' ');
const teamKey = n => {
  const m = (n || '').match(/(.+?)\s+vs\.?\s+(.+?)(?:\s*[-–]\s*\d|\s*$)/i);
  return m ? [normTeam(m[1]), normTeam(m[2])].sort().join('|') : (n || '').toLowerCase().replace(/[^a-z0-9]/g,'');
};
const detectType = (u, fb) => {
  const c = (u || '').split('?')[0].toLowerCase();
  if (c.endsWith('.mpd')) return 'mpd';
  if (c.endsWith('.m3u8')) return 'm3u8';
  const f = (fb || '').toLowerCase();
  if (f.includes('mpd') || f.includes('dash')) return 'mpd';
  if (f.includes('m3u') || f.includes('hls')) return 'm3u8';
  return 'm3u8';
};

const NORM = {
  allinone: d => (d.events || []).map(e => ({
    title: e.title, category: e.cat, status: normStatus(e.status),
    time: e.event?.startTimeIST || '', image: e.event?.logo || e.event?.teamAFlag,
    teams: [{ n: e.event?.teamA, f: e.event?.teamAFlag }, { n: e.event?.teamB, f: e.event?.teamBFlag }],
    streams: (e.streams || []).map(s => ({
      name: s.title || 'Stream', url: s.link || '',
      type: detectType(s.link, s.type), kidkey: s.api || ''
    })).filter(s => s.url)
  })),
  willow: d => (d.Matches || []).map(e => {
    const st = [];
    const seen = new Set();
    const addAny = src => {
      if (!src) return;
      const pushOne = (name, u) => {
        if (typeof u !== 'string' || !/^https?:\/\//i.test(u)) return;
        const key = u.split('?')[0];
        if (seen.has(key)) return;
        seen.add(key);
        st.push({ name: name || 'Stream', url: u, type: detectType(u), kidkey: e.drm_key || '' });
      };
      if (typeof src === 'string') pushOne('Stream', src);
      else if (Array.isArray(src)) src.forEach((u, idx) => pushOne('Server ' + (idx + 1), u));
      else if (typeof src === 'object') Object.entries(src).forEach(([name, u]) => pushOne(name, u));
    };
    addAny(e.stream_url_alpha);
    addAny(e.stream_url_bravo);
    if (!st.length && e.stream_url) addAny(e.stream_url);
    return {
      title: e.title || 'Match', category: 'Cricket', status: normStatus(e.status),
      time: e.time || '', image: e.cover_image || '', teams: [], streams: st
    };
  }),
  monirul: d => (d.matches || []).map(e => ({
    title: e.event_name, category: e.Category, status: normStatus(e.status),
    time: e.eventInfo?.startTime || '', image: e.eventInfo?.event_logo,
    teams: [{ n: e.eventInfo?.teamA, f: e.eventInfo?.teamAFlag }, { n: e.eventInfo?.teamB, f: e.eventInfo?.teamBFlag }],
    streams: (e.streams || []).filter(s => s.stream_url).map(s => ({
      name: s.channel_name || 'Stream', url: s.stream_url,
      type: detectType(s.stream_url, s.type),
      kidkey: (s.kid && s.key) ? `${s.kid}:${s.key}` : (s.drm_key || '')
    }))
  })),
  sonyliv: d => (d.matches || []).map(e => ({
    title: e.event_name, category: e.event_category,
    status: e.isLive ? 'live' : 'upcoming', time: '', image: e.src, teams: [],
    streams: [{ name: e.broadcast_channel || 'SonyLIV', url: '', type: 'm3u8', kidkey: '' }]
  }))
};

/* ================= STATE ================= */
let MATCHES = [], activeBrand = 'all', activeCat = 'all', activeStatus = 'all', query = '', watchOnly = false, loadedAt = 0, failedSources = [];
const WATCH = new Set(readLS('atlas_watch', []));
const saveWatch = () => localStorage.setItem('atlas_watch', JSON.stringify([...WATCH]));

function merge(list) {
  const map = new Map();
  list.forEach(m => {
    const k = teamKey(m.title) || m.title;
    if (!map.has(k)) map.set(k, { key: k, title: m.title, category: m.category, status: m.status, time: m.time, image: m.image, teams: m.teams, brands: new Set(), streams: new Map() });
    const g = map.get(k);
    if (m.image && !g.image) g.image = m.image;
    if (m.teams?.length && !g.teams?.length) g.teams = m.teams;
    if (m.status === 'live') g.status = 'live';
    (m.streams || []).forEach(s => {
      const b = detectBrand(s, m._src);
      if (b) g.brands.add(b);
      const u = (s.url || '').split('?')[0];
      if (u && !g.streams.has(u)) g.streams.set(u, { ...s, brand: b });
    });
  });
  return [...map.values()].map(g => {
    const arr = [...g.streams.values()];
    arr.sort((a, b) => {
      if ((a.brand || '') !== (b.brand || '')) return (a.brand ? 0 : 1) - (b.brand ? 0 : 1);
      return (a.type === 'mpd' ? 0 : 1) - (b.type === 'mpd' ? 0 : 1);
    });
    return { ...g, streams: arr };
  });
}

function parseTime(t) {
  if (!t) return null;
  try {
    const d = new Date(t.replace(/\s(IST|BDT)$/,'').replace('Tomorrow','').replace('Live at',''));
    return isNaN(d) ? null : d;
  } catch (_) { return null; }
}
function countdown(t) {
  const d = parseTime(t);
  if (!d) return null;
  const ms = d - Date.now();
  if (ms < 0 || ms > 72 * 3600e3) return null;
  const h = Math.floor(ms / 3600e3), m = Math.floor(ms % 3600e3 / 60e3);
  return h ? `${h}h ${m}m` : `${m}m`;
}

/* ================= SLUG / DEEP-LINK ================= */
// "India vs Sri Lanka" + brand willow → "ind_vs_sl-willow" (ya title se team parts)
const SHORT = {
  'INDIA':'ind','IND':'ind','SRI LANKA':'sl','SL':'sl','AUSTRALIA':'aus','AUS':'aus',
  'NEW ZEALAND':'nz','NZ':'nz','ENGLAND':'eng','ENG':'eng','SOUTH AFRICA':'sa','SA':'sa',
  'PAKISTAN':'pak','PAK':'pak','WEST INDIES':'wi','WI':'wi','BANGLADESH':'ban','BAN':'ban',
  'SYDNEY THUNDER':'thu','SYDNEY SIXERS':'six','SYDNEY THUNDER WOMEN':'thu','SYDNEY SIXERS WOMEN':'six'
};
const teamShort = t => {
  const u = (t || '').toUpperCase().trim();
  if (SHORT[u]) return SHORT[u];
  return u.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0, 6) || 't';
};
const slugForMatch = (m, brand) => {
  const t = (m.title || '').match(/(.+?)\s+vs\.?\s+(.+?)(?:\s*[-–]|\s*$)/i);
  let base;
  if (t) {
    base = `${teamShort(t[1])}_vs_${teamShort(t[2])}`;
  } else {
    base = (m.title || 'match').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0, 40);
  }
  const b = brand && brand !== 'all' ? brand : (m._preferredBrand || 'all');
  return b && b !== 'all' ? `${base}-${b}` : base;
};
const parseSlug = slug => {
  if (!slug) return null;
  const raw = slug.toLowerCase();
  // brand suffix: -willow, -tnt, -sky, -fox, -hotstar, -sony, -dazn, -peacock, -paramount, -fancode
  const knownBrands = Object.keys(BRANDS);
  let brand = null;
  let base = raw;
  for (const b of knownBrands) {
    if (raw.endsWith('-' + b)) { brand = b; base = raw.slice(0, -(b.length + 1)); break; }
  }
  // base is like "ind_vs_sl"
  const parts = base.split('_vs_');
  if (parts.length === 2) {
    const [a, b] = parts;
    return { teamA: a, teamB: b, brand };
  }
  return { titleSlug: base, brand };
};
const matchSlugMatch = (m, parsed) => {
  if (!parsed) return false;
  if (parsed.teamA && parsed.teamB) {
    const t = (m.title || '').match(/(.+?)\s+vs\.?\s+(.+?)(?:\s*[-–]|\s*$)/i);
    if (!t) return false;
    const a = teamShort(t[1]), b = teamShort(t[2]);
    const setA = new Set([a, b]);
    return setA.has(parsed.teamA) && setA.has(parsed.teamB) && parsed.teamA !== parsed.teamB;
  }
  if (parsed.titleSlug) {
    const s = (m.title || '').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0, 40);
    return s === parsed.titleSlug;
  }
  return false;
};

/* ================= URL HELPERS ================= */
const buildUrlWithMatch = (slug) => {
  const url = new URL(location.href);
  url.searchParams.set('match', slug);
  return url.pathname + url.search + url.hash;
};
const clearMatchParam = () => {
  const url = new URL(location.href);
  url.searchParams.delete('match');
  return url.pathname + url.search + url.hash;
};
const getMatchParam = () => new URLSearchParams(location.search).get('match');
  /* ================= LOAD ================= */
function skeletons() {
  document.getElementById('skeleton').innerHTML = Array(9).fill(
    '<div class="rounded-[15px] overflow-hidden border border-white/[0.07]"><div class="skel aspect-video"></div><div class="p-3 space-y-2"><div class="skel h-3 w-1/3 rounded"></div><div class="skel h-4 w-4/5 rounded"></div><div class="skel h-3 w-1/2 rounded"></div></div></div>'
  ).join('');
}
async function fetchAllSources() {
  const res = await Promise.allSettled(SOURCES.map(async s => {
    try { return NORM[s.id](await fetchJson(s.url)).map(m => ({ ...m, _src: s.id })); }
    catch (_) { return { __err: s.id }; }
  }));
  const failed = res.filter(r => r.status === 'rejected' || r.value?.__err).map(r => r.status === 'rejected' ? 'unknown' : r.value.__err);
  let list = [];
  res.forEach(x => { if (x.status === 'fulfilled' && Array.isArray(x.value)) list = list.concat(x.value); });
  return { list, failed };
}
async function loadAll(silent) {
  if (!silent) {
    skeletons();
    document.getElementById('skeleton').classList.remove('hidden');
    document.getElementById('grid').classList.add('hidden');
  }
  document.getElementById('refreshIcon').classList.add('spinning');
  const { list, failed } = await fetchAllSources();
  failedSources = failed;
  updateHealth();
  MATCHES = merge(list);
  loadedAt = Date.now();
  buildRail(); buildSeg(); buildCats(); render(); buildHero();
  document.getElementById('liveCount').textContent = MATCHES.filter(m => m.status === 'live').length;
  document.getElementById('skeleton').classList.add('hidden');
  document.getElementById('grid').classList.remove('hidden');
  document.getElementById('refreshIcon').classList.remove('spinning');
  if (!silent) toast(`✅ ${MATCHES.length} matches${failedSources.length ? ` • ⚠ ${failedSources.length} down` : ''}`);
  // deep-link boot — URL me ?match= ho to seedha player kholo
  const mp = getMatchParam();
  if (mp) openFromDeepLink(mp);
}
function openFromDeepLink(slug) {
  const parsed = parseSlug(slug);
  if (!parsed) return;
  const m = MATCHES.find(x => matchSlugMatch(x, parsed));
  if (!m) { toast('⚠ Match not found'); return; }
  if (window.Atlas && typeof window.Atlas.openPlayer === 'function') {
    window.Atlas.openPlayer(m, null, parsed.brand || 'all');
  }
}
function updateHealth() {
  const c = document.getElementById('healthChip');
  if (failedSources.length) {
    c.textContent = `⚠ ${failedSources.length}`;
    c.classList.remove('hidden');
    c.title = failedSources.join(', ') + ' unreachable';
  } else c.classList.add('hidden');
}
setInterval(() => {
  const s = Math.round((Date.now() - loadedAt) / 1000);
  document.getElementById('updatedAgo').textContent = s < 60 ? `${s}s ago` : `${Math.round(s / 60)}m ago`;
}, 10000);
setInterval(() => loadAll(true), 300000);

/* ================= RAILS ================= */
function buildRail() {
  const c = {};
  MATCHES.forEach(m => m.brands.forEach(b => c[b] = (c[b] || 0) + 1));
  const order = Object.keys(BRANDS).filter(b => c[b]).sort((a, b) => c[b] - c[a]);
  const tile = (id, inner, label, cnt) => `<button data-b="${esc(id)}" aria-label="${esc(label)} ${cnt}" class="shrink-0 flex flex-col items-center gap-1.5"><div class="tile w-[62px] h-[62px] rounded-[15px] overflow-hidden flex items-center justify-center p-2 border ${activeBrand === id ? 'border-white/40 ring-2 ring-rose-500/80 shadow-[0_0_12px_rgba(244,63,94,0.55)]' : 'border-white/10'}" style="background:${id === 'all' ? 'linear-gradient(160deg,#2a0a12,#000)' : BRANDS[id].bg}">${inner}</div><span class="text-[11px] font-semibold max-w-[74px] truncate ${activeBrand === id ? 'text-white' : 'text-zinc-400'}">${esc(label)} <span class="text-zinc-600">${cnt}</span></span></button>`;
  let html = tile('all', `<svg class="w-7 h-7 text-rose-400" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 010 18M12 3a15 15 0 000 18"/></svg>`, 'All', MATCHES.length);
  order.forEach(b => html += tile(b, mark(b, 'w-full h-full'), BRANDS[b].name, c[b]));
  const rail = document.getElementById('brandRail');
  rail.innerHTML = html;
  rail.querySelectorAll('[data-b]').forEach(x => x.onclick = () => {
    activeBrand = x.dataset.b; buildRail(); buildCats(); render(); buildHero();
  });
}
function buildSeg() {
  const el = document.getElementById('segStatus');
  const opts = [['all', 'All'], ['live', '● Live'], ['upcoming', 'Upcoming'], ['ended', 'Ended']];
  el.innerHTML = opts.map(([k, l]) => `<button data-s="${k}" role="tab" aria-selected="${activeStatus === k}" class="seg px-3 py-1 rounded-full text-[11px] font-bold ${activeStatus === k ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}">${l}</button>`).join('');
  el.querySelectorAll('[data-s]').forEach(x => x.onclick = () => {
    activeStatus = x.dataset.s; buildSeg(); render(); buildHero();
  });
}
function buildCats() {
  const pool = filtered(true);
  const c = {};
  pool.forEach(m => { const k = (m.category || 'Other').toUpperCase(); c[k] = (c[k] || 0) + 1; });
  const order = Object.keys(c).sort((a, b) => c[b] - c[a]);
  const chip = (id, label, cnt) => `<button data-c="${esc(id)}" class="shrink-0 px-4 py-1.5 rounded-full text-[12px] font-bold transition active:scale-95 ${activeCat === id ? 'bg-white text-black shadow-[0_6px_20px_rgba(255,255,255,0.22)]' : 'bg-white/[0.06] text-zinc-400 border border-white/10 hover:border-white/25'}">${esc(label)}${cnt != null ? ` <span class="opacity-50">${cnt}</span>` : ''}</button>`;
  const row = document.getElementById('catRail');
  row.innerHTML = chip('all', 'All Categories', null) + order.map(k => chip(k, k, c[k])).join('');
  row.querySelectorAll('[data-c]').forEach(x => x.onclick = () => {
    activeCat = x.dataset.c; buildCats(); render();
  });
}

/* ================= FILTER + GRID ================= */
function filtered(skipCat) {
  return MATCHES.filter(m =>
    (activeBrand === 'all' || m.brands.has(activeBrand)) &&
    (activeStatus === 'all' || m.status === activeStatus) &&
    (!watchOnly || WATCH.has(m.key)) &&
    (skipCat || activeCat === 'all' || (m.category || 'Other').toUpperCase() === activeCat) &&
    (!query || (m.title + ' ' + m.category).toLowerCase().includes(query.toLowerCase()))
  );
}
function updateWatchUI() {
  const w = document.getElementById('watchCount');
  w.textContent = WATCH.size;
  w.classList.toggle('hidden', !WATCH.size);
  w.classList.toggle('flex', WATCH.size > 0);
}
function openPlayerFromCard(m, el) {
  if (window.Atlas && typeof window.Atlas.openPlayer === 'function') {
    window.Atlas.openPlayer(m, el, activeBrand);
  }
}
function render() {
  const grid = document.getElementById('grid'), empty = document.getElementById('empty');
  const list = filtered();
  const live = list.filter(m => m.status === 'live').length;
  document.getElementById('stats').textContent = `${list.length} MATCHES • ${live} LIVE • ${[...new Set(list.flatMap(m => [...m.brands]))].length} BRANDS${watchOnly ? ' • WATCHLIST' : ''}`;
  updateWatchUI();
  grid.innerHTML = '';
  if (!list.length) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  const frag = document.createDocumentFragment();
  list.forEach((m, i) => {
    const cd = countdown(m.time);
    const badge = m.status === 'live'
      ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-400 text-[10px] font-bold border border-rose-500/35 backdrop-blur-sm"><span class="w-1.5 h-1.5 rounded-full bg-rose-500 live-dot"></span>LIVE</span>`
      : m.status === 'ended'
        ? `<span class="px-2 py-0.5 rounded-md bg-black/50 text-zinc-400 text-[10px] font-bold border border-white/10 backdrop-blur-sm">ENDED</span>`
        : `<span data-cd="${esc(m.time)}" class="px-2 py-0.5 rounded-md bg-black/50 text-zinc-200 text-[10px] font-bold border border-white/10 backdrop-blur-sm">UPCOMING${cd ? ` • ${cd}` : ''}</span>`;
    const marks = [...m.brands].map(b => `<span class="w-6 h-6 rounded-md overflow-hidden flex items-center justify-center p-0.5 border border-white/10" style="background:${BRANDS[b].bg}" title="${esc(BRANDS[b].name)}">${mark(b, 'w-full h-full')}</span>`).join('');
    const flags = m.teams?.length ? `<div class="flex items-center gap-1.5 mt-1.5 flex-wrap">${m.teams.map(t => `<span class="flex items-center gap-1 text-[11px] text-zinc-300">${t.f ? `<img src="${safeUrl(t.f)}" onerror="this.style.display='none'" class="w-4 h-4 rounded-full object-cover bg-white/10"/>` : ''}${esc(t.n || '')}</span>`).join('<span class="text-[10px] text-zinc-500 font-bold">VS</span>')}</div>` : '';
    const saved = WATCH.has(m.key);
    const el = document.createElement('div');
    el.className = 'card-in group rounded-[15px] overflow-hidden border border-white/[0.07] bg-gradient-to-b from-zinc-900/80 to-black/40 backdrop-blur-md hover:border-rose-500/55 hover:shadow-[0_8px_30px_rgba(244,63,94,0.25)] transition-all duration-300 cursor-pointer active:scale-[0.98]';
    el.style.animationDelay = (i % 9) * 45 + 'ms';
    el.innerHTML = `<div class="relative overflow-hidden">
      <img src="${safeUrl(m.image)}" onerror="this.style.opacity=.12" class="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300" loading="lazy" decoding="async"/>
      <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30"></div>
      <div class="absolute top-2 left-2">${badge}</div>
      <button data-bm aria-label="Toggle watchlist" class="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 flex items-center justify-center active:scale-90"><svg class="w-4 h-4 ${saved ? 'text-rose-400 fill-rose-400' : 'text-white'}" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-4-7 4V5z"/></svg></button>
      <div class="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[10px] font-bold border border-white/10"><svg class="w-3 h-3 text-rose-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>${m.streams.filter(s => s.url).length}</div>
      <div class="play-bubble absolute inset-0 m-auto w-12 h-12 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.6)] flex items-center justify-center"><svg class="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></div>
      <div class="absolute bottom-2 left-2 flex gap-1">${marks}</div></div>
      <div class="p-3"><div class="flex items-center justify-between mb-1"><span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">${esc(m.category || 'Sports')}</span><span class="text-[10px] text-zinc-500">${esc(m.time || '')}</span></div>
      <h3 class="text-[14px] font-bold leading-tight line-clamp-2 group-hover:text-rose-400 transition-colors">${esc(m.title)}</h3>${flags}</div>`;
    el.querySelector('[data-bm]').onclick = e => {
      e.stopPropagation();
      WATCH.has(m.key) ? WATCH.delete(m.key) : WATCH.add(m.key);
      saveWatch(); render();
    };
    el.onclick = () => openPlayerFromCard(m, el);
    frag.appendChild(el);
  });
  grid.appendChild(frag);
}
function updateCountdowns() {
  document.querySelectorAll('[data-cd]').forEach(el => {
    const cd = countdown(el.dataset.cd);
    el.textContent = cd ? `UPCOMING • ${cd}` : 'UPCOMING';
  });
}
let cdTick = setInterval(updateCountdowns, 30000);

/* ================= HERO ================= */
let heroList = [], heroIdx = 0, heroTimer = null, heroPause = false;
function buildHero() {
  heroList = filtered().filter(m => m.image && (m.status === 'live' || m.status === 'upcoming')).slice(0, 6);
  heroIdx = 0;
  const hero = document.getElementById('hero');
  if (!heroList.length) { hero.classList.add('hidden'); return; }
  hero.classList.remove('hidden');
  showHero();
  clearInterval(heroTimer);
  heroTimer = setInterval(() => {
    if (!heroPause && heroList.length > 1) { heroIdx = (heroIdx + 1) % heroList.length; showHero(); }
  }, 8000);
}
function showHero() {
  const m = heroList[heroIdx];
  if (!m) return;
  const img = safeUrl(m.image);
  const bg = document.getElementById('heroBg');
  if (img) bg.src = img; else bg.removeAttribute('src');
  const marks = [...m.brands].map(b => `<span class="w-7 h-7 rounded-lg overflow-hidden p-1 border border-white/10" style="background:${BRANDS[b].bg}">${mark(b, 'w-full h-full')}</span>`).join('');
  document.getElementById('heroBody').innerHTML = `
    <div class="flex items-center gap-2 mb-3">${m.status === 'live' ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-400 text-[11px] font-bold border border-rose-500/35"><span class="w-1.5 h-1.5 rounded-full bg-rose-500 live-dot"></span>LIVE NOW</span>` : `<span class="px-2.5 py-1 rounded-md bg-white/[0.08] text-zinc-200 text-[11px] font-bold border border-white/10">UPCOMING${countdown(m.time) ? ` • starts in ${countdown(m.time)}` : ''}</span>`}<span class="text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">${esc(m.category || 'Sports')}</span></div>
    <h2 class="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-3 max-w-2xl">${esc(m.title)}</h2>
    ${m.teams?.length ? `<div class="flex items-center gap-2 mb-4 flex-wrap">${m.teams.map(t => `<span class="flex items-center gap-1.5 text-sm text-zinc-200 font-medium">${t.f ? `<img src="${safeUrl(t.f)}" onerror="this.style.display='none'" class="w-6 h-6 rounded-full object-cover bg-white/10 border border-white/10"/>` : ''}${esc(t.n || '')}</span>`).join('<span class="text-xs text-zinc-500 font-bold">VS</span>')}</div>` : ''}
    <div class="flex items-center gap-3 flex-wrap">
      <button id="heroPlay" class="px-5 py-2.5 rounded-full bg-rose-500 text-white text-sm font-bold shadow-[0_4px_14px_rgba(244,63,94,0.4)] active:scale-95 transition flex items-center gap-2"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Watch Now</button>
      <button id="heroSave" class="px-5 py-2.5 rounded-full bg-white/[0.08] border border-white/15 text-sm font-bold active:scale-95 transition">${WATCH.has(m.key) ? '✓ In Watchlist' : '+ Watchlist'}</button>
      <div class="flex gap-1.5 ml-1">${marks}</div>
    </div>`;
  document.getElementById('heroPlay').onclick = () => openPlayerFromCard(m);
  document.getElementById('heroSave').onclick = () => {
    WATCH.has(m.key) ? WATCH.delete(m.key) : WATCH.add(m.key);
    saveWatch(); render(); showHero();
  };
  document.getElementById('heroDots').innerHTML = heroList.map((_, i) => `<button data-d="${i}" aria-label="Slide ${i + 1}" class="w-1.5 h-1.5 rounded-full transition-all ${i === heroIdx ? 'bg-rose-500 w-4' : 'bg-white/30'}"></button>`).join('');
  document.getElementById('heroDots').querySelectorAll('[data-d]').forEach(d => d.onclick = () => { heroIdx = +d.dataset.d; showHero(); });
  const hb = document.getElementById('heroBody');
  hb.onmouseenter = () => heroPause = true;
  hb.onmouseleave = () => heroPause = false;
}

/* ================= MISC UI ================= */
let toastT;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.opacity = 1;
  t.style.transform = 'translate(-50%,0)';
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translate(-50%,8px)'; }, 2600);
}
let qT;
document.getElementById('searchInput').addEventListener('input', e => {
  clearTimeout(qT);
  qT = setTimeout(() => { query = e.target.value; render(); }, 180);
});
document.getElementById('hdrSearch').onclick = () => document.getElementById('searchInput').focus();
document.getElementById('hdrLive').onclick = () => { activeStatus = 'live'; buildSeg(); render(); buildHero(); toast('🔴 Live matches only'); };
document.getElementById('hdrWatch').onclick = () => { watchOnly = !watchOnly; render(); toast(watchOnly ? '🔖 Watchlist view' : 'Showing all'); };
document.getElementById('refreshBtn').onclick = () => loadAll();
document.getElementById('emptyRetry').onclick = () => loadAll();
window.addEventListener('scroll', () => {
  const f = document.getElementById('fabTop');
  const show = scrollY > 600;
  f.style.opacity = show ? 1 : 0;
  f.style.pointerEvents = show ? 'auto' : 'none';
});
document.getElementById('fabTop').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearInterval(cdTick); heroPause = true; }
  else { cdTick = setInterval(updateCountdowns, 30000); updateCountdowns(); heroPause = false; }
});
document.addEventListener('keydown', e => {
  const isInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
  const P = document.getElementById('player');
  if (e.key === '/' && P && P.classList.contains('hidden') && !isInput) {
    e.preventDefault();
    document.getElementById('searchInput').focus();
  }
});

/* ================= POPSTATE (browser back / forward) ================= */
window.addEventListener('popstate', () => {
  const slug = getMatchParam();
  if (!slug) {
    // match param nahi → player band karo (agar khula hai)
    if (window.Atlas && typeof window.Atlas.closePlayer === 'function') {
      window.Atlas.closePlayer(true);
    }
  } else {
    openFromDeepLink(slug);
  }
});

/* ================= BOOT ================= */
initGuard();
loadAll();

return {
  esc, safeUrl, readLS, toast, mark, BRANDS,
  WATCH, saveWatch, render, buildHero, filtered,
  slugForMatch, buildUrlWithMatch, clearMatchParam, getMatchParam,
  openPlayer: null, closePlayer: null
};

})();
