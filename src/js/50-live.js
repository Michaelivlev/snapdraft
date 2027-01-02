/* ---------- live session on a PDF: several people mark up the same file and see each other's work at once.
   Server: Supabase (supabase/migrations, supabase/functions/join). Who may read or write is decided there, not here.
   LV.srv holds what the server has: id -> {c: canonical text, a: author, n: comment number, v: version, d: deleted}.
   After every change flush() sends the difference between doc.objs and LV.srv; changes of others arrive in lvRow().
   The library is loaded only when somebody opens the session window ---------- */
const LV_URL='https://dhpoqzhakcpkjxlyoozq.supabase.co',LV_KEY='sb_publishable_IRbqokzb_dlcUgWjVWmIkw_5YzQSe4N',LV_SITE='https://snapdraft-app.netlify.app/';
const LV={c:null,me:null,ses:null,srv:new Map(),rem:new Set(),names:{},on:[],acc:null,max:0,st:'ok',h:0,cq:{},busy:false,again:false,try:0,left:0};
let lvLibP=null;
function lvClient(){return lvLibP||(lvLibP=(async()=>{const el=$('#liveLibs');let b=el&&el.textContent;
 if(!b){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='live-libs.js';s.onload=res;s.onerror=()=>rej(new Error('live-libs.js'));document.head.append(s)});b=window.SDLIVELIB}
 const u=jsUrl(await unpack(b));await new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=rej;document.head.append(s)});
 LV.c=window.supabase.createClient(LV_URL,LV_KEY,{auth:{storageKey:'sd.live',detectSessionInUrl:false}});return LV.c})().catch(e=>{lvLibP=null;throw e}))}
const lvCan=()=>LV.acc==='admin'||LV.acc==='edit',lvMine=id=>{const s=LV.srv.get(id);return !s||s.a===LV.me.id||LV.acc==='admin'};
/* ----- what may enter the page from the server: known kinds, plain numbers and short plain words. Only the text fields hold free text ----- */
const LVT={line:2,arrow:2,rect:2,circle:2,arc:3,pen:2,pline:2,area:3,text:1,dim:3,adim:3,rad:2,dia:2,ang:3,lvl:1,rl:1,note:1,call:2,img:2,weld:2},LVF=['s','tx','v','mk','pre','au','sx','cp','wT'];
function lvClean(d,id){const n=Object.hasOwn(LVT,d&&d.t)?LVT[d.t]:0;if(!n||!Array.isArray(d.p)||d.p.length<n||d.p.length>50000)return null;const o={id,t:d.t};
 const nums=a=>Array.isArray(a)&&a.length<=50000&&a.every(x=>typeof x==='number'?Number.isFinite(x):nums(x));
 for(const k of Object.keys(d)){const v=d[k];if(k==='id'||k==='t'||k==='_img'||!/^[a-z]\w{0,11}$/i.test(k))continue;
  if(typeof v==='number'?Number.isFinite(v):typeof v==='boolean'||v===null||nums(v))o[k]=v;else if(typeof v==='string'&&(LVF.includes(k)?v.length<=20000:/^[#\w. -]{0,40}$/.test(v)))o[k]=v}
 try{cleanObj(o);if(o.t==='rl'&&!o.lab)return null;if(o.t==='img'&&(typeof o.a!=='string'||o.a in {}))return null;R(o);bbox(o);return o}catch(e){return null}}
const lvCanon=v=>Array.isArray(v)?'['+v.map(lvCanon).join()+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+lvCanon(v[k])).join()+'}':JSON.stringify(Object.is(v,-0)?0:v);
/* the value of a level mark that follows a reference (js/39-levels.js) is computed on every screen, so by itself it is not a change */
function lvSame(o,c){if(c===null||c===undefined)return false;if(lvCanon(o)===c)return true;if(o.t!=='lvl'||o.dz||o.mv||!lvZero(o))return false;const s=JSON.parse(c);return s.t==='lvl'&&lvCanon({...s,v:0})===lvCanon({...o,v:0})}
/* a comment gets its number and its writer's name from the server's record */
function lvStamp(o,seq,a){if(o.t==='note'){o.mk=String(seq||'');o.au=LV.names[a]||'';o.tm=+o.tm||0}return o}
/* ----- changes that come in ----- */
function lvPut(o){const l=byId(o.id);if(l){for(const k of Object.keys(l))delete l[k];Object.assign(l,o)}else o.t==='img'?doc.objs.unshift(o):doc.objs.push(o)}
/* one row of the server -> the sheet. A markup I am changing right now stays as I have it, and is sent after */
function lvRow(r){const old=LV.srv.get(r.id);LV.max=Math.max(LV.max,+r.rev||0);if(old&&old.v>=r.rev)return false;
 const loc=byId(r.id),lc=loc?lvCanon(loc):null,mineNow=loc?!(old&&!old.d&&lvSame(loc,old.c)):!!(old&&!old.d);let o=null;
 if(!r.deleted){o=lvClean(r.data,r.id);if(!o)return false;if(o.t==='img'&&typeof o.a==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.data._img||'')&&doc.assets[o.a]!==r.data._img){doc.assets[o.a]=r.data._img;mkBlob(o.a)}lvStamp(o,r.seq,r.author)}
 const c=o?lvCanon(o):null;LV.srv.set(r.id,{c,a:r.author,n:r.seq,v:r.rev,d:!!r.deleted});
 if(c===lc||(loc&&o&&!mineNow&&lvSame(loc,c))||(mineNow&&(old||loc)))return false;
 LV.rem.add(r.id);if(o)lvPut(o);else{doc.objs=doc.objs.filter(x=>x.id!==r.id);sel.delete(r.id);if(ptEd===r.id)ptEd=null}
 if(o&&o.t==='note'&&!old&&r.author!==LV.me.id&&LV.ready)toast(`${o.au||tr('משתתף')} · ${tr('הערה')} ${o.mk}`);
 return true}
function lvRows(l){let ch=false;for(const r of l)ch=lvRow(r)||ch;if(!ch)return;if(!drag)last=JSON.stringify(doc.objs);else{const a=JSON.parse(last),by=new Map(a.map(o=>[o.id,o]));for(const r of l){const s=LV.srv.get(r.id);if(!LV.rem.has(r.id))continue;if(s.d)by.delete(r.id);else by.set(r.id,JSON.parse(s.c))}last=JSON.stringify([...by.values()])}
 renderObjs();lvPanel();rbTotal()}
/* the side card is rebuilt only when nobody is typing in it */
function lvPanel(){if(!panelEl.contains(document.activeElement)||document.activeElement.tagName==='BUTTON')panel()}
/* undo and redo go back only over my own steps: everything that others changed keeps its present state */
function lvMerge(){const by=new Map(doc.objs.map(o=>[o.id,o]));for(const id of LV.rem){const s=LV.srv.get(id);if(!s)continue;if(s.d)by.delete(id);else by.set(id,JSON.parse(s.c))}doc.objs=[...by.values()];last=JSON.stringify(doc.objs)}
{const wrapU=f=>()=>{if(!LV.ses)return f();LV.hold=true;try{f();if(!pts.length)lvMerge()}finally{LV.hold=false}changed()};undo=wrapU(undo);redo=wrapU(redo);
 $('#bUndo').onclick=()=>undo();$('#bRedo').onclick=()=>redo();
 const _s=save;save=function(){_s();if(LV.ses&&!LV.hold)lvSoon()};
 const _c=pdfCal;pdfCal=function(i,v){if(LV.ses&&!lvCan()){doc.set.cal=PDF.pages[PDF.act].cal||1;return toast('יש לך הרשאת צפייה בלבד')}_c(i,v);if(LV.ses)lvCals(PDF.all?PDF.pages.map((_,k)=>k):[i])};
 const _t=setTool;setTool=function(t){if(LV.ses&&!lvCan()&&!['select','pan'].includes(t)){toast('יש לך הרשאת צפייה בלבד');t='select'}_t(t)};
 const _p=panel;panel=function(){_p();if(!LV.ses||sel.size!==1)return;const o=byId([...sel][0]),s=o&&LV.srv.get(o.id);if(!s)return;
  (panelEl.querySelector('.qp')||panelEl).insertAdjacentHTML('beforeend',`<p class="note"><span>${esc(tr('נוסף על ידי'))}</span> <b data-nt>${esc(LV.names[s.a]||'')}</b>${lvMine(o.id)?'':'. '+esc(tr('רק מי שהוסיף את הסימון או המנהל יכולים לשנות אותו.'))}</p>`)}}
/* ----- changes that go out ----- */
function lvSoon(ms=150){clearTimeout(LV.h);LV.h=setTimeout(lvFlush,ms);lvBar()}
/* a picture is sent inside its markup, so it is made small enough for one message */
async function lvPic(k){const s=doc.assets[k];if(!s)return'';if(s.length<650000&&/^data:image\/(png|jpeg|webp);/.test(s))return s;const im=await loadImg(s);for(let m=2000,q=.85;m>200;m*=.75,q=.75){const f=Math.min(1,m/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*f;c.height=im.naturalHeight*f;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q);if(u.length<650000)return u}return''}
function lvDiff(){const out=[],seen=new Set();for(const o of doc.objs){seen.add(o.id);const s=LV.srv.get(o.id),c=lvCanon(o);if(!s||s.d||!lvSame(o,s.c))out.push([o.id,o,c])}for(const[id,s]of LV.srv)if(!s.d&&!seen.has(id))out.push([id,null,null]);return out}
async function lvFlush(){clearTimeout(LV.h);LV.h=0;if(!LV.ses)return;if(LV.busy){LV.again=true;return LV.busy}if(drag)return lvSoon(200);
 const run=async()=>{const ses=LV.ses,d=lvDiff();let back=0,rows=[];
  for(const[id,o]of d){if(lvCan()&&lvMine(id)){rows.push([id,o]);continue}const s=LV.srv.get(id);back++;if(!s||s.d){doc.objs=doc.objs.filter(x=>x.id!==id);sel.delete(id)}else lvPut(JSON.parse(s.c))}
  if(back){last=JSON.stringify(doc.objs);renderObjs();lvPanel();toast(lvCan()?'רק מי שהוסיף את הסימון או המנהל יכולים לשנות אותו.':'יש לך הרשאת צפייה בלבד')}
  while(rows.length){const pi=rows.findIndex(([,o])=>o&&o.t==='img'),part=rows.splice(0,pi<0?50:Math.max(1,Math.min(pi,50))),send=[],sent=new Map();
   for(const[id,o]of part){let x={};if(o){x=JSON.parse(JSON.stringify(o));if(o.t==='img'){const pic=await lvPic(o.a);if(!pic)continue;x._img=pic}else if(!lvClean(x,id)){/* only markups are shared: say it once for each pasted object */if(!(LV.no||=new Set()).has(id)){LV.no.add(id);toast('הפריט הזה לא נשלח לאחרים. ב-Session משותפים רק סימונים, לא ברגים, ברזל ופרופילים')}continue}}sent.set(id,[o?lvCanon(o):null,x]);send.push({session_id:ses.id,id,data:x,deleted:!o})}
   if(!send.length)continue;
   const r=await LV.c.from('marks').upsert(send,{onConflict:'session_id,id'}).select('id,rev,seq,author,deleted');if(LV.ses!==ses)return;
   if(r.error){if(/^(42|22|23|P0|PGRST)/.test(r.error.code||'')){console.warn(r.error);await lvCheck();if(LV.ses===ses)await lvReset();return}throw r.error}
   for(const w of r.data){const[c,x]=sent.get(w.id),old=LV.srv.get(w.id);LV.rem.delete(w.id);LV.max=Math.max(LV.max,w.rev);if(old&&old.v>=w.rev)continue;let n=null;if(c){n=lvStamp(JSON.parse(c),w.seq,w.author);const l=byId(w.id);if(l&&lvCanon(l)===c&&lvCanon(n)!==c){lvPut(n);last=JSON.stringify(doc.objs);renderObjs();lvPanel()}}LV.srv.set(w.id,{c:n&&lvCanon(n),a:w.author,n:w.seq,v:w.rev,d:w.deleted})}}
  for(const k of Object.keys(LV.cq)){const v=LV.cq[k],r=await LV.c.from('page_cals').upsert({session_id:ses.id,page:+k,cal:v});if(r.error)throw r.error;if(LV.cq[k]===v)delete LV.cq[k]}
  LV.try=0};
 LV.busy=run().then(()=>{lvSt('ok')},e=>{console.warn(e);LV.try++;lvSt('off');if(LV.ses)LV.h=setTimeout(lvFlush,Math.min(15000,1500*LV.try))});
 lvBar();await LV.busy;LV.busy=false;lvBar();if(LV.again){LV.again=false;if(!LV.try)return lvFlush()}}
const lvPend=()=>LV.ses?lvDiff().length+Object.keys(LV.cq).length:0;
function lvCals(l){for(const i of l)LV.cq[i]=PDF.pages[i].cal;lvSoon()}
function lvCalIn(r){const p=PDF.pages[r.page];if(!p||r.page in LV.cq)return;p.cal=+r.cal>0?+r.cal:null;if(r.page===PDF.act)doc.set.cal=p.cal||1;scaleTxt()}
/* ----- read from the server: everything at first, then only what is newer (also a safety net under the live channel) ----- */
async function lvPull(all){const ses=LV.ses,from=all?0:Math.max(0,LV.max-300),rows=[];for(let i=0;;i+=500){const r=await LV.c.from('marks').select('id,author,data,deleted,seq,rev').eq('session_id',ses.id).gt('rev',from).order('rev').range(i,i+499);if(r.error)throw r.error;rows.push(...r.data);if(r.data.length<500)break}
 const c=await LV.c.from('page_cals').select('page,cal').eq('session_id',ses.id);if(c.error)throw c.error;if(LV.ses!==ses)return;
 if(rows.some(r=>!(r.author in LV.names)))await lvNames();if(LV.ses!==ses)return;if(all)rows.sort((a,b)=>a.id<b.id?-1:1);lvRows(rows);c.data.forEach(lvCalIn)}
/* start again from the server's state, after it refused a change */
async function lvReset(){LV.srv.clear();LV.rem.clear();doc.objs=[];hist=[];fut=[];sel.clear();await lvPull(true);last=JSON.stringify(doc.objs);renderObjs();panel()}
async function lvNames(){const r=await LV.c.from('profiles').select('id,name');if(!r.error)for(const p of r.data)LV.names[p.id]=p.name}
async function lvCheck(){if(!LV.ses)return;const ses=LV.ses,r=await LV.c.rpc('my_access',{p_session:ses.id});if(r.error||LV.ses!==ses)return;if(!r.data){LV.acc=null;await lvDrop();toast('הגישה שלך ל-Session הופסקה');return}
 if(r.data!==LV.acc){LV.acc=r.data;if(!lvCan()&&!['select','pan'].includes(tool))setTool('select');toast(lvCan()?'יש לך עכשיו הרשאת עריכה':'יש לך הרשאת צפייה בלבד');panel()}lvBar()}
function lvJoinCh(){const ses=LV.ses,f={schema:'public',filter:'session_id=eq.'+ses.id},ch=LV.c.channel('live:'+ses.id,{config:{private:true,presence:{key:LV.me.id}}});LV.ch=ch;
 const mk=async p=>{if(LV.ses!==ses)return;let r=p.new;if(!r||!r.id)return;if(!r.data||!('rev'in r)||p.errors&&p.errors.length){const q=await LV.c.from('marks').select('id,author,data,deleted,seq,rev').eq('session_id',ses.id).eq('id',r.id).maybeSingle();r=q.data;if(!r||LV.ses!==ses)return}if(!(r.author in LV.names)){LV.names[r.author]='';await lvNames();if(LV.ses!==ses)return}lvRows([r])};
 ch.on('postgres_changes',{event:'INSERT',table:'marks',...f},mk).on('postgres_changes',{event:'UPDATE',table:'marks',...f},mk)
  .on('postgres_changes',{event:'INSERT',table:'page_cals',...f},p=>LV.ses===ses&&lvCalIn(p.new)).on('postgres_changes',{event:'UPDATE',table:'page_cals',...f},p=>LV.ses===ses&&lvCalIn(p.new))
  .on('broadcast',{event:'acc'},()=>lvCheck()).on('presence',{event:'sync'},()=>{if(LV.ses!==ses)return;LV.on=Object.keys(ch.presenceState());if(LV.on.some(u=>!(u in LV.names)))lvNames().then(lvBar);lvBar()})
  .on('system',{},()=>LV.ses===ses&&lvPull().catch(()=>{}))
  .subscribe(st=>{if(LV.ses!==ses)return;if(st==='SUBSCRIBED'){ch.track({});lvSt('ok');lvPull().then(()=>lvPend()&&lvFlush()).catch(()=>{})}else{LV.on=[];lvSt('off')}})}
/* ----- enter / leave ----- */
async function lvOpen(id,seed){await lvClient();const q=await LV.c.from('sessions').select('id,name,file_name,closed').eq('id',id).maybeSingle(),a=await LV.c.rpc('my_access',{p_session:id});if(q.error||a.error)throw q.error||a.error;if(!q.data||!a.data)throw new Error('noaccess');
 if(LV.ses&&LV.ses.id===id)return;if(!await lvLeave())return;const f=await LV.c.storage.from('pdfs').download(id+'/file.pdf');if(f.error)throw f.error;
 await tabStash();await showPdf(new Uint8Array(await f.data.arrayBuffer()),q.data.file_name,null,true);tabI=-1;drawTabs();if(!PDF.on||PDF.key)throw new Error('pdf');
 Object.assign(LV,{ses:q.data,acc:a.data,max:0,rem:new Set(),on:[],cq:{},again:false,try:0,ready:false});LV.srv.clear();document.body.classList.add('live');lvBar();
 try{await lvNames();await lvPull(true)}catch(e){await lvDrop();throw e}
 if(seed){Object.assign(doc.assets,seed.assets);for(const k in seed.assets)mkBlob(k);doc.objs.push(...seed.objs);seed.cals.forEach((c,i)=>{if(c){PDF.pages[i].cal=c;LV.cq[i]=c}});doc.set.cal=PDF.pages[0].cal||1;scaleTxt()}
 last=JSON.stringify(doc.objs);hist=[];fut=[];LV.ready=true;setTool('select');renderObjs();panel();lvJoinCh();if(seed)lvSoon(0);
 clearInterval(LV.iv);LV.iv=setInterval(()=>{lvCheck().then(()=>LV.ses&&lvPull()).catch(()=>lvSt('off'))},30000);toast(tr('מחובר ל-Session')+': '+q.data.name)}
/* close the session but leave the PDF window to the caller; false = something was not sent yet and the user should know */
/* send what waits; false = told the user that something is still unsent. The session stays open */
async function lvAsk(){if(LV.ses&&lvPend()){await Promise.race([lvFlush(),new Promise(r=>setTimeout(r,4000))]);const n=lvPend();if(n&&Date.now()-LV.left>12000){LV.left=Date.now();toast(tr('אין חיבור לשרת. סימונים שעוד לא נשלחו')+`: ${n}. `+tr('יציאה נוספת תמחק אותם'));return false}}return true}
async function lvLeave(){if(!LV.ses)return true;if(!await lvAsk())return false;
 const ch=LV.ch;clearInterval(LV.iv);clearTimeout(LV.h);LV.ses=LV.ch=null;LV.on=[];LV.srv.clear();document.body.classList.remove('live');if(ch)LV.c.removeChannel(ch);return true}
async function lvDrop(){LV.left=Date.now();await lvLeave();await pdfExit()}
addEventListener('beforeunload',e=>{if(lvPend()){lvFlush();e.preventDefault()}});
addEventListener('online',()=>LV.ses&&lvFlush().then(()=>lvPull()).catch(()=>{}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&LV.ses)lvCheck().then(()=>LV.ses&&lvPull()).catch(()=>{})});
/* ----- the strip on top of the sheet ----- */
wrap.insertAdjacentHTML('beforeend','<button id="lvBar" data-nt></button>');$('#lvBar').onclick=()=>lvDlg('ses');
const lvCol=u=>`hsl(${[...u].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7)} 55% 38%)`,lvIni=n=>esc((n||'?').trim().split(/\s+/).map(w=>[...w][0]).slice(0,2).join(''));
function lvSt(s){LV.st=s;lvBar()}
function lvBar(){const b=$('#lvBar');if(!LV.ses)return;const off=LV.st==='off',w=!off&&(!!LV.h||!!LV.busy);b.className=off?'off':w?'wait':'';
 const h=`<i></i><span class="nm">${esc(LV.ses.name)}</span><span class="lva">${LV.on.slice(0,6).map(u=>`<b style="background:${lvCol(u)}" title="${esc(LV.names[u]||'')}">${lvIni(LV.names[u])}</b>`).join('')}</span><span class="lvs">${esc(tr(off?'אין חיבור, מנסה שוב':LV.acc==='view'?'צפייה בלבד':w?'שולח…':'הכול נשלח'))}</span>`;if(b._h!==h){b._h=h;b.innerHTML=h}b.title=tr('משתתפים והזמנות')}
/* ----- the window: sign in, register from a link, list of sessions, people ----- */
document.body.insertAdjacentHTML('beforeend','<dialog id="lvDlg" aria-labelledby="lvT"><form id="lvF" novalidate></form></dialog>');
const lvD=$('#lvDlg'),lvF=$('#lvF');let lvV={};
const LVE={noaccess:'אין לך גישה ל-Session הזה. בקש גישה מהמנהל.',code:'הקישור לא תקף או שכבר השתמשו בו. בקש קישור חדש מהמנהל.',password:'הסיסמה חלשה מדי. בחר לפחות 8 תווים, ולא סיסמה נפוצה.',name:'כתוב את השם שלך.',invalid_credentials:'האימייל או הסיסמה לא נכונים.',email_not_confirmed:'האימייל או הסיסמה לא נכונים.','bad email':'כתובת האימייל לא תקינה.','live-libs.js':'רכיב ה-Session לא נטען. בדוק חיבור לאינטרנט ונסה שוב.',big:'הקובץ גדול מ-50MB, וזה הגבול של השרת.',email:'כתובת האימייל לא תקינה.',many:'נשלחו יותר מדי בקשות. נסה שוב מחר.',blocked:'הגישה שלך הופסקה. פנה למנהל.'};
const lvErr=e=>{const k=[e&&e.code,e&&e.message].find(x=>x&&Object.hasOwn(LVE,x));if(!k)console.warn(e);return LVE[k]||'השרת לא ענה. בדוק חיבור לאינטרנט ונסה שוב.'};
const lvFld=(n,l,t,x='')=>`<label class="fl"><span>${l}</span><input name="${n}" type="${t}" ${x}></label>`;
const LVNOTE='<p class="note">ה-PDF, ההערות, השם והאימייל נשמרים בשרת באירופה (Supabase), ורואים אותם רק המנהל ומי שקיבל ממנו גישה. האימייל גלוי למנהל בלבד.</p>';
const lvLink=(k,v)=>(/^https?:$/.test(location.protocol)?location.origin+location.pathname:LV_SITE)+`#${k}=${v}`;
const lvMailTo=(m,u)=>`mailto:${encodeURIComponent(m)}?subject=${encodeURIComponent('הזמנה ל-SnapDraft Session')}&body=${encodeURIComponent(`שלום,\n\nקיבלת גישה ל-Session משותף ב-SnapDraft. הקישור אישי, נא לא להעביר אותו:\n${u}\n`)}`;
const lvCopyBox=(t,u,m)=>`<div class="lvk"><p>${t}</p><div><input readonly value="${esc(u)}" aria-label="קישור"><button type="button" class="hb" data-l="copy">העתק קישור</button>${m?`<a class="hb" href="${esc(lvMailTo(m,u))}">שליחה במייל</a>`:''}</div></div>`;
async function lvCall(b){const r=await fetch(LV_URL+'/functions/v1/join',{method:'POST',headers:{'content-type':'application/json',apikey:LV_KEY},body:JSON.stringify(b)}),d=await r.json();if(!r.ok)throw new Error(d.error);return d}
async function lvWho(){await lvClient();const s=(await LV.c.auth.getSession()).data.session;if(!s){LV.me=null;ppTab();return null}if(!LV.me||LV.me.id!==s.user.id){const p=await LV.c.from('profiles').select('id,name,role,active').eq('id',s.user.id).maybeSingle();if(p.error)throw p.error;if(!p.data||!p.data.active){await LV.c.auth.signOut();throw new Error('blocked')}LV.me=p.data;ppTab()}return LV.me}
async function lvDlg(v,x={}){if(window.desktop){toast('Session משותף עובד כרגע רק בגרסת הדפדפן');return}lvV={...x,v:v||(LV.ses?'ses':'home')};if(!lvD.open)lvD.showModal();await lvShow()}
const lvHead=t=>`<h3 id="lvT">${t}</h3>`,lvX='<button type="button" class="hb" data-l="x">סגור</button>';
async function lvShow(){const V=lvV,er=V.er?`<p class="er" role="alert">${esc(V.er)}</p>`:'';V.er='';let h;
 try{
  if(V.v==='join'){if(!V.inv){lvF.innerHTML='<p class="note">טוען…</p>';V.inv=await lvCall({code:V.code,check:true})}const re=V.inv.kind==='reset';
   h=lvHead(re?'סיסמה חדשה':'הצטרפות ל-Session')+(V.inv.session?`<p>הוזמנת אל <b data-nt>${esc(V.inv.session)}</b></p>`:'')+lvFld('email','אימייל','email',`value="${esc(V.inv.email)}" readonly dir="ltr" autocomplete="username"`)+(re?'':lvFld('name','השם שלך, כפי שיופיע ליד ההערות','text','maxlength="60" autocomplete="name"'))+lvFld('pw','בחר סיסמה (לפחות 8 תווים)','password','dir="ltr" autocomplete="new-password"')+er+(re?'':LVNOTE)+`<div class="acts"><button class="hb pri" data-l="join">${re?'שמירה וכניסה':'הרשמה וכניסה'}</button>${lvX}</div>`}
  else if(V.v==='ask')h=lvHead('בקשת גישה')+(V.sent?`<p role="status">הבקשה נשלחה. אם המנהל יאשר, הוא ישלח לך קישור להרשמה.</p><div class="acts">${lvX}</div>`:lvFld('name','השם שלך','text','maxlength="60" autocomplete="name"')+lvFld('email','אימייל','email','dir="ltr" maxlength="200" autocomplete="email"')+lvFld('note','לאיזה פרויקט, ומאיזה משרד? (לא חובה)','text','maxlength="300"')+'<input name="site" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">'+er+`<p class="note">השם, האימייל והטקסט נשמרים בשרת עד שהמנהל מטפל בבקשה, ולא יותר מ-60 יום.</p><div class="acts"><button class="hb pri" data-l="ask">שליחת הבקשה</button><button type="button" class="hb" data-l="home">חזרה</button></div>`)
  else{if(!lvF.firstChild)lvF.innerHTML='<p class="note">טוען…</p>';const me=await lvWho();
   if(!me)h=lvHead('Session משותף על PDF')+`<p>כמה אנשים מסמנים את אותו PDF ורואים זה את ההערות של זה בזמן אמת. הכניסה רק למי שהמנהל הזמין.</p>`+lvFld('email','אימייל','email','dir="ltr" autocomplete="username"')+lvFld('pw','סיסמה','password','dir="ltr" autocomplete="current-password"')+er+`<div class="acts"><button class="hb pri" data-l="login">כניסה</button>${lvX}</div><h4>קיבלת קישור הזמנה?</h4><div class="lvad"><input name="link" type="text" dir="ltr" placeholder="הדבק כאן את הקישור" aria-label="קישור הזמנה"><button type="button" class="hb" data-l="link">המשך</button></div><p class="note">שכחת סיסמה? בקש מהמנהל קישור לסיסמה חדשה.</p><div class="acts"><button type="button" class="hb" data-l="toask">אין לך הזמנה? בקש גישה</button></div>`;
   else if(V.v==='ses'&&LV.ses)h=await lvSesView(me,er);else h=await lvHomeView(me,er)}
 }catch(e){h=lvHead('Session משותף על PDF')+`<p class="er" role="alert">${esc(lvErr(e))}</p><div class="acts">${V.v==='join'?'<button type="button" class="hb" data-l="home">לכניסה</button>':'<button type="button" class="hb" data-l="again">נסה שוב</button>'}${lvX}</div>`}
 if(lvV!==V)return;lvF.innerHTML=h;const f=lvF.querySelector('input:not([readonly])');if(f&&['join','home','ask'].includes(V.v)&&!LV.me)f.focus()}
async function lvHomeView(me,er){const r=await LV.c.from('sessions').select('id,name,file_name,closed,created_at').order('created_at',{ascending:false});if(r.error)throw r.error;const ad=me.role==='admin',cur=ad&&PDF.on&&!LV.ses;
 return lvHead('Session משותף על PDF')+`<p class="note"><span>מחובר בשם</span> <b data-nt>${esc(me.name)}</b></p>`+er+(ad?`<h4>Session חדש</h4><div class="lvad"><input name="sname" type="text" maxlength="120" aria-label="שם ה-Session" placeholder="שם, למשל: קונסטרוקציה קומה 2" value="${cur?esc(PDF.name.replace(/\.pdf$/i,'').slice(0,120)):''}">${cur?'<button class="hb pri" data-l="new">יצירה מה-PDF הפתוח</button>':'<button class="hb pri" data-l="newf">בחירת PDF ויצירה</button>'}</div><p class="note">הקובץ יעלה לשרת באירופה (עד 50MB). יראו אותו רק מי שתוסיף.${cur?' הסימונים שכבר עשית יעלו איתו.':''}</p>`:'')
  +`<h4>ה-Sessions שלי</h4>`+(r.data.length?`<div class="lvl">${r.data.map(s=>`<div class="lvr"><span class="tx"><b data-nt>${esc(s.name)}</b><small><bdi data-nt>${esc(s.file_name)}</bdi>${s.closed?' · <span>סגור לעריכה</span>':''}</small></span><button type="button" class="hb" data-l="open" data-id="${esc(s.id)}">${LV.ses&&LV.ses.id===s.id?'פתוח עכשיו':'כניסה'}</button></div>`).join('')}</div>`:`<p class="note">${ad?'עוד אין Session. צור אחד למעלה, ואז תוכל להזמין אליו אנשים.':'עוד לא קיבלת גישה לאף Session. פנה למנהל.'}</p>`)
  +`<div class="acts">${ad?'<button type="button" class="hb" data-l="people">כל האנשים</button>':''}<button type="button" class="hb" data-l="out">התנתקות</button>${lvX}</div>`}
async function lvSesView(me,er){const V=lvV,s=LV.ses,ad=me.role==='admin',m=await LV.c.from('members').select('user_id,can_edit').eq('session_id',s.id);if(m.error)throw m.error;await lvNames();let P=null;if(ad){const p=await LV.c.rpc('admin_people');if(p.error)throw p.error;P=p.data}
 const em=u=>{const p=P&&P.people.find(x=>x.id===u);return p?p.email:''},on=u=>LV.on.includes(u)?' · <span>מחובר עכשיו</span>':'';
 const boss=P?P.people.filter(p=>p.role==='admin'):[],inv=P?P.invites.filter(i=>i.session===s.id):[];
 return lvHead(`<span data-nt>${esc(s.name)}</span>`)+er+(ad?`<h4>מתן גישה</h4><div class="lvad"><input name="mail" type="email" dir="ltr" placeholder="name@company.com" aria-label="אימייל"><select name="edit" aria-label="הרשאה"><option value="1">הערות וסימונים</option><option value="">צפייה בלבד</option></select><button class="hb pri" data-l="add">הוספה</button></div>`+(V.link||''):'')
  +`<h4>משתתפים</h4><div class="lvl">${boss.map(p=>`<div class="lvr"><span class="tx"><b data-nt>${esc(p.name)}</b><small><span>מנהל</span>${on(p.id)}</small></span></div>`).join('')}${m.data.map(x=>`<div class="lvr"><span class="tx"><b data-nt>${esc(LV.names[x.user_id]||'')}</b><small><bdi data-nt>${esc(em(x.user_id))}</bdi>${ad?'':`<span>${x.can_edit?'הערות וסימונים':'צפייה בלבד'}</span>`}${on(x.user_id)}</small></span>${ad?`<select data-l="edit" data-id="${esc(x.user_id)}" aria-label="הרשאה"><option value="1"${x.can_edit?' selected':''}>הערות וסימונים</option><option value=""${x.can_edit?'':' selected'}>צפייה בלבד</option></select><button type="button" class="hb" data-l="rm" data-id="${esc(x.user_id)}">הסרה</button>`:''}</div>`).join('')}${inv.map(i=>`<div class="lvr"><span class="tx"><b dir="ltr" data-nt>${esc(i.email)}</b><small>הוזמן, עוד לא נרשם</small></span><button type="button" class="hb" data-l="relink" data-id="${esc(i.email)}" data-e="${i.edit?1:''}">קישור חדש</button><button type="button" class="hb" data-l="uninv" data-id="${esc(i.id)}">ביטול</button></div>`).join('')}</div>`
  +`<div class="acts"><button type="button" class="hb" data-l="leave">יציאה מה-Session</button><button type="button" class="hb" data-l="home">כל ה-Sessions</button>${lvX}</div>`
  +(ad?`<h4>ניהול</h4><div class="acts"><button type="button" class="hb" data-l="close">${s.closed?'פתיחה מחדש לעריכה':'סגירה לעריכה'}</button><button type="button" class="hb dng" data-l="del">${V.sure?'למחוק את הקובץ וכל ההערות לצמיתות? לחץ שוב':'מחיקת ה-Session'}</button></div>`:'')}
const lvHint=()=>{if(LV.ch)LV.ch.send({type:'broadcast',event:'acc',payload:{}})};
/* give access; the answer is a box with the link to send */
async function lvGive(ses,mail,edit){const m=mail.trim(),d=lvOk(await LV.c.rpc('admin_add',{p_session:ses,p_email:m,p_edit:edit}));lvHint();
 return d.status==='added'?lvCopyBox(`<b data-nt>${esc(d.name)}</b> <span>כבר רשום וקיבל גישה. אפשר לשלוח לו את הקישור:</span>`,lvLink('s',ses),m):lvCopyBox(`<span>שלח את הקישור רק אל</span> <b dir="ltr" data-nt>${esc(m)}</b>. <span>הוא תקף ל-14 יום ולהרשמה אחת.</span>`,lvLink('live',d.code),m)}
const lvOk=r=>{if(r.error)throw r.error;return r.data};
async function lvNew(bytes,name,seed){if(bytes.length>52428800)throw new Error('big');const id=crypto.randomUUID(),nm=(lvF.sname&&lvF.sname.value.trim()||name.replace(/\.pdf$/i,'')).slice(0,120);
 lvOk(await LV.c.from('sessions').insert({id,name:nm,file_name:name.slice(0,200)}));const u=await LV.c.storage.from('pdfs').upload(id+'/file.pdf',new Blob([bytes],{type:'application/pdf'}),{contentType:'application/pdf'});if(u.error){await LV.c.from('sessions').delete().eq('id',id);throw u.error}
 await lvOpen(id,seed);await lvDlg('ses')}
/* codes and links that people paste: a whole link or only its end */
const lvParse=s=>{const m=/#(live|s)=([A-Za-z0-9_-]{32,36})\s*$/.exec(s)||/^\s*()([A-Za-z0-9_-]{32})\s*$/.exec(s);return m?[m[1]||'live',m[2]]:null};
const LVA={x:()=>lvD.close(),home:()=>{lvV={v:'home'}},again:()=>{},people:()=>{lvD.close();ppOpen()},
 toask:()=>{lvV={v:'ask'}},ask:async()=>{const f=lvF.elements;await lvCall({ask:true,name:f.name.value,email:f.email.value,note:f.note.value,site:f.site.value});lvV.sent=1},
 login:async()=>{const r=await LV.c.auth.signInWithPassword({email:lvF.email.value.trim(),password:lvF.pw.value});if(r.error)throw r.error;LV.me=null;await lvWho();if(lvV.go){const g=lvV.go;lvV.go=null;await lvOpen(g);lvD.close()}},
 link:()=>{const p=lvParse(lvF.link.value);if(!p)throw new Error('code');if(p[0]==='s'){lvV.go=p[1];lvV.er='התחבר כדי להיכנס ל-Session'}else lvV={v:'join',code:p[1]}},
 join:async()=>{if(!await lvAsk())return;const pw=lvF.pw.value,code=lvV.code,d=await lvCall({code,name:(lvF.elements.name||{}).value,password:pw});LV.used=code;await lvClient();if(LV.ses)await lvDrop();const r=await LV.c.auth.signInWithPassword({email:d.email,password:pw});if(r.error)throw r.error;LV.me=null;await lvWho();lvV={v:'home'};if(d.session){await lvOpen(d.session);lvD.close()}},
 out:async()=>{if(LV.ses){if(!await lvLeave())return;await pdfExit()}await LV.c.auth.signOut();LV.me=null;ppTab();lvV={v:'home'}},
 open:async b=>{await lvOpen(b.dataset.id);lvD.close()},leave:async()=>{await pdfExit();if(!LV.ses)lvD.close()},
 new:async()=>{await lvNew(PDF.bytes,PDF.name,{objs:JSON.parse(JSON.stringify(doc.objs)),assets:{...doc.assets},cals:PDF.pages.map(p=>p.cal)})},
 newf:async()=>{const f=await new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='.pdf,application/pdf';i.onchange=()=>res(i.files[0]);i.oncancel=()=>res(null);i.click()});if(f)await lvNew(new Uint8Array(await f.arrayBuffer()),f.name)},
 add:async()=>{lvV.link=await lvGive(LV.ses.id,lvF.mail.value,!!lvF.edit.value)},relink:async b=>{lvV.link=await lvGive(LV.ses.id,b.dataset.id,!!b.dataset.e)},
 rm:async b=>{lvOk(await LV.c.from('members').delete().eq('session_id',LV.ses.id).eq('user_id',b.dataset.id));lvHint()},
 edit:async b=>{lvOk(await LV.c.from('members').update({can_edit:!!b.value}).eq('session_id',LV.ses.id).eq('user_id',b.dataset.id));lvHint()},
 uninv:async b=>{lvOk(await LV.c.rpc('admin_cancel_invite',{p_id:b.dataset.id}));lvV.link=''},
 close:async()=>{const v=!LV.ses.closed;lvOk(await LV.c.from('sessions').update({closed:v}).eq('id',LV.ses.id));LV.ses.closed=v;await lvCheck();lvHint()},
 del:async()=>{if(!lvV.sure){lvV.sure=1;return}const id=LV.ses.id;await LV.c.storage.from('pdfs').remove([id+'/file.pdf']);lvOk(await LV.c.from('sessions').delete().eq('id',id));lvHint();await lvDrop();lvV={v:'home'};toast('ה-Session נמחק')},
 copy:async b=>{const i=b.previousElementSibling;i.select();try{await navigator.clipboard.writeText(i.value)}catch(e){document.execCommand('copy')}b.textContent=tr('הועתק')}};
async function lvAct(b){const k=b.dataset.l,f=LVA[k];if(!f||lvF.inert)return;if(k==='x'||k==='copy')return f(b);if(k!=='del')lvV.sure=0;
 const keep={};lvF.querySelectorAll('input[name]:not([readonly])').forEach(i=>keep[i.name]=i.value);lvF.inert=true;const t=b.tagName==='BUTTON'?b.textContent:'';if(t&&k!=='del')b.textContent='רגע…';let bad=false;
 try{await f(b)}catch(e){bad=true;lvV.er=lvErr(e)}finally{lvF.inert=false}
 if(!lvD.open)return;await lvShow();if(bad)for(const n in keep)if(n!=='pw'&&lvF.elements[n])lvF.elements[n].value=keep[n]}
lvF.addEventListener('submit',e=>{e.preventDefault();const b=e.submitter||lvF.querySelector('.pri');if(b&&b.dataset.l)lvAct(b)});
lvF.addEventListener('click',e=>{const b=e.target.closest('button[type=button][data-l]');if(b)lvAct(b)});
lvF.addEventListener('change',e=>{if(e.target.matches('select[data-l]'))lvAct(e.target)});
/* links: #live=<code> registers, #s=<session> opens. The code is taken off the address at once, so it does not stay in the history */
function lvHash(){const p=lvParse(location.hash);if(!p)return;history.replaceState(null,'',location.pathname+location.search);
 const go=async()=>{if(document.querySelector('dialog[open]:not(#lvDlg)'))return setTimeout(go,300);/* the same link opened twice: the first one goes on */if(p[0]==='live')return p[1]===LV.used||(lvD.open&&lvV.v==='join'&&lvV.code===p[1])?0:lvDlg('join',{code:p[1]});
  await lvDlg('home');if(!LV.me){lvV.go=p[1];return}try{await lvOpen(p[1]);lvD.close()}catch(e){lvV.er=lvErr(e);lvShow()}};setTimeout(go,500)}
addEventListener('hashchange',lvHash);lvHash();
