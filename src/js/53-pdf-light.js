/* ---------- PDF light view: every page is drawn once as a picture, and scrolling or zooming only moves that picture.
   Two sizes are kept: a small one for the whole sheet, and a big one in tiles (up to LTPX) for zooming in.
   Only on the screen: the PDF, the markups and the saved file do not change. PDF.lite is kept with the markups of the file ---------- */
const LTPX=32e6,LTDPI=300/25.4,LTALL=90e6;
const ltScale=p=>Math.min(LTDPI,Math.sqrt(LTPX/(p.w*p.h)),16000/Math.max(p.w,p.h));
function ltOff(p){if(p.hi){for(const c of p.hi.children)c.width=0;p.hi.remove()}p.hi=null}
/* big picture -> tiles that overlap by one pixel; positions in %, so a zoom does not touch them */
function ltTiles(c){const T=2048,d=document.createElement('div'),W=c.width,H=c.height;d.className='lth';for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){const w=Math.min(T+1,W-x),h=Math.min(T+1,H-y),t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d',{alpha:false}).drawImage(c,x,y,w,h,0,0,w,h);t.style.cssText=`left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${h/H*100}%`;d.append(t)}return d}
function ltSmall(c,k){const s=document.createElement('canvas');s.width=Math.max(1,Math.round(c.width*k));s.height=Math.max(1,Math.round(c.height*k));const g=s.getContext('2d',{alpha:false});g.imageSmoothingQuality='high';g.drawImage(c,0,0,s.width,s.height);return s}
const ltShow=()=>{const s=view.z*Math.min(3,devicePixelRatio||1);for(const p of PDF.pages)if(p.hi)p.hi.style.display=s>p.bz*1.15?'':'none'};
async function ltDraw(){if(!PDF.on)return;const g=++PDF.gen,vh=visMM()[1],vis=pdfVis(),near=PDF.pages.filter(p=>!vis.includes(p)&&p.y<view.y+vh*1.6&&p.y+p.h>view.y-vh*.6),ok=()=>PDF.on&&PDF.lite&&g===PDF.gen;
 for(const p of PDF.pages){if(p.det){p.det.c.remove();p.det=null}if(p.hi&&!p.hi.isConnected)p.el.append(p.hi)}
 if(PDF.job){if(vis.includes(PDF.job.keep))return;PDF.job.cancel()}
 let px=0;for(const p of[...PDF.pages].sort((a,b)=>Math.abs(PDF.pages.indexOf(a)-PDF.cur)-Math.abs(PDF.pages.indexOf(b)-PDF.cur)))if(p.hi){px+=p.w*p.h*p.hz*p.hz;if(px>LTALL&&!vis.includes(p)){ltOff(p);if(p.base&&!near.includes(p)){p.base.remove();p.base=null}}}
 ltShow();
 for(const p of[...vis,...near]){if(p.hi)continue;const s=ltScale(p),t0=performance.now();p.el.classList.add('ldg');
  const c=await pdfPaint(p,s*p.k,0,0,p.w*s,p.h*s,{job:1,keep:1});p.el.classList.remove('ldg');
  if(c&&PDF.on&&PDF.lite&&PDF.pages.includes(p)){ltOff(p);const k=Math.min(1,Math.sqrt(3e6/(c.width*c.height)));if(p.base)p.base.remove();p.base=ltSmall(c,k);p.bz=s*k;p.hz=s;p.ms=Math.max(p.ms||0,performance.now()-t0);p.el.prepend(p.base);if(k<1){p.hi=ltTiles(c);p.base.after(p.hi)}else{p.hi=document.createElement('div')}c.width=0;await pdfMeasure(p);ltShow()}
  if(!ok()){if(PDF.on&&!PDF.job){clearTimeout(PDF.r);PDF.r=setTimeout(pdfDraw,60)}return}}}
{const _d=pdfDraw;pdfDraw=async function(){if(PDF.lite)return ltDraw();const n=PDF.name;await _d();
  /* a heavy page: tell once per file that the light view exists */
  if(PDF.on&&!PDF.lite&&PDF.name===n&&PDF.ltip!==n&&pdfVis().some(p=>p.base&&heavy(p))){PDF.ltip=n;toast('הדף כבד. אם הגלילה או הזום נתקעים, לחץ למטה על "תצוגה קלה"')}}}
{const _s=syncLayer;syncLayer=function(){_s();if(PDF.lite)ltShow()}}
const ltBtn=()=>{const b=$('#pdfLt');b.setAttribute('aria-pressed',!!PDF.lite)};
{const _b=buildPdfLayer;buildPdfLayer=function(){_b();ltBtn()}}
function pdfLite(v=!PDF.lite){if(!PDF.on)return;PDF.lite=v;PDF.gen++;if(PDF.job)PDF.job.cancel();for(const p of PDF.pages){if(!v)ltOff(p);if(p.det){p.det.c.remove();p.det=null}}ltBtn();clearTimeout(PDF.r);PDF.r=setTimeout(pdfDraw,30);if(!LV.ses){clearTimeout(PDF.h);PDF.h=setTimeout(pdfKeep,600)}toast(v?'תצוגה קלה: הדף הוא תמונה. בזום גדול הוא פחות חד, והקובץ לא משתנה':'חזרה לתצוגה המלאה')}
