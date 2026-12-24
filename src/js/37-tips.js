/* ---------- tooltips for icon-only buttons: name and shortcut key. The first one waits, the next ones open at once.
   They replace the browser's own title tooltip, which is slow and cannot show the key. ---------- */
{const TIPQ='#rail .rb2,header .hic,#panel .qb,#recent .rwb',WAIT=350,WARM=400;
 let tip=null,forB=null,timer=0,closedAt=-1e9;
 /* a title can be set again later (js/19-header.js), so it is moved on every hover */
 const text=b=>{if(b.title){b.dataset.tip=b.title;if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.title);b.removeAttribute('title')}return b.dataset.tip||''};
 const key=b=>{const t=b.dataset.tl||b.dataset.t,r=t&&TOOLS.find(x=>x&&x[0]===t);return r&&r[2]||''};
 const hide=()=>{clearTimeout(timer);forB=null;if(tip){tip.remove();tip=null;closedAt=performance.now()}};
 const show=(b,now)=>{if(!b.isConnected)return;const k=key(b),r=b.getBoundingClientRect(),right=!!b.closest('#rail');
  tip=document.createElement('div');tip.id='tip';tip.className=now?'now':'';tip.dataset.side=right?'right':'bottom';tip.setAttribute('aria-hidden','true');
  tip.innerHTML=`<span dir="auto">${esc(b.dataset.tip)}</span>${k?`<kbd>${esc(k)}</kbd>`:''}`;document.body.append(tip);
  const w=tip.offsetWidth,h=tip.offsetHeight,x=right?r.right+8:r.left+(r.width-w)/2,y=right?r.top+(r.height-h)/2:r.bottom+6;
  tip.style.left=Math.max(6,Math.min(innerWidth-w-6,x))+'px';tip.style.top=Math.max(6,Math.min(innerHeight-h-6,y))+'px'};
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const b=e.target.closest(TIPQ);if(b===forB)return;
  const warm=!!tip||performance.now()-closedAt<WARM;hide();if(!b||!text(b))return;forB=b;
  if(warm)show(b,true);else timer=setTimeout(()=>show(b,false),WAIT)});
 document.addEventListener('pointerdown',()=>{const b=forB;hide();closedAt=-1e9;forB=b},true);
 document.addEventListener('keydown',hide,true);document.addEventListener('scroll',hide,true);
 document.documentElement.addEventListener('pointerleave',hide)}
