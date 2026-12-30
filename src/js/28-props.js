/* ---------- properties card (2026-12 design): shape row, colour, line width and style, rebar, advanced options.
   panel() still builds every field; here the fields are regrouped, and the common ones are always on top. ---------- */
const QSH=[['rect','מלבן'],['circle','עיגול'],['arrow','חץ'],['line','קו']],SHTOOLS=['select','pan','pen','line','rect','circle','arrow','poly','pline','arc','arc3'];
let advOpen=false,moreSh=false;
Object.assign(RIB_EN,{"צורות נוספות":"More shapes","אפשרויות מתקדמות":"Advanced options","צבע":"Color","פסיעה":"Spacing","ס\"מ":"cm","ללא":"none"});
const LSVG=lt=>`<svg class="lsv" viewBox="0 0 40 8" aria-hidden="true"><path d="M1 4h38" stroke-dasharray="${({dash:'7 4',ldash:'12 4',dot:'1.5 3',center:'11 3 2 3',dd:'11 3 2 3 2 3'})[lt]||''}"/></svg>`;
/* 1 m strip of slab with the bars at the chosen diameter and spacing, and the steel area per metre */
function barStrip(d,s){d=+d||12;s=+s||0;if(!(s>0))return'';let c='';const n=Math.min(40,Math.floor(100/s)),x0=(100-n*s)/2;for(let i=0;i<=n;i++)c+=`<circle cx="${(x0+i*s).toFixed(2)}" cy="6" r="${Math.max(.75,d/16).toFixed(2)}"/>`;
 return `<div class="bst"><svg viewBox="0 0 100 9" aria-hidden="true"><rect x=".3" y=".3" width="99.4" height="8.4" rx=".6"/><path d="M0 ${(6+Math.max(.75,d/16)+.35).toFixed(2)}H100"/>${c}</svg></div>`}
const asTxt=(d,s)=>+s>0?`<bdi>As ${(barA(+d||12)*100/s).toFixed(2)}</bdi> ${I18N?'cm²/m':"סמ\"ר/מ'"}`:'';
function dressPanel(){const os=[...sel].map(byId).filter(Boolean),T=os.length===1?os[0].t:null,free=!os.length,shp=free&&SHTOOLS.includes(tool),src=os[0]||(tool==='hl'?HL:defs),rb=free?['bar','stir','tie','rl','dot'].includes(tool):['bar','rl','dot'].includes(T);
 const row=q=>{const e=panelEl.querySelector(q);return e?e.closest('.f'):null},el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
 const top=document.createElement('div'),adv=document.createElement('details');top.className='qp';adv.className='adv';
 const h3=panelEl.querySelector('h3'),stg=h3&&h3.nextElementSibling&&h3.nextElementSibling.classList.contains('stg')?h3.nextElementSibling:null;
 if(shp){h3.textContent=RT('צורה');top.append(h3,el(`<div class="qsh">${QSH.map(([t,n])=>`<button class="qb${t===tool?' on':''}" data-t="${t}" title="${esc(RT(n))}" aria-label="${esc(RT(n))}">${icn(t)}</button>`).join('')}<button class="qb${moreSh||['poly','pline','arc','arc3','pen'].includes(tool)?' on':''}" data-qm aria-expanded="${moreSh}" title="${esc(RT('צורות נוספות'))}" aria-label="${esc(RT('צורות נוספות'))}"><svg class="ic" viewBox="0 0 24 24"><circle class="nf" cx="5" cy="12" r="1.9"/><circle class="nf" cx="12" cy="12" r="1.9"/><circle class="nf" cx="19" cy="12" r="1.9"/></svg></button></div>`));
  if(stg)stg.remove();if(moreSh)top.append(el(`<div class="stg">${['pen','poly','pline','arc','arc3'].map(t=>`<button class="st${t===tool?' on':''}" data-t="${t}">${ticon(t)}${esc(tr(SHORT[t]))}</button>`).join('')}</div>`))}
 else{if(h3)top.append(h3);if(stg)top.append(stg)}
 /* colour, width, style: reuse the row panel() made, or make one that sets the default */
 let c=row('.sw'),w=row('[data-k="w"]'),l=row('[data-k="lt"]');
 if(shp){if(!c)c=el(fld(tr('צבע'),`<div class="sw">${COLS.map(x=>`<button data-c="${x}" style="background:${x}" class="${src.col===x?'on':''}" aria-label="${x}"></button>`).join('')}<input data-k="col" type="color" value="${esc(src.col)}"></div>`));
  if(!w)w=el(fld(tr('עובי קו'),sl('w',src.w,[[.18,'0.18'],[.25,'0.25'],[.35,'0.35'],[.5,'0.50'],[.7,'0.70'],[1,'1.00']].map(([a,b])=>[a,b+' '+tr('מ"מ')]))));
  if(!l)l=el(fld(tr('סוג קו'),sl('lt',src.lt,LTS)))}
 if(c){const s=c.querySelector('.sw'),d=el(`<details class="cdd"><summary aria-label="${esc(tr('צבע'))}"><i style="background:${esc(src.col||'#000')}"></i></summary></details>`);s.replaceWith(d);d.append(s);top.append(c)}
 if(w)top.append(w);
 if(l){const s=l.querySelector('select'),d=el('<div class="lsw"></div>');s.replaceWith(d);d.append(s);d.insertAdjacentHTML('beforeend',LSVG(src.lt||'solid'));top.append(l)}
 /* fill: always on top, next to the line colour */
 for(const q of['[data-k="fill"]','.fsw'])if(row(q))top.append(row(q));
 /* rebar */
 if(shp||rb){let d=row('[data-k="d"]'),s=row('[data-k="s"]');
  if(shp){d=el(fld(tr('קוטר'),sl('d',src.d,DIAS.map(x=>[x,'Ø'+x]))));s=el(fld(tr('פסיעה (ס"מ)'),inp('s',src.s||'','number',`min="0" step="1" placeholder="${esc(tr('ללא'))}"`)))}
  const b=document.createElement('section');b.className='qrb';if(shp)b.append(el(`<h4>${icn('mesh')}${esc(RT('ברזל זיון'))}<span class="asv">${asTxt(src.d,src.s)}</span></h4>`));for(const k of['stB','stH','tiL','tiD'])if(row(`[data-k="${k}"]`))b.append(row(`[data-k="${k}"]`));if(d)b.append(d);if(s){b.append(s);b.insertAdjacentHTML('beforeend',barStrip(src.d,src.s))}for(const k of['nt','ns','sd','lp','la','nl'])if(row(`[data-k="${k}"]`))b.append(row(`[data-k="${k}"]`));top.append(b)}
 const rest=[...panelEl.childNodes];adv.open=shp?advOpen:true;adv.innerHTML=`<summary>${esc(RT('אפשרויות מתקדמות'))}</summary>`;adv.append(...rest);
 if(shp)adv.addEventListener('toggle',()=>{advOpen=adv.open});
 panelEl.replaceChildren(top);if(adv.childNodes.length>1)panelEl.append(adv);if(I18N)trTree(panelEl)}
{const _panel=panel;panel=function(){_panel();dressPanel()}}
panelEl.addEventListener('click',e=>{if(e.target.closest('[data-qm]')){moreSh=!moreSh;panel()}});
panelEl.addEventListener('input',e=>{const k=e.target.dataset.k,o=[...sel].map(byId).find(Boolean)||defs;
 if(k==='lt'){const v=panelEl.querySelector('.lsv');if(v)v.outerHTML=LSVG(e.target.value)}
 if(k==='fc'){const f=panelEl.querySelector('[data-k="fill"]');if(f&&o.fill)f.value=o.fill}
 if(k==='col'){const i=panelEl.querySelector('.cdd i');if(i)i.style.background=e.target.value}
 if(k==='d'||k==='s'){const q=panelEl.querySelector('.qrb');if(q){const b=q.querySelector('.bst');if(b)b.remove();q.insertAdjacentHTML('beforeend',barStrip(o.d,o.s));const a=q.querySelector('.asv');if(a)a.innerHTML=asTxt(o.d,o.s)}}});
document.addEventListener('pointerdown',e=>{const d=panelEl.querySelector('.cdd[open]');if(d&&!d.contains(e.target))d.open=false});
