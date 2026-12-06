/* ===== Frontier Storyboard Kit · App Library v1.1 · core (namespace AL) =====
   Every screen is live HTML/CSS on a 1600×860 canvas (Fluent 2 metrics: 48px app header, 208px site map, 44px command bar).
   AL.screens.<id>(S, T) returns the screen HTML: S = scenario (scenarios/<client>.json), T = theme (themes/<client>.json).
   Images use <img data-a="key"> so the host page (storyboard hyd() or tools/render.mjs) hydrates them from its asset bank. */
const AL=(()=>{
 const P=(d,w=1.3)=>`<path d="${d}" stroke="currentColor" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 const S=b=>`<svg viewBox="0 0 20 20">${b}</svg>`;
 const I={
  waffle:S('<g fill="currentColor">'+[4,10,16].map(y=>[4,10,16].map(x=>`<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')).join('')+'</g>'),
  menu:S(P('M3 5h14M3 10h14M3 15h14',1.4)),
  home:S(P('M3.5 9 10 3.5 16.5 9v7a1 1 0 0 1-1 1h-3.5v-5h-4v5H4.5a1 1 0 0 1-1-1z')),
  clock:S('<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M10 6v4.3l2.8 1.7')),
  pin:S(P('m12.5 3 4.5 4.5-3 1.5-2.5 2.5.5 3.5-1.5 1.5-3-3L4 17l3.5-4-3-3L6 8.5l3.5.5L12 6.5z',1.2)),
  chev:S(P('m6 8 4 4 4-4',1.4)), chevr:S(P('m8 6 4 4-4 4',1.4)), chevl:S(P('m12 6-4 4 4 4',1.4)),
  search:S('<circle cx="8.5" cy="8.5" r="5" stroke="currentColor" stroke-width="1.4" fill="none"/>'+P('m12.5 12.5 4.5 4.5',1.4)),
  plus:S(P('M10 4v12M4 10h12',1.4)),
  gear:S('<circle cx="10" cy="10" r="2.6" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4')),
  help:S('<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M8 8a2 2 0 1 1 2.8 1.8c-.6.3-.8.7-.8 1.4M10 13.6v.2')),
  bell:S(P('M5 13.5V9a5 5 0 0 1 10 0v4.5l1.5 1.5h-13zM8.5 17h3')),
  back:S(P('M16 10H4m5-5-5 5 5 5',1.4)),
  save:S(P('M4 3.5h9.5L16.5 6.5V16a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5zM6.5 3.5v4h6v-4M6.5 16.5v-5h7v5')),
  check:S(P('m5 10.5 3.2 3L15 6.5',2)),
  checkc:S('<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('m6.8 10.2 2.2 2.2 4.3-4.6',1.4)),
  close:S(P('m5 5 10 10M15 5 5 15',1.4)),
  more:S('<g fill="currentColor"><circle cx="4.5" cy="10" r="1.3"/><circle cx="10" cy="10" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/></g>'),
  morev:S('<g fill="currentColor"><circle cx="10" cy="4.5" r="1.3"/><circle cx="10" cy="10" r="1.3"/><circle cx="10" cy="15.5" r="1.3"/></g>'),
  share:S(P('M11 4h5v5M16 4l-7 7M14 12v3.5a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H8')),
  refresh:S(P('M16 10a6 6 0 1 1-1.8-4.3M16 3.5V7h-3.5')),
  mail:S('<rect x="2.5" y="4.5" width="15" height="11" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('m3 5.5 7 5.5 7-5.5')),
  phone:S(P('M6 3h2.5l1.2 3.5L8 8a9 9 0 0 0 4 4l1.5-1.7L17 11.5V14a2 2 0 0 1-2 2A12 12 0 0 1 4 5a2 2 0 0 1 2-2z')),
  note:S(P('M5 3h7l3 3v11H5zM12 3v3h3M7.5 10h5M7.5 13h3.5')),
  task:S('<rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('m6.5 10 2.3 2.3 4.7-4.6',1.4)),
  person:S('<circle cx="10" cy="7" r="3.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M3.5 17c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5')),
  people:S('<circle cx="7.5" cy="7.5" r="2.8" stroke="currentColor" stroke-width="1.3" fill="none"/><circle cx="14" cy="8" r="2.2" stroke="currentColor" stroke-width="1.2" fill="none"/>'+P('M2.5 16c.6-2.7 2.6-4.2 5-4.2s4.4 1.5 5 4.2M13 12c2 0 3.8 1 4.5 3.5')),
  bldg:S(P('M4 17V4.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1V17M12 8h3a1 1 0 0 1 1 1v8M3 17h14M6.5 6.5h3M6.5 9.5h3M6.5 12.5h3')),
  card:S('<rect x="2.5" y="5" width="15" height="10.5" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M2.5 8.5h15M5 12.5h3',1.4)),
  doc:S('<rect x="4.5" y="2.5" width="11" height="15" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M7.5 7h5M7.5 10h5M7.5 13h3',1.2)),
  flow:S('<rect x="2.5" y="3" width="5" height="4" rx="1" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="12.5" y="3" width="5" height="4" rx="1" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="7.5" y="13" width="5" height="4" rx="1" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M5 7v3h10V7M10 10v3')),
  chart:S(P('M3 17h14M5.5 14V9M10 14V5M14.5 14v-3',1.6)),
  dash:S('<rect x="3" y="3" width="6" height="8" rx="1" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="11" y="3" width="6" height="5" rx="1" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="3" y="13" width="6" height="4" rx="1" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="11" y="10" width="6" height="7" rx="1" stroke="currentColor" stroke-width="1.3" fill="none"/>'),
  shield:S(P('M10 2.5 16 5v4.5c0 3.8-2.6 6.6-6 8-3.4-1.4-6-4.2-6-8V5z')),
  warn:S('<path d="M10 3 18 17H2z" fill="currentColor"/>'+'<path d="M10 8v4M10 14.2v.3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'),
  send:S(P('M3 10 17 3.5 13.5 17 10 11z')),
  attach:S(P('M14.5 9.5 9 15a3.5 3.5 0 0 1-5-5l6.5-6.5a2.3 2.3 0 0 1 3.3 3.3L7.5 13a1.1 1.1 0 0 1-1.6-1.6L11.5 6')),
  bolt:S(P('M11 2 4.5 11H10l-1 7 6.5-9H10z')),
  filter:S(P('M3 5h14l-5.5 6.5V16l-3 1.5v-6z')),
  lock:S('<rect x="4.5" y="9" width="11" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M7 9V6.5a3 3 0 0 1 6 0V9')),
  link:S(P('M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1')),
  book:S(P('M4 4.5A1.5 1.5 0 0 1 5.5 3H16v12H5.5A1.5 1.5 0 0 0 4 16.5zM4 16.5A1.5 1.5 0 0 0 5.5 18H16v-3')),
  cal:S('<rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M3 8h14M7 2.5v3M13 2.5v3')),
  chat:S(P('M4 4.5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z')),
  apps:S('<g fill="none" stroke="currentColor" stroke-width="1.3"><rect x="3" y="3" width="5.5" height="5.5" rx="1.2"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.2"/></g>'),
  compose:S(P('M9 4H5a1.5 1.5 0 0 0-1.5 1.5v9.5A1.5 1.5 0 0 0 5 16.5h9.5A1.5 1.5 0 0 0 16 15v-4M14.5 3.5l2 2-6.5 6.5-2.6.6.6-2.6z')),
  sliders:S(P('M4 6h7M15 6h1M4 14h1M9 14h7M13 4v4M7 12v4')),
  play:S('<path d="M6 4.5v11l9-5.5z" fill="currentColor"/>'),
  edit:S(P('M13.5 3.5l3 3L7 16H4v-3z')),
  flag:S(P('M5 17V3.5M5 4h9l-2 3 2 3H5')),
  queue:S(P('M3 5h14M3 10h14M3 15h9M15 13.5l2 1.5-2 1.5')),
  globe:S('<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M3 10h14M10 3c2.2 2 2.2 12 0 14M10 3c-2.2 2-2.2 12 0 14')),
  key:S('<circle cx="7" cy="12" r="3.2" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M9.3 9.7 16 3M13.5 5.5l2 2M12 7l1.5 1.5')),
  eye:S(P('M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5z')+'<circle cx="10" cy="10" r="2.3" stroke="currentColor" stroke-width="1.3" fill="none"/>'),
  block:S('<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M5 5l10 10')),
  download:S(P('M10 3v10M6 9.5l4 4 4-4M4 16.5h12')),
  grid:S('<rect x="3" y="3" width="14" height="14" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M3 8h14M3 12.5h14M8 3v14')),
  bot:S('<rect x="3.5" y="6" width="13" height="10" rx="3" stroke="currentColor" stroke-width="1.3" fill="none"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="12.5" cy="11" r="1.2" fill="currentColor"/>'+P('M10 3v3')),
  plug:S(P('M7 3v4M13 3v4M5 7h10v3a5 5 0 0 1-10 0zM10 15v3')),
  db:S('<ellipse cx="10" cy="5" rx="6" ry="2.3" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M4 5v10c0 1.3 2.7 2.3 6 2.3s6-1 6-2.3V5M4 10c0 1.3 2.7 2.3 6 2.3s6-1 6-2.3')),
  mic:S('<rect x="7.5" y="3" width="5" height="9" rx="2.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M5 10a5 5 0 0 0 10 0M10 15v2.5')),
  video:S('<rect x="2.5" y="5.5" width="11" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('m13.5 9 4-2.5v7l-4-2.5')),
  inbox:S(P('M3 11.5 5 4h10l2 7.5V16H3zM3 11.5h4l1 2h4l1-2h4')),
  list:S(P('M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01',1.6)),
  bulb:S(P('M7 14.5h6M8 17h4M10 2.5a5.5 5.5 0 0 0-3.2 10l.2 1.5h6l.2-1.5A5.5 5.5 0 0 0 10 2.5z')),
  sparkle:S('<path d="M10 2.5c.6 3.6 1.9 4.9 5.5 5.5-3.6.6-4.9 1.9-5.5 5.5-.6-3.6-1.9-4.9-5.5-5.5 3.6-.6 4.9-1.9 5.5-5.5z" fill="currentColor"/><path d="M15.5 12.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5z" fill="currentColor"/>'),
  thumbu:S(P('M6.5 9.5 9.5 3c1.3 0 2 .9 2 2v2.5h4a1.3 1.3 0 0 1 1.3 1.5l-1 6a1.5 1.5 0 0 1-1.5 1.3H6.5zM3.5 9.5h3v7.5h-3z',1.2)),
  thumbd:S(P('M13.5 10.5 10.5 17c-1.3 0-2-.9-2-2v-2.5h-4a1.3 1.3 0 0 1-1.3-1.5l1-6A1.5 1.5 0 0 1 5.7 3.7h7.8zM16.5 10.5h-3V3h3z',1.2)),
  copy:S('<rect x="6.5" y="6.5" width="10" height="10" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M13.5 6.5V4.5a1 1 0 0 0-1-1h-8a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2')),
  emoji:S('<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M7 12c.8 1.2 1.8 1.7 3 1.7s2.2-.5 3-1.7M7.5 8h.01M12.5 8h.01',1.6)),
  activity:S(P('M10 3a5 5 0 0 0-5 5v3.5L3.5 14h13L15 11.5V8a5 5 0 0 0-5-5zM8.5 16.5a1.5 1.5 0 0 0 3 0')),
  wifi:S(P('M3 8a10 10 0 0 1 14 0M5.5 10.5a6.5 6.5 0 0 1 9 0M8 13a3 3 0 0 1 4 0',1.5)+'<circle cx="10" cy="15.5" r="1" fill="currentColor"/>'),
  sort:S(P('M6 4v12M3.5 13.5 6 16l2.5-2.5M14 16V4M11.5 6.5 14 4l2.5 2.5')),
  route:S('<circle cx="5" cy="5" r="2" stroke="currentColor" stroke-width="1.3" fill="none"/><circle cx="15" cy="15" r="2" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M7 5h5.5a2.5 2.5 0 0 1 0 5h-5a2.5 2.5 0 0 0 0 5H13')),
  cloud:S(P('M6 15.5h8.5a3 3 0 0 0 .3-6 4.5 4.5 0 0 0-8.6-1A3.5 3.5 0 0 0 6 15.5z')),
  signal:S('<g fill="currentColor"><rect x="3" y="12" width="2.6" height="4" rx=".6"/><rect x="7.2" y="9" width="2.6" height="7" rx=".6"/><rect x="11.4" y="6" width="2.6" height="10" rx=".6"/><rect x="15.6" y="3" width="2.6" height="13" rx=".6"/></g>'),
  money:S('<rect x="2.5" y="5.5" width="15" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/><circle cx="10" cy="10" r="2" stroke="currentColor" stroke-width="1.3" fill="none"/>'),
  teams:'<svg viewBox="0 0 20 20"><rect x="2" y="5" width="10" height="10" rx="2" fill="#5b5fc7"/><path d="M5 8h4M7 8v5" stroke="#fff" stroke-width="1.4"/><circle cx="15" cy="6" r="2" fill="#7b83eb"/><path d="M13 9h4a1 1 0 0 1 1 1v3a3 3 0 0 1-5 2" fill="#7b83eb"/></svg>'
 };
 const ic=(k,s=16,c='')=>`<i class="al-i" style="inline-size:${s}px;block-size:${s}px;${c?'color:'+c:''}">${I[k]||''}</i>`;
 const img=(k,s=20,r=4,alt='')=>`<img class="al-img" data-a="${k}" alt="${alt}" style="inline-size:${s}px;block-size:${s}px;border-radius:${r}px">`;
 const av=(t,bg,s=28)=>`<span class="al-av" style="background:${bg};inline-size:${s}px;block-size:${s}px;font-size:${Math.round(s*.38)}px">${t}</span>`;
 const pav=(k,s=28,alt='')=>`<img class="al-pav" data-a="${k}" alt="${alt}" style="inline-size:${s}px;block-size:${s}px">`;
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const ini=n=>String(n).split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
 const vars=T=>`--hdr:${T.header};--acc:${T.accent};--accl:${T.accentLight};--accd:${T.accentDark||T.header};--acct:${T.accentText||T.accent}`;
 const root=(cls,T,inner)=>`<div class="d365 al ${cls}" style="${vars(T)}">${inner}</div>`;
 const pill=(t,bg,fg)=>`<span class="al-pill" style="background:${bg};color:${fg}">${t}</span>`;
 const fit=(el,T)=>{const f=()=>{el.querySelectorAll('.al').forEach(d=>{const sc=Math.min(el.clientHeight/860,el.clientWidth/1500);d.style.setProperty('--s',sc);d.style.inlineSize=(el.clientWidth/sc)+'px';d.style.blockSize=(el.clientHeight/sc)+'px';});};f();if(T){T.push(setTimeout(f,60));T.push(setTimeout(f,900));}};
 const final=el=>{el.querySelectorAll('.al [data-t]').forEach(e=>e.classList.add('on'));el.querySelectorAll('.al [data-done]').forEach(e=>e.classList.add('done'));};
 return {I,ic,img,av,pav,esc,ini,vars,root,pill,fit,final,screens:{},version:'1.1'};
})();

/* ===== App Library v1.1 · model-driven app shell (Dynamics 365 / Power Apps, unified interface, Fluent 2 refresh) ===== */
AL.mda={
 /* 48px app header: waffle · product · divider · client white wordmark (theme) · app name · search · icons · Copilot · signed-in user */
 hd(T,o){const {ic,img,esc}=AL;return `<div class="m-hd">${ic('waffle',18,'#fff')}<b class="m-prod">${esc(o.product||'Dynamics 365')}</b><span class="m-sep"></span>${T.wordmark?`<img class="m-wm" data-a="${T.wordmark}" alt="${esc(T.name)}">`:''}<span class="m-app">${esc(o.app)}</span>${o.tag?`<span class="m-tag" style="font-size:12px;color:#dbe7ff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);border-radius:4px;padding:1px 7px;white-space:nowrap">${esc(o.tag)}</span>`:''}<div class="m-srch">${ic('search',15,'#616161')}${esc(o.search||'Search')}</div><div class="m-ri">${(o.icons||['plus','filter','gear','help']).map(k=>ic(k,18,'#fff')).join('')}<span class="m-hcop">${img('i-copilot',16,0)}Copilot</span>${o.me?`<img class="m-me" data-a="${o.me}" alt="${esc(o.meName||'')}">`:''}</div></div>`;},
 /* session tabs (Copilot Service workspace multisession): Home · Inbox · open sessions */
 tabs(list,on,lbl){const {ic,esc}=AL;return `<div class="m-tabs"><span>${ic('menu',16,'#424242')}</span><span>${ic('home',14)}Home</span><span>${ic('inbox',14)}Inbox</span>${list.map((t,i)=>`<span class="${i===on?'on':''}">${t.ic?ic(t.ic,14,i===on?'var(--acct)':''):''}${esc(t.t||t)}<i class="m-x">${ic('close',10)}</i></span>`).join('')}${lbl?`<em class="m-lbl">${esc(lbl)}</em>`:''}</div>`;},
 /* 208px site map; groups: [['Group'],[icon,label,expand?],...] */
 nav(items,on,area){const {ic,esc}=AL;return `<nav class="m-nav"><div class="m-ni">${ic('menu',16)}</div>${items.map(n=>n.length===1?`<div class="m-ng">${esc(n[0])}</div>`:`<div class="m-ni ${n[1]===on?'on':''}">${ic(n[0],16)}<span>${esc(n[1])}</span>${n[2]?ic('chev',12):''}</div>`).join('')}<div class="m-nf"><span class="m-ar">${esc(area[0])}</span>${esc(area[1])}${ic('chev',12)}</div></nav>`;},
 /* 44px command bar: [icon,label] or '|' separator; share button on the right */
 cmd(items,share=true){const {ic,esc}=AL;return `<div class="m-cmd">${items.map(x=>x==='|'?'<span class="m-cs"></span>':`<span>${x[0]?ic(x[0],15):''}${x[1]?esc(x[1]):''}</span>`).join('')}${share?`<span class="m-shr">${ic('share',14,'#fff')}Share${ic('chev',11,'#fff')}</span>`:''}</div>`;},
 /* field row; v can be text or {lk,ic|av|img} lookup */
 f(l,v,req){const {ic,img,av,esc,ini}=AL;let h;if(v&&typeof v==='object'){h=`<span class="m-lk">${v.img?`<img data-a="${v.img}" alt="" style="inline-size:18px;block-size:18px;border-radius:50%;object-fit:cover">`:v.av?av(ini(v.lk),v.av,18):ic(v.ic||'person',14,'var(--acct)')}${esc(v.lk)}</span>`;}else h=esc(v);return `<div class="m-f"><label>${esc(l)}${req?'<i>*</i>':''}</label><div class="m-v">${h}</div></div>`;}
};

/* ===== Screen: teams-copilot-chat · Microsoft Teams (new Teams) · Microsoft 365 Copilot chat =====
   Release: Teams 2026 · Copilot Chat in Teams. Title bar with search, left app bar, chat list with Copilot pinned, Copilot conversation
   grounded in mail, meetings, chats and Dynamics 365 (citations + sources), suggested follow-ups, compose box.
   Scenario key: S.teams. */
AL.screens.teamsCopilot=function(S,T){
 const {ic,img,av,pav,esc,ini}=AL,C=S.teams,P=S.persona;
 const apps=[['activity','Activity'],['chat','Chat',1],['people','Teams'],['cal','Calendar'],['phone','Calls'],['cloud','OneDrive'],['copilot','Copilot'],['apps','Apps']];
 const bar=`<nav class="tq-ab">${apps.map(a=>`<div class="tq-ai ${a[2]?'on':''}">${a[0]==='copilot'?img('i-copilot',22,0):ic(a[0],22)}<small>${a[1]}</small></div>`).join('')}</nav>`;
 const cols=['#5b5fc7','#0f6cbd','#107c10','#ca5010','#8764b8'];
 const list=`<aside class="tq-cl"><div class="tq-clh"><b>Chat</b><span>${ic('more',16)}${ic('filter',16)}${ic('video',18)}${ic('compose',17)}</span></div>
  <div class="tq-sec">Copilot</div>${C.chats.filter(c=>c[1]==='copilot').map(c=>`<div class="tq-ci on">${img('i-copilot',30,0)}<div><b>${esc(c[0])}</b><small>Your AI companion at work</small></div></div>`).join('')}
  <div class="tq-sec">Recent</div>${C.chats.filter(c=>c[1]!=='copilot').map((c,i)=>`<div class="tq-ci">${av(ini(c[0]),cols[i%5],30)}<div><b>${esc(c[0])}</b><small>${esc(c[2]||['Prep notes for Thursday','3 new exceptions flagged','Stand-up moved to 9:00','Agenda shared'][i]||'')}</small></div><em>${['8:31 AM','8:12 AM','Yesterday','Mon'][i]||''}</em></div>`).join('')}</aside>`;
 const items=C.items.map((x,i)=>`<li data-t="${1900+i*450}"><b>${esc(x[0])}</b> · ${esc(x[1])}<sup>${x[2]}</sup></li>`).join('');
 const agenda=`<div class="tq-ag" data-t="3800"><div class="tq-agh">${ic('cal',15,'#5b5fc7')}<b>Today</b><small>from Outlook and Dynamics 365</small></div>${C.agenda.map(a=>`<div class="tq-agr"><b>${esc(a[0])}</b><span>${esc(a[1])}</span></div>`).join('')}</div>`;
 const src=`<div class="tq-src" data-t="4200"><span>${C.src.length} references</span>${C.src.map((s,i)=>`<em>${i+1} ${esc(s)}</em>`).join('')}</div>`;
 const main=`<main class="tq-m"><header class="tq-mh">${img('i-copilot',28,0)}<b>Copilot</b><span class="tq-seg"><i class="on">Work</i><i>Web</i></span><span class="tq-mhr">${ic('more',16)}</span></header>
  <section class="tq-conv">
   <div class="tq-u" data-t="300"><div class="tq-ub">${esc(C.q1)}</div></div>
   <div class="tq-r" data-t="1200">${img('i-copilot',28,0)}<div class="tq-rb"><p>${esc(C.a1lead)}</p><div class="tq-two"><ol>${items}</ol>${agenda}</div>${src}<div class="tq-fb">${ic('copy',14)}${ic('thumbu',14)}${ic('thumbd',14)}<span>AI-generated content may be incorrect</span></div></div></div>
   <div class="tq-u" data-t="5000"><div class="tq-ub">${esc(C.q2)}</div></div>
   <div class="tq-r" data-t="5900">${img('i-copilot',28,0)}<div class="tq-rb"><p>${esc(C.a2)}</p><div class="tq-chips">${C.chips.map((c,i)=>`<span>${i===0?img('i-csvc',16,3):i===1?img('i-cowork',16,3):ic('chart',14,'#5b5fc7')}${esc(c)}</span>`).join('')}</div></div></div>
  </section>
  <div class="tq-in"><span>Message Copilot</span><span class="tq-inr">${ic('attach',17)}${ic('sparkle',17,'#5b5fc7')}${ic('send',18,'#5b5fc7')}</span></div></main>`;
 return AL.root('tq',T,`<div class="tq-tb"><span class="tq-nv">${ic('chevl',16)}${ic('chevr',16)}</span><div class="tq-sr">${ic('search',15,'#616161')}Search</div><span class="tq-tr">${ic('more',16)}<span class="tq-me">${pav(P.img,30,P.name)}<i></i></span></span></div><div class="tq-b">${bar}${list}${main}</div>`);};

/* ===== Screens: d365-sales-command-center + d365-sales-record · Dynamics 365 Sales (role-based Command Center dashboard + record form)
   Promoted to the App Library v1.2 (Nov 2 2026) from earlier Frontier storyboard hero screens, generalized and data-driven.
   AL.screens.salesCC(S,T,key='cc')  : role-based dashboard · KPI tiles · process card with parallel tasks · My work today · 3 charts · Copilot pane with agent cards
   AL.screens.salesRec(S,T,key='rec'): record form · header fields + owner · business process flow · tabs · Key details · More info · Up next (sequence) · health · trend chart · Copilot chat
   The same screen serves any model-driven Command Center (e.g. a marketing promo-placement hub) by passing another scenario key. */
(()=>{const I=AL.I,P=(d,w=1.3)=>`<path d="${d}" stroke="currentColor" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,S=b=>`<svg viewBox="0 0 20 20">${b}</svg>`;
 I.mega=I.mega||S(P('M3 8v4h3l7 4V4L6 8zM15.5 8.2a2.5 2.5 0 0 1 0 3.6'));
 I.brush=I.brush||S(P('M16.5 3.5 9 11l-2 .5.5-2 7.5-7.5zM7 12.5c-2.5 0-2.5 3.5-4 4 3 .8 6-.5 6-3z',1.2));
 I.tv=I.tv||S('<rect x="2.5" y="4" width="15" height="10" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>'+P('M7 17h6M10 14v3'));})();
AL._dsHd=(S,T,D)=>{const {ic,esc}=AL,Pp=S.persona;return `<div class="dh">${ic('waffle',18,'#fff')}${T.wordmark?`<img class="dhl" data-a="${T.wordmark}" alt="${esc(T.name)}">`:''}<span class="dhs"></span><span class="dha">${esc(D.app)}</span><span class="dhe">${esc(D.product||'Dynamics 365 Sales')}</span><div class="dsr">${ic('search',15,'#616161')}${esc(D.search)}</div><div class="dhi">${ic('bulb',18,'#fff')}${ic('plus',18,'#fff')}${ic('filter',18,'#fff')}${ic('gear',18,'#fff')}${ic('help',18,'#fff')}<span class="dhc"><img data-a="i-copilot" alt=""></span><img class="dhm" data-a="${D.me||Pp.img}" alt="${esc(D.meName||Pp.name)}"></div></div>`;};
AL._dsNav=(D,on)=>{const {ic,esc}=AL;return `<nav class="dnav"><div class="dni">${ic('menu',16)}</div>${D.nav.map(n=>n.length===1?`<div class="dng">${esc(n[0])}</div>`:`<div class="dni ${n[1]===on?'on':''}">${ic(n[0],16)}<span>${esc(n[1])}</span>${n[2]?ic('chev',12):''}</div>`).join('')}<div class="dnf"><span>${esc(D.area[0])}</span>${esc(D.area[1])}${ic('chev',12)}</div></nav>`;};
AL.screens.salesCC=function(S,T,key){
 const {ic,esc}=AL,D=S[key||'cc'];const acc='var(--acc)';
 const kH=D.kpis.map((k,i)=>{const c=k[3]==='acc'?T.accent:k[3];return `<div class="dk" data-t="${200+i*120}"><div class="dkl">${esc(k[0])}</div><div class="dkv" style="color:${c}">${k[4]?ic(k[4],18,c):''}${esc(k[1])}</div><div class="dks">${esc(k[2])}</div><svg class="dsp" viewBox="0 0 80 24"><polyline fill="none" stroke="${c}" stroke-width="1.6" points="${[0,1,2,3,4,5,6,7].map(j=>`${j*11},${20-((Math.sin(j*1.3+i)+1)*7+(i===4?j:0))}`).join(' ')}"/></svg></div>`;}).join('');
 const bpf=D.stages.map(s=>`<div class="dbs ${s[2]}"><span class="dbd">${s[2]==='done'?ic('check',12,'#fff'):''}</span><div><b>${esc(s[0])}</b>${s[1]?`<small>${esc(s[1])}</small>`:''}</div></div>`).join('<div class="dbl"></div>');
 const parH=D.par.map((p,i)=>`<div class="dpt" data-t="${900+i*300}"><div class="dpth">${p[8]?`<img class="dav" data-a="${p[8]}" alt="" style="object-fit:cover">`:`<span class="dav" style="background:${p[3]}">${esc(p[2])}</span>`}<div><b>${esc(p[0])}</b><small>${esc(p[1])}</small></div><span class="dst" data-done="${5600+i*250}"><em>${esc(p[7])}</em><em class="ok">${ic('check',11,'#107c10')}${esc(D.runLbl||'Running')}</em></span></div><div class="dptt">${esc(p[4])}</div><div class="dpb"><i style="--w:${p[6]}%;background:${p[3]}"></i></div><div class="dptd">${ic('cal',12)}${esc(p[5])}</div></div>`).join('');
 const workH=D.work.map((w,i)=>`<div class="dwr" data-t="${600+i*140}">${ic(w[6],16,'#616161')}<div class="dwm"><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div><span class="dch" style="background:${w[3]};color:${w[4]}">${esc(w[2])}</span><span class="dwt">${esc(w[5])}</span></div>`).join('');
 const B=D.bars;const mxb=Math.max(...B.rows.map(r=>Math.abs(r[1])));
 const cplH=B.rows.map((c,i)=>{const col=c[2];const w=Math.abs(c[1])/mxb*46;return `<div class="dcr"><span class="dcn">${esc(c[0])}</span><div class="dcb"><i class="dcz"></i><i class="dcbar" data-t="${1400+i*120}" style="${c[1]>0?'inset-inline-start:50%':'inset-inline-end:50%'};--w:${w}%;background:${col}"></i></div><span class="dcv" style="color:${col}">${c[1]>0?'+':''}${c[1]}${esc(B.unit||'%')}</span></div>`;}).join('');
 const don=D.donut.parts;let a0=0;const R=38,C=2*Math.PI*R;
 const donH=don.map(d=>{const seg=`<circle r="${R}" cx="50" cy="50" fill="none" stroke="${d[2]}" stroke-width="16" stroke-dasharray="${d[1]/100*C} ${C}" stroke-dashoffset="${-a0/100*C}" transform="rotate(-90 50 50)"/>`;a0+=d[1];return seg;}).join('');
 const F=D.fwd;const fwdH=F.days.map((f,i)=>`<div class="dfc"><div class="dfs" data-t="${1700+i*120}">${f[1].map((v,j)=>`<i style="flex:${v};background:${F.colors[j]}"></i>`).join('')}</div><small>${esc(f[0])}</small><b>${f[1].reduce((a,b)=>a+b,0)}</b></div>`).join('');
 const cp=D.copilot;
 const msg=(m,i)=>m.reply?`<div class="dcpm dcpt2" data-t="${m.t}"><div class="dcpt">${ic(m.ic||'teams',14,m.icc||'')}${esc(m.title)}</div><p>${esc(m.q)}</p><div class="dcpr"><b>Suggested reply</b>${esc(m.reply)} <span class="dcpok">${esc(m.ok)}</span></div></div>`
  :`<div class="dcpm" data-t="${m.t}"><div class="dcpt">${ic(m.ic||'signal',13,m.icc||'#5c2e91')}${esc(m.title)}</div>${m.lead?`<p>${m.lead}</p>`:''}${m.items?`<ul>${m.items.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${m.src?`<div class="dcps">Sources: ${m.src.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`:''}${m.acts?`<div class="dcpa">${m.acts.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`:''}${m.ai?'<small class="dai">AI-generated content may be incorrect</small>':''}</div>`;
 return AL.root('dsc',T,`${AL._dsHd(S,T,D)}
 <div class="dbody">${AL._dsNav(D,D.navOn)}
 <div class="dmain"><div class="dcmd"><span>${ic('back',16)}</span><span class="sep"></span>${D.cmd.map(c=>`<span>${ic(c[0],15,c[0]==='teams'?'':acc)}${esc(c[1])}</span>`).join('')}<span class="dcm">${ic('more',16)}</span></div>
 <div class="dttl"><div><h2>${esc(D.title)} ${ic('chev',16)}</h2><small>${esc(D.sub)}</small></div><div class="dfl">${D.filters.map(f=>`<span class="dfp">${esc(f)} ${ic('chev',11)}</span>`).join('')}</div></div>
 <div class="dbar" data-t="5900">${ic('check',14,'#107c10')}<b>${esc(D.toast[0])}</b> ${esc(D.toast[1])}</div>
 <div class="dgrid"><div class="dkr">${kH}</div>
 <div class="drow"><section class="dcard dcw"><header><b>${esc(D.deal.title)}</b>${D.deal.chips.map(c=>`<span class="dch" style="background:${c[1]};color:${c[2]}">${esc(c[0])}</span>`).join('')}<span class="dhm2">${esc(D.deal.meta)}</span></header><div class="dbpf">${bpf}</div><div class="dpg">${parH}</div></section>
 <section class="dcard dcn2"><header><b>${esc(D.workTitle||'My work today')}</b><span class="dcount">${esc(D.workCount||D.work.length)}</span><span class="dhm2">Sorted by priority ${ic('chev',11)}</span></header><div class="dwl">${workH}</div></section></div>
 <div class="drow"><section class="dcard"><header><b>${esc(B.title)}</b><span class="dhm2">${esc(B.sub)}</span></header><div class="dcl">${cplH}</div><div class="dleg">${B.legend.map(l=>`<span><i style="background:${l[1]}"></i>${esc(l[0])}</span>`).join('')}</div></section>
 <section class="dcard"><header><b>${esc(D.donut.title)}</b><span class="dhm2">${esc(D.donut.sub)}</span></header><div class="ddn"><svg viewBox="0 0 100 100" class="ddsv" data-t="1600">${donH}<text x="50" y="47" text-anchor="middle" font-size="12" font-weight="700" fill="#242424">${esc(D.donut.center[0])}</text><text x="50" y="59" text-anchor="middle" font-size="6.5" fill="#616161">${esc(D.donut.center[1])}</text></svg><div class="ddl">${don.map(d=>`<div><i style="background:${d[2]}"></i>${esc(d[0])}<b>${d[1]}%</b></div>`).join('')}</div></div></section>
 <section class="dcard"><header><b>${esc(F.title)}</b><span class="dhm2">${esc(F.sub)}</span></header><div class="dfw">${fwdH}</div><div class="dleg">${F.legend.map((l,j)=>`<span><i style="background:${F.colors[j]}"></i>${esc(l)}</span>`).join('')}</div></section></div></div></div>
 <aside class="dcop"><div class="dcph"><img data-a="i-copilot" alt=""><b>Copilot</b><span>${ic('more',16)}</span></div><div class="dcpb">${cp.msgs.map(msg).join('')}</div><div class="dcpi">${esc(cp.ask)}${ic('send',16,acc)}</div></aside></div>`);};
AL.screens.salesRec=function(S,T,key){
 const {ic,esc}=AL,D=S[key||'rec'],Pp=S.persona;const acc='var(--acc)';
 const st=D.bpf.stages;const bpf=`<div class="rbpf"><div class="rbpl"><b>${esc(D.bpf.name)}</b><small>${esc(D.bpf.active)}</small></div><span class="rbar">‹</span><div class="rbst">${st.map(s=>`<div class="rbs ${s[1]}"><span class="rbd">${s[1]==='done'?ic('check',12,'#fff'):''}</span><small>${esc(s[0])}${s[2]?` <em>(${esc(s[2])})</em>`:''}</small></div>`).join('')}</div><span class="rbar">›</span></div>`;
 const fld=(l,v,req)=>`<div class="rf"><label>${esc(l)}${req?'<i>*</i>':''}</label><div class="rv">${v&&typeof v==='object'?`<span class="rlk">${ic(v.ic||'person',13,acc)}<u>${esc(v.lk)}</u>${ic('search',12,'#616161')}</span>`:esc(v)}</div></div>`;
 const stH=D.steps.map((s,i)=>`<div class="rst ${s[4]===2?'ok':''}" data-t="${700+i*220}"><span class="rsi">${ic(s[4]===2?'check':s[0],15,s[4]===2?'#107c10':acc)}</span><div><b>${esc(s[1])}</b><small>${esc(s[2])}</small>${s[3]?`<p>${esc(s[3])}</p>`:''}${s[4]===1?`<div class="rbtn"><span class="pri">${ic('phone',13,'#fff')}Call</span><span>${ic('check',13)}Mark complete</span><span class="rmore">${ic('more',14)}</span></div>`:''}</div></div>`).join('');
 const G=D.chart,pts=G.pts,mx=G.max;const ln=pts.map((v,i)=>`${i*(300/(pts.length-1))},${80-v/mx*70}`).join(' ');
 const cp=D.copilot;
 return AL.root('dsr drec',T,`${AL._dsHd(S,T,D)}<div class="dbody">${AL._dsNav(D,D.navOn)}<div class="dmain">
 <div class="dcmd"><span>${ic('back',16)}</span><span>${ic('share',15,'#616161')}</span><span class="sep"></span>${D.cmd.map(c=>`<span>${ic(c[0],15,c[0]==='teams'?'':acc)}${esc(c[1])}</span>`).join('')}<span>${ic('more',16)}</span><span class="rshare">${ic('share',14,'#fff')}Share ${ic('chev',11,'#fff')}</span></div>
 <div class="rhd"><span class="rav">${esc(D.av)}</span><div class="rtt"><h2>${esc(D.title)} <small>- Saved</small></h2><div class="rsub">${esc(D.form)} ${ic('chev',11)} ${D.chips.map(c=>`<span class="dch" style="background:${c[1]};color:${c[2]}">${esc(c[0])}</span>`).join('')}</div></div>
 <div class="rhf">${D.hdr.map(h=>`<div>${h[2]?`<u>${esc(h[0])}</u>`:`<b>${esc(h[0])}</b>`}<small>${esc(h[1])}</small></div>`).join('')}<div class="rown"><img data-a="${Pp.img}" alt=""><div><u>${esc(Pp.name)}</u><small>${esc(D.ownerLbl||'Owner')}</small></div>${ic('chev',12)}</div></div></div>
 ${bpf}
 <div class="rtabs">${D.tabs.map((t,i)=>`<span class="${i?'':'on'}">${esc(t)}${i===D.tabs.length-1?' '+ic('chev',11):''}</span>`).join('')}</div>
 <div class="rcols"><div class="rcol">
 <section class="rcard" data-t="300"><h4>Key details</h4>${D.details.map(d=>fld(d[0],d[1],d[2])).join('')}</section>
 <section class="rcard" data-t="500"><h4>More info</h4><label class="rl2">${esc(D.moreLbl||'Current situation')}</label><div class="rta">${esc(D.more)}</div></section></div>
 <div class="rcol"><section class="rcard rup" data-t="400"><h4>Up next ${ic('help',13,'#616161')}<span class="rref">${ic('refresh',14,'#616161')}</span></h4><div class="rseq">${ic('flow',14,acc)}<u>${esc(D.seq)}</u>${ic('chev',12)}</div>${stH}<div class="rprev">${ic('chev',12)} Previous steps</div></section></div>
 <div class="rcol"><section class="rcard" data-t="600"><h4>${esc(D.health.title)} ${ic('help',13,'#616161')}<span class="rref">${ic('more',14,'#616161')}</span></h4><div class="rsc"><b>${esc(D.health.score)}</b><div><b>${esc(D.health.grade)}</b><small>${esc(D.health.trend)}</small></div></div>
 ${D.health.rows.map(x=>`<div class="rsl">${ic(x[0],13,x[1])}${esc(x[2])}</div>`).join('')}<div class="rnote">${esc(D.health.note)} ${ic('help',12,'#616161')}</div></section>
 <section class="rcard" data-t="900"><h4>${esc(G.title)}</h4><div class="rkp">${G.kpis.map(k=>`<div><b${k[2]?` style="color:${k[2]}"`:''}>${esc(k[0])}</b><small>${esc(k[1])}</small></div>`).join('')}</div><svg class="rch" viewBox="0 0 300 86"><line x1="0" y1="${80-G.goal/mx*70}" x2="300" y2="${80-G.goal/mx*70}" stroke="#c50f1f" stroke-dasharray="4 3" stroke-width="1"/><polyline points="0,80 ${ln} 300,80" fill="${T.accentLight}" stroke="none" opacity=".7"/><polyline class="rcl" points="${ln}" fill="none" stroke="${T.accent}" stroke-width="2.2"/></svg><div class="rnote">${esc(G.note)}</div></section></div></div></div>
 <aside class="dcop"><div class="dcph"><img data-a="i-copilot" alt=""><b>Copilot</b><span>${ic('refresh',15)}</span></div><div class="rctab"><span class="on">Chat</span><span>Email</span></div><div class="dcpb">
 <div class="rub" data-t="1200">${esc(cp.q)}</div>
 <div class="dcpm" data-t="2200"><p>${cp.lead}</p><ul>${cp.items.map(x=>`<li>${x}</li>`).join('')}</ul><div class="dcps">Sources: ${cp.src.map(s=>`<span>${esc(s)}</span>`).join('')}</div></div>
 <div class="dcpm" data-t="3400"><p>${cp.filesLead}</p>${cp.files.map(f=>`<div class="rfile"><span style="background:${f[0]}">${esc(f[1])}</span><div><u>${esc(f[2])}</u><small>${esc(f[3])}</small></div></div>`).join('')}<div class="dcpa">${cp.acts.map(s=>`<span>${esc(s)}</span>`).join('')}</div></div>
 </div><div class="dcpi">${esc(cp.ask||'Ask a question about the data in the app')}${ic('send',16,acc)}</div><small class="rdis">Make sure AI-generated content is accurate and appropriate before using.</small></aside></div></div>`);};

/* ===== Screen: copilot-app-cowork · Microsoft 365 Copilot app (Oct 2026 build) · Cowork task =====
   Generalized from App Library entry copilot-app-2026-10 (cwFrame / cpWs / CWK, matched to the 24 Oct 2026 live capture):
   Copilot nav with Chat | Cowork | Code switch, New task · My tasks · Automations · Customize, Projects, Recent; task conversation;
   right Workspace pane with Steps n/N and Output files. Scenario key: S.cowork. Light theme. */
AL.screens.cowork=function(S,T){
 const {ic,img,pav,esc}=AL,C=S.cowork,P=S.persona,N=C.steps.length;
 const nav=`<nav class="ck-nav"><div class="ck-nh"><b>Copilot</b><span>${ic('apps',16)}${ic('compose',16)}${ic('menu',16)}</span></div>
  <div class="ck-seg"><span>Chat</span><span class="on">Cowork</span><span>Code</span></div>
  ${[['plus','New task'],['task','My tasks'],['refresh','Automations'],['sliders','Customize']].map(x=>`<div class="ck-ni">${ic(x[0],17)}<span>${x[1]}</span></div>`).join('')}
  <div class="ck-ng"><span>Projects</span>${ic('plus',14)}</div><div class="ck-ni proj">${ic('book',16)}<span>${esc(C.project)}</span></div>
  <div class="ck-ng"><span>Recent</span></div>${C.recent.map((r,i)=>`<div class="ck-rc${i?'':' on'}">${esc(r)}</div>`).join('')}
  <div class="ck-nf">${pav(P.img,30,P.name)}<div><b>${esc(P.name)}</b><small>${esc(P.role)} · ${esc(P.org)}</small></div></div></nav>`;
 const t0=2600,dt=800;
 const steps=C.steps.map((s,i)=>`<div class="ck-st" data-t="${t0+i*dt}" data-done="${t0+i*dt+500}"><span class="ck-sc">${ic('check',11,'#fff')}<i class="ck-sp"></i></span><span>${esc(s)}</span></div>`).join('');
 const outs=C.outputs.map((o,i)=>`<div class="ck-of" data-t="${t0+(o[3]||i+1)*dt+300}">${img(o[0],22,3)}<div><b>${esc(o[1])}</b><small>${esc(o[2])}</small></div></div>`).join('');
 const end=t0+N*dt+600;
 const ws=`<aside class="ck-ws"><div class="ck-wh"><b>Workspace</b>${ic('close',15)}</div><div class="ck-sh"><b>Steps</b><span class="ck-cnt">${N} / ${N}</span></div><div class="ck-sts">${steps}</div><div class="ck-sh"><b>Output</b>${ic('filter',14)}</div><div class="ck-outs">${outs}</div></aside>`;
 const sl=C.slide;const thumb=`<div class="ck-thumb" style="--hdr:${T.header};--acc:${T.accent}"><div class="ck-sl"><div class="ck-slh">${T.wordmark?`<img data-a="${T.wordmark}" alt="${esc(T.name)}">`:''}<span>${esc(sl.sub)}</span></div><b>${esc(sl.title)}</b><div class="ck-slb">${sl.bars.map((v,i)=>`<i style="block-size:${v}%;${i>=sl.bars.length-2?'background:var(--acc)':''}"></i>`).join('')}</div><small>${esc(sl.cap||'Trend · last 8 months · illustrative')}</small></div><div class="ck-sl2">${[1,2,3].map(()=>'<i></i>').join('')}</div></div>`;
 const main=`<main class="ck-m"><header><div><b>${esc(C.title)}</b><small>Cowork · project: ${esc(C.project)}</small></div><span class="ck-stt"><em class="w">${ic('refresh',13)}Working · ${N} steps</em><em class="d" data-done="${end}">${ic('checkc',14,'#107c10')}Completed · waiting for your review</em></span><span class="ck-ha">${ic('shield',16,'#c19c00')}${ic('more',18)}</span></header>
  <section class="ck-conv"><div class="ck-u" data-t="200"><div class="ck-ub"><span class="ck-typ">${esc(C.prompt)}</span></div>${pav(P.img,30,P.name)}</div>
  <div class="ck-r" data-t="1700">${img('i-cowork',26,0)}<div class="ck-rb"><p>${C.reply}</p>
   <div class="ck-res" data-t="${end-200}"><div class="ck-rh">${img(C.outputs[0][0],24,3)}<div><b>${esc(C.result[0])}</b><small>${esc(C.result[1])}</small></div></div>${thumb}<div class="ck-ob"><span class="pri">${ic('play',13,'#fff')}Open</span><span>${ic('edit',14)}Request changes</span><span>${ic('share',14)}Share</span></div></div></div></div>
  <div class="ck-cpt" data-t="${end+300}">${ic('shield',18,'#0f6cbd')}<div><b>${esc(C.check[0])}</b><small>${esc(C.check[1])}</small></div><span class="ck-pill">${esc(C.done)}</span></div></section>
  <div class="ck-in">Ask Cowork to change something, or add guidance<span>${ic('attach',17)}${ic('send',18,'#0f6cbd')}</span></div></main>`;
 return AL.root('ck',T,`<div class="ck-tb"><span class="ck-tl">${img('i-copilot',18,0)}<b>Microsoft 365 Copilot</b></span><span class="ck-wc"><i></i><i></i><i></i></span></div><div class="ck-b">${nav}${main}${ws}</div>`);};

/* ===== Screen: power-apps-canvas-ops · Power Apps canvas app (modern controls, responsive containers, Dataverse) · field-operations command app =====
   Release: Power Platform 2026 wave 2 · modern controls + Fluent 2 theme, map control (geospatial), galleries, charts, Copilot Studio agent embedded,
   built with the canvas authoring agent in canvas studio (preview). Generic: any "plan resources across sites on a map" scenario
   (storm crew staging, field service, events, logistics). Layout 1600x860: player bar, branded app header with tabs, alert strip,
   map card + site gallery (left), KPI tiles + arrivals timeline + roster (middle), agent pane with a before/after proposal (right).
   Scenario key: S.canvas (all numbers live there).
   v1.8 (Baker Hughes v1.2): optional map.sea (coast/water fill), optional map.cone, map.trackCol (route colour), canvas.statLbl (site-card stat labels). 
   v1.9 (Precisely v1.4, Nov 4 2026): opt-in WORLD map for global customer bases — map.world:true | {lon:[w,e],lat:[n,s]} draws a built-in
   simplified world land outline (AL.geo.world, equirectangular, lon/lat → 720×340 viewBox); sites may use lon/lat (+ size → pin radius,
   lab → text inside the pin); map.regions [[lon,lat,label]] region captions; map.arcs [{via:[[lon,lat]|siteName,…],label,labelSeg,lift,col}]
   dashed routes; map.alert {site,text} and map.move {to:siteName,at:[lon,lat],text,bend} anchored to sites; canvas.capMode:'health'
   (green ≥80 · amber 60–79 · red <60); canvas.moreLbl; map.bg/land/lakes/landFill for custom outlines; every overlay is optional.
   Regional maps (Duke, Baker Hughes) render exactly as in v1.8. */
AL.geo=AL.geo||{};AL.geo.world={"land":[[[-168,66],[-162,70],[-150,71],[-140,70],[-128,70],[-115,68],[-100,68],[-95,72],[-85,70],[-80,73],[-70,67],[-62,60],[-56,52],[-60,47],[-66,44],[-70,42],[-75,38],[-76,35],[-81,31],[-80,26],[-82,25],[-83,29],[-89,30],[-94,29],[-97,26],[-97,21],[-95,18],[-91,19],[-88,21],[-87,16],[-83,15],[-83,10],[-79,9],[-78,8],[-82,8],[-86,12],[-92,14],[-97,16],[-105,20],[-109,23],[-112,27],[-115,30],[-117,33],[-121,35],[-124,40],[-124,46],[-124,49],[-130,54],[-135,58],[-140,60],[-148,61],[-152,59],[-158,57],[-164,55],[-160,58],[-165,61],[-166,64]],[[-73,78],[-60,82],[-35,83],[-20,81],[-18,76],[-22,70],[-30,68],[-40,65],[-44,60],[-50,63],[-54,67],[-58,72],[-66,76]],[[-80,9],[-75,11],[-72,12],[-64,10],[-60,8],[-52,5],[-50,0],[-44,-2],[-35,-6],[-35,-9],[-39,-14],[-39,-19],[-41,-22],[-48,-26],[-49,-29],[-53,-33],[-58,-35],[-57,-38],[-62,-39],[-65,-42],[-67,-46],[-66,-50],[-69,-52],[-71,-54],[-74,-50],[-75,-45],[-73,-38],[-71,-30],[-70,-20],[-75,-15],[-77,-11],[-81,-5],[-80,-1],[-78,2],[-77,7]],[[-9,37],[-9,43],[-2,43],[-1,46],[-4,48],[2,51],[5,53],[8,54],[8,57],[10,59],[5,60],[5,62],[12,66],[18,70],[25,71],[30,70],[40,68],[44,66],[50,68],[60,69],[68,72],[70,73],[80,73],[90,76],[100,78],[112,76],[120,73],[130,72],[140,72],[150,71],[160,70],[170,70],[180,68],[180,66],[172,62],[163,59],[158,52],[156,57],[150,59],[142,59],[137,54],[141,50],[140,46],[135,43],[130,42],[129,37],[126,35],[126,38],[125,40],[121,40],[118,38],[121,37],[120,34],[122,30],[120,26],[116,23],[110,21],[108,21],[106,18],[109,12],[105,9],[103,10],[100,13],[100,7],[103,2],[101,3],[98,8],[98,16],[94,17],[92,22],[88,22],[86,20],[80,15],[80,10],[77,8],[73,16],[72,21],[68,23],[62,25],[57,26],[56,24],[59,22],[52,17],[45,13],[43,13],[39,20],[35,28],[34,31],[36,36],[30,36],[27,37],[26,40],[23,40],[22,37],[20,40],[19,42],[14,45],[12,44],[18,40],[16,38],[15,40],[11,42],[9,44],[5,43],[3,42],[0,39],[-2,37],[-6,36]],[[-17,21],[-17,15],[-15,11],[-13,8],[-8,4],[-3,5],[4,6],[9,4],[10,0],[12,-5],[13,-12],[12,-17],[15,-27],[18,-34],[20,-35],[26,-34],[31,-29],[33,-25],[35,-24],[40,-15],[40,-10],[39,-5],[42,0],[46,3],[51,11],[44,11],[42,13],[39,16],[37,20],[35,24],[33,28],[32,31],[29,31],[25,32],[20,32],[19,30],[15,32],[10,34],[11,37],[8,37],[-1,36],[-6,36],[-10,31],[-13,27]],[[-5,50],[1,51],[2,53],[-2,56],[-2,58],[-5,58],[-6,56],[-5,54],[-3,54],[-5,52]],[[-10,52],[-6,52],[-6,55],[-8,55]],[[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],[[114,-22],[114,-26],[115,-34],[118,-35],[124,-33],[132,-32],[138,-35],[140,-38],[146,-39],[150,-37],[153,-31],[153,-25],[146,-19],[145,-15],[142,-11],[141,-17],[136,-12],[130,-12],[126,-14],[122,-18]],[[172,-35],[175,-37],[178,-38],[175,-41],[171,-44],[167,-46],[170,-43]],[[130,31],[132,34],[136,35],[140,36],[141,40],[142,44],[145,44],[141,42],[140,38],[139,35],[134,33]],[[95,5],[98,4],[106,-6],[104,-5]],[[109,1],[117,7],[119,1],[116,-4],[110,-3]],[[106,-6],[114,-8],[106,-7.5]],[[131,-1],[141,-3],[150,-10],[141,-9],[137,-5]],[[120,18],[122,18],[126,7],[122,7]]],"lakes":[[[28,41],[28,45],[33,46],[38,47],[41,42],[36,41]],[[47,45],[50,47],[53,45],[53,41],[54,37],[50,37],[49,40]]]};
AL.screens.canvasOps=function(S,T){
 const {ic,img,av,pav,esc,pill}=AL,C=S.canvas,P=C.persona||S.persona;
 const capc=C.capMode==='health'?(v=>v<60?'#d13438':v<80?'#e8a317':'#2e9e5b'):(v=>v>100?'#d13438':v>=85?'#e8a317':'#2e9e5b');const SL=C.statLbl||['Crews','Trucks','Lodging'];let TC=(C.map&&C.map.trackCol)||'#d13438';
 const ring=(v,s=54,w=6,col)=>{const r=(s-w)/2,c=2*Math.PI*r,f=Math.min(v,100)/100;col=col||capc(v);return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${s/2}" cy="${s/2}" r="${r}" fill="none" stroke="#e8eef2" stroke-width="${w}"/><circle cx="${s/2}" cy="${s/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(c*f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${s/2} ${s/2})"/><text x="50%" y="53%" text-anchor="middle" dominant-baseline="middle" font-size="${s*.25}" font-weight="700" fill="#1b2a35">${v}%</text></svg>`;};
 const spark=(a,col,w=110,h=30)=>{const mx=Math.max(...a),mn=Math.min(...a),pts=a.map((v,i)=>`${(i/(a.length-1)*w).toFixed(1)},${(h-3-(v-mn)/((mx-mn)||1)*(h-6)).toFixed(1)}`).join(' ');return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><polygon points="0,${h} ${pts} ${w},${h}" fill="${col}" opacity=".12"/></svg>`;};
 /* ---------- map (illustrative geography, SVG) ---------- */
 let M=C.map,sites=C.sites;
 if(M&&M.world){const W=M.world===true?{}:M.world,LON=W.lon||[-130,160],LAT=W.lat||[65,-45],WG=AL.geo.world;
  const pj=(lo,la)=>[+((lo-LON[0])/(LON[1]-LON[0])*720).toFixed(1),+((LAT[0]-la)/(LAT[0]-LAT[1])*340).toFixed(1)];
  const poly=a=>'M'+a.map(p=>pj(p[0],p[1]).map(v=>Math.round(v)).join(',')).join(' L')+' Z';
  const PB=M.pin||{};sites=sites.map(s=>{const o={...s};if(s.lon!=null){const q=pj(s.lon,s.lat);o.x=q[0];o.y=q[1];}if(o.r==null&&s.size!=null)o.r=+((PB.base??11)+Math.sqrt(s.size)*(PB.k??.2)).toFixed(1);return o;});
  const at=v=>{if(typeof v==='string'){const s=sites.find(x=>x.n===v);return s?[s.x,s.y,s.r||9+Math.sqrt(s.crews)*.62]:[0,0,0];}return [...pj(v[0],v[1]),0];};
  const m={...M};m.bg=M.bg||'#dbe9f4';m.landFill=M.landFill||'#f6f7f3';
  m.land=WG.land.map(poly).concat(M.land||[]);m.lakes=WG.lakes.map(poly).concat(M.lakes||[]);
  m.cities=(M.cities||[]).concat((M.regions||[]).map(r=>[...pj(r[0],r[1]).map(Math.round),r[2],'region']));
  if(M.arcs&&M.arcs.length){let d='';const pts=[];M.arcs.forEach(a=>{const P=a.via.map(at),lift=a.lift??.25;d+=`M${P[0][0]},${P[0][1]}`;
    P.slice(1).forEach((q,i)=>{const p=P[i],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1]),cx=+mx.toFixed(1),cy=+(my-L*lift).toFixed(1);d+=` Q${cx},${cy} ${q[0]},${q[1]}`;
     if(a.label&&i===(a.labelSeg??Math.floor((P.length-1)/2)))pts.push([Math.round(.25*p[0]+.5*cx+.25*q[0]),Math.round(.25*p[1]+.5*cy+.25*q[1]),a.label]);});});
   m.track=d;m.trackPts=pts;if(M.arcs[0].col&&!M.trackCol)m.trackCol=M.arcs[0].col;}
  if(M.alert&&!Array.isArray(M.alert)){const p=at(M.alert.site||M.alert.at);m.alert=[Math.round(p[0]),Math.round(p[1]-(M.alert.dy??Math.max(0,p[2]-2.5))),M.alert.text];}
  if(M.move&&!Array.isArray(M.move)){const t=at(M.move.to),L=at(M.move.at),sx=L[0]-46,sy=L[1],dx=sx-t[0],dy=sy-t[1],n=Math.hypot(dx,dy)||1,ex=+(t[0]+dx/n*(t[2]+3)).toFixed(1),ey=+(t[1]+dy/n*(t[2]+3)).toFixed(1);
   const bd=M.move.bend??.25;m.move=[`M${sx},${sy} Q${+((sx+ex)/2-dy*bd).toFixed(1)},${+((sy+ey)/2+dx*bd).toFixed(1)} ${ex},${ey}`,Math.round(L[0]),Math.round(L[1]),M.move.text];}
  M=m;if(m.trackCol)TC=m.trackCol;}
 const pin=s=>{const r=s.r||9+Math.sqrt(s.crews)*.62,col=capc(s.cap);return `<g class="ca-pin" data-t="${s.t||600}"><circle cx="${s.x}" cy="${s.y}" r="${r+7}" fill="${col}" opacity=".16"/><circle cx="${s.x}" cy="${s.y}" r="${r}" fill="#fff" stroke="${col}" stroke-width="3"/><text x="${s.x}" y="${s.y+1}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="700" fill="#1b2a35">${esc(String(s.lab??s.crews))}</text><text x="${s.x+(s.lx||0)}" y="${s.y+r+13+(s.ly||0)}" text-anchor="middle" font-size="11" font-weight="600" fill="#1b2a35" class="ca-lbl">${esc(s.n)}</text></g>`;};
 const map=`<svg class="ca-svg" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid meet">
  <defs><linearGradient id="caCone" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#d13438" stop-opacity=".30"/><stop offset=".6" stop-color="#e8a317" stop-opacity=".16"/><stop offset="1" stop-color="#e8a317" stop-opacity="0"/></linearGradient>
  <pattern id="caHatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 8 0" stroke="#c9d8cf" stroke-width="1"/></pattern>
  <marker id="caArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="#0e700e"/></marker></defs>
  <rect x="-400" y="-200" width="1520" height="740" fill="${M.bg||'#eef3ee'}"/>
  ${(M.land||[]).map(p=>`<path d="${p}" fill="${M.landFill||'#f6f7f3'}" stroke="#b9c8d4" stroke-width="1" stroke-linejoin="round"/>`).join('')}${(M.lakes||[]).map(p=>`<path d="${p}" fill="${M.bg||'#cfe3f1'}" stroke="#b9c8d4" stroke-width="1"/>`).join('')}
  ${M.sea?`<path d="${M.sea}" fill="#cfe3f1" stroke="#9cc7e3" stroke-width="1.5"/>`:''}
  ${(M.ridges||[]).map(p=>`<path d="${p}" fill="url(#caHatch)" stroke="#bfd1c4" stroke-width="1" opacity=".9"/>`).join('')}
  ${(M.water||[]).map(p=>`<path d="${p}" fill="none" stroke="#9cc7e3" stroke-width="3" stroke-linecap="round"/>`).join('')}
  ${(M.roads||[]).map(r=>`<path d="${r[0]}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="${r[0]}" fill="none" stroke="#f2c14e" stroke-width="3.5" stroke-linecap="round"/><g><rect x="${r[1]-14}" y="${r[2]-9}" width="28" height="17" rx="4" fill="#1f5fa8"/><text x="${r[1]}" y="${r[2]+1}" text-anchor="middle" dominant-baseline="middle" font-size="9.5" font-weight="700" fill="#fff">${esc(r[3])}</text></g>`).join('')}
  ${M.cone?`<path class="ca-cone" data-t="300" d="${M.cone}" fill="url(#caCone)" stroke="#d13438" stroke-opacity=".35" stroke-dasharray="6 5"/>`:''}
  ${M.track?`<g data-t="350"><path d="${M.track}" fill="none" stroke="${TC}" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>${M.trackPts.map(t=>`<circle cx="${t[0]}" cy="${t[1]}" r="5" fill="${TC}"/><text x="${t[0]+9}" y="${t[1]+4}" font-size="10" font-weight="600" fill="${TC}">${esc(t[2])}</text>`).join('')}</g>`:''}
  ${(M.cities||[]).map(c=>c[3]==='region'?`<text x="${c[0]}" y="${c[1]}" text-anchor="middle" font-size="11" font-weight="600" letter-spacing="1.5" fill="#7d8b97">${esc(c[2]).toUpperCase()}</text>`:`<circle cx="${c[0]}" cy="${c[1]}" r="3" fill="#5b6b75"/><text x="${c[0]+6}" y="${c[1]-5}" font-size="10.5" fill="#5b6b75" font-style="italic">${esc(c[2])}</text>`).join('')}
  ${M.circuit?`<g data-t="500"><path d="${M.circuit[0]}" fill="none" stroke="#d13438" stroke-width="3.5" stroke-dasharray="7 4"/><rect x="${M.circuit[1]-36}" y="${M.circuit[2]-10}" width="72" height="19" rx="9.5" fill="#fde7e9" stroke="#d13438"/><text x="${M.circuit[1]}" y="${M.circuit[2]}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="700" fill="#a4262c">${esc(M.circuit[3])}</text></g>`:''}
  ${sites.map(pin).join('')}
  ${M.move?`<g data-t="2600" class="ca-move"><path d="${M.move[0]}" fill="none" stroke="#0e700e" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#caArr)"/><rect x="${M.move[1]-46}" y="${M.move[2]-12}" width="92" height="23" rx="11.5" fill="#dff6dd" stroke="#0e700e"/><text x="${M.move[1]}" y="${M.move[2]+1}" text-anchor="middle" dominant-baseline="middle" font-size="10.5" font-weight="700" fill="#0e700e">${esc(M.move[3])}</text></g>`:''}
  ${M.alert?`<g data-t="900"><rect x="${M.alert[0]-76}" y="${M.alert[1]-34}" width="152" height="24" rx="6" fill="#d13438"/><path d="M${M.alert[0]-6} ${M.alert[1]-10} l6 8 l6 -8z" fill="#d13438"/><text x="${M.alert[0]}" y="${M.alert[1]-21}" text-anchor="middle" dominant-baseline="middle" font-size="10.5" font-weight="700" fill="#fff">${esc(M.alert[2])}</text></g>`:''}
 </svg>`;
 const layers=C.layers.map((l,i)=>`<span class="ca-tg ${l[1]?'on':''}"><i></i>${esc(l[0])}</span>`).join('');
 const siteCard=(s,i)=>`<div class="ca-sc ${s.flag?'flag':''}" data-t="${700+i*130}"><div class="ca-sch"><i style="background:${s.col}"></i><b>${esc(s.n)}</b>${s.flag?pill(ic('sparkle',11,'#0e700e')+esc(s.flag),'#dff6dd','#0e700e'):pill(esc(s.st),'#eef6f8','#0b556a')}</div>
  <div class="ca-scb">${ring(s.cap)}<div class="ca-scs"><div><small>${esc(SL[0])}</small><b>${s.crews}</b></div><div><small>${esc(SL[1])}</small><b>${esc(String(s.trucks))}</b></div><div><small>${esc(SL[2])}</small><b>${esc(s.lodge)}</b></div></div></div>
  <div class="ca-mat"><span>${esc(C.matLbl)}</span><div class="ca-bar"><i style="inline-size:${s.mat}%;background:${s.mat<80?'#e8a317':'var(--acc)'}"></i></div><b>${s.mat}%</b></div>
  ${s.was?`<div class="ca-was">${ic('warn',12,'#c4570a')}<s>${esc(s.was)}</s>${ic('chevr',11,'#616161')}<span>${esc(s.now)}</span></div>`:''}</div>`;
 const kpi=(k,i)=>`<div class="ca-k" data-t="${200+i*110}"><div class="ca-kt"><span class="ca-ki" style="background:${k.bg};color:${k.fg}">${ic(k.ic,16,k.fg)}</span><small>${esc(k.l)}</small></div><b>${esc(k.v)}</b><div class="ca-kf"><span>${esc(k.s)}</span>${k.spark?spark(k.spark,k.fg,96,26):k.pct!=null?`<div class="ca-bar sm"><i style="inline-size:${k.pct}%;background:${k.fg}"></i></div>`:''}</div></div>`;
 const D=C.days,dw=100/D.length;
 const gantt=C.arrivals.map((a,i)=>`<div class="ca-gr" data-t="${1100+i*120}"><div class="ca-gl">${av(a.ab,a.col,24)}<div><b>${esc(a.n)}</b><small>${esc(a.from)}</small></div></div><div class="ca-gt">${D.map((d,j)=>`<i style="inset-inline-start:${j*dw}%"></i>`).join('')}${a.bars.map(b=>`<span class="ca-gb ${b[3]||''}" style="inset-inline-start:${b[0]*dw}%;inline-size:${(b[1]-b[0])*dw}%">${esc(b[2])}</span>`).join('')}</div></div>`).join('');
 const roster=C.roster.map((r,i)=>`<div class="ca-ro" data-t="${1500+i*100}">${r.img?pav(r.img,28,r.n):av(AL.ini(r.n.split('·').pop().trim()),r.col,28)}<div class="ca-rn"><b>${esc(r.n)}</b><small>${esc(r.role)}</small></div><span class="ca-site">${ic('pin',12,'#616161')}${esc(r.site)}</span><span class="ca-sw ${r.on?'on':''}"><i></i></span></div>`).join('');
 const A=C.agent;
 const prop=A.prop.map(p=>`<div class="ca-pr"><span>${esc(p[0])}</span><div class="ca-pb"><div class="ca-bar"><i style="inline-size:${Math.min(p[1],100)}%;background:${capc(p[1])}"></i></div><em style="color:${capc(p[1])}">${p[1]}%</em></div>${ic('chevr',12,'#616161')}<div class="ca-pb"><div class="ca-bar"><i style="inline-size:${Math.min(p[2],100)}%;background:${capc(p[2])}"></i></div><em style="color:${capc(p[2])}">${p[2]}%</em></div></div>`).join('');
 return AL.root('ca',T,`<div class="ca-pl">${ic('waffle',16,'#fff')}${img('i-pa',18,4)}<span>Power Apps</span><span class="ca-pls">|</span><span>${esc(C.app)}</span><span class="ca-plr">${ic('sparkle',14,'#c8b6ff')}<span>${esc(C.builtWith)}</span>${pill('Preview','rgba(255,255,255,.16)','#fff')}</span></div>
 <div class="ca-hd"><img class="ca-wm" data-a="cwmW" alt="${esc(S.client||'')}"><div class="ca-ti"><b>${esc(C.title)}</b><small>${esc(C.sub)}</small></div>
  <nav class="ca-tabs">${C.tabs.map((t,i)=>`<span class="${i===0?'on':''}">${esc(t)}</span>`).join('')}</nav>
  <div class="ca-hr"><span class="ca-srch">${ic('search',14,'#5b6b75')}${esc(C.search)}</span>${ic('bell',18,'#fff')}${pav(P.img,32,P.name)}</div></div>
 <div class="ca-al" data-t="120">${ic('warn',16,'#fff')}<b>${esc(C.alert[0])}</b><span>${esc(C.alert[1])}</span><div class="ca-wx">${C.wx.map(w=>`<span><small>${esc(w[0])}</small>${ic(w[1],15,'#fff')}<b>${esc(w[2])}</b></span>`).join('')}</div><span class="ca-cd">${esc(C.alert[2])}</span></div>
 <div class="ca-b">
  <div class="ca-l">
   <section class="ca-map" data-t="200"><div class="ca-mh"><b>${ic('globe',15,'var(--acct)')}${esc(C.mapTitle)}</b><div class="ca-lys">${layers}</div><span class="ca-zm"><i>+</i><i>−</i></span></div><div class="ca-mv">${map}<div class="ca-leg">${C.legend.map(l=>`<span><i style="background:${l[1]}"></i>${esc(l[0])}</span>`).join('')}</div></div></section>
   <div class="ca-gal"><div class="ca-galh"><b>${esc(C.galTitle)}</b><span>${esc(C.galSub)}</span></div><div class="ca-scs-row">${C.cards.map(siteCard).join('')}<div class="ca-more" data-t="1300"><b>+${C.moreSites}</b><span>${esc(C.moreLbl||'more sites')}</span></div></div></div>
  </div>
  <div class="ca-mid">
   <div class="ca-ks">${C.kpis.map(kpi).join('')}</div>
   <section class="ca-card" data-t="1000"><div class="ca-ch"><b>${ic('route',15,'var(--acct)')}${esc(C.arrTitle)}</b><span>${esc(C.arrSub)}</span></div><div class="ca-gh"><span></span><div>${D.map(d=>`<span>${esc(d)}</span>`).join('')}</div></div>${gantt}<div class="ca-now" style="--x:${C.nowAt}"><span>Now</span></div></section>
   <section class="ca-card ca-rost" data-t="1400"><div class="ca-ch"><b>${ic('people',15,'var(--acct)')}${esc(C.rosTitle)}</b><span class="ca-fil">${ic('filter',13,'#5b6b75')}${esc(C.rosFilter)}</span></div>${roster}</section>
  </div>
  <aside class="ca-ap"><div class="ca-aph"><span class="ca-ai">${ic('bot',18,'#fff')}</span><div><b>${esc(A.name)}</b><small>${esc(A.by)}</small></div>${ic('more',16,'#616161')}</div>
   <div class="ca-apb"><div class="ca-u" data-t="1700">${esc(A.q)}</div>
    <div class="ca-steps" data-t="2100">${A.steps.map(s=>`<div>${ic('checkc',14,'#107c10')}<span>${esc(s)}</span></div>`).join('')}</div>
    <div class="ca-a" data-t="2500"><p>${A.a}</p><div class="ca-prop"><div class="ca-proph"><b>${esc(A.propTitle)}</b><small>Before → after</small></div>${prop}</div>
     <div class="ca-bt"><span class="pri">${ic('checkc',13,'#fff')}${esc(A.btn[0])}</span><span>${ic('globe',13,'var(--acct)')}${esc(A.btn[1])}</span></div></div>
    <div class="ca-ok" data-t="3300">${ic('teams',16)}<span>${esc(A.ok)}</span></div></div>
   <div class="ca-in">${esc(A.ask)}${ic('send',16,'var(--acct)')}</div></aside>
 </div>
 <div class="ca-ft"><span>${esc(C.footer)}</span><span>${esc(S.label||'Illustrative data')}</span></div>`);};

/* ===== Screen: mobile-agent-chat · client mobile app with an embedded Copilot Studio agent (frontline / supplier moment) =====
   Promoted from an earlier Frontier storyboard, generalized. Phone frame (status bar, client-branded app bar,
   record card with status steps, agent chat, quick-action buttons, confirmation) + large persona side card on the OUTER side +
   numbered explainer column. The client app is the client's own product; the agent is built in Copilot Studio and published to a
   custom app channel. Scenario key: S.mobile. Theme: header, accent, accent2 (call to action), mark (logo tile). */
AL.screens.mobileAgent=function(S,T){
 const {ic,img,esc}=AL,C=S.mobile,K=C.card,a2=T.accent2||T.accent;
 const pc=`<div class="mq-pc"><div class="mq-ph"><img data-a="${K.img}" alt="${esc(K.name)}, persona">${T.mark&&!K.noBadge?`<img class="mq-lg" data-a="${T.mark}" alt="${esc(T.name)}">`:''}<div class="mq-pn"><b>${esc(K.name)}</b><span>${esc(K.role)}</span></div></div>
  <div class="mq-pb">${K.tag?`<div class="mq-tag">${esc(K.tag)}</div>`:''}<div class="mq-q">“${esc(K.quote)}”</div><div class="mq-ch">${K.chips.map(c=>`<span>${esc(c)}</span>`).join('')}</div>
  ${K.rel?`<div class="mq-rel"><img data-a="${K.rel.img}" alt=""><span>${esc(K.rel.txt)}</span>${T.mark?`<img class="mq-rl" data-a="${T.mark}" alt="">`:''}</div>`:''}</div></div>`;
 const st=C.status.map((s,i)=>`<div class="mq-s" data-t="${300+i*350}"><i style="background:${s[2]?'#107c10':a2};box-shadow:${s[2]?'none':`0 0 0 3px ${a2}40`}"></i><span>${esc(s[0])}</span><em>${esc(s[1])}</em></div>`).join('');
 const phone=`<div class="mq-fr"><div class="mq-scr"><div class="mq-sb"><span>${esc(C.time)}</span><span class="mq-isl"></span><span class="mq-sbr">${ic('signal',13,'#fff')}${ic('wifi',13,'#fff')}<i class="mq-bat"></i></span></div>
  <div class="mq-ab">${T.mark?img(T.mark,30,7):''}<div><b>${esc(C.app)}</b><small>${esc(C.org)}</small></div><span>${ic('bell',18,'#fff')}</span></div>
  <div class="mq-body"><div class="mq-inv"><div class="mq-ih"><b>${esc(C.inv[0])}</b><span>${esc(C.inv[1])}</span></div><small>${esc(C.inv[2])}</small><div class="mq-sts">${st}</div></div>
   <div class="mq-u" data-t="1500"><div>${esc(C.q)}</div></div>
   <div class="mq-a" data-t="2600"><span class="mq-av">${esc(C.agent[0])}</span><div><b>${esc(C.agent[1])}</b>${esc(C.a)}</div></div>
   <div class="mq-bt" data-t="3700"><span>${esc(C.btn[0])}</span><span class="cta" style="background:${a2};border-color:${a2}">${esc(C.btn[1])}</span></div>
   <div class="mq-ok" data-t="5200">${ic('checkc',15,'#0e700e')}${esc(C.ok)}</div></div>
  <div class="mq-pw">${ic('bot',12)}${esc(C.powered)}</div><div class="mq-hb"></div></div></div>`;
 const ex=`<div class="mq-ex"><div class="mq-k">${esc(C.kicker)}</div><b class="mq-hd">${esc(C.head)}</b>${C.steps.map((s,i)=>`<div class="mq-step" data-t="${900+i*900}"><span>${i+1}</span><p>${esc(s)}</p></div>`).join('')}<div class="mq-pl" data-t="5000">${C.pills.map(p=>`<span>${esc(p)}</span>`).join('')}</div></div>`;
 return AL.root('mq',T,`<div class="mq-w">${pc}${phone}${ex}</div>`);};

/* ===== Screen: copilot-studio-agent · Microsoft Copilot Studio · agent Overview with test pane =====
   Release: Copilot Studio 2026 wave 2. Top bar with environment, left rail, agent header with tabs (Overview, Knowledge, Tools, Agents,
   Topics, Activity, Analytics, Channels), Details, Instructions, Knowledge, Tools, Triggers and primary-model cards, Test your agent pane
   with tool activity. Scenario key: S.studio. */
AL.screens.copilotStudio=function(S,T){
 const {ic,img,av,pav,esc}=AL,C=S.studio,P=S.persona;
 const rail=[['home','Home'],['plus','Create'],['bot','Agents',1],['flow','Flows'],['plug','Tools'],['grid','Library'],['more','More']];
 const card=(t,icn,body,dt,extra='')=>`<section class="sq-c" data-t="${dt}"><h4>${icn}${esc(t)}<span>${extra}${ic('edit',14,'#616161')}</span></h4>${body}</section>`;
 const row=(i,a,b)=>`<div class="sq-r">${i}<div><b>${esc(a)}</b><small>${esc(b)}</small></div></div>`;
 const iconFor=k=>['sharepoint','dv','csvc','pau','teams','outlook','sales','ci','d365','pa','fabric'].includes(k)?img('i-'+k,20,3):ic(k,18,'#0b556a');
 const tst=C.test;
 return AL.root('sq',T,`<div class="sq-tb">${ic('waffle',18,'#424242')}${img('i-cs',22,0)}<b>Copilot Studio</b><span class="sq-env">${ic('globe',14)}Environment<b>${esc(C.env)}</b>${ic('chev',12)}</span><span class="sq-tr">${ic('gear',18)}${ic('help',18)}${pav(P.img,30,P.name)}</span></div>
 <div class="sq-b"><nav class="sq-rail">${rail.map(r=>`<div class="${r[2]?'on':''}">${ic(r[0],20)}<small>${r[1]}</small></div>`).join('')}</nav>
 <div class="sq-m"><div class="sq-ah"><span class="sq-ai">${ic('bot',24,'#fff')}</span><div><b>${esc(C.agent)}</b><small>${esc(C.updated)}</small></div>${AL.pill(esc(C.status),'#dff6dd','#0e700e')}<span class="sq-btn">${ic('more',16)}</span><span class="sq-btn">${ic('gear',15)}Settings</span><span class="sq-btn">${ic('play',13)}Test</span><span class="sq-btn pri">${ic('send',14,'#fff')}Publish</span></div>
  <div class="sq-tabs">${['Overview','Knowledge','Tools','Agents','Topics','Activity','Analytics','Channels'].map((t,i)=>`<span class="${i?'':'on'}">${t}</span>`).join('')}</div>
  <div class="sq-g"><div class="sq-col">
   ${card('Details',ic('bot',16,'#0b556a'),`<div class="sq-d"><span class="sq-ai sm">${ic('bot',18,'#fff')}</span><div><b>${esc(C.agent)}</b><small>${esc(C.desc)}</small></div></div>`,200)}
   ${card('Instructions',ic('note',16,'#0b556a'),`<p class="sq-ins">${esc(C.instructions)}</p>`,400)}
   ${card(C.model[0],ic('sparkle',16,'#0b556a'),`<div class="sq-mod"><span>${ic('sparkle',14,'#5b5fc7')}${esc(C.model[1])}</span>${ic('chev',12)}</div>`,600)}
   ${C.prompts?card('Suggested prompts',ic('chat',16,'#0b556a'),`<div class="sq-sp">${C.prompts.map(p=>`<span>${ic('chat',13,'#0b556a')}${esc(p)}</span>`).join('')}</div>`,800,`<em>${ic('plus',13)}Add prompt</em>`):''}
  </div><div class="sq-col">
   ${card('Knowledge',ic('book',16,'#0b556a'),C.knowledge.map(k=>row(iconFor(k[0]),k[1],k[2])).join(''),500,`<em>${ic('plus',13)}Add knowledge</em>`)}
   ${card('Tools',ic('plug',16,'#0b556a'),C.tools.map(k=>row(iconFor(k[0]),k[1],k[2])).join(''),700,`<em>${ic('plus',13)}Add a tool</em>`)}
   ${card('Triggers',ic('bolt',16,'#0b556a'),C.triggers.map(k=>row(ic(k[0],18,'#0b556a'),k[1],k[2])).join(''),900,`<em>${ic('plus',13)}Add trigger</em>`)}
  </div></div></div>
 <aside class="sq-tp"><div class="sq-tph"><b>Test your agent</b><span>${ic('refresh',15)}${ic('more',15)}${ic('close',14)}</span></div><div class="sq-tpb">
  <div class="sq-u" data-t="900"><div>${esc(tst.q)}</div>${av(tst.who,'#8a8886',26)}</div>
  <div class="sq-act" data-t="1700">${tst.act.map((a,i)=>`<div>${ic('checkc',14,'#107c10')}<span>${esc(a)}</span></div>`).join('')}</div>
  <div class="sq-a" data-t="2600"><span class="sq-ai xs">${ic('bot',14,'#fff')}</span><div>${esc(tst.a)}</div></div>
  <div class="sq-meta" data-t="3200">${AL.pill(tst.act.length+' tools called','#eef6f8','#0b556a')}${AL.pill(esc(tst.time),'#f5f5f5','#424242')}</div>
 </div><div class="sq-in">Type your message${ic('send',16,'#0b556a')}</div></aside></div>`);};

/* ===== Screen: copilot-service-workspace-case · Dynamics 365 Customer Service · Copilot Service workspace · case form =====
   Release: 2026 wave 2 · Fluent 2 model-driven refresh. Session tabs, 208px site map, 44px command bar, case header with owner,
   business process flow, form tabs, Case details, Copilot case summary card, timeline, Copilot pane (ask / draft email), productivity rail.
   Scenario key: S.case (see scenarios/*.json). Every element is listed in MANIFEST.json with its Microsoft Learn evidence. */
AL.screens.cswCase=function(S,T){
 const {ic,img,av,pav,esc,ini,pill,mda}=AL,C=S.case,P=C.owner||S.persona;
 const nav=C.nav||[['home','Home'],['clock','Recent',1],['pin','Pinned',1],['My Work'],['dash','Dashboards'],['note','Activities'],['Customers'],['bldg','Accounts'],['person','Contacts'],['Service'],['task','Cases'],['queue','Queues'],['book','Knowledge articles']];
 const hdr=`<div class="cq-fh"><span class="cq-ico">${ic('task',22,'#fff')}</span><div class="cq-tt"><h2>${esc(C.title)} <small>- Saved</small></h2><div class="cq-sub">${esc(C.formName||'Case')} ${ic('chev',11)} ${(C.chips||[]).map(c=>pill(esc(c[0]),c[1],c[2])).join('')}</div></div>
  <div class="cq-hf">${(C.hdr||[]).map(h=>`<div><b>${esc(h[0])}</b><small>${esc(h[1])}</small></div>`).join('')}<div class="cq-own">${pav(P.img,30,P.name)}<div><u>${esc(P.name)}</u><small>Owner</small></div>${ic('chev',12)}</div></div></div>`;
 const st=C.bpf.stages;const bpf=`<div class="m-bpf"><div class="m-bpl"><b>${esc(C.bpf.name)}</b><small>${esc(C.bpf.active)}</small></div><div class="m-bps">${st.map((s,i)=>`${i?`<span class="m-bl ${st[i-1][1]==='done'&&s[1]?'done':''}"></span>`:''}<div class="m-bs ${s[1]}"><span class="m-bd">${s[1]==='done'?ic('check',12,'#fff'):''}</span><div><b>${esc(s[0])}</b>${s[2]?`<small style="display:block;font-size:11px">${esc(s[2])}</small>`:''}</div></div>`).join('')}</div></div>`;
 const det=`<section class="m-card" data-t="200"><h4>Case details<span class="m-hr">${ic('more',14)}</span></h4><div style="padding:4px 0 8px">${C.details.map(d=>mda.f(d[0],d[1],d[2])).join('')}</div></section>`;
 const pay=C.related?`<section class="m-card" data-t="450"><h4>${ic(C.related.ic||'card',16,'var(--acct)')}${esc(C.related.title)}<span class="m-hr">${ic('share',13)}</span></h4><div style="padding:4px 0 8px">${C.related.fields.map(d=>mda.f(d[0],d[1])).join('')}${C.related.status?`<div style="padding:4px 14px 2px">${pill(esc(C.related.status[0]),C.related.status[1],C.related.status[2])}</div>`:''}</div></section>`:'';
 const sum=`<section class="m-card cq-sum" data-t="300"><h4>${img('i-copilot',18,0)}${esc(C.summary.title||'Case summary')}<span class="m-hr">${ic('copy',14)}${ic('refresh',14)}${ic('chev',13)}</span></h4><div class="cq-sb">${C.summary.rows.map(r=>`<div class="cq-sr"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}<div class="m-fb" style="margin-top:4px"><span>${esc(C.summary.note||'AI-generated content may be incorrect')}</span><span style="margin-inline-start:auto;display:flex;gap:8px">${ic('thumbu',14)}${ic('thumbd',14)}</span></div></div></section>`;
 const tl=`<section class="m-card cq-tl" data-t="600"><h4>Timeline<span class="m-hr">${ic('plus',15)}${ic('filter',14)}${ic('sort',14)}${ic('more',14)}</span></h4><div class="cq-tin">${ic('search',14,'#8a8a8a')}<span>Search timeline</span></div><div class="cq-tnote">Enter a note…${ic('attach',14,'#8a8a8a')}</div>
  ${C.timeline.map((e,i)=>`<div class="cq-te" data-t="${900+i*550}"><span class="cq-tic" style="background:${e.bg||'#ebf3fc'};color:${e.fg||'#0f548c'}">${e.agent?ic('bot',15):ic(e.ic||'mail',15)}</span><div class="cq-tc"><div class="cq-th"><b>${esc(e.t)}</b><small>${esc(e.time)}</small></div><div class="cq-td">${e.by?`<span class="cq-by">${esc(e.by)}</span> · `:''}${esc(e.d)}</div>${e.tags?`<div style="display:flex;gap:5px;margin-top:4px">${e.tags.map(t=>pill(esc(t[0]),t[1],t[2])).join('')}</div>`:''}</div></div>`).join('')}</section>`;
 const cp=C.copilot;const cop=`<aside class="m-cop"><div class="m-coph">${img('i-copilot',20,0)}<b>Copilot</b><span class="m-hr">${ic('refresh',15)}${ic('more',15)}${ic('close',14)}</span></div><div class="m-copb">
  <div class="m-ub" data-t="1400">${esc(cp.q1)}</div>
  <div class="m-cm" data-t="2300"><p>${cp.a1lead}</p><ul>${cp.a1.map(x=>`<li>${x}</li>`).join('')}</ul><div class="m-src">Sources:${cp.src.map(s=>`<span>${esc(s)}</span>`).join('')}</div></div>
  <div class="m-ub" data-t="3600">${esc(cp.q2)}</div>
  <div class="m-cm cq-draft" data-t="4500"><div class="cq-dh">${ic('mail',14,'var(--acct)')}<b>${esc(cp.draft.subject)}</b></div><div class="cq-dto">To: ${esc(cp.draft.to)}</div><p>${cp.draft.body.map(esc).join('</p><p>')}</p><div class="m-act"><span class="pri cq-send">${ic('send',13,'#fff')}${esc(cp.draft.cta||'Insert into email')}</span><span>${ic('copy',13)}Copy</span><span>${ic('edit',13)}Adjust</span></div><div class="m-fb">${ic('thumbu',13)}${ic('thumbd',13)}<span style="margin-inline-start:auto">AI-generated content may be incorrect</span></div></div>
 </div><div class="m-copi">${esc(cp.ask||'Ask a question about this case')}${ic('send',16,'var(--acct)')}</div><div class="m-dis">Make sure AI-generated content is accurate and appropriate before using.</div></aside>`;
 const rail=`<div class="m-rail"><span class="on">${img('i-copilot',18,0)}</span>${ic('bulb',18)}${ic('book',18)}${ic('list',18)}${ic('teams',18)}</div>`;
 return AL.root('cq',T,`${mda.hd(T,{product:'Dynamics 365',app:C.app,tag:C.product,search:C.search,me:P.img,meName:P.name})}${mda.tabs(C.tabs,C.tabOn==null?0:C.tabOn,T.label)}
 <div class="m-body">${mda.nav(nav,C.navOn||'Cases',C.area||['S','Service'])}<div class="m-main">${mda.cmd(C.cmd||[['back',''],'|',['save','Save'],['','Save & close'],['plus','New'],['checkc','Resolve case'],['close','Cancel case'],['person','Assign'],['queue','Add to queue'],['teams','Collaborate'],['more','']])}
 ${hdr}${bpf}<div class="m-ftabs">${C.ftabs.map((t,i)=>`<span class="${i?'':'on'}">${esc(t)}${i===C.ftabs.length-1?ic('chev',11):''}</span>`).join('')}</div>
 <div class="cq-cols"><div class="cq-ca">${det}${pay}</div><div class="cq-cb">${sum}${tl}</div></div>
 ${C.toast?`<div class="m-toast" data-t="${C.toastAt||7200}">${ic('checkc',16,'#107c10')}<b>${esc(C.toast[0])}</b>${esc(C.toast[1]||'')}</div>`:''}
 </div>${cop}${rail}</div>`);};

/* ===== Screen: agent365-registry · Microsoft Agent 365 · Agent Registry in the Microsoft 365 admin center =====
   Release: Agent 365 (Nov 2025 →, 2026 wave 2). Admin center header, left nav with Agents > All agents, Registry tab, registry summary
   cards, actions (Refresh · Export · Add agent · Manage pinned agents), agent list with Publisher type / Platform / Channel / Owner /
   Status, and the agent details fly-out (Details · Users · Data & Tools · Security · Permissions · Activity) with Entra Agent ID,
   Purview label and a Defender alert. Scenario key: S.a365. */
AL.screens.agent365=function(S,T){
 const {ic,img,av,pav,esc,ini,pill}=AL,C=S.a365,D=C.detail,P=S.persona;
 const nav=[['home','Home'],['sparkle','Copilot',1],['bot','Agents',1,1],['','All agents',0,2],['','Tools',0,0,1],['','Settings',0,0,1],['person','Users',1],['people','Teams & groups',1],['key','Roles',1],['bldg','Resources',1],['card','Billing',1],['help','Support',1],['gear','Settings',1],['chart','Reports',1],['activity','Health',1],['more','Show all']];
 const nh=nav.map(n=>`<div class="aq-ni ${n[3]===2?'on':''} ${n[0]?'':'sub'}">${n[0]?ic(n[0],16):''}<span>${esc(n[1])}</span>${n[2]?ic(n[3]===1?'chev':'chev',12):''}</div>`).join('');
 const sum=C.sum.map((s,i)=>`<div class="aq-s" data-t="${200+i*120}"><small>${esc(s[0])}</small><b style="${i===3?'color:#c50f1f':''}">${esc(s[1])}</b></div>`).join('');
 const rows=C.rows.map((r,i)=>`<tr class="${r[6]?'sel':''}" data-t="${600+i*180}"><td><span class="m-chk"></span></td><td><span class="aq-an">${r[1].startsWith('Microsoft')?img(r[0]==='Researcher'?'i-copilot':'i-copilot',20,4):`<span class="aq-ai">${ic('bot',13,'#fff')}</span>`}<b>${esc(r[0])}</b></span></td><td>${esc(r[1])}</td><td>${r[2]==='Copilot Studio'?img('i-cs',15,3):r[2]==='Azure AI Foundry'?img('i-foundry',15,3):''} ${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td><td>${pill(esc(r[5]),'#dff6dd','#0e700e')}</td></tr>`).join('');
 const fly=`<aside class="aq-fly" data-t="1800"><div class="aq-fh"><span class="aq-ai lg">${ic('bot',22,'#fff')}</span><div><b>${esc(D.name)}</b><small>${esc(D.pub)}</small></div><span class="aq-fx">${ic('close',16)}</span></div>
  <div class="aq-fa"><span>${ic('block',14)}Block</span><span>${ic('pin',14)}Pin for users</span><span>${ic('more',14)}</span></div>
  <div class="aq-ft">${D.tabs.map((t,i)=>`<span class="${t==='Data & Tools'?'on':''}">${esc(t)}</span>`).join('')}</div>
  <div class="aq-fb">
   <div class="aq-sec"><h5>${img('i-entra',16,3)}Microsoft Entra</h5>${D.entra.map(e=>`<div class="aq-kv"><span>${esc(e[0])}</span><b class="${e[0]==='Agent ID'?'mono':''}">${esc(e[1])}</b></div>`).join('')}</div>
   <div class="aq-sec"><h5>${img('i-purview',16,3)}Microsoft Purview</h5><div class="aq-kv"><span>${esc(D.purview[0])}</span>${pill(esc(D.purview[1]),'#fff4ce','#8a5a00')}</div><p>${esc(D.purviewNote)}</p></div>
   <div class="aq-sec aq-def"><h5>${img('i-defender',16,3)}Microsoft Defender</h5><div class="aq-al">${ic('warn',15,'#c50f1f')}<div><b>Blocked</b> ${esc(D.defender)}<small>${esc(D.defenderTime)}</small></div></div></div>
   <div class="aq-sec"><h5>${ic('list',15,'var(--acct)')}Activity · audit trail</h5>${D.audit.map((a,i)=>`<div class="aq-au" data-t="${2300+i*350}">${esc(a)}</div>`).join('')}</div>
  </div></aside>`;
 return AL.root('aq',T,`<div class="aq-hd">${ic('waffle',18,'#fff')}<b>Microsoft 365 admin center</b><div class="aq-sr">${ic('search',15,'#616161')}${esc(C.search)}</div><span class="aq-hr">${ic('bell',18,'#fff')}${ic('gear',18,'#fff')}${ic('help',18,'#fff')}${pav(P.img,30,P.name)}</span></div>
 <div class="aq-b"><nav class="aq-nav"><div class="aq-ni">${ic('menu',16)}</div>${nh}</nav><div class="aq-m">
  <div class="aq-bc">Home ${ic('chevr',11)} Agents ${ic('chevr',11)} All agents</div>
  <div class="aq-tt"><h2>${img('i-a365',26,4)}${esc(C.title)}</h2><small>Agent 365 · one registry for every agent: identity, data protection, security and audit</small></div>
  <div class="aq-tabs">${C.tabs.map((t,i)=>`<span class="${i===C.tabOn?'on':''}">${esc(t)}</span>`).join('')}</div>
  <div class="aq-sub">${C.subtabs.map((t,i)=>`<span class="${i?'':'on'}">${esc(t)}</span>`).join('')}</div>
  <div class="aq-sr2">${sum}</div>
  <div class="aq-act"><span>${ic('refresh',14)}Refresh</span><span>${ic('download',14)}Export</span><span>${ic('plus',14)}Add agent</span><span>${ic('pin',14)}Manage pinned agents</span><span class="aq-cnt">${C.sum[0][1]} items ${ic('search',14)} ${ic('filter',14)}</span></div>
  <table class="m-grid aq-tb"><tr><th><span class="m-chk"></span></th><th>Agent name</th><th>Publisher type</th><th>Platform</th><th>Channel</th><th>Owner</th><th>Status</th></tr>${rows}</table>
 </div>${fly}</div>`);};
