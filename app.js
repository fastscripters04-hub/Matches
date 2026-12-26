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
  return fetch(url, { signal: c.signal, cache: 'no-store' }).finally(() => clearTimeout(t))
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
};

/* CORS-proxy fallback — Sportskeeda cmc2 sirf sportskeeda origin allow karta hai */
const PROXIES = [
  u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
  u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u),
  u => 'https://corsproxy.io/?url=' + encodeURIComponent(u)
];
async function fetchAny(url, ms = 9000) {
  try { return await fetchJson(url, ms); } catch (_) {}
  for (const p of PROXIES) {
    try { return await fetchJson(p(url), ms); } catch (_) {}
  }
  throw new Error('fetch failed');
}

function initGuard() {
  if (IS_DEV) return;
  if (location.protocol === 'http:') { location.replace('https://' + location.host + location.pathname + location.search); return; }
  if (!window.isSecureContext) return;
  const touch = (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);
  if (touch) return;
  document.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    const blocked = e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['i','j','c','k'].includes(k)) || (e.ctrlKey && ['u','s'].includes(k)) || (e.metaKey && e.altKey && ['i','j','c','k'].includes(k));
    if (blocked) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  try { ['log','info','warn','error','debug','table','dir','trace','clear','group','groupEnd','time','timeEnd','count','assert'].forEach(m => { try { console[m] = () => {}; } catch(_){} }); } catch(_){}
  if (window.top !== window.self) { try { window.top.location = window.self.location; } catch(_) { document.body.innerHTML = ''; } }
}

const R = 'https://raw.githubusercontent.com/tv-logo/tv-logos/main/countries/';
const SVG = {
  dazn: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#0b0b0b"/><text x="32" y="39" text-anchor="middle" font-family="Outfit,Arial" font-weight="800" font-size="17" fill="#fff" letter-spacing="1">DAZN</text></svg>`,
  peacock: `<svg viewBox="0 0 64 64"><g transform="translate(32,44)">${['#F6C700','#F08000','#E4002B','#7B2FBE','#0085CA','#00A651'].map((c,i)=>`<path d="M0 0 C -5 -14 -4 -26 0 -32 C 4 -26 5 -14 0 0" fill="${c}" transform="rotate(${-62+i*25})"/>`).join('')}</g><circle cx="32" cy="46" r="3.4" fill="#fff"/></svg>`,
  hotstar: `<svg viewBox="0 0 64 64"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#85DAFF"/><stop offset="1" stop-color="#0064FF"/></linearGradient></defs><path d="M32 10 L36 24 L50 28 L36 32 L32 46 L28 32 L14 28 L28 24 Z" fill="url(#hg)"/><text x="32" y="57" text-anchor="middle" font-family="Outfit,Arial" font-weight="800" font-size="11" fill="#fff">Hotstar</text></svg>`,
  fancode: `<svg viewBox="0 0 64 64"><path d="M26 20 L44 30 L26 40 Z" fill="#1CE783"/><text x="32" y="54" text-anchor="middle" font-family="Outfit,Arial" font-weight="800" font-size="11" fill="#fff" letter-spacing=".5">FANCODE</text></svg>`
};
const BRANDS = {
  willow: { name:'Willow', img:R+'united-states/willow-us.png', bg:'linear-gradient(160deg,#062b22,#04150f)' },
  fox: { name:'Fox', img:R+'united-states/fox-sports-1-us.png', bg:'linear-gradient(160deg,#001a3d,#000c1f)' },
  sky: { name:'Sky', img:R+'united-kingdom/sky-sports-icon-uk.png', bg:'linear-gradient(160deg,#00263f,#00101c)' },
  tnt: { name:'TNT', img:R+'united-kingdom/tnt-sports-1-uk.png', bg:'linear-gradient(160deg,#1a0008,#000)' },
  hotstar: { name:'Hotstar', svg:SVG.hotstar, bg:'linear-gradient(160deg,#0b1030,#05060f)' },
  fancode: { name:'FanCode', svg:SVG.fancode, bg:'linear-gradient(160deg,#001a10,#000)' },
  sony: { name:'Sony', img:R+'india/sony-ten-1-in.png', bg:'linear-gradient(160deg,#00141a,#000)' },
  dazn: { name:'DAZN', svg:SVG.dazn, bg:'linear-gradient(160deg,#0a0a0a,#000)' },
  peacock: { name:'Peacock', svg:SVG.peacock, bg:'linear-gradient(160deg,#0a0714,#000)' },
  paramount: { name:'Paramount+', img:R+'united-states/paramount-plus-us.png', bg:'linear-gradient(160deg,#001a3d,#000a1f)' }
};
const mark = (id) => {
  const b = BRANDS[id]; if (!b) return '';
  return b.svg ? `<span class="logo-svg">${b.svg}</span>` : `<img class="logo-img" src="${safeUrl(b.img)}" alt="${esc(b.name)}" loading="lazy" onerror="this.style.display='none'">`;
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

const SOURCES = [
  { id:'allinone', url:'https://sonujson-v6.pages.dev/Data/events/allinone.json' },
  { id:'willow', url:'https://raw.githubusercontent.com/srhady/willow-event/refs/heads/main/live_sports.json' },
  { id:'monirul', url:'https://raw.githubusercontent.com/sm-monirulislam/Upcoming-and-Live-Sports-Data/main/Sports_data.json' },
  { id:'sonyliv', url:'https://raw.githubusercontent.com/drmlive/sliv-live-events/refs/heads/main/sonyliv.json' }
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
    streams: (e.streams || []).map(s => ({ name: s.title || 'Stream', url: s.link || '', type: detectType(s.link, s.type), kidkey: s.api || '' })).filter(s => s.url)
  })),
  willow: d => (d.Matches || []).map(e => {
    const st = [], seen = new Set();
    const addAny = src => {
      if (!src) return;
      const pushOne = (name, u) => {
        if (typeof u !== 'string' || !/^https?:\/\//i.test(u)) return;
        const key = u.split('?')[0]; if (seen.has(key)) return; seen.add(key);
        st.push({ name: name || 'Stream', url: u, type: detectType(u), kidkey: e.drm_key || '' });
      };
      if (typeof src === 'string') pushOne('Stream', src);
      else if (Array.isArray(src)) src.forEach((u, idx) => pushOne('Server ' + (idx + 1), u));
      else if (typeof src === 'object') Object.entries(src).forEach(([name, u]) => pushOne(name, u));
    };
    addAny(e.stream_url_alpha); addAny(e.stream_url_bravo);
    if (!st.length && e.stream_url) addAny(e.stream_url);
    return { title: e.title || 'Match', category: 'Cricket', status: normStatus(e.status), time: e.time || '', image: e.cover_image || '', teams: [], streams: st };
  }),
  monirul: d => (d.matches || []).map(e => ({
    title: e.event_name, category: e.Category, status: normStatus(e.status),
    time: e.eventInfo?.startTime || '', image: e.eventInfo?.event_logo,
    teams: [{ n: e.eventInfo?.teamA, f: e.eventInfo?.teamAFlag }, { n: e.eventInfo?.teamB, f: e.eventInfo?.teamBFlag }],
    streams: (e.streams || []).filter(s => s.stream_url).map(s => ({
      name: s.channel_name || 'Stream', url: s.stream_url, type: detectType(s.stream_url, s.type),
      kidkey: (s.kid && s.key) ? `${s.kid}:${s.key}` : (s.drm_key || '')
    }))
  })),
  sonyliv: d => (d.matches || []).map(e => ({
    title: e.event_name, category: e.event_category, status: e.isLive ? 'live' : 'upcoming', time: '', image: e.src, teams: [],
    streams: [{ name: e.broadcast_channel || 'SonyLIV', url: '', type: 'm3u8', kidkey: '' }]
  }))
};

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
function parseTime(t) { if (!t) return null; try { const d = new Date(t.replace(/\s(IST|BDT)$/,'').replace('Tomorrow','').replace('Live at','')); return isNaN(d) ? null : d; } catch (_) { return null; } }
function countdown(t) { const d = parseTime(t); if (!d) return null; const ms = d - Date.now(); if (ms < 0 || ms > 72 * 3600e3) return null; const h = Math.floor(ms / 3600e3), m = Math.floor(ms % 3600e3 / 60e3); return h ? `${h}h ${m}m` : `${m}m`; }

/* deep-link slug */
const SHORT = { 'INDIA':'ind','SRI LANKA':'sl','AUSTRALIA':'aus','NEW ZEALAND':'nz','ENGLAND':'eng','SOUTH AFRICA':'sa','PAKISTAN':'pak','WEST INDIES':'wi','BANGLADESH':'ban','SYDNEY THUNDER':'thu','SYDNEY SIXERS':'six' };
const teamShort = t => { const u = (t || '').toUpperCase().trim(); if (SHORT[u]) return SHORT[u]; return u.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,6) || 't'; };
const slugForMatch = (m, brand) => {
  const t = (m.title || '').match(/(.+?)\s+vs\.?\s+(.+?)(?:\s*[-–]|\s*$)/i);
  const base = t ? `${teamShort(t[1])}_vs_${teamShort(t[2])}` : ((m.title || 'match').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40));
  const b = brand && brand !== 'all' ? brand : 'all';
  return b !== 'all' ? `${base}-${b}` : base;
};
const parseSlug = slug => {
  if (!slug) return null;
  const raw = slug.toLowerCase();
  let brand = null, base = raw;
  for (const b of Object.keys(BRANDS)) { if (raw.endsWith('-' + b)) { brand = b; base = raw.slice(0, -(b.length + 1)); break; } }
  const parts = base.split('_vs_');
  if (parts.length === 2) return { teamA: parts[0], teamB: parts[1], brand };
  return { titleSlug: base, brand };
};
const matchSlugMatch = (m, parsed) => {
  if (!parsed) return false;
  if (parsed.teamA && parsed.teamB) {
    const t = (m.title || '').match(/(.+?)\s+vs\.?\s+(.+?)(?:\s*[-–]|\s*$)/i);
    if (!t) return false;
    const a = teamShort(t[1]), b = teamShort(t[2]);
    const set = new Set([a, b]);
    return set.has(parsed.teamA) && set.has(parsed.teamB) && parsed.teamA !== parsed.teamB;
  }
  if (parsed.titleSlug) {
    const s = (m.title || '').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40);
    return s === parsed.titleSlug;
  }
  return false;
};
const buildUrlWithMatch = slug => { const url = new URL(location.href); url.searchParams.set('match', slug); return url.pathname + url.search + url.hash; };
const clearMatchParam = () => { const url = new URL(location.href); url.searchParams.delete('match'); return url.pathname + url.search + url.hash; };
const getMatchParam = () => new URLSearchParams(location.search).get('match');

/* ================= SPORTSKEEDA LIVE SCORES ================= */
let SK_MATCHES = [], skLoadedAt = 0;
const TEAM_CODES = {
  'INDIA':'IND','IND':'IND','SRI LANKA':'SL','SL':'SL','AUSTRALIA':'AUS','AUS':'AUS','NEW ZEALAND':'NZ','NZ':'NZ',
  'ENGLAND':'ENG','ENG':'ENG','SOUTH AFRICA':'SA','SA':'SA','PAKISTAN':'PAK','PAK':'PAK','WEST INDIES':'WI','WI':'WI',
  'BANGLADESH':'BAN','BAN':'BAN','AFGHANISTAN':'AFG','AFG':'AFG','IRELAND':'IRE','IRE':'IRE','ZIMBABWE':'ZIM','ZIM':'ZIM',
  'SCOTLAND':'SCO','SCO':'SCO','NEPAL':'NEP','NEP':'NEP','OMAN':'OMA','UAE':'UAE','NAMIBIA':'NAM','NETHERLANDS':'NED','USA':'USA'
};
function teamCode(name) {
  const u = (name || '').toUpperCase().replace(/\s+/g,' ').trim();
  if (TEAM_CODES[u]) return TEAM_CODES[u];
  const base = u.replace(/ WOMEN$/,'');
  if (TEAM_CODES[base]) return TEAM_CODES[base] + '-W';
  return u.replace(/[^A-Z0-9]/g,'').slice(0,3) || null;
}
function atlasTeams(m) {
  if (m.teams?.length) return m.teams.map(t => t.n).filter(Boolean);
  const t = (m.title || '').match(/(.+?)\s+vs\.?\s+(.+?)(?:\s*[-–]|\s*,|\s*$)/i);
  return t ? [t[1], t[2]] : [];
}
function normSk(m) {
  const clean = s => String(s || '').replace(/^\*/, '').trim();
  return {
    id: m.id, status: m.status || 'pre', inPlay: !!m.in_play,
    t1: m.t1 || '', t2: m.t2 || '', t1Key: (m.t1_key || '').toUpperCase(), t2Key: (m.t2_key || '').toUpperCase(),
    t1Score: clean(m.t1_score), t2Score: clean(m.t2_score),
    t1Flag: m.t1_flag || '', t2Flag: m.t2_flag || '',
    result: m.result || '', info: m.info || '', datetime: m.datetime || '',
    event: m.event || '', venue: m.venue || '', link: m.link || '',
    short: m.short_name || '', currentlyBatting: m.currently_batting || ''
  };
}
async function loadScores() {
  try {
    const j = await fetchAny('https://push.sportskeeda.com/get-cricket-matches/featured');
    const arr = (j.matches || []).map(normSk);
    const order = { live: 0, pre: 1, post: 2 };
    arr.sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3));
    SK_MATCHES = arr;
    skLoadedAt = Date.now();
    renderScores();
    if (window.Atlas && window.Atlas.refreshPlayerScore) {
      try { window.Atlas.refreshPlayerScore(); } catch (_) {}
    }
  } catch (_) { /* keep old */ }
}
function renderScores() {
  const sec = document.getElementById('scoresSection');
  const rail = document.getElementById('scoresRail');
  if (!sec || !rail) return;
  const list = SK_MATCHES.filter(s => s.t1 && s.t2).slice(0, 12);
  if (!list.length) { sec.classList.add('hidden'); return; }
  sec.classList.remove('hidden');
  rail.innerHTML = list.map(s => {
    const st = s.status === 'live' ? 'LIVE' : s.status === 'pre' ? 'UPCOMING' : 'RESULT';
    const tagCls = s.status === 'live' ? 'live' : s.status === 'pre' ? 'pre' : '';
    let info = s.result || s.info || '';
    if (!info && s.status === 'pre' && s.datetime) {
      const d = new Date(s.datetime);
      info = isNaN(d) ? '' : 'Starts ' + d.toLocaleString([], { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
    }
    const bat1 = s.currentlyBatting && s.currentlyBatting.toLowerCase() === s.t1.toLowerCase();
    const bat2 = s.currentlyBatting && s.currentlyBatting.toLowerCase() === s.t2.toLowerCase();
    return `<div class="score-card" data-sk="${esc(s.id)}" role="button" tabindex="0">
      <div class="score-top"><span class="score-tag ${tagCls}">${st}</span><span class="score-event">${esc(s.event || s.short || '')}</span></div>
      <div class="score-row">${s.t1Flag ? `<img class="score-flag" src="${safeUrl(s.t1Flag)}" onerror="this.style.visibility='hidden'" loading="lazy">` : ''}<span class="score-team">${esc(s.t1)}</span><span class="score-val ${bat1 ? 'batting' : ''}">${esc(s.t1Score)}</span></div>
      <div class="score-row">${s.t2Flag ? `<img class="score-flag" src="${safeUrl(s.t2Flag)}" onerror="this.style.visibility='hidden'" loading="lazy">` : ''}<span class="score-team">${esc(s.t2)}</span><span class="score-val ${bat2 ? 'batting' : ''}">${esc(s.t2Score)}</span></div>
      <div class="score-info">${esc(info)}</div>
    </div>`;
  }).join('');
  rail.querySelectorAll('[data-sk]').forEach(card => {
    card.onclick = () => {
      const sk = SK_MATCHES.find(x => x.id === card.dataset.sk);
      if (!sk) return;
      const codes = [sk.t1Key, sk.t2Key].filter(Boolean).sort().join('|');
      const atlas = MATCHES.find(m => {
        const c = atlasTeams(m).map(teamCode).filter(Boolean).sort().join('|');
        return c && c === codes;
      });
      if (atlas && window.Atlas && window.Atlas.openPlayer) window.Atlas.openPlayer(atlas, null, activeBrand);
      else if (sk.link) window.open(sk.link, '_blank', 'noopener');
    };
  });
}
function findSkMatch(m) {
  if (!SK_MATCHES.length || !m) return null;
  const names = atlasTeams(m);
  const codes = names.map(teamCode).filter(Boolean).sort().join('|');
  if (codes) {
    const byCode = SK_MATCHES.find(s => {
      const sc = [s.t1Key, s.t2Key].filter(Boolean).sort().join('|');
      return sc && sc === codes;
    });
    if (byCode) return byCode;
  }
  const ln = names.map(n => (n || '').toLowerCase()).filter(Boolean);
  if (ln.length === 2) {
    return SK_MATCHES.find(s => {
      const a = (s.t1 || '').toLowerCase(), b = (s.t2 || '').toLowerCase();
      return (ln[0] && (a === ln[0] || a.includes(ln[0]) || ln[0].includes(a))) &&
             (ln[1] && (b === ln[1] || b.includes(ln[1]) || ln[1].includes(b)));
    }) || null;
  }
  return null;
}
async function fetchSkDetail(sk) {
  if (!sk || !sk.id) return null;
  try { return await fetchAny('https://cmc2.sportskeeda.com/live-cricket-score/' + sk.id + '/ajax'); }
  catch (_) { return null; }
}

  /* ================= LOAD ================= */
function skeletons() {
  const box = document.getElementById('skeleton'); let h = '';
  for (let i = 0; i < 6; i++) h += `<div class="skel-card"><div class="skel skel-media"></div><div class="skel-body"><div class="skel skel-line" style="width:35%"></div><div class="skel skel-line" style="width:80%"></div><div class="skel skel-line" style="width:55%;margin-bottom:0"></div></div></div>`;
  box.innerHTML = h;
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
  const mp = getMatchParam();
  if (mp) openFromDeepLink(mp);
  loadScores();
}
function openFromDeepLink(slug) {
  const parsed = parseSlug(slug);
  if (!parsed) return;
  const m = MATCHES.find(x => matchSlugMatch(x, parsed));
  if (!m) { toast('⚠ Match not found'); return; }
  if (window.Atlas && typeof window.Atlas.openPlayer === 'function') window.Atlas.openPlayer(m, null, parsed.brand || 'all');
}
function updateHealth() {
  const c = document.getElementById('healthChip');
  if (failedSources.length) { c.textContent = `⚠ ${failedSources.length}`; c.classList.remove('hidden'); c.title = failedSources.join(', ') + ' unreachable'; }
  else c.classList.add('hidden');
}
setInterval(() => {
  const s = Math.round((Date.now() - loadedAt) / 1000);
  document.getElementById('updatedAgo').textContent = s < 60 ? `${s}s ago` : `${Math.round(s / 60)}m ago`;
}, 10000);
setInterval(() => loadAll(true), 300000);
setInterval(loadScores, 60000);

/* rails */
function buildRail() {
  const c = {};
  MATCHES.forEach(m => m.brands.forEach(b => c[b] = (c[b] || 0) + 1));
  const order = Object.keys(BRANDS).filter(b => c[b]).sort((a, b) => c[b] - c[a]);
  const item = (id, inner, label, cnt) => `<button class="brand-item ${activeBrand === id ? 'active' : ''}" data-b="${esc(id)}"><div class="brand-tile" style="background:${id === 'all' ? 'linear-gradient(160deg,#2a0a12,#000)' : BRANDS[id].bg}">${inner}</div><span>${esc(label)} <i>${cnt}</i></span></button>`;
  let html = item('all', `<svg class="all-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 010 18M12 3a15 15 0 000 18"/></svg>`, 'All', MATCHES.length);
  order.forEach(b => html += item(b, mark(b), BRANDS[b].name, c[b]));
  const rail = document.getElementById('brandRail');
  rail.innerHTML = html;
  rail.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { activeBrand = x.dataset.b; buildRail(); buildCats(); render(); buildHero(); });
}
function buildSeg() {
  const el = document.getElementById('segStatus');
  const opts = [['all','All'],['live','● Live'],['upcoming','Upcoming'],['ended','Ended']];
  el.innerHTML = opts.map(([k, l]) => `<button class="seg-btn ${activeStatus === k ? 'active' : ''}" data-s="${k}">${l}</button>`).join('');
  el.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { activeStatus = x.dataset.s; buildSeg(); render(); buildHero(); });
}
function buildCats() {
  const pool = filtered(true); const c = {};
  pool.forEach(m => { const k = (m.category || 'Other').toUpperCase(); c[k] = (c[k] || 0) + 1; });
  const order = Object.keys(c).sort((a, b) => c[b] - c[a]);
  const chip = (id, label, cnt) => `<button class="cat-chip ${activeCat === id ? 'active' : ''}" data-c="${esc(id)}">${esc(label)}${cnt != null ? `<span class="n">${cnt}</span>` : ''}</button>`;
  const row = document.getElementById('catRail');
  row.innerHTML = chip('all', 'All Categories', null) + order.map(k => chip(k, k, c[k])).join('');
  row.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { activeCat = x.dataset.c; buildCats(); render(); });
}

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
  w.style.display = WATCH.size ? 'grid' : 'none';
}
function openPlayerFromCard(m, el) {
  if (window.Atlas && typeof window.Atlas.openPlayer === 'function') window.Atlas.openPlayer(m, el, activeBrand);
}
function render() {
  const grid = document.getElementById('grid'), empty = document.getElementById('empty');
  const list = filtered();
  const live = list.filter(m => m.status === 'live').length;
  document.getElementById('stats').textContent = `${list.length} MATCHES • ${live} LIVE • ${[...new Set(list.flatMap(m => [...m.brands]))].length} BRANDS${watchOnly ? ' • WATCHLIST' : ''}`;
  updateWatchUI();
  grid.innerHTML = '';
  if (!list.length) { empty.classList.remove('hidden'); grid.classList.add('hidden'); return; }
  empty.classList.add('hidden'); grid.classList.remove('hidden');
  const frag = document.createDocumentFragment();
  list.forEach(m => {
    const cd = countdown(m.time);
    let badge;
    if (m.status === 'live') badge = `<span class="badge live"><span class="dot"></span>LIVE</span>`;
    else if (m.status === 'ended') badge = `<span class="badge ended">ENDED</span>`;
    else badge = `<span class="badge" data-cd="${esc(m.time)}">UPCOMING${cd ? ` • ${cd}` : ''}</span>`;
    const brands = [...m.brands].map(b => `<span class="card-brand" style="background:${BRANDS[b].bg}" title="${esc(BRANDS[b].name)}">${mark(b)}</span>`).join('');
    const flags = m.teams?.length ? `<div class="card-teams">${m.teams.map(t => `<span class="team">${t.f ? `<img class="team-flag" src="${safeUrl(t.f)}" onerror="this.style.display='none'">` : ''}${esc(t.n || '')}</span>`).join('<span class="vs">VS</span>')}</div>` : '';
    const saved = WATCH.has(m.key);
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `<div class="card-media">
      <img class="card-img" src="${safeUrl(m.image)}" onerror="this.style.opacity=.12" loading="lazy" decoding="async"/>
      <div class="card-shade"></div>
      <div class="card-top-left">${badge}</div>
      <button class="save-btn ${saved ? 'saved' : ''}" data-bm aria-label="Toggle watchlist"><svg viewBox="0 0 24 24"><path d="M6 4h12a1 1 0 011 1v15l-7-4-7 4V5a1 1 0 011-1z"/></svg></button>
      <div class="card-streams"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>${m.streams.filter(s => s.url).length}</div>
      <div class="card-brands">${brands}</div>
    </div>
    <div class="card-body">
      <div class="card-meta"><span>${esc(m.category || 'Sports')}</span><span>${esc(m.time || '')}</span></div>
      <h3 class="card-title">${esc(m.title)}</h3>
      ${flags}
    </div>`;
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

let heroList = [], heroIdx = 0, heroTimer = null, heroPause = false;
function buildHero() {
  heroList = filtered().filter(m => m.image && (m.status === 'live' || m.status === 'upcoming')).slice(0, 6);
  heroIdx = 0;
  const hero = document.getElementById('hero');
  if (!heroList.length) { hero.classList.add('hidden'); return; }
  hero.classList.remove('hidden');
  showHero();
  clearInterval(heroTimer);
  heroTimer = setInterval(() => { if (!heroPause && heroList.length > 1) { heroIdx = (heroIdx + 1) % heroList.length; showHero(); } }, 8000);
}
function showHero() {
  const m = heroList[heroIdx]; if (!m) return;
  const img = safeUrl(m.image);
  const bg = document.getElementById('heroBg');
  if (img) { bg.src = img; bg.style.display = 'block'; } else bg.style.display = 'none';
  const marks = [...m.brands].map(b => `<span class="hero-brand" style="background:${BRANDS[b].bg}">${mark(b)}</span>`).join('');
  const cd = countdown(m.time);
  const teams = m.teams?.length ? `<div class="hero-teams">${m.teams.map(t => `<span class="hero-team">${t.f ? `<img src="${safeUrl(t.f)}" onerror="this.style.display='none'">` : ''}${esc(t.n || '')}</span>`).join('<span class="vs">VS</span>')}</div>` : '';
  document.getElementById('heroBody').innerHTML = `
    <div class="hero-top">
      ${m.status === 'live' ? `<span class="badge live"><span class="dot"></span>LIVE NOW</span>` : `<span class="badge">UPCOMING${cd ? ` • starts in ${cd}` : ''}</span>`}
      <span class="hero-cat">${esc(m.category || 'Sports')}</span>
    </div>
    <h2 class="hero-title">${esc(m.title)}</h2>
    ${teams}
    <div class="hero-actions">
      <button id="heroPlay" class="btn-rose big"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>Watch Now</button>
      <button id="heroSave" class="btn-ghost big">${WATCH.has(m.key) ? '✓ In Watchlist' : '+ Watchlist'}</button>
      <div class="hero-brands">${marks}</div>
    </div>`;
  document.getElementById('heroPlay').onclick = () => openPlayerFromCard(m);
  document.getElementById('heroSave').onclick = () => { WATCH.has(m.key) ? WATCH.delete(m.key) : WATCH.add(m.key); saveWatch(); render(); showHero(); };
  const dots = document.getElementById('heroDots');
  dots.innerHTML = heroList.map((_, i) => `<button class="hero-dot ${i === heroIdx ? 'active' : ''}" data-d="${i}" aria-label="Slide ${i + 1}"><i></i></button>`).join('');
  dots.querySelectorAll('[data-d]').forEach(d => d.onclick = () => { heroIdx = +d.dataset.d; showHero(); });
  const hb = document.getElementById('heroBody');
  hb.onmouseenter = () => heroPause = true;
  hb.onmouseleave = () => heroPause = false;
}

let toastT;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2400);
}
let qT;
document.getElementById('searchInput').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { query = e.target.value; render(); }, 180); });
document.getElementById('hdrSearch').onclick = () => document.getElementById('searchInput').focus();
document.getElementById('hdrLive').onclick = () => { activeStatus = 'live'; buildSeg(); render(); buildHero(); toast('🔴 Live matches only'); };
document.getElementById('hdrWatch').onclick = () => { watchOnly = !watchOnly; render(); toast(watchOnly ? '🔖 Watchlist view' : 'Showing all'); };
document.getElementById('refreshBtn').onclick = () => { loadAll(); loadScores(); };
document.getElementById('emptyRetry').onclick = () => { loadAll(); loadScores(); };
window.addEventListener('scroll', () => { document.getElementById('fabTop').classList.toggle('show', scrollY > 600); }, { passive: true });
document.getElementById('fabTop').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearInterval(cdTick); heroPause = true; }
  else { cdTick = setInterval(updateCountdowns, 30000); updateCountdowns(); heroPause = false; loadScores(); }
});
document.addEventListener('keydown', e => {
  const isInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
  const P = document.getElementById('player');
  if (e.key === '/' && P && P.classList.contains('hidden') && !isInput) { e.preventDefault(); document.getElementById('searchInput').focus(); }
});
window.addEventListener('popstate', () => {
  const slug = getMatchParam();
  if (!slug) { if (window.Atlas && window.Atlas.closePlayer) window.Atlas.closePlayer(true); }
  else openFromDeepLink(slug);
});

initGuard();
loadAll();

return {
  esc, safeUrl, readLS, toast, mark, BRANDS,
  WATCH, saveWatch, render, buildHero, filtered,
  slugForMatch, buildUrlWithMatch, clearMatchParam, getMatchParam,
  findSkMatch, fetchSkDetail, getSkMatches: () => SK_MATCHES,
  openPlayer: null, closePlayer: null, refreshPlayerScore: null
};
})();
