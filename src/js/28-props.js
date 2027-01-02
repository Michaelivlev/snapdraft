/* ---------- properties card (2026-12 design): shape row, colour, line width and style, rebar, advanced options.
   panel() still builds every field; here the fields are regrouped, and the common ones are always on top. ---------- */
const QSH=[['rect','מלבן'],['circle','עיגול'],['arrow','חץ'],['line','קו']],SHTOOLS=['select','pan','pen','line','rect','rrect','penta','circle','arrow','poly','pline','arc','arc3'];
let advOpen=false,moreSh=false;
const ADVK=['fill','fc','sh','er','eh','ef','ef2','e1','e2','a1','a2','hs','hs1','hs2','bm','ll','le','lo','cp','ci','op','fo','lp','la','nl','nt','ns','sd','sl','dw','rot','mx','tl','lt','mk','bC','bF','bR','bT','wc','wT','wx','wh'];
const isAdv=n=>{if(n.nodeType!==1)return false;const f=n.querySelector('[data-k]');return f&&n.classList.contains('f')?ADVK.includes(f.dataset.k):!!n.querySelector('.fsw,[data-a=dup],#arN')||(n.classList.contains('f')&&!!n.querySelector('.fsw'))};
Object.assign(RIB_EN,{"צורות נוספות":"More shapes","אפשרויות מתקדמות":"Advanced options","עוד אפשרויות":"More options","צבע":"Color","פסיעה":"Spacing","ס\"מ":"cm","ללא":"none"});
const LSVG=lt=>`<svg class="lsv" viewBox="0 0 40 8" aria-hidden="true"><path d="M1 4h38" stroke-dasharray="${({dash:'7 4',ldash:'12 4',dot:'1.5 3',center:'11 3 2 3',dd:'11 3 2 3 2 3'})[lt]||''}"/></svg>`;
/* 1 m strip of slab with the bars at the chosen diameter and spacing, and the steel area per metre */
function barStrip(d,s){d=+d||12;s=+s||0;if(!(s>0))return'';let c='';const n=Math.min(40,Math.floor(100/s)),x0=(100-n*s)/2;for(let i=0;i<=n;i++)c+=`<circle cx="${(x0+i*s).toFixed(2)}" cy="6" r="${Math.max(.75,d/16).toFixed(2)}"/>`;
 return `<div class="bst"><svg viewBox="0 0 100 9" aria-hidden="true"><rect x=".3" y=".3" width="99.4" height="8.4" rx=".6"/><path d="M0 ${(6+Math.max(.75,d/16)+.35).toFixed(2)}H100"/>${c}</svg></div>`}
const asTxt=(d,s)=>+s>0?`<bdi>As ${(barA(+d||12)*100/s).toFixed(2)}</bdi> ${I18N?'cm²/m':"סמ\"ר/מ'"}`:'';
function dressPanel(){const os=[...sel].map(byId).filter(Boolean),T=os.length===1?os[0].t:null,free=!os.length,shp=free&&SHTOOLS.includes(tool),src=os[0]||defT(),rb=free?['bar','rl','dot',...TIEFAM].includes(tool):['bar','rl','dot'].includes(T);
 const row=q=>{const e=panelEl.querySelector(q);return e?e.closest('.f'):null},el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
 const top=document.createElement('div'),adv=document.createElement('details');top.className='qp';adv.className='adv';
 const h3=panelEl.querySelector('h3'),stg=h3&&h3.nextElementSibling&&h3.nextElementSibling.classList.contains('stg')?h3.nextElementSibling:null;
 if(shp){h3.textContent=RT('צורה');top.append(h3,el(`<div class="qsh">${QSH.map(([t,n])=>`<button class="qb${t===tool?' on':''}" data-t="${t}" title="${esc(RT(n))}" aria-label="${esc(RT(n))}">${icn(t)}</button>`).join('')}<button class="qb${moreSh||['rrect','penta','poly','pline','arc','arc3','pen'].includes(tool)?' on':''}" data-qm aria-expanded="${moreSh}" title="${esc(RT('צורות נוספות'))}" aria-label="${esc(RT('צורות נוספות'))}"><svg class="ic" viewBox="0 0 24 24"><circle class="nf" cx="5" cy="12" r="1.9"/><circle class="nf" cx="12" cy="12" r="1.9"/><circle class="nf" cx="19" cy="12" r="1.9"/></svg></button></div>`));
  if(stg)stg.remove();if(moreSh)top.append(el(`<div class="stg">${['rrect','penta','pen','poly','pline','arc','arc3'].map(t=>`<button class="st${t===tool?' on':''}" data-t="${t}">${ticon(t)}${esc(tr(SHORT[t]))}</button>`).join('')}</div>`))}
 else{if(h3)top.append(h3);if(stg){const f=stg.nextElementSibling;top.append(stg);if(f&&(f.classList.contains('fam')||f.classList.contains('vw')))top.append(f)}}
 /* only what belongs to the item stays in front; the rest waits under "more options" (style chosen by Michael, 30.12.2026) */
 let c=row('.colr'),w=row('[data-k="w"]'),l=row('[data-k="lt"]');
 if(shp){if(!c)c=el(colRow(src));if(!w)w=el(fld(tr('עובי קו'),wInp(src.w)));if(!l)l=el(fld(tr('סוג קו'),sl('lt',src.lt,LTS)))}
 if(rb&&row('[data-k="mt"]'))top.append(row('[data-k="mt"]'));
 if(c)top.append(c);if(w)top.append(w);if(l&&!rb)top.append(l);
 const page=free&&['select','pan'].includes(tool);let last=top,hold=[];adv.innerHTML=`<summary>${esc(RT('עוד אפשרויות'))}</summary>`;
 if(rb){const b=document.createElement('section'),g=panelEl.querySelector('.stg [data-gr]');b.className='qrb';if(g){const s=g.closest('.stg');if(s.previousElementSibling&&s.previousElementSibling.tagName==='H4')s.previousElementSibling.remove();b.append(s)}
  for(const k of['stB','stH','tiL','tiD','d'])if(row(`[data-k="${k}"]`))b.append(row(`[data-k="${k}"]`));top.append(b)}
 for(const n of[...panelEl.childNodes]){if(n.nodeType===1&&n.tagName==='H4'){hold.push(n);continue}
  if(!(n.nodeType===1&&n.classList.contains('note')))last=page||isAdv(n)?adv:top;last.append(...hold,n);hold=[]}
 const st=top.querySelector('[data-k="s2"]')||top.querySelector('[data-k="s"][type=number]');if(rb&&st&&!src.mt)st.closest('.f').insertAdjacentHTML('afterend',barStrip(src.d,src.s));
 adv.open=advOpen;adv.addEventListener('toggle',()=>{advOpen=adv.open});
 panelEl.replaceChildren(top);if(adv.childNodes.length>1)panelEl.append(adv);if(I18N)trTree(panelEl)}
{const _panel=panel;panel=function(){_panel();dressPanel()}}
panelEl.addEventListener('click',e=>{if(e.target.closest('[data-qm]')){moreSh=!moreSh;panel()}});
panelEl.addEventListener('input',e=>{const k=e.target.dataset.k,o=[...sel].map(byId).find(Boolean)||defs;
 if(k==='lt'){const v=panelEl.querySelector('.lsv');if(v)v.outerHTML=LSVG(e.target.value)}
 if(k==='fc'){const f=panelEl.querySelector('[data-k="fill"]');if(f&&o.fill)f.value=o.fill}
 if(k==='col'){const i=e.target.closest('.cpl');if(i){i.style.background=e.target.value;i.classList.add('on')}}
 if(k==='d'||k==='s'){const q=panelEl.querySelector('.qrb');if(q){const b=q.querySelector('.bst');if(b)b.remove();q.insertAdjacentHTML('beforeend',barStrip(o.d,o.s));const a=q.querySelector('.asv');if(a)a.innerHTML=asTxt(o.d,o.s)}}});
