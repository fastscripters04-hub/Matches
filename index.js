<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"/>
<meta name="theme-color" content="#000000"/>
<meta name="description" content="Atlas Sports — watch live & upcoming matches from every major broadcaster in one place."/>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; img-src 'self' https: data:; media-src 'self' https: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdn.jsdelivr.net https://cdn.tailwindcss.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https:; worker-src 'self' blob:; frame-ancestors 'none'"/>
<meta property="og:title" content="Atlas Sports — Live Matches"/>
<meta property="og:description" content="Live & upcoming matches from every major broadcaster."/>
<meta name="twitter:card" content="summary_large_image"/>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='30' fill='%23f43f5e'/><text x='32' y='44' font-size='34' font-weight='bold' text-anchor='middle' fill='white' font-family='Arial'>A</text></svg>"/>
<meta name="apple-mobile-web-app-capable" content="yes"/>
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
<script src="https://cdn.tailwindcss.com"></script>
<script>tailwind.config={corePlugins:{preflight:false},theme:{extend:{fontFamily:{sans:['Outfit','sans-serif']}}}}</script>
<script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/shaka-player@5.3.3/dist/shaka-player.ui.min.js"></script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/shaka-player@5.3.3/dist/controls.css"/>
<style>
:root{--bg:#050507;--panel:#0d0d13;--panel2:#12121a;--line:rgba(255,255,255,.07);--line2:rgba(255,255,255,.13);--txt:#f2f4f8;--muted:#8b8f9a;--dim:#6b6f7a;--rose:#f43f5e}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:radial-gradient(90% 55% at 50% -10%,rgba(244,63,94,.14),transparent 60%),radial-gradient(60% 40% at 100% 10%,rgba(99,102,241,.07),transparent 70%),var(--bg);background-repeat:no-repeat;color:var(--txt);font-family:Outfit,system-ui,-apple-system,"Segoe UI",sans-serif;overscroll-behavior-y:none;padding-bottom:env(safe-area-inset-bottom);-webkit-font-smoothing:antialiased;min-height:100vh}
body.player-open{overflow:hidden}
button{font:inherit;color:inherit;background:none;border:none;cursor:pointer}
input,select{font:inherit}
img{display:block}
::selection{background:rgba(244,63,94,.35)}
.hidden{display:none!important}
.no-scrollbar::-webkit-scrollbar{display:none}
.no-scrollbar{scrollbar-width:none;-ms-overflow-style:none}
.logo-svg,.logo-img{width:100%;height:100%;display:block}
.logo-svg svg{width:100%;height:100%;display:block}
.logo-img{object-fit:contain}

.topbar{position:sticky;top:0;z-index:40;background:#07070b;border-bottom:1px solid var(--line);padding-top:env(safe-area-inset-top)}
.topbar-inner{max-width:1120px;margin:0 auto;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.brand-pill{display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:999px;background:linear-gradient(145deg,#15151d,#0c0c12);border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);min-width:0}
.brand-logo{width:28px;height:28px;border-radius:50%;background:linear-gradient(145deg,#fb7185,#be123c);display:grid;place-items:center;font-weight:800;font-size:13px;color:#fff;flex:0 0 auto;box-shadow:0 0 12px rgba(244,63,94,.5)}
.brand-name{font-weight:700;font-size:15px;letter-spacing:-.01em;white-space:nowrap}
.meta{font-size:10px;color:var(--muted);font-weight:600}
.warn{color:#fbbf24}
.hide-sm{display:none}
@media(min-width:640px){.hide-sm{display:inline}}
.top-actions{display:flex;gap:8px;flex:0 0 auto}
.icon-btn{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#14141c,#0b0b11);border:1px solid var(--line);position:relative;transition:transform .15s,border-color .2s}
.icon-btn:active{transform:scale(.93)}
.icon-btn svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#refreshIcon.spinning{animation:spin .8s linear infinite}
.count-dot{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:var(--rose);color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center}
.count-dot.light{background:#fff;color:#000}

.rail-section{padding:10px 0 0}
.rail{display:flex;gap:12px;overflow-x:auto;padding:0 16px 4px;max-width:1120px;margin:0 auto}
.brand-item{display:flex;flex-direction:column;align-items:center;gap:5px;flex:0 0 auto}
.brand-tile{width:58px;height:58px;border-radius:16px;border:1px solid var(--line);display:grid;place-items:center;padding:6px;overflow:hidden;transition:transform .15s,border-color .2s;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.brand-item:active .brand-tile{transform:scale(.94)}
.brand-item.active .brand-tile{border-color:rgba(244,63,94,.8);box-shadow:0 0 0 2px rgba(244,63,94,.3)}
.brand-item span{font-size:11px;color:var(--muted);font-weight:600;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.brand-item span i{font-style:normal;color:#5b5f6a}
.brand-item.active span{color:#fff}
.all-ico{width:26px;height:26px;fill:none;stroke:#fb7185;stroke-width:2.2;stroke-linecap:round}

.filters-row{display:flex;gap:10px;align-items:center;max-width:1120px;margin:0 auto;padding:4px 16px 10px;border-bottom:1px solid rgba(255,255,255,.05)}
.seg-wrap{display:flex;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:3px;gap:2px;flex:0 0 auto}
.seg-btn{padding:5px 11px;border-radius:999px;font-size:11px;font-weight:700;color:var(--muted);transition:background .18s,color .18s}
.seg-btn.active{background:#fff;color:#000}
.cat-row{display:flex;gap:8px;overflow-x:auto;flex:1;padding-bottom:2px}
.cat-chip{flex:0 0 auto;padding:6px 13px;border-radius:999px;font-size:12px;font-weight:700;color:var(--muted);background:var(--panel);border:1px solid var(--line);transition:all .18s}
.cat-chip.active{background:#fff;color:#000;border-color:#fff}
.cat-chip .n{opacity:.45;margin-left:4px}

.page{max-width:1120px;margin:0 auto;padding:18px 16px 80px}

.hero{position:relative;border-radius:22px;overflow:hidden;border:1px solid var(--line);margin-bottom:18px;background:#0b0b11;box-shadow:0 18px 40px rgba(0,0,0,.55)}
.hero-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.32}
.hero-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.94),rgba(0,0,0,.62) 55%,rgba(0,0,0,.28))}
.hero-body{position:relative;padding:22px 20px;min-height:225px;display:flex;flex-direction:column;justify-content:center}
.hero-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.hero-cat{font-size:11px;font-weight:700;color:#9aa0ab;text-transform:uppercase;letter-spacing:.08em}
.hero-title{font-size:clamp(22px,5.5vw,38px);font-weight:800;letter-spacing:-.02em;line-height:1.08;margin:0 0 12px;max-width:620px}
.hero-teams{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:16px;font-size:13px;color:#dfe2e8;font-weight:600}
.hero-team{display:flex;align-items:center;gap:6px}
.hero-team img{width:22px;height:22px;border-radius:50%;object-fit:cover;border:1px solid var(--line);background:#1a1a22}
.hero-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.hero-brands{display:flex;gap:6px;margin-left:4px}
.hero-brand{width:26px;height:26px;border-radius:8px;padding:4px;border:1px solid var(--line);display:grid;place-items:center;overflow:hidden}
.hero-dots{position:absolute;bottom:10px;right:14px;display:flex;gap:2px}
.hero-dot{width:18px;height:18px;display:grid;place-items:center;padding:0}
.hero-dot i{display:block;width:6px;height:6px;border-radius:999px;background:rgba(255,255,255,.35);transition:width .25s,background .25s}
.hero-dot.active i{width:18px;background:var(--rose)}

.scores-section{max-width:1120px;margin:0 auto;padding:0 0 18px}
.scores-head{display:flex;align-items:center;gap:8px;padding:0 16px 10px}
.scores-title{font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#dfe2e8;margin:0}
.scores-live-dot{width:7px;height:7px;border-radius:50%;background:var(--rose);animation:pulse 1.4s infinite}
.scores-rail{display:flex;gap:10px;overflow-x:auto;padding:0 16px 4px}
.score-card{flex:0 0 235px;border-radius:16px;background:linear-gradient(165deg,#15151f,#0b0b11);border:1px solid var(--line);padding:12px;box-shadow:inset 0 1px 0 rgba(255,255,255,.07);cursor:pointer;transition:border-color .2s,transform .15s;scroll-snap-align:center}
.score-card:active{transform:scale(.98)}
@media(hover:hover){.score-card:hover{border-color:rgba(244,63,94,.5)}}
.score-top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px}
.score-tag{font-size:9px;font-weight:800;letter-spacing:.06em;padding:2px 6px;border-radius:6px;border:1px solid var(--line2);color:#9aa0ab;flex:0 0 auto}
.score-tag.live{color:#fb7185;border-color:rgba(244,63,94,.4);background:rgba(244,63,94,.12)}
.score-tag.pre{color:#93c5fd;border-color:rgba(59,130,246,.35);background:rgba(59,130,246,.1)}
.score-event{font-size:10px;color:var(--dim);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.score-row{display:flex;align-items:center;gap:8px;padding:4px 0}
.score-flag{width:22px;height:22px;border-radius:50%;object-fit:cover;background:#1a1a22;border:1px solid var(--line);flex:0 0 auto}
.score-team{font-size:12.5px;font-weight:700;color:#e6e8ee;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.score-val{font-size:12.5px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}
.score-val.batting::after{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:#fb7185;margin-left:5px;vertical-align:middle;animation:pulse 1.4s infinite}
.score-info{font-size:10.5px;color:var(--muted);margin-top:6px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}

.badge{display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border-radius:8px;font-size:10px;font-weight:700;border:1px solid var(--line2);background:rgba(0,0,0,.45);color:#e6e8ee}
.badge.live{color:#fb7185;background:rgba(244,63,94,.14);border-color:rgba(244,63,94,.35)}
.badge.ended{color:#9aa0ab}
.dot{width:6px;height:6px;border-radius:50%;background:var(--rose);animation:pulse 1.4s ease-in-out infinite}

.search-head{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:10px}
.section-title{font-size:22px;font-weight:800;letter-spacing:-.02em;margin:0}
.kbd-hint{font-size:10px;color:var(--dim);display:none}
@media(min-width:640px){.kbd-hint{display:block}}
.kbd-hint kbd{padding:2px 6px;border-radius:6px;background:#15151d;border:1px solid var(--line2);color:#c9ccd4}
.search-row{display:flex;gap:10px;align-items:center;margin-bottom:12px}
.search-box{position:relative;flex:1}
.search-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);width:16px;height:16px;fill:none;stroke:#7c818c;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.search-input{width:100%;padding:13px 16px 13px 40px;border-radius:999px;background:var(--panel);border:1px solid var(--line);color:#fff;font-size:14px;outline:none;transition:border-color .2s,background .2s}
.search-input:focus{border-color:rgba(244,63,94,.6);background:#111119}
.search-input::placeholder{color:var(--dim)}
.stats{font-size:11px;letter-spacing:.06em;color:var(--dim);font-weight:600;margin:0 0 14px;text-transform:uppercase}

.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.grid > *{content-visibility:auto;contain-intrinsic-size:auto 280px}
.card{position:relative;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#14141d,#09090d);border:1px solid var(--line);cursor:pointer;transition:transform .16s,border-color .2s;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
@media(hover:hover){.card:hover{border-color:rgba(244,63,94,.55);transform:translateY(-2px)}.card:hover .card-img{transform:scale(1.05)}}
.card:active{transform:scale(.985)}
.card-media{position:relative;aspect-ratio:16/9;overflow:hidden;background:#0b0b11}
.card-img{width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.16,1,.3,1)}
.card-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,.15) 50%,rgba(0,0,0,.25))}
.card-top-left{position:absolute;top:8px;left:8px}
.save-btn{position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.12);display:grid;place-items:center}
.save-btn svg{width:16px;height:16px;stroke:#fff;fill:none;stroke-width:2;stroke-linejoin:round}
.save-btn.saved svg{stroke:#fb7185;fill:#fb7185}
.card-streams{position:absolute;bottom:8px;right:8px;display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:7px;background:rgba(0,0,0,.62);font-size:10px;font-weight:700;border:1px solid rgba(255,255,255,.1)}
.card-streams svg{width:9px;height:9px;fill:#fb7185}
.card-brands{position:absolute;bottom:8px;left:8px;display:flex;gap:4px}
.card-brand{width:22px;height:22px;border-radius:6px;overflow:hidden;padding:2px;border:1px solid rgba(255,255,255,.1);display:grid;place-items:center}
.card-body{padding:12px}
.card-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:10px;color:var(--dim);font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.card-title{font-size:14px;font-weight:700;line-height:1.3;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.card-teams{display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap;font-size:11px;color:#c9ccd4}
.card-teams .team{display:flex;align-items:center;gap:5px}
.team-flag{width:16px;height:16px;border-radius:50%;object-fit:cover;border:1px solid var(--line);background:#1a1a22}
.vs{font-size:9px;font-weight:800;color:var(--dim)}

.skel{background:#15151d;border-radius:8px;animation:pulse 1.5s ease-in-out infinite}
.skel-card{border-radius:16px;overflow:hidden;border:1px solid var(--line)}
.skel-media{aspect-ratio:16/9;border-radius:0}
.skel-body{padding:12px}
.skel-line{height:10px;margin-bottom:8px}
.empty{padding:90px 0;text-align:center}
.empty-emoji{font-size:34px;margin-bottom:10px;display:inline-block;animation:floaty 3.4s ease-in-out infinite}
.empty h3{margin:0;color:#a1a5b0;font-size:15px;font-weight:700}
.empty p{margin:5px 0 0;color:#5e626d;font-size:13px}

.btn-rose{display:inline-flex;align-items:center;gap:7px;padding:9px 18px;border-radius:999px;background:var(--rose);color:#fff;font-size:12px;font-weight:700;box-shadow:0 6px 18px rgba(244,63,94,.3)}
.btn-ghost{padding:9px 18px;border-radius:999px;background:var(--panel2);border:1px solid var(--line2);color:#e6e8ee;font-size:12px;font-weight:700}
.btn-rose.big,.btn-ghost.big{padding:11px 20px;font-size:13px}
.btn-rose:active,.btn-ghost:active{transform:scale(.96)}

.fab{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));width:46px;height:46px;border-radius:50%;background:#14141c;border:1px solid var(--line2);display:grid;place-items:center;opacity:0;pointer-events:none;transition:opacity .25s,transform .15s;z-index:40}
.fab.show{opacity:1;pointer-events:auto}
.fab svg{width:19px;height:19px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,10px);background:#15151d;border:1px solid var(--line2);border-radius:999px;padding:10px 18px;font-size:13px;font-weight:600;opacity:0;pointer-events:none;transition:opacity .22s,transform .22s;z-index:70;max-width:88vw;text-align:center}
.toast.show{opacity:1;transform:translate(-50%,0)}

#player{position:fixed;inset:0;z-index:50;background:#000;display:flex;flex-direction:column}
.p-top{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;border-bottom:1px solid var(--line);background:#07070b}
.p-brand{width:36px;height:36px;border-radius:10px;overflow:hidden;padding:3px;border:1px solid var(--line);flex:0 0 auto;display:grid;place-items:center}
.p-info{min-width:0;flex:1}
.p-title{font-size:14px;font-weight:700;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p-sub{font-size:11px;color:var(--muted);margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.p-score{display:flex;flex-direction:column;gap:3px;padding:8px 14px;background:#0b0b11;border-bottom:1px solid var(--line)}
.p-score-row{display:flex;align-items:center;gap:7px;font-size:11.5px}
.p-score-flag{width:18px;height:18px;border-radius:50%;object-fit:cover;border:1px solid var(--line);background:#1a1a22;flex:0 0 auto}
.p-score-team{font-weight:700;color:#dfe2e8;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p-score-val{font-weight:800;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}
.p-score-val.batting::after{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:#fb7185;margin-left:5px;vertical-align:middle;animation:pulse 1.4s infinite}
.p-score-info{font-size:10px;color:var(--muted);font-weight:600;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

#pStage{position:relative;width:100%;background:#000;aspect-ratio:16/9;max-height:50vh;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
#video{width:100%;height:100%;object-fit:contain;background:#000}
#pStage:fullscreen,#pStage:-webkit-full-screen{aspect-ratio:auto;max-height:none;width:100vw;height:100vh}
#pStage:fullscreen #video,#pStage:-webkit-full-screen #video{width:100vw;height:100vh;object-fit:contain}
#pBuffer{position:absolute;inset:0;margin:auto;width:38px;height:38px;border-radius:50%;border:2px solid rgba(244,63,94,.9);border-top-color:transparent;animation:spin .8s linear infinite;z-index:10}
#pCenter{position:absolute;inset:0;margin:auto;width:62px;height:62px;border-radius:50%;background:rgba(244,63,94,.92);display:grid;place-items:center;box-shadow:0 0 26px rgba(244,63,94,.5);z-index:10}
#pCenter svg{width:26px;height:26px;fill:#fff;margin-left:3px}
#pPanel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(0,0,0,.88);z-index:20}
.p-panel-icon{font-size:28px;margin-bottom:8px}
.p-panel-msg{font-size:14px;font-weight:700;margin:0 0 4px;color:#f2f4f8}
.p-panel-sub{font-size:11px;color:var(--muted);margin:0 0 12px;max-width:420px}
.p-panel-btns{display:flex;gap:8px}
.p-controls{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:10px;padding:26px 10px 8px;background:linear-gradient(to top,rgba(0,0,0,.9),transparent);z-index:10}
.p-btn{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.1);flex:0 0 auto;color:#fff}
.p-btn.small{width:30px;height:30px;background:none}
.p-btn svg{width:15px;height:15px}
.p-btn.small svg{width:17px;height:17px}
.p-time{font-size:11px;color:#d5d8de;font-wei
