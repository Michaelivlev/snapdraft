/* ---------- PDF mode: open a PDF, scroll all pages, mark it up with the drawing tools, measure by scale.
   The pages are canvases under the SVG sheet. World units are mm on the paper, pages are stacked from top to bottom.
   While it is on, doc holds the markups and the open sketch waits in PDF.stash.
   Every page has its own scale (page.cal, null = not set yet); doc.set.cal always follows the page under the pointer (PDF.act).
   Markups are kept per file in IndexedDB 'snapdraft-pdf'. The libraries (pdf.js, pdf-lib) load on the first PDF only. ---------- */
const PDF={on:false,pages:[],act:0,cur:0,name:'',key:'',bytes:null,task:null,stash:null,all:false,dirty:false,last:null,busy:false,gen:0};
const PGAP=8,PMM=25.4/72,PSC=[1,5,10,20,25,50,75,100,200,250,500],PMEAS=['dim','adim','rad','dia','area','lvl','lv0'],PNO=['bar','stir','stor','tie','wtie','dot','prof','bolt'];
const isPdf=f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name||'');
/* ----- libraries: packed (gzip + base64) inside the page as #pdfLibs, or in pdf-libs.js next to it ----- */
let pdfLibP=null;
const unpack=async b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).blob()};
const jsUrl=b=>URL.createObjectURL(new Blob([b],{type:'text/javascript'}));
function pdfLibs(){return pdfLibP||(pdfLibP=(async()=>{const el=$('#pdfLibs');let L=el?JSON.parse(el.textContent):null;
 if(!L){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='pdf-libs.js';s.onload=res;s.onerror=()=>rej(new Error('pdf-libs.js'));document.head.append(s)});L=window.SDPDFLIB}
 const js=await import(jsUrl(await unpack(L.pdf)));js.GlobalWorkerOptions.workerSrc=jsUrl(await unpack(L.worker));PDF.js=js;PDF.packed=L.lib})().catch(e=>{pdfLibP=null;throw e}))}
async function pdfWriter(){if(!window.PDFLib)await new Promise(async(res,rej)=>{const s=document.createElement('script');s.src=jsUrl(await unpack(PDF.packed));s.onload=res;s.onerror=rej;document.head.append(s)});return window.PDFLib}
/* ----- kept files: 'f' = the PDF itself, 'm' = its markups; the last 5 files stay ----- */
let pdbP=null;const pdb=()=>pdbP||(pdbP=new Promise((res,rej)=>{const r=indexedDB.open('snapdraft-pdf',1);r.onupgradeneeded=()=>{r.result.createObjectStore('f',{keyPath:'k'});r.result.createObjectStore('m',{keyPath:'k'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
async function pst(st,mode,fn){const db=await pdb();return new Promise((res,rej)=>{const t=db.transaction(st,mode),r=fn(t.objectStore(st));t.oncomplete=()=>res(r&&r.result);t.onerror=t.onabort=()=>rej(t.error)})}
const pdfMarks=()=>({k:PDF.key,name:PDF.name,t:Date.now(),p:{...project(),set:{u:doc.set.u,pr:doc.set.pr,tick:doc.set.tick}},cals:PDF.pages.map(p=>p.cal),cur:PDF.cur,lite:!!PDF.lite});
async function pdfKeep(){clearTimeout(PDF.h);PDF.h=0;if(!PDF.on||!PDF.key)return;PDF.sv=(PDF.sv||0)+1;try{await pst('m','readwrite',s=>s.put(pdfMarks()));PDF.last=PDF.name}catch(e){if(!PDF.warned){PDF.warned=1;toast('הדפדפן לא מאפשר שמירה אוטומטית. שמור את ה-PDF לפני סגירה')}}finally{PDF.sv--}}
function pdfAuto(){PDF.dirty=true;clearTimeout(PDF.h);PDF.h=setTimeout(pdfKeep,600)}
async function pdfTrim(){try{const l=(await pst('m','readonly',s=>s.getAll())).sort((a,b)=>b.t-a.t);for(const x of l.filter(x=>x.k!==PDF.key&&!TABS.some(t=>t.key===x.k)).slice(5)){await pst('m','readwrite',s=>s.delete(x.k));await pst('f','readwrite',s=>s.delete(x.k))}}catch(e){}}
async function pdfLastOne(){const l=(await pst('m','readonly',s=>s.getAll())).sort((a,b)=>b.t-a.t);return l[0]||null}
addEventListener('beforeunload',e=>{if(PDF.on&&(PDF.h||PDF.sv)){if(PDF.h)pdfKeep();e.preventDefault()}});
/* ----- open / close ----- */
async function openPdf(f){try{await showPdf(new Uint8Array(await f.arrayBuffer()),f.name||'document.pdf')}catch(e){pdfFail(e)}}
function pdfFail(e){PDF.busy=false;console.warn(e);toast(e&&e.name==='PasswordException'?'ה-PDF מוגן בסיסמה. הסר את הסיסמה ופתח שוב':e&&e.message==='pdf-libs.js'?'רכיב ה-PDF לא נטען. בדוק חיבור לאינטרנט ונסה שוב':'לא ניתן לפתוח את ה-PDF')}
/* live = a file of a live session (js/50-live.js): its markups come from the server and nothing is kept in this browser */
async function showPdf(bytes,name,m0,live){if(PDF.busy)return;PDF.busy=true;let go=live;try{go=go||await lvLeave()}finally{if(!go)PDF.busy=false}if(!go)return;toast('פותח PDF…');await pdfLibs();
 const h=new Uint8Array(await crypto.subtle?.digest('SHA-1',bytes)||[]),key=h.length?[...h].map(b=>b.toString(16).padStart(2,'0')).join(''):name+'|'+bytes.length;
 const H0=PDF.held&&PDF.held.key===key?PDF.held:null,d=H0?H0.doc:await PDF.js.getDocument({data:bytes.slice(),isEvalSupported:false}).promise,pages=H0?H0.pages:[];let y=0;if(H0){PDF.held=null;for(const p of pages){p.cal=null;p.det=null;y+=p.h+PGAP}}
 else for(let i=1;i<=d.numPages;i++){const pg=await d.getPage(i),v=pg.getViewport({scale:1}),k=PMM*(pg.userUnit||1),w=v.width*k,h=v.height*k;pages.push({pg,k,w,h,x:-w/2,y,cal:null});y+=h+PGAP}
 let m=null;if(!live)try{m=await pst('m','readonly',s=>s.get(key));if(m0)m=m0;if(!m)await pst('f','readwrite',s=>s.put({k:key,name,bytes}))}catch(e){}
 if(PDF.on)await pdfKeep();else{await saveRecent();clearTimeout(save.h);clearTimeout(save.r);try{localStorage.setItem('snapdraft.v1',JSON.stringify(project()))}catch(e){}
  PDF.stash={set:doc.set,objs:doc.objs,assets:doc.assets,id:curId,hist,fut,last,view:{...view},defs:{...defs},open:schedEl.classList.contains('open')}}
 if(PDF.doc)pdfHold();
 Object.assign(PDF,{on:true,doc:d,pages,key:live?'':key,bytes,name,act:0,cur:0,dirty:false,H:y-PGAP,W:Math.max(...pages.map(p=>p.w)),gen:PDF.gen+1});
 /* text, arrows and line widths grow with the sheet, so they are readable on A3 and A1 too */
 const N=Math.round(Math.max(1,Math.min(3,pages.map(p=>Math.max(p.w,p.h)).sort((a,b)=>a-b)[pages.length>>1]/297))*10)/10;
 curId=null;doc.set={...DSET,u:PREF.du,pr:PRD[PREF.du]??0,N,page:'auto',gridOn:false,snap:true,cal:1};doc.objs=[];doc.assets={};
 Object.assign(defs,{col:'#c8371e',w:.5,fill:'none',sh:'',th:4});
 if(m){doc.set=cleanSet({...doc.set,...m.p.set});doc.objs=m.p.objs.filter(o=>o&&o.t&&Array.isArray(o.p)).map(cleanObj);doc.assets=cleanAssets(m.p.assets);for(const k in doc.assets)mkBlob(k);pages.forEach((p,i)=>{p.cal=+m.cals[i]||null})}
 PDF.lite=!!(m&&m.lite);
 sel.clear();pts=[];hist=[];fut=[];last=JSON.stringify(doc.objs);doc.set.cal=pages[0].cal||1;
 schedEl.classList.remove('open');document.body.classList.add('pdfm');buildPdfLayer();ribTab='pdf';pdfRib();setTool('select');renderObjs();
 svg.clientWidth;fitFirst();PDF.busy=false;toast(m&&doc.objs.length?'ה-PDF נפתח עם הסימונים שנשמרו':`נפתח: ${name}`);if(live)return;PDF.last=name;await pdfKeep();pdfTrim()}
/* the last document that was left stays loaded, so going to the drawing and back (or between two sheets) is immediate */
function pdfHold(){if(PDF.job)PDF.job.cancel();if(PDF.held)PDF.held.doc.destroy();PDF.held={key:PDF.key,doc:PDF.doc,pages:PDF.pages}}
async function pdfExit(){if(!PDF.on||!await lvLeave())return;await pdfKeep();const s=PDF.stash;PDF.on=false;PDF.gen++;hidePsc();pdfLayer.replaceChildren();if(PDF.doc)pdfHold();Object.assign(PDF,{doc:null,pages:[],bytes:null,stash:null,key:''});document.body.classList.remove('pdfm');
 Object.assign(doc,{set:s.set,objs:s.objs,assets:s.assets});for(const k in defs)delete defs[k];Object.assign(defs,s.defs);curId=s.id;hist=s.hist;fut=s.fut;last=s.last;sel.clear();pts=[];view=s.view;panelEl.style.setProperty('--pt',JSON.stringify(RT('מאפיינים')));
 schedEl.classList.toggle('open',s.open);ribTab='home';pdfRib();syncSet();setTool('select');changed();applyView()}
async function pdfResume(){try{const m=await pdfLastOne(),f=m&&await pst('f','readonly',s=>s.get(m.k));if(!f)return toast('אין PDF קודם');await showPdf(f.bytes,f.name)}catch(e){pdfFail(e)}}
function pdfAct(a){if(a==='open')$('#pdfFile').click();else if(a==='last')pdfResume();else if(a==='save')savePdf();else if(a==='exit')pdfExit();else if(a==='scale')showPsc();else if(a==='note')setTool('note');else if(a==='live')lvDlg()}
/* ----- page layer ----- */
const pdfLayer=document.createElement('div');pdfLayer.id='pdfPages';wrap.prepend(pdfLayer);
wrap.insertAdjacentHTML('beforeend',`<div id="pdfSb" aria-hidden="true"><i></i></div><div id="pdfBar" role="toolbar" aria-label="${esc(tr('עמודים וזום'))}"><button data-p="prev" title="${esc(tr('עמוד קודם (PageUp)'))}">‹</button><label><input id="pdfNo" type="text" inputmode="numeric" aria-label="${esc(tr('עמוד'))}"><span id="pdfN"></span></label><button data-p="next" title="${esc(tr('עמוד הבא (PageDown)'))}">›</button><hr><button data-p="out" title="${esc(tr('הקטנה'))}">−</button><b id="pdfZ"></b><button data-p="in" title="${esc(tr('הגדלה'))}">+</button><button data-p="fit" title="${esc(tr('התאמה לרוחב / לעמוד שלם'))}">⤢</button><hr><button data-p="lite" id="pdfLt" aria-pressed="false" title="${esc(tr('הדף מוצג כתמונה אחת, כדי שגלילה וזום של PDF כבד יהיו חלקים. הקובץ לא משתנה'))}">${esc(tr('תצוגה קלה'))}</button><hr><button data-p="scale" id="pdfS" title="${esc(tr('קנה המידה של העמוד'))}"></button></div>
<div id="pdfSc" hidden role="dialog" aria-label="${esc(tr('קנה מידה למדידה'))}"></div>`);
document.body.insertAdjacentHTML('beforeend','<input type="file" id="pdfFile" accept=".pdf,application/pdf" hidden>');
$('#pdfFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openPdf(f)};
function buildPdfLayer(){pdfLayer.innerHTML=PDF.pages.map((p,i)=>`<div class="ppx" data-ld="${esc(tr('טוען את העמוד…'))}"><span>${esc(tr('עמ\''))} ${i+1} ${esc(tr('מתוך'))} ${PDF.pages.length}</span></div>`).join('');[...pdfLayer.children].forEach((el,i)=>{const p=PDF.pages[i];p.el=el;if(p.base)el.prepend(p.base)});$('#pdfN').textContent='/ '+PDF.pages.length;const n=$('#pdfNo');n.style.width=String(PDF.pages.length).length+1.4+'ch'}
const pageAt=w=>{const P_=PDF.pages;let i=P_.findIndex(p=>w[1]<p.y+p.h+PGAP/2);return i<0?P_.length-1:i};
const visMM=()=>[svg.clientWidth/view.z,svg.clientHeight/view.z];
function pdfClamp(){view.z=Math.max(.12,view.z);const[w,h]=visMM(),m=14/view.z,b=60/view.z,t=22/view.z;view.y=PDF.H+t+b<=h?(PDF.H-h)/2:Math.max(-t,Math.min(PDF.H+b-h,view.y));view.x=PDF.W+2*m<=w?-w/2:Math.max(-PDF.W/2-m,Math.min(PDF.W/2+m-w,view.x))}
function syncLayer(){const z=view.z,[,h]=visMM();for(const p of PDF.pages){const y0=(p.y-view.y)*z,H=p.h*z,near=y0<h*z*2&&y0+H>-h*z,s=p.el.style;s.display=near?'':'none';if(!near)continue;s.left=(p.x-view.x)*z+'px';s.top=y0+'px';s.width=p.w*z+'px';s.height=H+'px';if(p.det){const d=p.det,e=d.c.style;e.left=d.x*z+'px';e.top=d.y*z+'px';e.width=d.w*z+'px';e.height=d.h*z+'px'}}
 const c=pageAt([0,view.y+h*.45]);if(c!==PDF.cur){PDF.cur=c}
 if(document.activeElement!==$('#pdfNo'))$('#pdfNo').value=PDF.cur+1;const pc=Math.round(z*2540/96)+'%';$('#pdfZ').textContent=pc;$('#zm').textContent=pc;$('#pgl').textContent=`${Math.round(PDF.pages[PDF.cur].w)}×${Math.round(PDF.pages[PDF.cur].h)}`;scaleTxt();
 const sb=$('#pdfSb'),i=sb.firstChild,T=PDF.H+82/z,k=Math.min(1,h/T),th=Math.max(34,sb.clientHeight*k);sb.hidden=k>=1;i.style.height=th+'px';i.style.top=(sb.clientHeight-th)*Math.max(0,Math.min(1,(view.y+22/z)/((T-h)||1)))+'px';
 clearTimeout(PDF.r);PDF.r=setTimeout(pdfDraw,heavy(PDF.pages[PDF.cur])?220:90)}
const sclOf=p=>p.cal==null?tr('לא נקבע קנ"מ'):'1:'+(+p.cal.toFixed(p.cal<10?2:1));
function scaleTxt(){const p=PDF.pages[PDF.cur];$('#pdfS').textContent=(p.cal==null?'':tr('קנ"מ')+' ')+sclOf(p);$('#pdfS').classList.toggle('no',p.cal==null);$('#scl').textContent=p.cal==null?'–':sclOf(p)}
/* sharp drawing of what is on screen: one canvas for the whole page (up to 7 Mpx), and over it the visible part at full zoom */
/* heavy pages (js/44-pdf-heavy.js): the whole page is drawn once and kept, the sharp part draws only what is inside it */
async function pdfPaint(p,s,ox,oy,w,h,o={}){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));if(o.show)o.show(c);const vp=p.pg.getViewport({scale:s}),q=[[ox-2,oy-2],[ox+w+2,oy-2],[ox-2,oy+h+2],[ox+w+2,oy+h+2]].map(a=>vp.convertToPdfPoint(...a)),b=[Math.min(...q.map(a=>a[0])),Math.min(...q.map(a=>a[1])),Math.max(...q.map(a=>a[0])),Math.max(...q.map(a=>a[1]))];
 /* drawn by the processor and not by the graphics card: a very heavy sheet can freeze the whole browser there */
 const t=pdfRender(p,{canvasContext:c.getContext('2d',{alpha:false,willReadFrequently:true}),viewport:vp,transform:[1,0,0,1,-ox,-oy]},b);if(o.job){t.keep=o.keep?p:null;PDF.job=t}try{await t.promise;return c}catch(e){return null}finally{if(PDF.job===t)PDF.job=null}}
const pdfVis=()=>{const vh=visMM()[1];return PDF.pages.filter(p=>p.y<view.y+vh&&p.y+p.h>view.y)};
async function pdfDraw(){if(!PDF.on)return;const g=++PDF.gen,z=view.z,dpr=Math.min(3,devicePixelRatio||1),[vw,vh]=visMM(),ok=()=>PDF.on&&g===PDF.gen,
  vis=pdfVis(),near=PDF.pages.filter(p=>!vis.includes(p)&&p.y<view.y+vh*1.6&&p.y+p.h>view.y-vh*.6);
 /* a whole page that is being drawn is not stopped while it is on the screen; pdfDraw runs again when it ends */
 if(PDF.job){if(vis.includes(PDF.job.keep))return;PDF.job.cancel()}
 for(const p of PDF.pages)if(p.base&&!vis.includes(p)&&!near.includes(p)&&Math.abs(PDF.pages.indexOf(p)-PDF.cur)>3){p.base.remove();p.base=null}
 for(const p of[...vis,...near]){const want=z*dpr,max=Math.sqrt(7e6/(p.w*p.h)),hv=heavy(p),cap=Math.min(max,want);
  if(!p.base||(!hv&&(p.bz<cap*.9||p.bz>cap*2.5))){const first=!p.base,t0=performance.now(),c=await pdfPaint(p,cap*p.k,0,0,p.w*cap,p.h*cap,{job:1,keep:first,show:first?c=>{p.el.classList.add('ldg');p.el.prepend(c)}:null});
   if(first)p.el.classList.remove('ldg');if(!c&&first)p.el.querySelectorAll('canvas').forEach(x=>{if(!p.det||x!==p.det.c)x.remove()});
   if(c&&PDF.on&&PDF.pages.includes(p)){if(p.base)p.base.remove();p.base=c;p.bz=cap;p.ms=Math.max(p.ms||0,performance.now()-t0);if(!first)p.el.prepend(c);await pdfMeasure(p)}
   if(!ok()){if(PDF.on&&!PDF.job){clearTimeout(PDF.r);PDF.r=setTimeout(pdfDraw,60)}return}}
  if(p.det&&(p.bz>=want*.9||!vis.includes(p))){p.det.c.remove();p.det=null}}
 for(const p of vis){const s=z*dpr;if(!p.base||p.bz>=s*.9)continue;const m=(heavy(p)?.25:.08)*vh,x0=Math.max(0,view.x-p.x-m),y0=Math.max(0,view.y-p.y-m),x1=Math.min(p.w,view.x+vw-p.x+m),y1=Math.min(p.h,view.y+vh-p.y+m);if(x1<=x0||y1<=y0)continue;
  if(p.det&&Math.abs(p.det.s-s)<1e-9&&p.det.x<=Math.max(0,view.x-p.x)+1e-6&&p.det.y<=Math.max(0,view.y-p.y)+1e-6&&p.det.x+p.det.w>=Math.min(p.w,view.x+vw-p.x)-1e-6&&p.det.y+p.det.h>=Math.min(p.h,view.y+vh-p.y)-1e-6)continue;
  const c=await pdfPaint(p,s*p.k,Math.round(x0*s),Math.round(y0*s),(x1-x0)*s,(y1-y0)*s,{job:1});if(!ok())return;if(c){if(p.det)p.det.c.remove();c.className='dt';p.det={c,s,x:Math.round(x0*s)/s,y:Math.round(y0*s)/s,w:c.width/s,h:c.height/s};if(p.base)p.base.after(c);else p.el.prepend(c);const e=c.style;e.left=p.det.x*view.z+'px';e.top=p.det.y*view.z+'px';e.width=p.det.w*view.z+'px';e.height=p.det.h*view.z+'px'}}
 /* heavy page: when there is time, a sharper picture of the whole page. Any movement stops it */
 for(const p of vis){const s=Math.sqrt(7e6/(p.w*p.h));if(!heavy(p)||!p.base||p.bz>=s*.9)continue;await new Promise(r=>setTimeout(r,600));if(!ok())return;const c=await pdfPaint(p,s*p.k,0,0,p.w*s,p.h*s,{job:1});if(!ok())return;if(c){p.base.remove();p.base=c;p.bz=s;p.el.prepend(c)}}}
{const _av=applyView;applyView=function(){if(PDF.on)pdfClamp();_av();if(PDF.on)syncLayer()}}
function fitPage(whole){const p=PDF.pages[PDF.cur],W=svg.clientWidth,H=svg.clientHeight,zw=(W-36)/p.w,zp=Math.min(zw,(H-86)/p.h),top=whole&&zp<zw;view.z=top?zp:zw;view.x=-W/2/view.z;view.y=p.y-22/view.z;applyView()}
const fitFirst=()=>{const p=PDF.pages[0];view={x:0,y:0,z:1};PDF.cur=0;fitPage(p.w>p.h)};
{const _fit=fit;fit=function(){if(!PDF.on)return _fit();const p=PDF.pages[PDF.cur];fitPage(Math.abs(view.z-(svg.clientWidth-36)/p.w)<1e-6)}}
$('#bFit').onclick=()=>fit();
function goPage(i){i=Math.max(0,Math.min(PDF.pages.length-1,i));const p=PDF.pages[i];view.y=p.y-22/view.z;setAct(i);applyView();if(PDF.cur!==i&&p.h*view.z<svg.clientHeight*.4){PDF.cur=i;$('#pdfNo').value=i+1;scaleTxt()}}
/* the page being worked on gives its scale to new dimensions and areas */
function setAct(i){if(i===PDF.act)return;const a=PDF.pages[PDF.act],b=PDF.pages[i];PDF.act=i;doc.set.cal=b.cal||1;if(!sel.size&&a&&a.cal!==b.cal&&PMEAS.concat('cal').includes(tool))panel()}
function pdfCal(i,v){const l=PDF.all?PDF.pages:[PDF.pages[i]];for(const p of l)p.cal=v;doc.set.cal=PDF.pages[PDF.act].cal||1;scaleTxt();pdfAuto();panel()}
/* ----- the existing functions, taught about PDF mode ----- */
{const _save=save;save=function(){if(!PDF.on)return _save();const p=PDF.pages[PDF.act],c=+doc.set.cal||1;if(p&&c!==(p.cal??1))pdfCal(PDF.act,c===1?null:c);pdfAuto()}}
{const _st=setTool;setTool=function(t){if(PDF.on&&PNO.includes(t)){toast('הכלי הזה עובד רק במצב שרטוט');return}_st(t);if(PDF.on&&PMEAS.includes(t)&&PDF.pages[PDF.cur].cal==null){setAct(PDF.cur);showPsc();toast('לפני שמודדים צריך לקבוע את קנה המידה של העמוד')}}}
{const _lp=loadProject;loadProject=function(p,id){if(!PDF.on)return _lp(p,id);if(!p||!Array.isArray(p.objs))throw new Error('bad');pdfExit().then(()=>{if(!PDF.on)_lp(p,id)})};window.SnapDraft.loadProject=(p,id)=>loadProject(p,id);
 const _nd=newDoc;newDoc=async function(){if(PDF.on)await pdfExit();if(!PDF.on)return _nd()};$('#bNew').onclick=()=>newDoc();
 const _pr=printDlg;printDlg=function(){if(PDF.on)return toast('שמור את ה-PDF והדפס אותו מתוכנת ה-PDF שלך');_pr()};$('#bPrint').onclick=()=>printDlg();
 const _bp=$('#bPdf').onclick;$('#bPdf').onclick=()=>PDF.on?savePdf():_bp()}
wrap.addEventListener('wheel',e=>{if(!PDF.on||e.target.closest('#pdfSc'))return;e.preventDefault();e.stopPropagation();closeCtx();const u=e.deltaMode===1?32:e.deltaMode===2?svg.clientHeight*.9:1;if(e.ctrlKey||e.metaKey){const r=svg.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-Math.max(-120,Math.min(120,e.deltaY*u))*.0025));return}view.x+=(e.shiftKey?e.deltaY:e.deltaX)*u/view.z;if(!e.shiftKey)view.y+=e.deltaY*u/view.z;applyView()},{capture:true,passive:false});
wrap.addEventListener('pointermove',e=>{if(PDF.on&&!e.buttons&&!pts.length&&ti.style.display!=='block'&&e.target.closest('#cv'))setAct(pageAt(toW(e)))},true);
wrap.addEventListener('pointerdown',e=>{if(!PDF.on||!e.target.closest('#cv'))return;if(ti.style.display!=='block'&&!pts.length)setAct(pageAt(toW(e)));if(e.button===0&&!space&&PMEAS.includes(tool)&&PDF.pages[PDF.act].cal==null){e.stopPropagation();e.preventDefault();showPsc(PDF.act);toast('לפני שמודדים צריך לקבוע את קנה המידה של העמוד')}},true);
document.addEventListener('keydown',e=>{if(!PDF.on||typing(e.target)||document.querySelector('dialog[open]'))return;const k=keyOf(e),c=e.ctrlKey||e.metaKey,stop=()=>{e.preventDefault();e.stopPropagation()};
 if(e.key==='Escape'&&!$('#pdfSc').hidden){stop();hidePsc();return}
 if(c&&k==='s'){stop();savePdf();return}if(c&&k==='o'){stop();$('#pdfFile').click();return}if(c&&e.shiftKey&&(k==='c'||k==='x')){stop();return}if(c&&(k==='='||k==='+'||k==='-')){stop();ribAct(k==='-'?'z:out':'z:in');return}
 if(c||e.altKey||e.target.tagName==='SELECT')return;const h=visMM()[1],mv={ArrowDown:h*.12,ArrowUp:-h*.12}[e.key];
 if(mv&&!(sel.size&&tool==='select')){stop();view.y+=mv;applyView()}else if(e.key==='PageDown'){stop();goPage(PDF.cur+1)}else if(e.key==='PageUp'){stop();goPage(PDF.cur-1)}else if(e.key==='Home'){stop();goPage(0)}else if(e.key==='End'){stop();goPage(PDF.pages.length-1)}},true);
/* ----- bottom bar and scroll bar ----- */
$('#pdfBar').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const k=b.dataset.p;b.blur();if(k==='prev')goPage(PDF.cur-1);else if(k==='next')goPage(PDF.cur+1);else if(k==='in')ribAct('z:in');else if(k==='out')ribAct('z:out');else if(k==='fit')fit();else if(k==='lite')pdfLite();else $('#pdfSc').hidden?showPsc():hidePsc()});
$('#pdfNo').addEventListener('focus',e=>e.target.select());$('#pdfNo').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const n=parseInt(e.target.value);e.target.blur();if(n)goPage(n-1);else syncLayer()}else if(e.key==='Escape'){e.target.blur();syncLayer()}});$('#pdfNo').addEventListener('blur',()=>PDF.on&&syncLayer());
$('#pdfSb').addEventListener('pointerdown',e=>{e.preventDefault();const sb=$('#pdfSb'),i=sb.firstChild,r=i.getBoundingClientRect(),off=e.target===i?e.clientY-r.top:r.height/2,go=ev=>{const b=sb.getBoundingClientRect(),h=visMM()[1],f=(ev.clientY-b.top-off)/((b.height-r.height)||1);view.y=-22/view.z+Math.max(0,Math.min(1,f))*(PDF.H+82/view.z-h);applyView()},up=()=>{removeEventListener('pointermove',go);removeEventListener('pointerup',up)};go(e);addEventListener('pointermove',go);addEventListener('pointerup',up)});
/* ----- scale of a page: from the title block, or by a known length ----- */
let pscI=0;
function showPsc(i=PDF.cur){pscI=i;const p=PDF.pages[i],d=$('#pdfSc');d.innerHTML=`<h4>${esc(tr('קנה מידה למדידה'))} · ${esc(tr('עמ\''))} ${i+1}</h4><div class="psg">${PSC.map(n=>`<button data-n="${n}" class="${p.cal===n?'on':''}">1:${n}</button>`).join('')}<label>1:<input id="pscN" type="number" min="0.01" step="any" value="${p.cal!=null&&!PSC.includes(p.cal)?+p.cal.toFixed(2):''}" aria-label="${esc(tr('קנה מידה אחר'))}"></label></div><button class="pcl" data-n="cal">${icn('cal')}${esc(tr('כיול לפי אורך ידוע'))}</button><label class="chk"><input type="checkbox" id="pscA"${PDF.all?' checked':''}> ${esc(tr('להחיל על כל העמודים'))}</label><p class="note">${esc(tr('אם ה-PDF הודפס בהקטנה, הקנ"מ שכתוב בו לא נכון. במקרה כזה כייל לפי מידה ידועה.'))}</p>`;d.hidden=false}
const hidePsc=()=>{$('#pdfSc').hidden=true};
function pscSet(v){if(!(v>0))return;setAct(pscI);pdfCal(pscI,v);hidePsc();toast(tr('קנה המידה נקבע')+` 1:${+v.toFixed(2)}`+(PDF.all?' · '+tr('כל העמודים'):` · ${tr('עמ\'')} ${pscI+1}`))}
$('#pdfSc').addEventListener('change',e=>{if(e.target.id==='pscA')PDF.all=e.target.checked;else if(e.target.id==='pscN')pscSet(+e.target.value)});
$('#pdfSc').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;if(b.dataset.n==='cal'){hidePsc();setTool('cal');toast(HINTS.cal)}else pscSet(+b.dataset.n)});
$('#pdfSc').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')hidePsc()});
document.addEventListener('pointerdown',e=>{if(!$('#pdfSc').hidden&&!e.target.closest('#pdfSc,#pdfBar,#cv'))hidePsc()},true);
$('#fPg').onclick=()=>PDF.on?showPsc():ribAct('pg');$('#scl').onclick=(f=>e=>PDF.on?showPsc():f(e))($('#scl').onclick);
/* ----- comments: numbered pins on the page and a list in the side card ----- */
let pdfWho='';try{pdfWho=localStorage.getItem('sd.pdfwho')||''}catch(e){}
const pdfNotes=()=>doc.objs.filter(o=>o.t==='note');
const newNote=(w,s)=>({id:nid(),t:'note',p:[w],s,col:'#c8371e',mk:String(1+Math.max(0,...pdfNotes().map(o=>+o.mk||0))),au:pdfWho,tm:Date.now()});
function notesPanel(){const l=pdfNotes().map(o=>[pageAt(o.p[0]),o]).sort((a,b)=>a[0]-b[0]||+a[1].mk-b[1].mk),m=doc.objs.length-l.length;
 panelEl.innerHTML=`<div class="pcm"><button class="pna" data-t="note">${icn('note')}${esc(tr('הוספת הערה'))}</button>${l.length?l.map(([i,o])=>`<button class="pci" data-no="${esc(o.id)}"><i>${esc(o.mk)}</i><span class="m" data-nt>${o.au?esc(o.au)+' · ':''}${esc(tr('עמ\''))} ${i+1}</span><span class="s" dir="auto" data-nt>${esc(o.s)}</span></button>`).join(''):`<p class="note">${esc(tr('אין עדיין הערות. לחץ על "הוספת הערה" ואז על המקום בדף.'))}</p>`}<p class="note">${esc(tr('סימונים אחרים'))}: ${m}. ${esc(tr(LV.ses?'כל המשתתפים ב-Session רואים את ההערות והסימונים.':'הסימונים נשמרים אוטומטית בדפדפן הזה.'))}</p><div class="f"${LV.ses?' hidden':''}><label for="pdfWho">${esc(tr('שם הכותב'))}</label><input id="pdfWho" value="${esc(pdfWho)}" placeholder="${esc(tr('לא חובה'))}"></div></div>`}
{const _panel=panel;panel=function(){const L=PDF.on&&!sel.size&&['select','pan','note'].includes(tool);if(!PDF.on)return _panel();panelEl.style.setProperty('--pt',JSON.stringify(L?`${tr('הערות')} (${pdfNotes().length})`:RT('מאפיינים')));if(L)return notesPanel();_panel();
 const o=sel.size===1?byId([...sel][0]):null;if(o&&o.t==='note'){const a=panelEl.querySelector('.qp')||panelEl,h=a.querySelector('h3');if(h)h.textContent=tr('הערה')+' '+o.mk;a.insertAdjacentHTML('beforeend',`<textarea class="pnt" data-k="s" dir="auto" rows="5" aria-label="${esc(tr('הערה'))}">${esc(o.s)}</textarea>`)}}}
panelEl.addEventListener('click',e=>{const b=e.target.closest('[data-no]');if(!b)return;const o=byId(b.dataset.no);if(!o)return;if(tool!=='select')setTool('select');sel.clear();sel.add(o.id);const[,h]=visMM();if(o.p[0][1]<view.y+h*.1||o.p[0][1]>view.y+h*.85||o.p[0][0]<view.x||o.p[0][0]>view.x+visMM()[0]){view.y=o.p[0][1]-h*.4;view.x=o.p[0][0]-visMM()[0]/2}setAct(pageAt(o.p[0]));applyView();panel();drawOv()});
panelEl.addEventListener('change',e=>{if(e.target.id==='pdfWho'){pdfWho=e.target.value.trim();try{localStorage.setItem('sd.pdfwho',pdfWho)}catch(_){}}});
/* ----- ribbon tab ----- */
function pdfRib(){const F=[['open',PDF.on?'פתיחה':'פתיחת PDF','pf:open'],['folder',PDF.on?'תיקייה':'פתיחת תיקייה','pf:dir']];RIB.find(t=>t[0]==='pdf')[3]=PDF.on?[['קובץ',[...F,['save','שמירה','pf:save'],['people','Session','pf:live'],['home','לשרטוט','pf:exit']]],
  ['סימון',[['select','בחירה','t:select'],['move','הזזה','t:pan'],['note','הערה','t:note'],['cloud','ענן','t:cloud'],['call','הערה עם חץ','t:call'],['arrow','חץ','t:arrow'],['line','קו','t:line'],['rect','מלבן','t:rect'],['text','טקסט','t:text'],['hl','מרקר','t:hl'],['pen','יד חופשית','t:pen'],['rlab','תווית ברזל','t:rl'],['weld','סימן ריתוך','t:weld'],['ocr','זיהוי טקסט','t:ocr']]],
  ['מדידה',[['page','קנה מידה','pf:scale'],['cal','כיול','t:cal'],['dimh','מידה','t:dim'],['area','שטח','t:area'],['ang','זווית','t:ang'],['lvl','מפלס','t:lvl']]],
  ['עריכה',[['undo','ביטול','c:bUndo'],['redo','חזרה','c:bRedo'],['del','מחיקה','c:mDel']]]]
 :[['קובץ',[...F,...(PDF.last?[['recent','המשך PDF אחרון','pf:last']]:[])]],['משותף',[['people','Session משותף','pf:live']]]];
 buildRibbon();if(!PDF.on&&ribTab==='pdf')$('#ribBody').insertAdjacentHTML('beforeend',`<p class="pdh">${esc(RT('פתח PDF או גרור אותו לכאן: גלילה בכל העמודים, עננים, חצים, הערות ומידות לפי קנה מידה, ושמירה חזרה ל-PDF.'))}</p>`)}
$('#ribTabs').addEventListener('click',()=>{if(ribTab==='pdf'&&!PDF.on)pdfRib()});
Object.assign(CATI,{'סימון':'hl','מדידה':'dimh','עריכה':'edit','משותף':'people'});
pdfRib();pdfLastOne().then(m=>{if(m){PDF.last=m.name;pdfRib()}}).catch(()=>{});
