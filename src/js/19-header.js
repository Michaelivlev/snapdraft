/* ---------- header ---------- */
$('#bNew').onclick=newDoc;
const RS=(()=>{try{return JSON.parse(localStorage.getItem('sd.recent')||'{}')}catch(e){return{}}})();
function applyRecent(){recentEl.classList.toggle('closed',RS.open===false);recentEl.style.setProperty('--rh',(RS.h||118)+'px');$('#rTog').textContent=RS.open===false?'▲':'▼';$('#bRecent').classList.toggle('on',RS.open!==false);try{localStorage.setItem('sd.recent',JSON.stringify(RS))}catch(e){}}
function toggleRecent(){RS.open=RS.open===false;applyRecent()}
$('#bRecent').onclick=toggleRecent;
$('#recent .rz').addEventListener('pointerdown',e=>{e.preventDefault();if(RS.open===false){RS.open=true}const y0=e.clientY,h0=recentEl.getBoundingClientRect().height,mv=ev=>{RS.h=Math.round(Math.max(100,Math.min(innerHeight*.6,h0+(y0-ev.clientY))));applyRecent()},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
applyRecent();showRecent();
recentEl.addEventListener('click',async e=>{const r=e.target.closest('[data-r]');if(r){if(r.dataset.r==='toggle')toggleRecent();else{await newDoc();showRecent()}return}const mn=e.target.closest('[data-mn]');recentEl.querySelectorAll('.rc.mo').forEach(c=>{if(!mn||c!==mn.closest('.rc'))c.classList.remove('mo')});if(mn){mn.closest('.rc').classList.toggle('mo');return}const cq=e.target.closest('[data-cpy]');if(cq){if(cq.dataset.cpy===curId)return copyImage();try{const r=await store('readonly',st=>st.get(cq.dataset.cpy));if(r)await copyImage(r.proj)}catch(_){toast('ההעתקה נכשלה')}return}const cp=e.target.closest('[data-dup]');if(cp){await saveRecent();try{const r=await store('readonly',st=>st.get(cp.dataset.dup));if(r){const c=JSON.parse(JSON.stringify(r));c.id=newDocId();c.t=Date.now();c.name=(r.name||'שרטוט')+' (עותק)';c.proj.id=c.id;await store('readwrite',st=>st.put(c));toast('נוצר עותק: '+c.name);showRecent()}}catch(_){toast('השכפול נכשל')}return}const x=e.target.closest('[data-del]');if(x){if(!x.classList.contains('ask')){x.classList.add('ask');x.textContent='למחוק?';setTimeout(()=>{x.classList.remove('ask');x.textContent=tr('מחק')},3000);return}const id=x.dataset.del;try{await store('readwrite',s=>s.delete(id))}catch(_){}if(id===curId)curId=newDocId();showRecent();return}const c=e.target.closest('.rc');if(c)openRecent(c.dataset.id)});
recentEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('rc'))openRecent(e.target.dataset.id)});
$('#bOpen').onclick=()=>$('#file').click();$('#file').onchange=e=>{const f=e.target.files[0];if(f)readFile(f);e.target.value=''};
$('#bSave').onclick=()=>saveFile('sketch.snapdraft.json',JSON.stringify(project()));
$('#bSvg').onclick=()=>{const e=exportSvg();e?saveFile('snapdraft.svg',e.s):toast('אין מה לייצא')};
$('#bPng').onclick=exportPng;$('#bCopy').onclick=()=>copyImage();$('#bCrop').onclick=cropBtn;
function cropBtn(){const s=[...sel].map(byId).find(o=>o&&o.t==='img'),im=s||[...doc.objs].reverse().find(o=>o.t==='img');if(!im)return toast('אין תמונה לחיתוך. הדבק צילום מסך (Ctrl+V) או פתח תמונה');startCrop(im.id)}
$('#bPdf').onclick=async()=>{try{const r=await buildPdf();if(!r)return toast('אין מה לייצא');await saveFile('snapdraft.pdf',r.blob);toast('PDF: '+r.msg)}catch(e){toast('ייצוא PDF נכשל')}};
$('#bDxf').onclick=()=>{const d=exportDxf();if(!d)return toast('אין מה לייצא');saveFile('snapdraft.dxf',d,()=>['snapdraft-dxf.zip',zip1('snapdraft.dxf',d)])};$('#bUndo').onclick=undo;$('#bRedo').onclick=redo;$('#bFit').onclick=fit;
$('#bSched').onclick=()=>{const o=schedEl.classList.toggle('open');$('#bSched').classList.toggle('on',o);if(o)sched()};
window.rbTotal=rbTotal;$('#rbt').onclick=()=>$('#bSched').click();$('#pbtn').onclick=()=>panelEl.classList.toggle('open');
