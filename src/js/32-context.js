/* ---------- right-click menu, point editing, line conversion and splitting ---------- */
const ctxEl=document.createElement('div');ctxEl.id='ctx';ctxEl.hidden=true;ctxEl.setAttribute('role','menu');document.body.append(ctxEl);
let ctxAt=[0,0],ctxV=-1;
const isLab=o=>(o.t==='bar'||o.t==='rl')&&labOn(o);
const canPts=o=>!o.hl&&!o.lock&&['line','arrow','rect','pline','area','bar'].includes(o.t),canSplit=o=>['line','arrow'].includes(o.t)||(['pline','pen'].includes(o.t)&&!o.closed&&!o.hl)||(o.t==='bar'&&!o.hk);
const loopPts=o=>o.t==='area'||(o.t==='pline'&&o.closed);
const near=(a,b,r=8)=>{const p=toS(a),q=toS(b);return Math.abs(p[0]-q[0])<r&&Math.abs(p[1]-q[1])<r};
const edOb=()=>{const o=ptEd&&sel.size===1&&sel.has(ptEd)?byId(ptEd):null;if(!o)ptEd=null;return o};
const mids=o=>{const n=o.p.length,m=[];const k=o.hk||0;for(let i=k;i<(loopPts(o)?n:n-1-k);i++)m.push([i+1,mul(add(o.p[i],o.p[(i+1)%n]),.5)]);return m};
/* overlay in point-edit mode: round vertices, small + in the middle of every side */
function ptOv(){const o=edOb();if(!o)return'';let s='';for(const[,m]of mids(o)){const q=toS(m);s+=`<circle cx="${q[0]}" cy="${q[1]}" r="6.5" fill="#fff" stroke="#c0392b" stroke-width="1.3"/><path d="M${q[0]-3.2} ${q[1]}h6.4M${q[0]} ${q[1]-3.2}v6.4" stroke="#c0392b" stroke-width="1.4"/>`}
 ptIdx(o).forEach(i=>{const q=toS(o.p[i]);s+=`<circle cx="${q[0]}" cy="${q[1]}" r="6.5" fill="${i===vtx?'#c0392b':'#fff'}" stroke="#c0392b" stroke-width="2"/>`});return s}
function ptDown(raw){const o=edOb();if(!o)return false;const go=i=>{vtx=i;if(o.hk){const S={p:o.p.map(q=>[...q])};drag={mode:'fn',fn:(w,e)=>{const q=snap(w,e,o);if(isHook(o,i)){o.p=S.p.map(x=>[...x]);o.p[i]=q.map(num)}else hkMove(o,S,[[i,q]])}};drawOv();return true}drag={mode:'handle',o,h:o.p[i],orig:[...o.p[i]]};drawOv();return true};
 {const c=ptIdx(o).filter(i=>near(o.p[i],raw)).sort((a,b)=>dist(o.p[a],raw)-dist(o.p[b],raw));if(c.length)return go(c[0])}
 for(const[i,m]of mids(o))if(near(m,raw)){keepAn(o,()=>o.p.splice(i,0,[...m]));return go(i)}
 vtx=-1;return false}
function ptDel(i=vtx){const o=edOb();if(!o||i<0||i>=o.p.length)return false;if(o.hk)return hkDel(o,i);if(o.p.length<=(loopPts(o)?3:2)){toast(loopPts(o)?'צורה צריכה לפחות 3 נקודות':'קו צריך לפחות 2 נקודות');return true}keepAn(o,()=>o.p.splice(i,1));vtx=-1;commit();return true}
/* new point in the middle of the next side, clockwise on closed shapes */
function ptAdd(i){const o=edOb();if(!o)return;if(o.hk){if(isHook(o,i)||i===o.p.length-1-o.hk)return toast('בוו אי אפשר להוסיף נקודה');keepAn(o,()=>o.p.splice(i+1,0,mul(add(o.p[i],o.p[i+1]),.5).map(num)));vtx=i+1;commit();return}const n=o.p.length;let A=0;if(loopPts(o))o.p.forEach((q,k)=>{const t=o.p[(k+1)%n];A+=q[0]*t[1]-t[0]*q[1]});const back=loopPts(o)?A<0:i===n-1,j=back?(i-1+n)%n:(i+1)%n,m=mul(add(o.p[i],o.p[j]),.5);const at=back?i||(loopPts(o)?n:0):i+1;keepAn(o,()=>o.p.splice(at,0,m));vtx=at;commit()}
/* rectangle and straight line become a polyline, so points can be added */
function toPline(o){if(o.ll){o.p=ldPts(o).map(q=>[...q]);delete o.ll}delete o.rr;if(o.t==='rect'){o.p=outline({...o,sh:''}).ps;o.t='pline';o.closed=true}else if(o.t==='line'||o.t==='arrow'){const e={e1:endOf(o,1),e2:endOf(o,2)};o.t='pline';o.closed=false;o.fill='none';Object.assign(o,e)}return o}
function ptMode(o){toFree(o);toPline(o);setTool('select');sel.clear();sel.add(o.id);ptEd=o.id;vtx=-1;commit();drawOv();toast('גרור נקודה להזזה, לחץ על + להוספה, Delete מוחק נקודה. Esc לסיום')}
/* closest place on the outline: [index of the side, point] */
function nearSeg(o,q){let b=1e18,r=[1,q];const n=o.p.length;for(let i=1;i<(loopPts(o)?n+1:n);i++){const a=o.p[i-1],c=o.p[i%n],v=sub(c,a),t=Math.max(0,Math.min(1,dot(sub(q,a),v)/(dot(v,v)||1))),m=add(a,mul(v,t)),d=dist(m,q);if(d<b){b=d;r=[i,m]}}return r}
function ptInsert(o,q){toPline(o);const[i,m]=nearSeg(o,q);keepAn(o,()=>o.p.splice(i,0,m.map(num)));setTool('select');sel.clear();sel.add(o.id);ptEd=o.id;vtx=i;commit();drawOv();toast('נוספה נקודה. גרור אותה כדי לכופף את הקו')}
function splitAt(o,q){const[i,m]=nearSeg(o,q);if(dist(m,o.p[0])<1e-6||dist(m,o.p[o.p.length-1])<1e-6)return toast('לחץ באמצע הקו, לא בקצה');const b=JSON.parse(JSON.stringify(o)),e1=endOf(o,1),e2=endOf(o,2),c=m.map(num);b.id=nid();b.p=[[...c],...b.p.slice(i)];o.p=[...o.p.slice(0,i),[...c]];
 if(hasEnds(o)){if(o.t==='arrow'){o.t='line';if(b.p.length===2)b.t='arrow'}o.e1=e1;o.e2='none';b.e1='none';b.e2=e2}
 if(b.mk){b.mk=String(nextMk());if(b.lab)b.lab=add(b.lab,[0,P(10)]);delete b.to}
 delete o.an;delete b.an;doc.objs.splice(doc.objs.indexOf(o)+1,0,b);sel.clear();sel.add(b.id);setTool('select');sel.add(b.id);commit();toast('הקו חולק לשניים. כל חלק נבחר בנפרד')}
function setAll(k,v){for(const id of sel){const o=byId(id);if(!o)continue;if(k==='sh'){if(!EFT.includes(o.t)||o.hl)continue;if(v){o.sh=v;o.er=+o.er||4;o.eh=+o.eh||4}else delete o.sh}else if(k==='lt'){if(o.w!=null||o.t==='bar')o.lt=v}else if(k==='e1'||k==='e2'){if(hasEnds(o))o[k]=v}else if(k==='lp'||k==='la'){if(isLab(o)&&(k==='la'||o.t==='bar'))v?o[k]=v:delete o[k]}}commit()}
/* small pictures on the menu chips */
const CHIP={'':'M1 6h28',cloud:'M1 9a4 4 0 0 1 7 0a4 4 0 0 1 7 0a4 4 0 0 1 7 0a4 4 0 0 1 7 0',zig:'M1 10l3.5-7 3.5 7 3.5-7 3.5 7 3.5-7 3.5 7 3.5-7 3.5 7',brk:'M1 6h9l3-5 4 10 3-5h9'};
function openCtx(e,raw){const ed=edOb();ctxAt=raw;ctxV=ed?ed.p.findIndex(v=>near(v,raw)):-1;let h='';const b=(a,t,k='')=>`<button role="menuitem" data-x="${a}">${esc(t)}${k?`<kbd>${k}</kbd>`:''}</button>`,
  chips=(k,cur,l)=>`<div class="cx" role="group">${l.map(([v,n,s])=>`<button data-xk="${k}" data-v="${v}" class="${v===cur?'on':''}" title="${esc(tr(n))}" aria-label="${esc(tr(n))}">${s}</button>`).join('')}</div>`;
 if(ctxV>=0)h=b('vdel','מחק נקודה','Delete')+b('vadd','הוסף נקודה בצלע הבאה')+'<hr>'+b('vend','סיום עריכת נקודות','Esc');
 else{const o=pick(raw,true);
  if(o){if(tool!=='select')setTool('select');if(!sel.has(o.id)){sel.clear();grpIds(o).forEach(i=>sel.add(i))}panel();drawOv();const os=[...sel].map(byId).filter(Boolean),one=os.length===1?os[0]:null;
   if(one&&txtKey(one))h+=b('txt',one.t==='text'?'עריכת טקסט':'עריכת הערך');
   if(one&&isLab(one)){h+=b('labe','עריכת הכיתוב')+b('ladd','הוסף חץ לתווית')+(one.to&&one.to.length?b('ldel','הסר חץ'):'')+(one.lp?'':b('lnl',one.nl?'הצג קו חיבור':'הסתר קו חיבור'))}
   if(os.length&&os.every(x=>x.t==='bar'&&x.lab))h+=b('ntg',os[0].nt?'הצג תווית':'הסתר תווית')+b('nsg',os[0].ns?'ספור בטבלת הברזל':'אל תספור בטבלת הברזל');
   if(one&&hasSeg(one))h+=b('segd',one.sd?'הסתר מידות קטעים':'הצג מידות קטעים');
   if(one&&one.t==='img')h+=b('crect','גזור חלק: מלבן')+b('cfree','גזור חלק: יד חופשית');
   if(one&&canPts(one))h+=ptEd===one.id?b('vend','סיום עריכת נקודות','Esc'):b('vedit',one.hk?'ערוך כמוט חופשי':'עריכת נקודות');
   if(one&&canPts(one)&&!one.hk)h+=b('vins','הוסף נקודה כאן');if(os.length===2&&os.every(x=>x.t==='dot'))h+=b('tie2','קלמרה בין שני המוטות');if(one&&one.t==='lvl')h+=one.dz?'':b('lvz','קבע כמפלס ייחוס');if(one&&canSplit(one))h+=b('split','חלק לשני קווים כאן');
   if(h)h+='<hr>';
   if(os.every(isLab)){if(os.every(x=>x.t==='bar'))h+=`<h5>${esc(tr('מיקום התווית'))}</h5>`+chips('lp',os[0].lp||'',LPS.map(([v,n])=>[v,n,LPI[v]]));h+=`<h5>${esc(tr('כיוון הטקסט'))}</h5>`+chips('la',os[0].la||'',LAS.filter(x=>x[0]!=='b'||os.every(q=>q.t==='bar')).map(([v,n])=>[v,n,LAI[v]]))}
   if(os.every(x=>EFT.includes(x.t)&&!x.hl))h+=`<h5>${esc(tr('צורת הקו'))}</h5>`+chips('sh',os[0].sh||'',SHP.map(([v,n])=>[v,n,`<svg viewBox="0 0 30 12"><path d="${CHIP[v]}"/></svg>`]));
   if(os.every(x=>(EFT.includes(x.t)&&!x.hl)||x.t==='bar'||x.t==='area'))h+=`<h5>${esc(tr('סוג קו'))}</h5>`+chips('lt',os[0].lt||'solid',LTS.map(([v,n])=>[v,n,LSVG(v)]));
   if(os.every(hasEnds))for(const i of[1,2])h+=`<h5>${esc(tr(i===1?'סימון בהתחלה':'סימון בסוף'))}</h5>`+chips('e'+i,endOf(os[0],i),ENDS.map(([v,n])=>[v,n,`<svg viewBox="0 0 24 12">${withN(()=>ln([1,6],[endX(v),6],'currentColor',1.5)+endMark(v,[21,6],[1,0],'currentColor',9,1.5))}</svg>`]));
   if(h&&!h.endsWith('<hr>'))h+='<hr>';
   h+=b('cut','גזור','Ctrl+X')+b('copy','העתק','Ctrl+C')+b('dup','שכפל','Ctrl+D')+b('lock',os[0].lock?'בטל נעילה':'נעל במקום','Ctrl+L')+(os.length>1&&!oneGrp()?b('grp','קבץ','Ctrl+G'):'')+(os.some(x=>x.gid)?b('ungrp','פרק קבוצה','Ctrl+Shift+G'):'')+b('fwd','קדימה','Ctrl+]')+b('bwd','אחורה','Ctrl+[')+b('front','הבא לחזית')+b('back','שלח לרקע')+b('props','הגדרות הפריט')+'<hr>'+b('del','מחק','Delete')}
  else h=(clip?b('paste','הדבק','Ctrl+V'):'')+b('all','בחירת הכל','Ctrl+A')+b('fit','התאמת תצוגה','F')+b('print','הדפסה…','Ctrl+P')+'<hr>'+b('undo','ביטול פעולה','Ctrl+Z')+b('redo','חזרה','Ctrl+Y')}
 ctxEl.innerHTML=h;ctxEl.hidden=false;const r=ctxEl.getBoundingClientRect();ctxEl.style.left=Math.max(6,Math.min(innerWidth-r.width-6,e.clientX+2))+'px';ctxEl.style.top=Math.max(6,Math.min(innerHeight-r.height-6,e.clientY+2))+'px'}
/* markers drawn at scale 1:1 for the menu pictures */
function withN(f){const N=doc.set.N;doc.set.N=1;try{return f()}finally{doc.set.N=N}}
const closeCtx=()=>{ctxEl.hidden=true};
document.addEventListener('pointerdown',e=>{if(!ctxEl.hidden&&!ctxEl.contains(e.target))closeCtx()},true);
document.addEventListener('keydown',e=>{if(!ctxEl.hidden&&e.key==='Escape'){closeCtx();e.stopPropagation()}},true);
addEventListener('blur',closeCtx);addEventListener('resize',closeCtx);svg.addEventListener('wheel',closeCtx,{passive:true});ctxEl.addEventListener('contextmenu',e=>e.preventDefault());
/* label pictures: position against the bar, text direction */
const LPI={'':'<svg viewBox="0 0 30 14"><path d="M1 12h28M8 12l6-7"/><path d="M15 4h12" stroke-width="3"/></svg>',on:'<svg viewBox="0 0 30 14"><path d="M1 7h6M23 7h6"/><path d="M9 7h12" stroke-width="3"/></svg>',up:'<svg viewBox="0 0 30 14"><path d="M1 11h28"/><path d="M9 5h12" stroke-width="3"/></svg>',dn:'<svg viewBox="0 0 30 14"><path d="M1 3h28"/><path d="M9 9h12" stroke-width="3"/></svg>'},LAI={'':'<svg viewBox="0 0 30 14"><path d="M7 7h16" stroke-width="3"/></svg>',v:'<svg viewBox="0 0 30 14"><path d="M15 1v12" stroke-width="3"/></svg>',b:'<svg viewBox="0 0 30 14"><path d="M3 13L25 5"/><path d="M9 6l10-3.7" stroke-width="3"/></svg>'};
const XA={tie2:()=>{const[a,b]=[...sel].map(byId);push(tieDots(a,b));setTool('select')},lvz:o=>setZero(o),ntg:o=>{const v=!o.nt;for(const id of sel){const x=byId(id);if(!x)continue;if(v){x.nt=true;delete x.sd}else delete x.nt}commit()},nsg:o=>{const v=!o.ns;for(const id of sel){const x=byId(id);if(!x)continue;if(v)x.ns=true;else delete x.ns}commit()},segd:o=>{if(o.sd)delete o.sd;else o.sd=true;commit()},lnl:o=>{if(o.nl)delete o.nl;else o.nl=true;commit()},vdel:()=>ptDel(ctxV),vadd:()=>ptAdd(ctxV),vend:()=>{ptEd=null;drawOv()},vedit:o=>ptMode(o),vins:o=>ptInsert(o,ctxAt),split:o=>splitAt(o,ctxAt),txt:o=>editTxt(o),
 ladd:o=>{const id=o.id;setTool('ldr');ldrId=id;toast(HINTS.ldr)},
 ldel:o=>{if(!o.to||!o.to.length)return;let k=0,b=1e18;o.to.forEach((q,i)=>{const d=segD(ctxAt,q,labG(o).L);if(d<b){b=d;k=i}});if(o.t==='rl'&&!o.nl&&segD(ctxAt,o.p[0],o.lab)<b)o.p=[o.to.shift()];else o.to.splice(k,1);if(!o.to.length)delete o.to;commit()},
 crect:o=>{CROP.sh='rect';startCrop(o.id,'cut')},cfree:o=>{CROP.sh='free';startCrop(o.id,'cut')},lock:()=>lockSel(),grp:()=>groupSel(),ungrp:()=>ungroupSel(),fwd:()=>stepZ(1),bwd:()=>stepZ(-1),labe:o=>labEdit(o),
 cut:()=>copySel(true),copy:()=>copySel(),dup:()=>dup(),del:()=>delSel(),paste:()=>pasteObjs(clip),all:()=>$('#mAll').click(),fit:()=>fit(),print:()=>printDlg(),undo:()=>undo(),redo:()=>redo(),
 front:()=>order(true),back:()=>order(false),props:()=>{$('main').classList.remove('nopan');panelEl.classList.remove('fold');if(innerWidth<=760)panelEl.classList.add('open')}};
function order(f){const m=doc.objs.filter(o=>sel.has(o.id)),r=doc.objs.filter(o=>!sel.has(o.id));doc.objs=f?r.concat(m):m.concat(r);commit()}
ctxEl.addEventListener('click',e=>{const c=e.target.closest('[data-xk]');if(c){closeCtx();setAll(c.dataset.xk,c.dataset.v);return}const b=e.target.closest('[data-x]');if(!b)return;closeCtx();const f=XA[b.dataset.x];if(f)f(byId([...sel][0]))});
/* a toolbar button must not keep the focus after a mouse click: Space and Enter belong to the drawing */
document.addEventListener('click',e=>{if(!e.detail)return;const b=e.target.closest&&e.target.closest('#ribbon button,#rail button,header button,#ctx button');if(b)b.blur()});
