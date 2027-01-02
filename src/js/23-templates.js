/* ---------- ready-made templates ---------- */
const TPL=(()=>{const c='#1b1f24',r='#b3261e',id=nid,
 bar=(p,d,n,s,mk,lab)=>({id:id(),t:'bar',p,col:r,d,g:'500W',n,s,mk:String(mk),lab}),
 dots=(xs,y,d)=>xs.map(x=>({id:id(),t:'dot',p:[[x,y]],d,g:'500W',col:c})),
 rl=(p,lab,d,n,s,mk,Lc)=>({id:id(),t:'rl',p:[p],lab,d,g:'500W',n,s,mk:String(mk),Lc,col:r}),
 rect=(a,b,o={})=>({id:id(),t:'rect',p:[a,b],col:c,w:.5,lt:'solid',fill:'none',...o}),
 dim=(a,b,f)=>({id:id(),t:'dim',p:[a,b,f],col:c,th:2.5}),
 txt=(p,s,th=4,col=c)=>({id:id(),t:'text',p:[p],s:tr(s),th,col}),
 lvl=(p,v)=>({id:id(),t:'lvl',p:[p],v,col:c,th:2.5}),
 pl=(p,o={})=>({id:id(),t:'pline',p,col:c,w:.5,lt:'solid',fill:'none',closed:false,...o}),
 range=(a,b,st)=>{const o=[];for(let x=a;x<=b+1e-6;x+=st)o.push(Math.round(x));return o};
 return[
 {k:'beam',n:'חתך קורה',d:'בוחרים רוחב, גובה וברזל. חישוקים, ברזל עליון ותחתון',make:v=>beamTpl(v||{}),
  p:[['b','רוחב (ס"מ)',30],['h','גובה (ס"מ)',50],['L','אורך הקורה (ס"מ)',560],['c','כיסוי (ס"מ)',3],['nb','מוטות תחתונים',4],['db','קוטר תחתון',16,'dia'],['nt','מוטות עליונים',2],['dt','קוטר עליון',12,'dia'],['ds','קוטר חישוק',8,'dia'],['ss','פסיעת חישוקים (ס"מ)',15],['dsb','קוטר ברזל צד',0,'dia0'],['ssb','פסיעת ברזל צד (ס"מ)',20],['nk','קלמרות אנכיות: כמות',0],['st','להוסיף חישוק',true]]}]})();
function beamTpl(v){const g=(k,d)=>{const x=+v[k];return x>0?x:d},b=g('b',30)*10,h=g('h',50)*10,L=Math.round(g('L',560)),c=g('c',3)*10,nb=Math.max(2,Math.round(g('nb',4))),db=g('db',16),nt=Math.max(2,Math.round(g('nt',2))),dt=g('dt',12),ds=g('ds',8),ss=g('ss',15);
 const col='#1b1f24',r='#b3261e',id=nid,M=Math.max(b,h),N=M<=600?10:M<=1200?20:25,k=N/10,x0=c+ds/2,x1=b-x0,y0=x0,y1=h-x0,row=(n,d,y)=>Array.from({length:n},(_,i)=>{const a=c+ds+d/2,z=b-c-ds-d/2;return[Math.round(a+(z-a)*i/(n-1)),Math.round(y)]});
 const bot=row(nb,db,h-c-ds-db/2),top=row(nt,dt,c+ds+dt/2),lx=b+Math.max(130,b*.45)*k;
 const dsb=+v.dsb||0,ssb=g('ssb',20),ya=top[0][1],yb=bot[0][1],nr=dsb?Math.max(1,Math.ceil((yb-ya)/(ssb*10)-1e-6)-1):0,xs=[c+ds+dsb/2,b-c-ds-dsb/2],sy=Array.from({length:nr},(_,i)=>Math.round(ya+(yb-ya)*(i+1)/(nr+1))),
  side=nr?[...sy.flatMap(y=>xs.map(x=>({id:id(),t:'dot',p:[[x,y]],d:dsb,g:'500W',col}))),{id:id(),t:'rl',p:[[xs[1],sy[0]]],to:[[xs[0],sy[0]]],lab:[lx,sy[0]-70*k],d:dsb,g:'500W',n:2,nq:2*nr,s:ssb,mk:'4',Lc:L,col:r}]:[];
 /* vertical cross-ties on the inner bottom bars, evenly spread */
 const nk=Math.min(nb-2,Math.round(+v.nk||0)),of=(db+ds)/2,ties=nk>0?Array.from({length:nk},(_,i)=>{const x=bot[Math.round((i+1)*(nb-1)/(nk+1))][0]-of;return{id:id(),t:'bar',hk:2,p:tieP([x,y0],[x,y1],-1,ds,db),bd:db,col:r,d:ds,g:'500W',n:Math.floor(L/ss)+1,s:ss,mk:i?'':'5',...(i?{ns:1}:{lab:[lx,h*.6+110*k]})}}):[];if(nk>1){ties[0].nq=ties[0].n*nk;ties[0].to=ties.slice(1).map(q=>anchorOf(q))}
 return{set:{...DSET,N},assets:{},objs:[{id:id(),t:'rect',p:[[0,0],[b,h]],col,w:.5,lt:'solid',fill:'none'},
 ...(v.st===false?[]:[{id:id(),t:'bar',hk:2,p:stirP(x0,y0,x1,y1,ds,dt),col:r,d:ds,g:'500W',n:Math.floor(L/ss)+1,s:ss,mk:'1',lab:[lx,h*.6]}]),...side,...ties,
 ...bot.map(p=>({id:id(),t:'dot',p:[p],d:db,g:'500W',col})),...top.map(p=>({id:id(),t:'dot',p:[p],d:dt,g:'500W',col})),
 {id:id(),t:'rl',p:[bot[Math.floor(nb/2)]],lab:[lx,h+120*k],d:db,g:'500W',n:nb,s:0,mk:'2',Lc:L,col:r},
 {id:id(),t:'rl',p:[top[nt-1]],lab:[lx,-90*k],d:dt,g:'500W',n:nt,s:0,mk:'3',Lc:L,col:r},
 {id:id(),t:'dim',p:[[0,h],[b,h],[b/2,h+140*k]],col,th:2.5},{id:id(),t:'dim',p:[[0,0],[0,h],[-110*k,h/2]],col,th:2.5},
 {id:id(),t:'lvl',p:[[Math.min(60*k,b/3),0]],v:'+3.20',col,th:2.5},
 {id:id(),t:'text',p:[[b/2,-170*k]],s:tr('חתך א-א · קורה')+` ${b/10}/${h/10}`,th:5,col},
 {id:id(),t:'text',p:[[b/2,h+260*k]],s:tr('בטון ב-30, כיסוי')+` ${c/10} `+tr('ס"מ (דוגמה)'),th:3,col:'#555555'},
 {id:id(),t:'text',p:[[b/2,h+330*k]],s:tr('ברזל תחתון')+`: As=${(barA(db)*nb).toFixed(2)} `+tr('סמ"ר'),th:3,col:'#555555'},
 {id:id(),t:'text',p:[[b/2,h+390*k]],s:tr('ברזל עליון')+`: As=${(barA(dt)*nt).toFixed(2)} `+tr('סמ"ר'),th:3,col:'#555555'}]}}
async function useTpl(k,v){const T=TPL.find(x=>x.k===k);if(!T)return;await saveRecent();loadProject(T.make(v),newDocId());saveRecent();toast(T.k==='colbase'?'השרטוט נפתח. אפשר להזיז ולשנות כל חלק':T.g==='steel'?'השרטוט נפתח. קליק ימני על הקורה משנה את החיבור':'נפתח: '+T.n+'. ערוך את המידות והברזל לפי הצורך')}
/* two chapters, one at a time */
let tplG='';
function tplDlg(){const d=$('#tplDlg');$('#tplList').innerHTML=`<div class="tch" role="group" aria-label="${esc(tr('סוג השרטוט'))}">${[['','בטון'],['steel','פלדה']].map(([g,n])=>`<button type="button" data-tg="${g}" aria-pressed="${g===tplG}">${esc(tr(n))}</button>`).join('')}</div>`+TPL.filter(T=>(T.g||'')===tplG).map(T=>{let src='';try{const e=withProj(T.make(),exportSvg);if(e)src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(e.s)}catch(_){}return `<button class="tc" data-tpl="${T.k}"><img src="${esc(src)}" alt=""><b>${esc(T.n)}</b><span>${esc(T.d)}</span></button>`}).join('');if(!d.open)d.showModal()}
/* form before the drawing is made: live picture, existing diameters only, checks (T.chk) and values that follow others (T.auto) */
const tplFld=([k,l,d,kd])=>Array.isArray(kd)?`<label>${esc(tr(l))}<select data-pk="${k}">${kd.map(([a,b])=>Array.isArray(b)?`<optgroup label="${esc(a)}">${b.map(x=>`<option${x===d?' selected':''}>${esc(x)}</option>`).join('')}</optgroup>`:`<option value="${esc(a)}"${a===d?' selected':''}>${esc(tr(b))}</option>`).join('')}</select></label>`:typeof d==='boolean'?`<label class="chk"><input data-pk="${k}" type="checkbox"${d?' checked':''}>${esc(tr(l))}</label>`:kd?`<label>${esc(tr(l))}<select data-pk="${k}">${(kd==='dia0'?[0]:[]).concat(DIAS).map(x=>`<option value="${x}"${x===d?' selected':''}>${x?'Ø'+x:esc(tr('0 (בלי)'))}</option>`).join('')}</select></label>`:`<label>${esc(tr(l))}<input data-pk="${k}" type="number" min="0" step="any" value="${d}"></label>`;
function tplForm(T){const L=$('#tplList');L.innerHTML=`<div class="tpf"><div><h4>${esc(tr(T.n))}: ${esc(tr('מידות'))}</h4><div class="arr" id="tplF">${T.p.map(tplFld).join('')}</div><p id="tplChk" role="status" hidden></p><div class="acts"><button type="button" id="tplGo" class="pri">${esc(tr('צור שרטוט'))}</button><button type="button" id="tplBk">${esc(tr('חזרה לרשימה'))}</button></div></div><div class="tpv"><img id="tplV" alt=""></div></div>`;
 const F=[...L.querySelectorAll('[data-pk]')],own=new Set(),vals=()=>{const v={};F.forEach(i=>v[i.dataset.pk]=i.type==='checkbox'?i.checked:i.value);return v};let h=0;
 const show=()=>{const v=vals(),c=T.chk&&T.chk(v),e=$('#tplChk');e.hidden=!c;if(c){e.className=c[0];e.textContent=tr(c[1])}try{const x=withProj(T.make(v),exportSvg);if(x)$('#tplV').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x.s)}catch(_){}};
 $('#tplF').addEventListener('input',e=>{own.add(e.target.dataset.pk);for(const k in T.auto||{})if(!own.has(k)){const i=F.find(x=>x.dataset.pk===k),q=T.auto[k](vals());if(i&&typeof q==='string')i.value=q;else if(i&&q>0)i.value=num(q)}clearTimeout(h);h=setTimeout(show,120)});
 $('#tplF').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#tplGo').click()}});
 $('#tplBk').onclick=()=>{$('#tplDlg').close();tplDlg()};$('#tplGo').onclick=()=>{const v=vals();$('#tplDlg').close();useTpl(T.k,v)};show()}
$('#tplList').addEventListener('click',e=>{const g=e.target.closest('[data-tg]');if(g){tplG=g.dataset.tg;tplDlg();$('#tplList [aria-pressed=true]').focus();return}const b=e.target.closest('[data-tpl]');if(b)tplForm(TPL.find(x=>x.k===b.dataset.tpl))});
$('#mTpl').onclick=tplDlg;

