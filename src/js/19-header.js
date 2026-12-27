/* ---------- header ---------- */
$('#bNew').onclick=newDoc;
/* the open drawing was deleted: leave an empty sheet, without saving the old one again */
function blankDoc(){clearTimeout(save.r);curId=newDocId();doc.objs=[];doc.assets={};sel.clear();pts=[];hist=[];fut=[];last='[]';changed();fit();toast('השרטוט הפתוח נמחק, ונפתח דף ריק')}
const RS=(()=>{try{return JSON.parse(localStorage.getItem('sd.recent')||'{}')}catch(e){return{}}})();
/* strip height: normal, enlarged, minimised (header only) or any height the user drags */
const rhNorm=()=>innerHeight<=820?140:170,rhMax=()=>Math.round(innerHeight*.45),rhNow=()=>Math.max(90,Math.min(innerHeight*.6,RS.h||rhNorm()));
const RIC={min:'M5 19h14',open:'M6 15l6-6 6 6',max:'M4 10V4h6M20 14v6h-6M4 4l6 6M20 20l-6-6',norm:'M10 4v6H4M14 20v-6h6M10 10L4 4M14 14l6 6'},ricon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${RIC[k]}"/></svg>`;
function applyRecent(){const op=RS.open!==false,big=op&&rhNow()>=rhMax()-4,lab=(q,k,s)=>{const b=$(q);b.innerHTML=ricon(k);b.title=tr(s);b.setAttribute('aria-label',tr(s))};recentEl.classList.toggle('closed',!op);recentEl.style.setProperty('--rh',rhNow()+'px');lab('#rTog',op?'min':'open',op?'מזעור':'פתיחה');lab('#rMax',big?'norm':'max',big?'גובה רגיל':'הגדלה');$('#bRecent').classList.toggle('on',op);try{localStorage.setItem('sd.recent',JSON.stringify(RS))}catch(e){}}
function maxRecent(){const big=RS.open!==false&&rhNow()>=rhMax()-4;RS.open=true;if(big)delete RS.h;else RS.h=rhMax();applyRecent()}
addEventListener('resize',applyRecent);
$('#recent .rz').addEventListener('dblclick',()=>{delete RS.h;RS.open=true;applyRecent()});
$('#recent .rz').addEventListener('keydown',e=>{const k={ArrowUp:20,ArrowDown:-20}[e.key];if(!k)return;e.preventDefault();e.stopPropagation();RS.open=true;RS.h=rhNow()+k;RS.h=rhNow();applyRecent()});
function toggleRecent(){RS.open=RS.open===false;applyRecent()}
$('#bRecent').onclick=toggleRecent;
$('#recent .rz').addEventListener('pointerdown',e=>{e.preventDefault();const y0=e.clientY,h0=recentEl.getBoundingClientRect().height,mv=ev=>{const h=h0+(y0-ev.clientY);if(Math.abs(ev.clientY-y0)<3)return;RS.open=h>60;if(RS.open)RS.h=Math.round(Math.max(90,Math.min(innerHeight*.6,h)));applyRecent()},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
applyRecent();showRecent();
recentEl.addEventListener('click',async e=>{const r=e.target.closest('[data-r]');if(r){if(r.dataset.r==='toggle')toggleRecent();else if(r.dataset.r==='max')maxRecent();else{await newDoc();showRecent()}return}const mn=e.target.closest('[data-mn]');recentEl.querySelectorAll('.rc.mo').forEach(c=>{if((!mn||c!==mn.closest('.rc'))&&!(e.target.closest('.rma')&&c.contains(e.target)))c.classList.remove('mo')});if(mn){mn.closest('.rc').classList.toggle('mo');return}const cq=e.target.closest('[data-cpy]');if(cq){if(cq.dataset.cpy===curId)return copyImage();try{const r=await store('readonly',st=>st.get(cq.dataset.cpy));if(r)await copyImage(r.proj)}catch(_){toast('ההעתקה נכשלה')}return}const cp=e.target.closest('[data-dup]');if(cp){await saveRecent();try{const r=await store('readonly',st=>st.get(cp.dataset.dup));if(r){const c=JSON.parse(JSON.stringify(r));c.id=newDocId();c.t=Date.now();c.name=(r.name||'שרטוט')+' (עותק)';c.proj.id=c.id;await store('readwrite',st=>st.put(c));toast('נוצר עותק: '+c.name);showRecent()}}catch(_){toast('השכפול נכשל')}return}const x=e.target.closest('[data-del]');if(x){if(!x.classList.contains('ask')){x.classList.add('ask');x.textContent='למחוק?';setTimeout(()=>{x.classList.remove('ask');x.textContent=tr('מחק')},3000);return}const id=x.dataset.del;gone.add(id);if(id===curId)blankDoc();try{await store('readwrite',s=>s.delete(id))}catch(_){toast('המחיקה נכשלה');gone.delete(id)}showRecent();return}const c=e.target.closest('.rc');if(c)openRecent(c.dataset.id)});
recentEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('rc'))openRecent(e.target.dataset.id)});
$('#bOpen').onclick=()=>$('#file').click();$('#file').onchange=e=>{const l=[...e.target.files];e.target.value='';openFiles(l)};
$('#bSave').onclick=()=>saveFile('sketch.snapdraft.json',JSON.stringify(project()));
$('#bSvg').onclick=()=>{const e=exportSvg();e?saveFile('snapdraft.svg',e.s):toast('אין מה לייצא')};
$('#bPng').onclick=exportPng;$('#bCopy').onclick=()=>copyImage();$('#bCrop').onclick=cropBtn;
function cropBtn(){const s=[...sel].map(byId).find(o=>o&&o.t==='img'),im=s||[...doc.objs].reverse().find(o=>o.t==='img');if(!im)return toast('אין תמונה לחיתוך. הדבק צילום מסך (Ctrl+V) או פתח תמונה');startCrop(im.id)}
$('#bPdf').onclick=async()=>{try{const r=await buildPdf();if(!r)return toast('אין מה לייצא');await saveFile('snapdraft.pdf',r.blob);toast('PDF: '+r.msg)}catch(e){toast('ייצוא PDF נכשל')}};
$('#bDxf').onclick=()=>{const d=exportDxf();if(!d)return toast('אין מה לייצא');saveFile('snapdraft.dxf',d,()=>['snapdraft-dxf.zip',zip1('snapdraft.dxf',d)])};$('#bUndo').onclick=undo;$('#bRedo').onclick=redo;$('#bFit').onclick=fit;
$('#bSched').onclick=()=>{const o=schedEl.classList.toggle('open');$('#bSched').classList.toggle('on',o);if(o)sched()};
window.rbTotal=rbTotal;$('#rbt').onclick=()=>$('#bSched').click();$('#pbtn').onclick=()=>panelEl.classList.toggle('open');
