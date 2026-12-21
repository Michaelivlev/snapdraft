/* ---------- main window layout: logo header, ribbon tabs, side tool rail, status bar ----------
   The old menu bar and tool bar stay in the page (hidden): ribbon and rail buttons click them or call setTool,
   so every action keeps its single handler. */
const IC={
prof:'<path d="M7 4h12v3h-4.3v10H19v3H7v-3h4.3V7H7z"/><path class="a" d="M3 4v16M1.5 4h3M1.5 20h3"/>',
rebar:'<rect class="a" x="4" y="4" width="16" height="16" rx="2.5"/><circle class="nf" cx="7.5" cy="7.5" r="1.6"/><circle class="nf" cx="16.5" cy="7.5" r="1.6"/><circle class="nf" cx="7.5" cy="16.5" r="1.6"/><circle class="nf" cx="16.5" cy="16.5" r="1.6"/><circle class="nf" cx="12" cy="16.5" r="1.6"/>',
lvl:'<path d="M2 18h20"/><path class="af" d="M8 18L4.5 12.5h7z"/><path d="M13 12.5h8"/><path class="a" d="M8 9V3" stroke-width="1.6"/>',
cal:'<circle cx="10" cy="12" r="5.5"/><path d="M10 4v3M10 17v3M2 12h3M15 12h3"/><circle class="af" cx="10" cy="12" r="2"/><path d="M21 4v16M21 6h-1.5M21 10h-1.5M21 14h-1.5M21 18h-1.5"/>',
sched:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><path class="a" d="M3 8.5h18" stroke-width="3.2"/><path d="M3 12.5h18M3 16.3h18M9 8.5v11.5M15 8.5v11.5"/>',
dim:'<path d="M3 7v11M21 7v11"/><path class="a" d="M3.5 13h17M7 10.5L3.8 13 7 15.5M17 10.5l3.2 2.5-3.2 2.5"/>',
ang:'<path d="M3 20h18M3 20L17 5"/><path class="a" d="M12 20a9 9 0 0 0-2.6-6.3"/>',
dia:'<circle cx="11" cy="13" r="7.5"/><path class="a" d="M5.7 18.3L16.3 7.7"/><path class="a" d="M16 3.5a2.6 2.6 0 1 1 0 .1M14 7l4.5-5" stroke-width="1.5"/>',
rad:'<circle cx="11" cy="13" r="7.5"/><circle class="nf" cx="11" cy="13" r="1.4"/><path class="a" d="M11 13l5.3-5.3M13.3 7.7h3v3"/>',
area:'<path d="M3 21V11h6V3h12v10h-6v8z"/><path class="a" d="M3 16.5l5.5-5.5M3 21L15 9M8 21l7-7M11 9l6-6M15 11l6-6" stroke-width="1.5"/>',
arrow:'<path d="M4 20L19 5"/><path class="a" d="M10.5 5H19v8.5"/>',
note:'<path class="af" d="M14 3h6.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5H14z"/><path d="M14 6h-2c-3 0-4 4-6.5 11"/><path class="af" d="M3.5 21l.6-6.5 4 2z"/>',
hl:'<path class="y" d="M3 21.5h12"/><path d="M8.5 18.5l-2-2 9-11 4 4z"/><path class="a" d="M15.5 5.5l2-2.5 4 4-2.5 2"/><path d="M6.5 16.5L5 20h4l-.5-1.5"/>',
pen:'<path d="M2.5 19c2-6 4-7 5-4.5s-1 5.5 1 4 3-3 4-2"/><path d="M12 15L19.5 3.5l2.5 1.6-7.5 11.5-3.2 1.6z"/>',
text:'<path d="M4 6.5V4h16v2.5M12 4v16M8.5 20h7"/>',
shape:'<rect x="4" y="8" width="16" height="12" rx="1"/><rect class="nf" x="2.6" y="6.6" width="2.8" height="2.8"/><rect class="nf" x="18.6" y="6.6" width="2.8" height="2.8"/><rect class="nf" x="2.6" y="18.6" width="2.8" height="2.8"/><rect class="nf" x="18.6" y="18.6" width="2.8" height="2.8"/>',
line:'<path d="M4 20L20 4"/><circle class="af" cx="4" cy="20" r="1.8"/><circle class="af" cx="20" cy="4" r="1.8"/>',
rect:'<rect x="3.5" y="5.5" width="17" height="13" rx="1"/>',
circle:'<circle cx="12" cy="12" r="8.5"/><circle class="af" cx="12" cy="12" r="1.5"/>',
cap:'<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><rect x="7" y="8.5" width="10" height="8" rx="1.5"/><circle class="a" cx="12" cy="12.5" r="2.2"/><path d="M10 8.5l1-1.6h2l1 1.6"/>',
win:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><path class="a" d="M3 8.5h18"/><circle class="af" cx="6" cy="6.3" r=".9"/><circle class="af" cx="8.8" cy="6.3" r=".9"/>',
full:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/><path class="a" d="M8 8l-3.5-3.5M16 8l3.5-3.5M16 16l3.5 3.5M8 16l-3.5 3.5"/>',
scroll:'<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M8 7h8M8 10.5h8M8 14h5"/><path class="a" d="M21.5 9v9M19.8 16.3l1.7 1.9 1.7-1.9"/>',
crop:'<path d="M6 2v16h16M2 6h16v16"/><path class="a" d="M4 20L20 4"/>',
copy:'<rect x="9" y="9" width="12" height="12" rx="1.5"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
pan:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/><circle class="af" cx="12" cy="12" r="2"/>',
select:'<path class="nf" d="M6 3l12 7.2-5 1.3 3.4 5.8-2.4 1.4-3.4-5.8-3.8 3.6z"/>',
box:'<path d="M3 3h3M9.5 3h3M16 3h2v2M3 3v3M3 9.5v3M3 16v2h2M9.5 21h3M21 9.5v3"/><path class="nf" d="M11 10l10 4-4.3 1.5 3.2 4.3-1.9 1.4-3.2-4.3-2.7 3.6z"/>',
fit:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path class="a" d="M7.5 9V7.5H9M12 7.5h1.5V9M13.5 12v1.5H12M9 13.5H7.5V12"/>',
undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
del:'<path class="a" d="M4 6h16M9 6V3.5h6V6M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
dup:'<rect x="8" y="8" width="13" height="13" rx="1.5"/><path d="M4 16V4h12"/><path class="a" d="M14.5 11.5v6M11.5 14.5h6"/>',
all:'<rect x="3" y="3" width="18" height="18" rx="1.5" stroke-dasharray="3 2.4"/><path class="a" d="M7.5 12.5l3 3 6-7"/>',
pdf:'<path d="M5 2.5h9.5L19 7v14.5H5z"/><path d="M14.5 2.5V7H19"/><rect class="af" x="3" y="11" width="15" height="7" rx="1"/><text x="10.5" y="16.6" text-anchor="middle">PDF</text>',
dxf:'<path d="M5 2.5h9.5L19 7v14.5H5z"/><path d="M14.5 2.5V7H19"/><rect class="nf" x="3" y="11" width="15" height="7" rx="1"/><text x="10.5" y="16.6" text-anchor="middle">DXF</text>',
png:'<path d="M5 2.5h9.5L19 7v14.5H5z"/><path d="M14.5 2.5V7H19"/><rect class="nf" x="3" y="11" width="15" height="7" rx="1"/><text x="10.5" y="16.6" text-anchor="middle">PNG</text>',
svg:'<path d="M5 2.5h9.5L19 7v14.5H5z"/><path d="M14.5 2.5V7H19"/><rect class="nf" x="3" y="11" width="15" height="7" rx="1"/><text x="10.5" y="16.6" text-anchor="middle">SVG</text>',
new:'<path d="M5 2.5h9.5L19 7v14.5H5z"/><path d="M14.5 2.5V7H19"/><path class="a" d="M12 10.5v7M8.5 14h7"/>',
open:'<path d="M3 19V5h6l2 2.5h9V10"/><path d="M3 19l3-8.5h16L19 19z"/>',
save:'<path d="M4 3h13l3 3v15H4z"/><path d="M8 3v5h8V3"/><rect class="a" x="7.5" y="13" width="9" height="8"/>',
tpl:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><path class="a" d="M17 13.5v7M13.5 17h7"/>',
recent:'<circle cx="12" cy="12" r="9"/><path class="a" d="M12 7v5l3.5 2"/>',
grid:'<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>',
page:'<path d="M5 2.5h9.5L19 7v14.5H5z"/><path d="M14.5 2.5V7H19"/><path class="a" d="M8 12h8M8 15.5h8M8 19h5" stroke-width="1.6"/>',
panel:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M15 4v16"/><path class="a" d="M17 8h2M17 11h2M17 14h2"/>',
gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.3"/>',
lang:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path class="a" d="M3.5 6l8.5 7 8.5-7"/>',
heart:'<path class="af" d="M12 20.5S3.5 15 3.5 9.2A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 2.2C20.5 15 12 20.5 12 20.5z"/>',
doc:'<path d="M5 2.5h14v19H5z"/><path d="M8.5 7h7M8.5 10.5h7M8.5 14h7M8.5 17.5h4"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9.3a2.8 2.8 0 1 1 3.7 2.6c-.6.3-1 .8-1 1.5v.8"/><circle class="nf" cx="12" cy="17.3" r="1.1"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle class="nf" cx="12" cy="7.6" r="1.1"/>',
xy:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle class="af" cx="12" cy="12" r="1.6"/>',
zoom:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>'};
const RIB_EN={"כלי סקיצות להנדסת מבנים": "Structural Engineering Sketch Tool", "בית": "Home", "צילום": "Capture", "אזור": "Region", "חלון": "Window", "מסך מלא": "Full screen", "גלילה": "Scrolling", "חדש": "New", "פתיחה": "Open", "תבניות": "Templates", "ניווט": "Navigation", "בחירה": "Select", "הזזה": "Pan", "התאמה": "Fit", "שרטוט": "Drawing", "קו": "Line", "מלבן": "Rectangle", "עיגול": "Circle", "חץ": "Arrow", "טקסט": "Text", "הנדסה": "Engineering", "מידה": "Dimension", "ברזל": "Rebar", "פלדה": "Steel", "טבלה": "Table", "עריכה": "Edit", "בטל": "Undo", "חזור": "Redo", "מחיקה": "Delete", "ייצוא": "Export", "העתק תמונה": "Copy image", "קובץ": "File", "פרויקט": "Project", "שרטוט חדש": "New drawing", "שמירה": "Save", "שרטוטים": "Drawings", "שרטוטים מוכנים": "Templates", "אחרונים": "Recent", "היסטוריה": "History", "פריטים": "Items", "בחירת הכל": "Select all", "שכפול": "Duplicate", "תמונה": "Image", "חיתוך": "Crop", "תצוגה": "View", "התאמת תצוגה": "Zoom to fit", "רשת": "Grid", "דף וקנה מידה": "Page & scale", "חלוניות": "Panels", "מאפיינים": "Properties", "טבלת ברזל": "Rebar table", "לוח": "Clipboard", "קבצים": "Files", "טבלאות": "Tables", "הגדרות": "Settings", "הגדרות כלליות": "General settings", "הגדרות צילום": "Capture settings", "תמיכה": "Support", "משוב": "Feedback", "תרומה": "Donate", "תנאי שימוש": "Terms of use", "משוב ותמיכה": "Feedback & support", "תנאי שימוש ורישיון": "Terms of use and license", "לשוניות": "Tabs", "סרגל כלים": "Toolbar", "ברזל זיון": "Reinforcement", "מפלס": "Level", "כיול קנה מידה": "Scale calibration", "מידות": "Dimensions", "מידת אורך": "Linear dimension", "זווית": "Angle", "קוטר Ø": "Diameter Ø", "רדיוס R": "Radius R", "שטח": "Area", "סימון": "Markup", "חץ הערה": "Callout arrow", "מרקר": "Highlighter", "יד חופשית": "Freehand", "צורות: מלבן, קו, עיגול, קשת": "Shapes: rectangle, line, circle, arc", "מערכת": "System", "חיתוך תמונה": "Crop image", "אוטומטי": "Auto", "לאורך": "portrait", "לרוחב": "landscape", "לחץ לשינוי גודל הדף או קנה המידה": "Click to change page size or scale"};
const RT=s=>I18N?(RIB_EN[s]||tr(s)):s;
const icn=(k,c='')=>`<svg class="ic${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||''}</svg>`;
/* action: t:tool | c:element id to click | m:capture menu mode | pg page popup | panel */
const DSK=!!window.desktop;
const RIB=[['home','בית',[
  ['צילום',[['cap','אזור','m:region'],['win','חלון','m:window'],['full','מסך מלא','m:full'],['scroll','גלילה','m:scroll']],'dsk'],
  ['קובץ',[['new','חדש','c:bNew'],['open','פתיחה','c:bOpen'],['tpl','תבניות','c:mTpl']],'web'],
  ['ניווט',[['select','בחירה','t:select'],['pan','הזזה','t:pan'],['fit','התאמה','c:bFit']]],
  ['שרטוט',[['line','קו','t:line'],['rect','מלבן','t:rect'],['circle','עיגול','t:circle'],['arrow','חץ','t:arrow'],['text','טקסט','t:text']]],
  ['הנדסה',[['dim','מידה','t:dim'],['rebar','ברזל','t:bar'],['prof','פלדה','t:prof'],['sched','טבלה','c:bSched']]],
  ['עריכה',[['undo','בטל','c:bUndo'],['redo','חזור','c:bRedo'],['del','מחיקה','c:mDel']]],
  ['ייצוא',[['copy','העתק תמונה','c:bCopy',1],['pdf','PDF','c:bPdf'],['dxf','DXF','c:bDxf']]]]],
 ['file','קובץ',[['פרויקט',[['new','שרטוט חדש','c:bNew'],['open','פתיחה','c:bOpen'],['save','שמירה','c:bSave']]],
  ['שרטוטים',[['tpl','שרטוטים מוכנים','c:mTpl'],['recent','אחרונים','c:bRecent']]]]],
 ['edit','עריכה',[['היסטוריה',[['undo','בטל','c:bUndo'],['redo','חזור','c:bRedo']]],
  ['פריטים',[['box','בחירה','t:select'],['all','בחירת הכל','c:mAll'],['dup','שכפול','c:mDup'],['del','מחיקה','c:mDel']]],
  ['תמונה',[['crop','חיתוך','c:bCrop'],['copy','העתק תמונה','c:bCopy']]]]],
 ['view','תצוגה',[['תצוגה',[['fit','התאמת תצוגה','c:bFit'],['grid','רשת','c:mGrid'],['page','דף וקנה מידה','pg']]],
  ['חלוניות',[['panel','מאפיינים','panel'],['recent','אחרונים','c:bRecent'],['sched','טבלת ברזל','c:bSched']]]]],
 ['export','ייצוא',[['לוח',[['copy','העתק תמונה','c:bCopy',1]]],
  ['קבצים',[['png','PNG','c:bPng'],['pdf','PDF','c:bPdf'],['svg','SVG','c:bSvg'],['dxf','DXF','c:bDxf']]],
  ['טבלאות',[['sched','טבלת ברזל','c:bSched']]]]],
 ['set','הגדרות',[['הגדרות',[['gear','הגדרות כלליות','c:mPref'],['lang',I18N?'עברית':'English','c:bLang'],['cap','הגדרות צילום','m:set','dsk']]],
  ['תמיכה',[['mail','משוב','c:mFb'],['heart','תרומה','c:mDon'],['doc','תנאי שימוש','c:mEula']]]]]];
const RAIL=[['הנדסה',[['prof','פלדה','prof'],['rebar','ברזל זיון','bar','rebar'],['lvl','מפלס','lvl'],['cal','כיול קנה מידה','cal'],['sched','טבלאות','c:bSched']]],
 ['מידות',[['dim','מידת אורך','dim'],['ang','זווית','ang'],['dia','קוטר Ø','dia'],['rad','רדיוס R','rad'],['area','שטח','area']]],
 ['סימון',[['note','חץ הערה','arrow'],['hl','מרקר','hl'],['pen','יד חופשית','pen'],['text','טקסט','text'],['shape','צורות: מלבן, קו, עיגול, קשת','rect','shape']]],
 ['מערכת',[['crop','חיתוך תמונה','c:bCrop'],['copy','העתק תמונה','c:bCopy'],['pan','הזזה','pan'],['select','בחירה','select']]]];
let ribTab='home';
function ribAct(a){const [k,v]=a.split(':');
 if(k==='t')return setTool(v);
 if(k==='c'){const el=$('#'+v);if(el)el.click();return}
 if(k==='m'){const b=document.querySelector(`#capMenu [data-m="${v}"]:not([data-d])`);if(b)b.click();return}
 if(a==='pg'){const r=$('#fPg').getBoundingClientRect();openPgPop(r.left+r.width/2,r.top-230);return}
 if(a==='panel'){if(innerWidth<=760)panelEl.classList.toggle('open');else $('#mPanel').click()}}
function ribBtn(b){const [ic,n,a,pri]=b;return `<button class="rbb${pri===1?' pri':''}" data-a="${a}"${a.startsWith('t:')?` data-tl="${a.slice(2)}"`:''}${ic==='lang'?' data-nt':''}>${icn(ic)}<span>${RT(n)}</span></button>`}
function buildRibbon(){const T=RIB.find(t=>t[0]===ribTab)||RIB[0];
 $('#ribTabs').innerHTML=RIB.map(t=>`<button class="rt${t[0]===ribTab?' on':''}" data-tab="${t[0]}" role="tab" aria-selected="${t[0]===ribTab}">${t[0]==='home'?icn('home'):''}${RT(t[1])}</button>`).join('');
 $('#ribBody').innerHTML=T[2].filter(g=>!g[2]||(g[2]==='dsk')===DSK).map(g=>`<div class="rgp"><div class="rgb">${g[1].filter(b=>b[3]!=='dsk'||DSK).map(ribBtn).join('')}</div><div class="rgn">${RT(g[0])}</div></div>`).join('');
 syncTl()}
IC.home='<path d="M3 11l9-7.5 9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path class="a" d="M10 20v-5.5h4V20"/>';
/* on-state for tool buttons and toggles */
function syncTl(){const G=grpOf(tool);
 document.querySelectorAll('[data-tl]').forEach(b=>{const g=b.dataset.tg;b.classList.toggle('on',g?!!G&&G.g===g:b.dataset.tl===tool)});
 const on=(a,v)=>document.querySelectorAll(`[data-a="${a}"]`).forEach(b=>b.classList.toggle('on',v));
 on('c:mGrid',!!doc.set.gridOn);on('c:bRecent',$('#bRecent').classList.contains('on'));on('c:bSched',schedEl.classList.contains('open'));on('panel',!$('main').classList.contains('nopan'))}
function pgLabel(){const S=doc.set,el=$('#pgl');if(!el)return;el.textContent=S.page==='auto'?RT('אוטומטי'):S.page==='custom'?`${S.pw}×${S.ph}`:`${S.page} ${RT(S.orient==='port'?'לאורך':'לרוחב')}`}
(()=>{
 /* header: logo, subtitle, round icon buttons */
 const lg=$('.logo');lg.innerHTML=`<span class="lgimg brand-logo" role="img" aria-label="SnapDraft"></span>`;
 lg.insertAdjacentHTML('afterend',`<span class="hsep"></span><span class="sub">${RT('כלי סקיצות להנדסת מבנים')}</span>`);
 const L=$('#bLang');L.insertAdjacentHTML('beforebegin',`<button class="hic" data-a="c:mPref" title="${RT('הגדרות כלליות')}">${icn('gear')}</button><button class="hic" data-a="c:mFb" title="${RT('משוב ותמיכה')}">${icn('help')}</button><button class="hic" data-a="c:mEula" title="${RT('תנאי שימוש ורישיון')}">${icn('info')}</button>`);
 /* ribbon */
 $('#tbar').insertAdjacentHTML('beforebegin',`<div id="ribbon"><div id="ribTabs" role="tablist" aria-label="${RT('לשוניות')}"></div><div id="ribBody" role="toolbar" aria-label="${RT('סרגל כלים')}"></div></div>`);
 $('#ribTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;ribTab=b.dataset.tab;buildRibbon()});
 document.addEventListener('click',e=>{const b=e.target.closest('#ribbon [data-a],header [data-a],#rail [data-a]');if(!b)return;e.stopPropagation();ribAct(b.dataset.a);setTimeout(syncTl,0)});
 buildRibbon();
 /* side tool rail */
 const r=document.createElement('nav');r.id='rail';r.setAttribute('aria-label',RT('סרגל כלים'));
 r.innerHTML=RAIL.map((G,i)=>(i?'<span class="rsep"></span>':'')+`<div class="rlb">${RT(G[0])}</div>`+G[1].map(b=>{const a=b[2].startsWith('c:')?b[2]:'t:'+b[2];return `<button class="rb2${b[3]?' more':''}" data-a="${a}"${a.startsWith('t:')?` data-tl="${b[2]}"`:''}${b[3]?` data-tg="${b[3]}"`:''} title="${RT(b[1])}" aria-label="${RT(b[1])}">${icn(b[0])}</button>`}).join('')).join('');
 $('main').prepend(r);
 /* properties panel title */
 panelEl.style.setProperty('--pt',JSON.stringify(RT('מאפיינים')));
 /* status bar */
 const ft=$('footer');
 $('#xy').insertAdjacentHTML('beforebegin',icn('xy'));
 $('#zm').parentElement.insertAdjacentHTML('afterbegin',icn('zoom'));
 $('#zm').parentElement.insertAdjacentHTML('afterend',`<button class="fpg" id="fPg" title="${RT('לחץ לשינוי גודל הדף או קנה המידה')}">${icn('page')}<b id="pgl"></b></button>`);
 $('#fPg').onclick=()=>ribAct('pg');
 ft.insertAdjacentHTML('beforeend',`<span class="fbr"><span class="fbl brand-logo"></span></span>`);
 const _av=applyView;applyView=function(){_av();pgLabel()};pgLabel();
 /* recents title icon + empty sheet */
 const em=$('#empty>div');if(em)em.insertAdjacentHTML('afterbegin',`<span class="startlogo brand-icon"></span>`);
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#rail,#ribbon'))setTimeout(syncTl,0)},true);
})();
