/* ---------- groups (o.gid), locking (o.lock), copy by dragging, order steps, arrow keys, and the list of shortcuts ---------- */
const grpIds=o=>o.gid?doc.objs.filter(x=>x.gid===o.gid&&!x.lock).map(x=>x.id).concat(o.lock?[o.id]:[]):[o.id];
const selObs=()=>[...sel].map(byId).filter(Boolean);
const oneGrp=()=>{const l=selObs();return l.length>1&&!!l[0].gid&&l.every(o=>o.gid===l[0].gid)&&doc.objs.filter(o=>o.gid===l[0].gid).length===l.length};
const moveOrig=()=>selObs().filter(o=>!o.lock).map(x=>[x,JSON.parse(JSON.stringify({p:x.p,lab:x.lab,to:x.to}))]);
/* the selection is copied in place and the copies become the selection (same rules as paste) */
function copyHere(){const c=clip;pasteObjs(packSel(),true,true);clip=c}
function groupSel(){const l=selObs();if(l.length<2)return toast('בחר לפחות שני פריטים');const g=nid();l.forEach(o=>o.gid=g);commit();toast('הפריטים קובצו. Ctrl+Shift+G מפרק')}
function ungroupSel(){const l=selObs().filter(o=>o.gid);if(!l.length)return toast('אין קבוצה בבחירה');l.forEach(o=>delete o.gid);commit();toast('הקבוצה פורקה')}
function lockSel(){const l=selObs();if(!l.length)return toast('בחר קודם פריט');const v=!l.every(o=>o.lock);l.forEach(o=>{if(v)o.lock=true;else delete o.lock});ptEd=null;commit();toast(v?'ננעל. לשחרור: קליק ימני על הפריט, או Alt+לחיצה ואז Ctrl+L':'הנעילה שוחררה')}
/* one step over / under the nearest item that overlaps the selection */
function stepZ(d){const L=doc.objs,m=L.filter(o=>sel.has(o.id)),b=m.length&&allBox(m);if(!b)return;const hit=o=>{const q=bbox(o);return(o.t==='img')===(m[0].t==='img')&&q[0]<=b[2]&&q[2]>=b[0]&&q[1]<=b[3]&&q[3]>=b[1]},ix=L.map((o,i)=>sel.has(o.id)?i:-1).filter(i=>i>=0);let t=null;
 if(d>0){for(let i=ix[ix.length-1]+1;i<L.length;i++)if(hit(L[i])){t=L[i];break}}else for(let i=ix[0]-1;i>=0;i--)if(hit(L[i])){t=L[i];break}
 if(!t)return toast(d>0?'הפריט כבר למעלה':'הפריט כבר למטה');const r=L.filter(o=>!sel.has(o.id));r.splice(r.indexOf(t)+(d>0?1:0),0,...m);doc.objs=r;commit()}
/* arrows: one grid step (1 mm on a PDF), Shift = 10 steps. A row of presses is one undo step */
let ndT=0;const ndEnd=()=>{if(!ndT)return;clearTimeout(ndT);ndT=0;commit()};
function nudge(x,y){const l=selObs().filter(o=>!o.lock);if(!l.length)return;l.forEach(o=>mapPts(o,q=>add(q,[x,y])));renderObjs();clearTimeout(ndT);ndT=setTimeout(ndEnd,500)}
{const _u=undo,_r=redo,_s=setTool;undo=function(){ndEnd();_u()};redo=function(){ndEnd();_r()};setTool=function(t){ndEnd();_s(t)}}
document.addEventListener('pointerdown',ndEnd,true);
let pstT=0;const pstHere=()=>{const v=Date.now()-pstT<800;pstT=0;return v};
document.addEventListener('keydown',e=>{if(e.altKey&&e.code==='KeyN'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!typing(e.target)&&!document.querySelector('dialog[open]')){e.preventDefault();if(!e.repeat)$('#bNew').click();return}if(typing(e.target)||e.altKey)return;const k=keyOf(e),c=e.ctrlKey||e.metaKey;
 if(!c&&e.key==='?'&&!document.querySelector('dialog[open]')){e.preventDefault();keysDlg();return}
 if(document.querySelector('dialog[open]'))return;const go=f=>{e.preventDefault();f()};
 if(c&&e.shiftKey&&k==='v'){pstT=Date.now();return}
 if(c&&k==='g')return go(e.shiftKey?ungroupSel:groupSel);
 if(c&&k==='l'&&!e.shiftKey)return go(lockSel);
 if(c&&(e.code==='BracketRight'||e.code==='BracketLeft'))return go(()=>stepZ(e.code==='BracketRight'?1:-1));
 const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(a&&!c&&sel.size&&tool==='select'&&e.target.tagName!=='SELECT'&&e.target.type!=='range'){const s=(PDF.on?1:+doc.set.grid||10)*(e.shiftKey?10:1);go(()=>nudge(a[0]*s,a[1]*s))}});

/* ----- the list: [keys, Hebrew]; English comes from the dictionary ----- */
const KLIST=()=>[['בחירה והזזה',[['Ctrl / Shift + '+tr('לחיצה'),'הוספה או הורדה של פריט מהבחירה'],['Ctrl + '+tr('גרירה'),'העתקת הפריטים שנבחרו'],['← ↑ → ↓','הזזת הבחירה בצעד רשת אחד'],['Shift + ← ↑ → ↓','הזזה בצעד גדול, פי 10'],['Ctrl+A','בחירת הכל'],['Ctrl+G','קיבוץ'],['Ctrl+Shift+G','פירוק קבוצה'],['Ctrl+L','נעילה או שחרור'],['Ctrl+]','קדימה, מעל הפריט הבא'],['Ctrl+[','אחורה, מתחת לפריט הקודם'],['Delete','מחיקה'],['Esc','ביטול או סיום']]],
 ['עריכה',[['Ctrl+Z','ביטול פעולה'],['Ctrl+Y','חזרה'],['Ctrl+C','העתקה'],['Ctrl+X','גזירה'],['Ctrl+V','הדבקה'],['Ctrl+Shift+V','הדבקה באותו מקום'],['Ctrl+D','שכפול'],['Ctrl+Shift+C','העתקת השרטוט כתמונה'],['Ctrl+Shift+X','חיתוך תמונה']]],
 ['בזמן כתיבת טקסט',[['Ctrl+5','ברזל מצולע פ-500'],['Ctrl+4','ברזל מצולע פ-400'],['Ctrl+2','ברזל עגול פ-240'],['Alt+5 / 4 / 2','אותו דבר, אם הדפדפן תופס את Ctrl'],['Ctrl+B','מודגש'],['Ctrl+I','נטוי'],['Ctrl+U','קו תחתון'],['Enter','סיום'],['Shift+Enter','שורה חדשה']]],
 ['תצוגה וקובץ',[['F','התאמת תצוגה'],['G','רשת'],[tr('רווח')+' + '+tr('גרירה'),'הזזת תצוגה'],['Alt+N','דף חדש'],['Ctrl+S','שמירה'],['Ctrl+O','פתיחה'],['Ctrl+P','הדפסה'],['?','המסך הזה']]],
 ['כלים',TOOLS.filter(t=>Array.isArray(t)&&t[2]).map(t=>[t[2],SHORT[t[0]]||t[1]])]];
function keysDlg(){const d=$('#keysDlg');$('#keysL').innerHTML=KLIST().map(([h,l])=>`<section><h4>${esc(tr(h))}</h4><dl>${l.map(([k,t])=>`<dt><kbd dir="ltr">${esc(k)}</kbd></dt><dd>${esc(tr(t))}</dd>`).join('')}</dl></section>`).join('');if(!d.open)d.showModal();d.scrollTop=0}
$('#mKeys').onclick=keysDlg;$('#pKeys').onclick=()=>{$('#prefDlg').close();keysDlg()};

/* the panel is rebuilt after every change: the field that has the focus gets it back */
{const _panel=panel;panel=function(){const a=document.activeElement,k=a&&panelEl.contains(a)&&(a.dataset.k||a.dataset.g||a.id)?spKey(a):null,tx=k&&a.tagName==='TEXTAREA'?[a.selectionStart,a.selectionEnd]:null;_panel();if(!k)return;const n=panelEl.querySelector(k);if(!n||n===document.activeElement)return;n.focus({preventScroll:true});if(tx)n.setSelectionRange(...tx);else if(n.tagName==='INPUT'&&typing(n))n.select()}}
