/* ---------- several PDF files at once: every file is a sheet (tab). One file is drawn at a time;
   the markups, view and undo of the others wait in memory (and in the autosave of js/35-pdf.js) ---------- */
const TABS=[];let tabI=-1;
$('#pdfFile').multiple=true;
document.body.insertAdjacentHTML('beforeend','<input type="file" id="pdfDir" webkitdirectory multiple hidden>');
wrap.insertAdjacentHTML('beforebegin','<div id="pdfTabs" role="tablist"></div>');
const tabEl=$('#pdfTabs');
function drawTabs(){const b=tabEl.dataset.n!==String(TABS.length);tabEl.dataset.n=TABS.length;if(b)setTimeout(buildRibbon,0);tabEl.innerHTML=TABS.map((t,i)=>`<div class="ptb${i===tabI?' on':''}"><button role="tab" aria-selected="${i===tabI}" data-ti="${i}" title="${esc(t.n)}" data-nt>${esc(t.n.replace(/\.pdf$/i,''))}</button><button class="x" data-tx="${i}" aria-label="${esc(tr('סגירת הגיליון'))}">×</button></div>`).join('')+`<button class="ptp" data-tn title="${esc(tr('פתיחת קובצי PDF נוספים'))}">+</button>`;const o=tabEl.querySelector('.on');if(o)o.scrollIntoView({block:'nearest',inline:'nearest'})}
/* keep the state of the open sheet before leaving it */
async function tabStash(){const t=TABS[tabI];if(!t||!PDF.on||t.key!==PDF.key)return;t.m=JSON.parse(JSON.stringify(pdfMarks()));t.v={...view};t.h=[hist,fut,last];await pdfKeep()}
async function tabGo(i){const t=TABS[i];if(!t||PDF.busy||!await lvLeave())return false;if(PDF.on&&i===tabI)return true;await tabStash();
 try{await showPdf(new Uint8Array(await t.f.arrayBuffer()),t.n,t.m)}catch(e){pdfFail(e);TABS.splice(i,1);if(tabI>i)tabI--;else if(tabI===i)tabI=-1;drawTabs();return false}
 tabI=i;t.key=PDF.key;const d=TABS.findIndex((x,j)=>j!==i&&x.key===t.key);if(d>=0){TABS.splice(d,1);if(d<tabI)tabI--}
 if(t.v){[hist,fut,last]=t.h;view=t.v;applyView()}drawTabs();return true}
const isPdfN=f=>isPdf(f),natural=(a,b)=>(a.webkitRelativePath||a.name).localeCompare(b.webkitRelativePath||b.name,'he',{numeric:true});
async function openPdfs(fs){const l=[...fs].filter(isPdfN).sort(natural);if(!l.length)return toast('לא נמצאו קובצי PDF');if(PDF.busy)return;let first=-1;
 for(const f of l){let i=TABS.findIndex(t=>t.n===f.name&&t.z===f.size&&t.d===f.lastModified);if(i<0){TABS.push({n:f.name||'document.pdf',z:f.size,d:f.lastModified,f});i=TABS.length-1}if(first<0)first=i}
 const k=TABS[first];await tabGo(first);for(let g=0;!PDF.on&&TABS.length&&g<l.length;g++)await tabGo(0);if(PDF.on&&l.length>1&&TABS.includes(k))toast(`נפתחו ${l.length} קובצי PDF. עוברים ביניהם בלשוניות למעלה`)}
openPdf=async function(f){await openPdfs([f])};
async function tabClose(i){if(PDF.busy)return;if(i!==tabI){TABS.splice(i,1);if(i<tabI)tabI--;drawTabs();return}await tabStash();if(TABS.length===1){TABS.length=0;tabI=-1;await pdfExit();return}const n=i?i-1:i+1;if(await tabGo(n)){TABS.splice(i,1);if(i<tabI)tabI--;drawTabs()}}
{const _ex=pdfExit;pdfExit=async function(){await tabStash();return _ex()}
 const _rs=pdfResume;pdfResume=async function(){if(TABS.length)return tabGo(Math.max(0,tabI));try{const m=await pdfLastOne(),f=m&&await pst('f','readonly',s=>s.get(m.k));if(!f)return toast('אין PDF קודם');await openPdfs([new File([f.bytes],f.name,{type:'application/pdf',lastModified:0})])}catch(e){pdfFail(e)}}
 const _pa=pdfAct;pdfAct=function(a){if(a==='dir')return $('#pdfDir').click();return _pa(a)}}
/* back from a drawing: the PDF ribbon tab returns straight to the sheet that was open, at the same place */
$('#ribTabs').addEventListener('click',e=>{if(e.target.closest('[data-tab="pdf"]')&&!PDF.on&&TABS.length)pdfResume()});
tabEl.addEventListener('click',e=>{const x=e.target.closest('[data-tx]'),t=e.target.closest('[data-ti]');if(x)tabClose(+x.dataset.tx);else if(t)tabGo(+t.dataset.ti);else if(e.target.closest('[data-tn]'))$('#pdfFile').click()});
tabEl.addEventListener('auxclick',e=>{const t=e.target.closest('[data-ti]');if(t&&e.button===1)tabClose(+t.dataset.ti)});
$('#pdfFile').onchange=e=>{const l=[...e.target.files];e.target.value='';if(l.length)openPdfs(l)};
$('#pdfDir').onchange=e=>{const l=[...e.target.files];e.target.value='';if(l.length)openPdfs(l)};
/* files from the open dialog or dropped on the sheet: PDFs become sheets, anything else opens as before */
function openFiles(l){const p=l.filter(isPdf);if(p.length)openPdfs(p);else if(l[0])readFile(l[0])}
async function dropFiles(dt){const es=[...dt.items||[]].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);if(!es.some(x=>x.isDirectory))return openFiles([...dt.files]);const out=[];
 const walk=async x=>{if(x.isFile)out.push(await new Promise((r,j)=>x.file(r,j)));else{const rd=x.createReader();for(;;){const b=await new Promise((r,j)=>rd.readEntries(r,j));if(!b.length)break;for(const y of b)await walk(y)}}};
 try{for(const x of es)await walk(x)}catch(e){}openPdfs(out)}
drawTabs();
/* sketch <-> PDF switch at the end of the tab row. It is there whenever a PDF is open (or was open last time); nothing is closed */
function modeSw(){const n=TABS[tabI]?TABS[tabI].n:PDF.on?PDF.name:PDF.last;if(!n)return;$('#ribTabs').insertAdjacentHTML('beforeend',`<div class="msw" role="group" aria-label="${esc(tr('מעבר בין שרטוט ל-PDF'))}"><button data-ms="d" aria-pressed="${!PDF.on}" title="${esc(tr('לשרטוט. קובצי ה-PDF נשארים פתוחים'))}">${icn('pen')}${esc(tr('שרטוט'))}</button><button data-ms="p" aria-pressed="${PDF.on}" title="${esc(tr('חזרה ל-PDF, לאותו מקום')+': '+n)}">${icn('doc')}PDF${TABS.length>1?` (${TABS.length})`:''}</button></div>`)}
{const _br=buildRibbon;buildRibbon=function(){_br();modeSw()}}
$('#ribTabs').addEventListener('click',e=>{const b=e.target.closest('[data-ms]');if(!b||PDF.busy)return;if(b.dataset.ms==='d'){if(PDF.on)pdfExit()}else if(!PDF.on)pdfResume()});
buildRibbon();
