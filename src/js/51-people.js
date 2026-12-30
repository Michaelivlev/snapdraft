/* ---------- "people" tab: only for the admin of the live sessions. Requests, invitations, who may enter which session.
   The tab is shown by the role of the signed-in person, but the real guard is the server: admin_people() and
   every other admin_* call refuse anybody else, whatever this page shows ---------- */
const PP={d:null,link:'',er:'',open:false,busy:false};
main_pp();
function main_pp(){wrap.insertAdjacentHTML('afterend',`<section id="lvAdm" hidden aria-label="${esc(tr('אנשים'))}"></section>`)}
const ppEl=$('#lvAdm'),ppAd=()=>!!LV.me&&LV.me.role==='admin';
/* add or remove the ribbon tab after sign-in and sign-out */
function ppTab(){const i=RIB.findIndex(t=>t[0]==='people'),n=PP.d?PP.d.requests.length:0;if(ppAd()){const nm=RT('אנשים')+(n?` (${n})`:''),t=['people',nm,'people',[['',[['people','רענון','pp:load'],['pdf','Session','pf:live']]]]];if(i<0)RIB.push(t);else if(RIB[i][1]!==nm)RIB[i]=t;else return;if(i<0)ppLoad()}else{if(i<0)return;RIB.splice(i,1);PP.d=null;PP.link='';if(ribTab==='people'){ribTab=PDF.on?'pdf':'home';ppShow(false)}}
 if(ribTab==='pdf')pdfRib();else buildRibbon()}
function ppShow(v){PP.open=v;ppEl.hidden=!v;document.body.classList.toggle('ppo',v);if(v)ppDraw()}
function ppOpen(){if(!ppAd())return toast('הדף הזה פתוח רק למנהל.');ribTab='people';buildRibbon();ppShow(true);ppLoad()}
/* any other tab, tool or sheet closes it */
$('#ribTabs').addEventListener('click',e=>{if(e.target.closest('[data-tab="people"]')){ppShow(true);ppLoad()}else if(PP.open&&e.target.closest('button'))ppShow(false)});
{const _r=ribAct;ribAct=function(a){if(a==='pp:load')return ppLoad();if(PP.open&&a!=='pf:live'&&!/^(ui:|c:(bLang|mPref|mFb|mEula))/.test(a)){ppShow(false);ribTab=PDF.on?'pdf':'home';buildRibbon()}return _r(a)};
 const _sp=showPdf;showPdf=async function(...a){if(PP.open)ppShow(false);return _sp(...a)}}
/* typing in this page must not reach the drawing (undo, delete, tool letters) */
document.addEventListener('keydown',e=>{if(PP.open&&!document.querySelector('dialog[open]')&&!typing(e.target)&&!['Tab','Enter',' ','Escape','F5'].includes(e.key)&&!e.ctrlKey&&!e.metaKey)e.stopImmediatePropagation();else if(PP.open&&(e.ctrlKey||e.metaKey)&&!typing(e.target)){if(['z','y','x','v','a','d','g','s'].includes(keyOf(e)))e.preventDefault();e.stopImmediatePropagation()}},true);
async function ppLoad(){if(!ppAd())return;try{const r=await LV.c.rpc('admin_people');if(r.error)throw r.error;PP.d=r.data;PP.er=''}catch(e){PP.er=lvErr(e)}ppTab();if(PP.open&&!(ppEl.contains(document.activeElement)&&typing(document.activeElement)))ppDraw()}
const ppRole=(v,x)=>`<select ${x} aria-label="הרשאה"><option value="1"${v?' selected':''}>הערות וסימונים</option><option value=""${v?'':' selected'}>צפייה בלבד</option></select>`;
const ppSes=(x,first)=>`<select ${x} aria-label="Session">${first?`<option value="">${esc(tr(first))}</option>`:''}${PP.d.sessions.map(s=>`<option data-nt value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select>`;
const ppDate=t=>new Date(t).toLocaleDateString(I18N?'en-GB':'he-IL');
function ppDraw(){const D=PP.d,er=PP.er?`<p class="er" role="alert">${esc(PP.er)}</p>`:'';if(!D){ppEl.innerHTML=er||'<p class="note">טוען…</p>';return}
 const nm=id=>{const s=D.sessions.find(x=>x.id===id);return s?s.name:''},none='<p class="note">עוד אין Session. צור אחד בלשונית PDF, ואז תוכל לתת אליו גישה.</p>',ses=D.sessions.length;
 ppEl.innerHTML=`<div class="ppw">${er}${PP.link}
 <h3>בקשות ממתינות${D.requests.length?` (${D.requests.length})`:''}</h3>${D.requests.length?`${ses?'':none}<div class="lvl">${D.requests.map(q=>`<div class="lvr" data-row="${esc(q.id)}"><span class="tx"><b data-nt>${esc(q.name)}</b><small><bdi data-nt>${esc(q.email)}</bdi> · ${ppDate(q.at)}</small>${q.note?`<span class="nt" dir="auto" data-nt>${esc(q.note)}</span>`:''}</span>${ses?ppSes('data-f="ses"')+ppRole(1,'data-f="edit"')+`<button class="hb pri" data-pp="ok" data-m="${esc(q.email)}">אישור</button>`:''}<button class="hb" data-pp="no">דחייה</button></div>`).join('')}</div>`:'<p class="note">אין בקשות ממתינות.</p>'}
 <h3>הזמנת אדם</h3>${ses?`<div class="lvad" data-row="new"><input data-f="mail" type="email" dir="ltr" placeholder="name@company.com" aria-label="אימייל">${ppSes('data-f="ses"')}${ppRole(1,'data-f="edit"')}<button class="hb pri" data-pp="inv">הוספה</button></div>`:none}
 <h3>אנשים</h3><div class="lvl">${D.people.map(p=>{const ms=D.members.filter(m=>m.user===p.id),free=D.sessions.filter(s=>!ms.some(m=>m.session===s.id)),ad=p.role==='admin';
  return`<div class="lvr ppr" data-row="${esc(p.id)}"><span class="tx"><b data-nt>${esc(p.name)}</b><small><bdi data-nt>${esc(p.email)}</bdi>${ad?' · <span>מנהל</span>':p.active?'':' · <span class="bl">חסום</span>'}</small></span>${ad?'<span class="note">כל ה-Sessions</span>':`<div class="pps">${ms.map(m=>`<div data-s="${esc(m.session)}"><span data-nt>${esc(nm(m.session))}</span>${ppRole(m.edit,'data-pp="role"')}<button class="hb" data-pp="rm">הסרה</button></div>`).join('')||'<span class="note">בלי גישה לאף Session</span>'}${free.length&&p.active?`<select data-pp="add" data-m="${esc(p.email)}" aria-label="הוספה ל-Session"><option value="">הוספה ל-Session</option>${free.map(s=>`<option data-nt value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select>`:''}</div><span class="ppb"><button class="hb" data-pp="pw">סיסמה חדשה</button><button class="hb${p.active?' dng':''}" data-pp="act" data-e="${p.active?'':1}">${p.active?'חסימה':'ביטול חסימה'}</button></span>`}</div>`}).join('')}</div>
 <p class="note">חסימה סוגרת לאדם את כל ה-Sessions מיד. ביטול החסימה מחזיר לו את אותן הרשאות.</p>
 ${D.invites.length?`<h3>הזמנות פתוחות</h3><div class="lvl">${D.invites.map(i=>`<div class="lvr" data-row="${esc(i.id)}"><span class="tx"><b><bdi data-nt>${esc(i.email)}</bdi></b><small><span data-nt>${esc(nm(i.session))}</span> · <span>תקף עד</span> ${ppDate(i.expires)}</small></span><button class="hb" data-pp="re" data-m="${esc(i.email)}" data-s="${esc(i.session)}" data-e="${i.edit?1:''}">קישור חדש</button><button class="hb" data-pp="un">ביטול</button></div>`).join('')}</div>`:''}</div>`}
const PPA={ok:async(b,f)=>{PP.link=await lvGive(f('ses').value,b.dataset.m,!!f('edit').value);lvOk(await LV.c.rpc('admin_request_done',{p_id:b.row}))},
 no:async b=>lvOk(await LV.c.rpc('admin_request_done',{p_id:b.row})),
 inv:async(b,f)=>{PP.link=await lvGive(f('ses').value,f('mail').value,!!f('edit').value)},
 add:async b=>{if(b.value)PP.link=await lvGive(b.value,b.dataset.m,true)},
 role:async b=>lvOk(await LV.c.from('members').update({can_edit:!!b.value}).eq('session_id',b.parentElement.dataset.s).eq('user_id',b.row)),
 rm:async b=>lvOk(await LV.c.from('members').delete().eq('session_id',b.parentElement.dataset.s).eq('user_id',b.row)),
 act:async b=>lvOk(await LV.c.rpc('admin_set_active',{p_user:b.row,p_active:!!b.dataset.e})),
 pw:async b=>{const p=PP.d.people.find(x=>x.id===b.row);PP.link=lvCopyBox('שלח את הקישור לאותו אדם בלבד. הוא תקף ל-14 יום ולפעם אחת.',lvLink('live',lvOk(await LV.c.rpc('admin_reset',{p_user:b.row}))),p.email)},
 re:async b=>{PP.link=await lvGive(b.dataset.s,b.dataset.m,!!b.dataset.e)},un:async b=>lvOk(await LV.c.rpc('admin_cancel_invite',{p_id:b.row}))};
async function ppAct(b){if(PP.busy)return;const r=b.closest('[data-row]');b.row=r.dataset.row;PP.busy=true;PP.link='';ppEl.inert=true;let er='',keep='';try{await PPA[b.dataset.pp](b,k=>r.querySelector(`[data-f="${k}"]`));lvHint()}catch(e){er=lvErr(e);const m=ppEl.querySelector('[data-f=mail]');keep=m?m.value:''}finally{PP.busy=false;ppEl.inert=false}
 if(document.activeElement&&ppEl.contains(document.activeElement))document.activeElement.blur();await ppLoad();if(er)PP.er=er;ppDraw();if(keep){const m=ppEl.querySelector('[data-f=mail]');if(m)m.value=keep}if(PP.link||er)ppEl.scrollTop=0}
ppEl.addEventListener('click',e=>{const c=e.target.closest('[data-l=copy]');if(c)return LVA.copy(c);const b=e.target.closest('button[data-pp]');if(b)ppAct(b)});
ppEl.addEventListener('change',e=>{if(e.target.matches('select[data-pp]'))ppAct(e.target)});
ppEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f==='mail')ppAct(ppEl.querySelector('[data-pp=inv]'))});
/* somebody who signed in before gets his tab back. Nobody else causes any connection to the server */
(()=>{let s=null;try{s=localStorage.getItem('sd.live')}catch(e){}if(s)setTimeout(()=>lvWho().catch(()=>{}),1200)})();
setInterval(()=>{if(PP.open&&!document.hidden&&!PP.busy)ppLoad()},30000);
