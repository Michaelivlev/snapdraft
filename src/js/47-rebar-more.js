/* ---------- rebar: mesh and wall-tie labels, editing the words of a label, torsion stirrup, stirrup as a free bar.
   o.pre '#' = mesh: o.s = horizontal spacing (between the vertical bars), o.s2 = vertical spacing (between the horizontal bars),
   o.mB x o.mH = size in cm, o.mL = layers. o.mt = ties through a wall (o.Lc = length of one tie).
   o.sx = words added after the label, o.tx = free words instead of the label. o.tor = torsion stirrup, o.fr = shape edited by hand ---------- */
const isMesh=o=>o.pre==='#'&&+o.s>0;
/* hooks of a wall tie point down on the sheet; true = the other side of tieP */
const WDN=false;
const MD={mesh:{col:'#b3261e',d:10,g:'500W',n:1,s:15,s2:15,pre:'#',mL:1,Lc:0},wtie:{col:'#b3261e',d:6,g:'240',n:1,s:60,s2:60,pre:'#',mt:true,tiL:20,tiD:'h',ef:WDN}};
const RBT=['bar','stir','stor','tie','dot','rl','mesh','wtie'],defT=()=>tool==='hl'?HL:MD[tool]||defs;
/* quantities: [{dir, n, L}] with L in cm; null while the size is not known */
function meshRows(o){if(!isMesh(o)||(o.t!=='rl'&&!(o.mt&&o.t==='bar')))return null;const B=+o.mB,H=+o.mH,s=+o.s,z=+o.s2||s;if(!(B>0&&H>0))return[];const k=Math.max(1,Math.round(+o.mL||1)),q=(L,x)=>Math.floor(L/x+1e-9)+1;
 const wl=o.t==='bar'?lenCm(o):+o.Lc;return o.mt?(wl>0?[{dir:'',n:q(B,s)*q(H,z),L:wl+(o.d<=14?15:o.d<=18?20:25)}]:[]):[{dir:'↕',n:q(B,s)*k,L:H,s},{dir:'↔',n:q(H,z)*k,L:B,s:z}]}
const barKg=o=>{const r=meshRows(o);return r?r.reduce((t,x)=>t+x.n*x.L/100*.006165*o.d*o.d,0):lenCm(o)/100*(+o.n||0)*.006165*o.d*o.d};
const asCm=(d,s)=>(barA(d)*100/s).toFixed(2);
const asLine=o=>o.mt&&isMesh(o)?(barA(o.d)*1e4/(o.s*(+o.s2||+o.s))).toFixed(2)+' סמ"ר/מ"ר':isMesh(o)&&o.t==='rl'?`↕ ${asCm(o.d,o.s)} · ↔ ${asCm(o.d,+o.s2||+o.s)} סמ"ר/מ'`:+o.s>0?asCm(o.d,o.s)+' סמ"ר/מ\'':(barA(o.d)*(+o.n||1)).toFixed(2)+' סמ"ר';
/* cross-tie "for a wall": horizontal, 6 mm, every 60/60. In the tool it switches between the two sets of defaults */
function setWall(t,on){if(!t.p){setTool(on?'wtie':'tie');return}
 if(on){const c=t.hk&&!t.fr?tieC(t):null,W=MD.wtie;setMesh(t,true);Object.assign(t,{mt:true,d:W.d,g:W.g,s:W.s,s2:W.s2,tiD:'h'});delete t.ra;delete t.bd;delete t.nq;delete t.ef;if(W.ef)t.ef=true;if(c)setTie(t,c)}
 else{const c=tieC(t);setMesh(t,false);Object.assign(t,{d:defs.d,g:defs.g,n:defs.n,s:defs.s});setTie(t,c)}}
function setMesh(t,on){if(on){t.pre='#';if(!(+t.s>0))t.s=15;if(!(+t.s2>0))t.s2=t.s}else for(const k of['pre','s2','mt','mB','mH','mL'])delete t[k]}
/* rows of the panel: quantity and spacing */
function qtyFlds(s,T){const M=isMesh(s),rl=T==='rl'||tool==='mesh'||!!(M&&s.mt),nm='number',x='min="1" step="1"';
 return(s.hk||['stir','stor','tie','mesh','wtie'].includes(tool)&&!T?'':fld('רשת',`<input data-k="msh" type="checkbox"${M?' checked':''}>`))+
 (M?fld('פסיעה ↔ (ס"מ)',inp('s',s.s,nm,x))+fld('פסיעה ↕ (ס"מ)',inp('s2',s.s2||s.s,nm,x))+(rl?fld('רוחב (ס"מ)',inp('mB',s.mB||'',nm,'min="0" step="10" placeholder="לטבלה"'))+fld('גובה (ס"מ)',inp('mH',s.mH||'',nm,'min="0" step="10" placeholder="לטבלה"'))+(s.mt&&s.tiL||s.mt&&s.hk?'':s.mt?fld('אורך קלמרה (ס"מ)',inp('Lc',s.Lc||'',nm,'min="0" step="1" placeholder="לטבלה"')):fld('שכבות',inp('mL',s.mL||1,nm,'min="1" max="4" step="1"')))+`<p class="note">${s.mt?'רוחב וגובה הם של הקיר, לספירה בטבלה. אורך הקלמרה: בין הווים. תוספת הווים מתווספת בטבלה.':'פסיעה ↔ היא המרחק בין המוטות האנכיים. בלי רוחב וגובה הרשת לא נספרת בטבלה.'}</p>`:`<p class="note">הטבלה סופרת רק את המוט המשורטט. לכמות של רשת שלמה השתמש בכלי "רשת".</p>`)
 :fld('כמות',inp('n',s.n,nm,x))+fld('פסיעה (ס"מ)',inp('s',s.s||'',nm,'min="0" step="1" placeholder="ללא"')))}

/* ----- the words of a label ----- */
const labSuf=o=>o.sl!==false&&lenCm(o)&&!(isMesh(o)&&o.t==='rl')?` L=${lenCm(o)}`:'';
const labText=o=>o.tx?o.tx:barPre(o)+SYC[grOf(o)]+barPost(o)+labSuf(o)+(o.sx?' '+o.sx:'');
/* reads "4Φ16", "Φ10@15 L=300", "#Φ10@15/20 שני הצדדים" back into the values. Anything else becomes free words */
function applyLab(o,v){v=String(v).replace(/\s+/g,' ').trim();if(!v){delete o.tx;delete o.sx;return true}
 const m=/^(#)? ?(\d{1,4})? ?([\uE500\uE400\uE240\uE0EDØΦ∅]) ?w? ?(\d+)(?: ?@ ?(\d+(?:\.\d+)?)(?: ?\/ ?(\d+(?:\.\d+)?))?)?(?: ?L ?= ?(\d+))?(?: (.*)|$)/.exec(v);
 if(!m){o.tx=v;toast('הכיתוב הוחלף במלל חופשי. הכמויות בטבלה לא השתנו');return true}
 const d=+m[4];if(!DIAS.includes(d)){toast(tr('אין קוטר כזה')+`: ${d}. `+tr('הקטרים')+': '+DIAS.join(', '));return false}
 if(m[5]!=null&&!(+m[5]>0)||m[6]!=null&&!(+m[6]>0)){toast('הפסיעה צריכה להיות גדולה מ-0');return false}
 delete o.tx;if(SYK[m[3]])o.g=SYK[m[3]];const dOld=o.d;o.d=d;if(m[2]){o.n=+m[2];delete o.nq}
 if(m[5]!=null){o.s=+m[5];if(m[6]!=null)o.s2=+m[6];else if(m[1])o.s2=o.s;else delete o.s2}else{o.s=0;delete o.s2}
 if(m[1]&&o.s>0)o.pre='#';else if(o.pre==='#')for(const k of['pre','mt','mB','mH','mL'])delete o[k];
 if(m[7]!=null){o.sl=true;if(o.t==='rl')o.Lc=+m[7];else if(+m[7]!==lenCm(o))toast('אורך המוט נמדד מהשרטוט ולא השתנה')}else if(labSuf(o))o.sl=false;
 if(m[8]&&m[8].trim())o.sx=m[8].trim();else delete o.sx;
 if(o.hk&&!o.fr&&d!==dOld&&(o.stH||o.tiL))setTie(o,tieC(o));return true}
function labEdit(o){askText(o.lp?anchorOf(o):o.lab,labText(o),v=>{if(applyLab(o,v))commit();else renderObjs()},{bar:1,rich:1,empty:1})}

/* ----- torsion stirrup: one bar from the top-left corner, all the way round, past that corner again and to the top-right one.
   The top side is doubled, so the lap is as long as the side. Points: tip, hook, A, B, C, D, E, F, hook, tip ----- */
function torP(x0,y0,x1,y1,d,bd){const m=Math.max(1,Math.min(x1-x0,y1-y0)),o=Math.min((bd||2*d)+d,m*.3),e=hookE(d,m),g=Math.min(1.6*d,m*.08);
 return[[x0+e,y0+g+o+e],[x0,y0+g+o],[x0,y0+g],[x1,y0+g],[x1,y1],[x0,y1],[x0,y0],[x1,y0],[x1,y0+o],[x1-e,y0+o+e]].map(q=>q.map(num))}
/* the inner line is drawn a little lower so both are seen; the length of side i is still the real one */
const sgL=(o,i)=>dist(o.p[i-1],o.p[i])+(o.tor&&i===4?dist(o.p[2],o.p[6]):0);

/* ----- a stirrup or tie as a free bar: every point moves by itself and the hooks go with their corner ----- */
const hkClosed=o=>dist(o.p[o.hk],o.p[o.p.length-1-o.hk])<1;
function hkFrame(o,p=o.p){const k=o.hk,n=p.length,cl=dist(p[k],p[n-1-k])<1,a=p[k],z=p[n-1-k],nA=p[k+1],nZ=p[n-2-k];return{cl,a,z,da:angOf(sub(cl?nZ:nA,a)),dz:angOf(sub(cl?nA:nZ,z)),ha:p.slice(0,k).map(q=>[...q]),hz:p.slice(n-k).map(q=>[...q])}}
function hkFit(o,F){const G=hkFrame(o),k=o.hk,n=o.p.length,mv=(h,c0,c1,t)=>h.map(q=>{const v=sub(q,c0),x=Math.cos(t),y=Math.sin(t);return[c1[0]+v[0]*x-v[1]*y,c1[1]+v[0]*y+v[1]*x].map(num)});
 mv(F.ha,F.a,G.a,G.da-F.da).forEach((q,i)=>o.p[i]=q);mv(F.hz,F.z,G.z,G.dz-F.dz).forEach((q,i)=>o.p[n-k+i]=q)}
/* move main points: ch = [[index, point], ...]; in a closed stirrup the first and last corner are one */
function hkMove(o,S,ch){const F=hkFrame(o,S.p),k=o.hk,n=S.p.length;o.p=S.p.map(q=>[...q]);for(const[i,q]of ch){o.p[i]=q.map(num);if(F.cl&&i===k)o.p[n-1-k]=q.map(num);if(F.cl&&i===n-1-k)o.p[k]=q.map(num)}hkFit(o,F)}
function toFree(o){if(!o.hk||o.fr)return;o.fr=true;for(const k of['stB','stH','tiL','tiD','ra','ef','tor'])delete o[k];const z=anchorOf(o);if(o.an)o.an=anProj(o,z)}
/* points that can be taken: the second copy of a closed corner is left out, and so is a hook that was removed */
const ptIdx=o=>o.p.map((_,i)=>i).filter(i=>!o.hk||!((hkClosed(o)&&i===o.p.length-1-o.hk)||(i<o.hk&&dist(o.p[i],o.p[o.hk])<1)||(i>o.p.length-1-o.hk&&dist(o.p[i],o.p[o.p.length-1-o.hk])<1)));
const isHook=(o,i)=>!!o.hk&&(i<o.hk||i>o.p.length-1-o.hk);
function hkDel(o,i){const k=o.hk,n=o.p.length;if(isHook(o,i)){const c=i<k?k:n-1-k;for(let j=i<k?0:n-k;j<(i<k?k:n);j++)o.p[j]=[...o.p[c]];vtx=-1;commit();toast('הוו הוסר');return true}
 if(hkClosed(o)&&i===k){toast('זו הפינה של הווים. אפשר להזיז אותה או להסיר את הווים');return true}
 if(n-2*k<=(hkClosed(o)?4:2)){toast('אי אפשר להוריד עוד נקודות');return true}
 const F=hkFrame(o);keepAn(o,()=>o.p.splice(i,1));hkFit(o,F);vtx=-1;commit();return true}

/* ----- the marking in the schedule can be typed over; a click on a row selects the bar ----- */
schedEl.addEventListener('click',e=>{const t=e.target.closest('tr[data-sid]');if(!t||e.target.closest('input'))return;const o=byId(t.dataset.sid);if(!o)return;if(tool!=='select')setTool('select');sel.clear();sel.add(o.id);panel();drawOv();
 const c=e.target.closest('[data-lab]');if(!c)return;const i=document.createElement('input');i.className='labin';i.dataset.rich='1';i.dir='ltr';i.value=labText(o);i.setAttribute('aria-label',tr('עריכת הכיתוב'));c.replaceChildren(i);i.focus();i.select();let done=false;
 const end=k=>{if(done)return;done=true;if(k&&i.value.trim()!==labText(o)&&applyLab(o,i.value))commit();else sched()};
 i.onkeydown=x=>{x.stopPropagation();if(x.key==='Enter'){x.preventDefault();end(true)}else if(x.key==='Escape')end(false)};i.onblur=()=>end(true)});
panelEl.addEventListener('click',e=>{const b=e.target.closest('[data-v12]');if(!b)return;const o=byId([...sel][0]);if(!o)return;if(b.dataset.v12==='free')ptMode(o);else if(b.dataset.v12==='lab')labEdit(o)});
