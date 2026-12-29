/* ---------- website only: scrolling capture. The browser cannot scroll another window, so the user shares a window,
   marks the part that moves, and scrolls it by hand; the frames are joined here. The joining runs in a worker,
   which keeps full speed while SnapDraft is behind the other window. Nothing is sent anywhere ---------- */
const WSJ=`
let w,h,S,maxR,ck,rows,A,As,offA,have,R,busy=false,done=false;
const sig=b=>{const st=w/S,o=new Float32Array(h*S);for(let y=0;y<h;y++){const r=y*w*4;for(let i=0;i<S;i++){const p=r+Math.floor(i*st+st/2)*4;o[y*S+i]=(b[p]+b[p+1]+b[p+2])/3}}return o};
const rd=(a,ra,b,rb)=>{let s=0;for(let i=0;i<S;i++)s+=Math.abs(a[ra*S+i]-b[rb*S+i]);return s/S};
const rv=(a,r)=>{let m=0,v=0;for(let i=0;i<S;i++)m+=a[r*S+i];m/=S;for(let i=0;i<S;i++)v+=Math.abs(a[r*S+i]-m);return v/S};
const push=(b,f,t)=>{const n=Math.min(t-f,maxR-rows);if(n<=0)return;ck.push(b.slice(f*w*4,(f+n)*w*4));rows+=n};
const height=()=>rows+(A?h-Math.max(0,have-offA):0);
function add(b){const s=sig(b);if(!A){A=b;As=s;return 0}
 const lim=Math.floor(h/3);let st=0;while(st<lim&&rd(As,st,s,st)<1)st++;
 if(st>=lim){let same=true;for(let r=lim;r<h;r+=3)if(rd(As,r,s,r)>=1){same=false;break}if(same)return 0}
 let sb=0;while(sb<lim&&rd(As,h-1-sb,s,h-1-sb)<1)sb++;
 const top=st,bot=h-sb,H=bot-top,ov=Math.max(12,Math.floor(H*.08)),c0=[];for(let r=top;r<bot;r++){const v=rv(s,r);if(v>2)c0.push([v,r])}
 c0.sort((a,b)=>b[0]-a[0]);const pk=c0.slice(0,400).map(c=>c[1]).sort((a,b)=>a-b);let best=null,bc=1e9;
 const cost=(dy,lo,hi)=>{let c=0,n=0;for(const r of pk){if(r+dy<lo||r+dy>=hi)continue;c+=rd(s,r,As,r+dy);if(++n>=70)break;if(n>8&&c/n>bc*1.5+4)break}return n<4?1e9:c/n};
 for(let dy=1;dy<=H-ov;dy++){const c=cost(dy,top,bot);if(c<bc){bc=c;best=dy}}
 /* scrolled back up: nothing new, keep the last good frame */
 if(best==null||bc>10){let ub=1e9;bc=1e9;for(let dy=1;dy<=H-ov;dy+=1){const c=cost(-dy,top,bot);if(c<ub){ub=c;bc=Math.min(bc,c)}}return ub<=10?0:null}
 push(A,Math.max(0,have-offA),bot);have=Math.max(have,offA+bot);offA+=best;A=b;As=s;return best}
let cv,g;
function frame(src,sw,sh){if(done||sw!==R.sw||sh!==R.sh)return sw!==R.sw||sh!==R.sh?'size':0;g.drawImage(src,R.x,R.y,w,h,0,0,w,h);return add(new Uint8Array(g.getImageData(0,0,w,h).data.buffer))}
const tell=r=>postMessage({t:'st',lost:r===null,size:r==='size',h:height(),full:height()>=maxR});
onmessage=async e=>{const m=e.data;
 if(m.t==='go'){R=m.r;w=R.w;h=R.h;S=Math.min(160,w);maxR=m.max;ck=[];rows=0;A=As=null;offA=have=0;cv=new OffscreenCanvas(w,h);g=cv.getContext('2d',{willReadFrequently:true});frame(m.b,m.b.width,m.b.height);m.b.close();tell(0);
  if(m.s){const rd_=m.s.getReader();try{while(!done){const{value:f,done:d}=await rd_.read();if(d)break;let r=0;try{r=frame(f,f.displayWidth,f.displayHeight)}finally{f.close()}if(r!==0)tell(r)}}catch(_){}try{rd_.cancel()}catch(_){}}}
 else if(m.t==='f'){const r=frame(m.b,m.b.width,m.b.height);m.b.close();postMessage({t:'next'});if(r!==0)tell(r)}
 else if(m.t==='end'){done=true;if(!A)return postMessage({t:'res'});push(A,Math.max(0,have-offA),h);const o=new OffscreenCanvas(w,rows),c=o.getContext('2d');let y=0;for(const k of ck){const n=k.length/4/w;c.putImageData(new ImageData(new Uint8ClampedArray(k.buffer,k.byteOffset,k.length),w,n),0,y);y+=n}ck=[];A=null;const b=await o.convertToBlob({type:'image/png'});postMessage({t:'res',b,h:rows})}};
`;
document.body.insertAdjacentHTML('beforeend',`<dialog id="wsDlg" aria-label="${esc(tr('צילום גלילה'))}"><h3>${esc(tr('צילום גלילה'))}</h3><ol><li>${esc(tr('לחץ "התחל", ובחר את החלון או את הלשונית שרוצים לצלם.'))}</li><li>${esc(tr('סמן בתמונה את החלק שזז בגלילה, בלי תפריטים ופס הגלילה.'))}</li><li>${esc(tr('עבור לחלון וגלול למטה לאט, עד הסוף.'))}</li><li>${esc(tr('חזור לכאן ולחץ "סיום". התמונות מתחברות לתמונה אחת ארוכה.'))}</li></ol><p class="note">${esc(tr('הדפדפן לא יכול לגלול חלון אחר לבד, ולכן גוללים ידנית. הצילום נשאר במחשב שלך.'))}</p><div class="acts"><button class="pri" data-ws="go">${esc(tr('התחל'))}</button><button data-ws="x">${esc(tr('ביטול'))}</button></div></dialog>
<div id="wsBar" role="status" hidden><b></b><span></span><button data-ws="end">${esc(tr('סיום'))}</button><button data-ws="stop">${esc(tr('ביטול'))}</button></div>`);
let WS=null;
function wsMsg(s,bad){const b=$('#wsBar');b.classList.toggle('bad',!!bad);b.querySelector('b').textContent=tr(s);b.querySelector('span').textContent=WS&&WS.h?`${WS.h} px`:''}
function wsOff(){const s=WS;WS=null;$('#wsBar').hidden=true;if(!s)return;clearInterval(s.iv);s.st.getTracks().forEach(t=>t.stop());if(s.w)s.w.terminate()}
function wsEnd(){if(!WS||WS.ending)return;if(!WS.w)return wsOff();WS.ending=true;clearInterval(WS.iv);wsMsg('מחבר את התמונות…');WS.w.postMessage({t:'end'})}
async function webScroll(){const md=navigator.mediaDevices;if(WS)return;let st;const cc=window.CaptureController?new CaptureController():null;
 try{st=await md.getDisplayMedia({...(cc?{controller:cc}:{}),video:{displaySurface:'window',frameRate:{max:20}},audio:false,monitorTypeSurfaces:'exclude',selfBrowserSurface:'exclude'})}catch(_){return}
 if(cc)for(const b of['focus-capturing-application','no-focus-change'])try{cc.setFocusBehavior(b);break}catch(_){}
 const tk=st.getVideoTracks()[0],me=WS={st,h:0};
 try{if((tk.getSettings().displaySurface||'')==='monitor'){wsOff();return toast('לצילום גלילה בחר חלון או לשונית, לא את כל המסך')}
  const v=document.createElement('video');v.muted=true;v.srcObject=st;await v.play();await new Promise(r=>setTimeout(r,300));
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);const bx={};const p=await pickRegion(c,bx);if(!p||WS!==me)return wsOff();
  const r={x:bx.x||0,y:bx.y||0,w:p.width,h:p.height,sw:c.width,sh:c.height};if(r.w<40||r.h<60){wsOff();return toast('סמן אזור גדול יותר')}
  const w=me.w=new Worker(jsUrl(new Blob([WSJ])));
  w.onmessage=async e=>{const m=e.data;if(WS!==me)return;if(m.t==='next'){me.wait=false;return}
   if(m.t==='st'){me.h=m.h;if(m.full){wsMsg('הגענו לאורך המקסימלי. לחץ "סיום"');return}if(!me.ending)wsMsg(m.size?'גודל החלון השתנה. החזר אותו לגודל הקודם':m.lost?'הגלילה מהירה מדי. גלול קצת חזרה למעלה והמשך לאט':'מצלם: עבור לחלון וגלול לאט למטה',m.size||m.lost);return}
   if(m.t==='res'){wsOff();if(!m.b)return toast('הצילום נכשל. נסה שוב');const u=await new Promise(q=>{const f=new FileReader();f.onload=()=>q(f.result);f.readAsDataURL(m.b)});await addImage(u);setTool('select');toast('צילום הגלילה נוסף לשרטוט')}};
  w.onerror=()=>{if(WS===me){wsOff();toast('הצילום נכשל. נסה שוב')}};
  const b=await createImageBitmap(c),go={t:'go',r,b,max:Math.min(30000,Math.floor(5e7/r.w))};
  if(window.MediaStreamTrackProcessor){go.s=new MediaStreamTrackProcessor({track:tk}).readable;w.postMessage(go,[b,go.s])}
  else{w.postMessage(go,[b]);me.iv=setInterval(async()=>{if(me.wait||v.readyState<2)return;me.wait=true;try{const f=await createImageBitmap(v);w.postMessage({t:'f',b:f},[f])}catch(_){me.wait=false}},150)}
  me.v=v;tk.onended=wsEnd;$('#wsBar').hidden=false;wsMsg('מצלם: עבור לחלון וגלול לאט למטה')}catch(_){if(WS===me)wsOff();toast('הצילום נכשל. נסה שוב')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ws]');if(!b)return;const k=b.dataset.ws;if(k==='x')$('#wsDlg').close();else if(k==='go'){$('#wsDlg').close();webScroll()}else if(k==='end')wsEnd();else if(k==='stop')wsOff()});
function scrollDlg(){if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia)return toast(RT('צילום מסך לא נתמך בדפדפן הזה. השתמש ב-Win+Shift+S ואז Ctrl+V'));if(PDF.on)return toast('צילום גלילה עובד במצב שרטוט');if(!WS)$('#wsDlg').showModal()}
