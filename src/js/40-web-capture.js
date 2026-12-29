/* ---------- website only: choose a part of a screen capture, and paste a new Win+Shift+S picture by itself ---------- */
document.body.insertAdjacentHTML('beforeend',`<dialog id="rgDlg" aria-label="${esc(tr('בחירת אזור מהצילום'))}"><div class="rgt"><b>${esc(tr('גרור מלבן סביב האזור הרצוי'))}</b><button data-rg="all">${esc(tr('כל התמונה'))}</button><button data-rg="x">${esc(tr('ביטול'))}</button></div><div class="rgw"><canvas></canvas><i hidden></i></div></dialog>`);
/* shows the capture over the whole window; resolves to the chosen piece (canvas) or null */
function pickRegion(src,at0={}){return new Promise(res=>{const d=$('#rgDlg'),cv=d.querySelector('canvas'),bx=d.querySelector('i');let a=null,done=false;cv.width=src.width;cv.height=src.height;cv.getContext('2d').drawImage(src,0,0);bx.hidden=true;
 const end=v=>{if(done)return;done=true;cv.onpointerdown=cv.onpointermove=cv.onpointerup=d.onclick=d.onclose=null;if(d.open)d.close();cv.width=cv.height=1;res(v)},
  at=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(r.width,e.clientX-r.left)),Math.max(0,Math.min(r.height,e.clientY-r.top)),r]},
  box=e=>{const p=at(e);return[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.abs(p[0]-a[0]),Math.abs(p[1]-a[1]),p[2]]};
 cv.onpointerdown=e=>{if(e.button)return;e.preventDefault();cv.setPointerCapture(e.pointerId);a=at(e)};
 cv.onpointermove=e=>{if(!a)return;const b=box(e),w=cv.parentElement.getBoundingClientRect();bx.hidden=false;bx.style.cssText=`left:${b[4].left-w.left+b[0]}px;top:${b[4].top-w.top+b[1]}px;width:${b[2]}px;height:${b[3]}px`};
 cv.onpointerup=e=>{if(!a)return;const b=box(e),k=src.width/b[4].width;a=null;bx.hidden=true;if(b[2]<6||b[3]<6)return;const c=document.createElement('canvas');c.width=Math.max(1,Math.round(b[2]*k));c.height=Math.max(1,Math.round(b[3]*k));at0.x=Math.round(b[0]*k);at0.y=Math.round(b[1]*k);c.getContext('2d').drawImage(src,Math.round(b[0]*k),Math.round(b[1]*k),c.width,c.height,0,0,c.width,c.height);end(c)};
 d.onclick=e=>{const b=e.target.closest('[data-rg]');if(b)end(b.dataset.rg==='all'?src:null)};d.onclose=()=>end(null);d.showModal()})}

/* ----- automatic paste. Runs only in browsers that ask once for clipboard permission (Chrome, Edge) -----
   A picture is pasted once: its fingerprint is remembered. What was already in the clipboard when the page opened,
   and what SnapDraft itself copied, is never pasted. */
const AP={seen:null,busy:false,away:false};
const apOn=()=>!DSK&&PREF.ap!==false&&!!navigator.permissions&&!!(navigator.clipboard&&navigator.clipboard.read);
const apState=async()=>{try{return(await navigator.permissions.query({name:'clipboard-read'})).state}catch(e){return'denied'}};
async function clipPic(){const it=(await navigator.clipboard.read())[0];if(!it||!it.types.includes('image/png')||it.types.some(t=>t==='text/plain'||t==='text/html'))return null;const b=await it.getType('image/png'),u=new Uint8Array(await b.arrayBuffer());let h=2166136261;const st=Math.max(1,Math.floor(u.length/60000));for(let i=0;i<u.length;i+=st)h=Math.imul(h^u[i],16777619);return{b,k:u.length+':'+(h>>>0)}}
/* remember what is in the clipboard now, without pasting it */
async function clipSeen(){if(!apOn()||await apState()!=='granted')return;try{const p=await clipPic();if(p)AP.seen=p.k}catch(e){}}
async function autoPaste(){if(!apOn()||AP.busy||PDF.on||document.querySelector('dialog[open]')||typing(document.activeElement)||pts.length)return;AP.busy=true;try{const st=await apState();if(st==='denied')return;
  if(st==='prompt'){if(localStorage.getItem('sd.apAsk'))return;localStorage.setItem('sd.apAsk','1');toast('אשר לדפדפן גישה ללוח, כדי שצילומים חדשים יודבקו לבד')}
  const p=await clipPic();if(p&&p.k!==AP.seen){AP.seen=p.k;const u=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(p.b)});await addImage(u);setTool('select');toast('הצילום החדש הודבק לבד. Ctrl+Z מבטל')}}catch(e){}finally{AP.busy=false}}
if(!DSK){addEventListener('blur',()=>{AP.away=true});addEventListener('focus',()=>{if(AP.away){AP.away=false;setTimeout(autoPaste,120)}});clipSeen();
 $('#pUi').closest('.f').insertAdjacentHTML('afterend',`<label class="chk" id="pApL"><input type="checkbox" id="pAp"> ${esc(tr('הדבקה אוטומטית של צילום חדש (Win+Shift+S) בחזרה ללשונית'))}</label>`);
 $('#mPref').addEventListener('click',()=>{$('#pAp').checked=PREF.ap!==false});
 $('#pSave').addEventListener('click',()=>{PREF.ap=$('#pAp').checked;if(PREF.ap)try{localStorage.removeItem('sd.apAsk')}catch(e){}try{localStorage.setItem('sd.prefs',JSON.stringify(PREF))}catch(e){}},true)}
