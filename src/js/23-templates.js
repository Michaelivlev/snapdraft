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
  p:[['b','רוחב (ס"מ)',30],['h','גובה (ס"מ)',50],['L','אורך הקורה (ס"מ)',560],['c','כיסוי (ס"מ)',3],['nb','מוטות תחתונים',4],['db','קוטר תחתון',16],['nt','מוטות עליונים',2],['dt','קוטר עליון',12],['ds','קוטר חישוק',8],['ss','פסיעת חישוקים (ס"מ)',15],['dsb','קוטר ברזל צד (0 = בלי)',0],['ssb','פסיעת ברזל צד (ס"מ)',20],['st','להוסיף חישוק',true]]},
 {k:'footing',n:'יסוד בודד',d:'יסוד 150/150/50 עם עמוד וקוצים',make:()=>({set:{...DSET,N:20},assets:{},objs:[
  rect([-850,500],[850,550],{w:.25,fill:'gray'}),rect([-750,0],[750,500]),rect([-200,-800],[200,0]),
  bar([[-690,300],[-690,444],[690,444],[690,300]],12,11,15,1,[1050,420]),...dots(range(-660,660,165),430,12),
  bar([[-690,200],[-690,56],[690,56],[690,200]],12,8,20,4,[1050,60]),...dots(range(-660,660,165),70,12),
  bar([[-150,-760],[-150,425],[-450,425]],16,4,0,2,[-700,-450]),bar([[150,-760],[150,425],[450,425]],16,4,0,2,[700,-450]),
  {...bar(stirP(-160,-700,160,-60,8,16),8,4,20,3,[700,-750]),hk:2},
  dim([-750,500],[750,500],[0,720]),dim([-750,0],[-750,500],[-1000,250]),dim([-200,-800],[200,-800],[0,-950]),
  lvl([-650,0],'-1.00'),lvl([450,550],'-1.55'),
  txt([0,-1150],'יסוד בודד F1 · 150/150/50',5),txt([0,860],'בטון רזה 5 ס"מ מתחת ליסוד · כיסוי 5 ס"מ (דוגמה)',3,'#555555')]})},
 {k:'pilecap',n:'ראש כלונס',d:'ראש כלונס על 2 כלונסאות Ø60',make:()=>({set:{...DSET,N:25},assets:{},objs:[
  rect([-1100,0],[1100,900]),rect([-250,-700],[250,0]),
  pl([[-900,900],[-900,1900]]),pl([[-300,900],[-300,1900]]),pl([[300,900],[300,1900]]),pl([[900,900],[900,1900]]),
  pl([[-900,1900],[-700,1860],[-600,1940],[-500,1860],[-300,1900]],{w:.25}),pl([[300,1900],[500,1860],[600,1940],[700,1860],[900,1900]],{w:.25}),
  bar([[-1040,500],[-1040,840],[1040,840],[1040,500]],20,15,15,1,[1450,700]),...dots(range(-1000,1000,200),820,16),
  bar([[-1040,400],[-1040,60],[1040,60],[1040,400]],12,11,20,2,[1450,200]),
  bar([[-840,1850],[-840,90]],16,8,0,3,[-1400,1400]),bar([[-360,1850],[-360,90]],16,8,0,3,[-1400,1400]),
  bar([[840,1850],[840,90]],16,8,0,3,[1400,1400]),bar([[360,1850],[360,90]],16,8,0,3,[1400,1400]),
  bar([[-200,-660],[-200,780],[-450,780]],16,4,0,4,[-800,-400]),bar([[200,-660],[200,780],[450,780]],16,4,0,4,[800,-400]),
  dim([-1100,0],[1100,0],[0,-850]),dim([-1100,0],[-1100,900],[-1400,450]),dim([-600,1900],[600,1900],[0,2150]),dim([300,1900],[900,1900],[600,2050]),
  lvl([-1000,0],'-0.80'),txt([0,-1100],'ראש כלונס PC1 · 2 כלונסאות Ø60',5),txt([0,2400],'כיסוי תחתון 7.5 ס"מ · אורך הכלונס לפי תכנית (דוגמה)',3,'#555555')]})},
 {k:'stair',n:'פרט מדרגות',d:'מהלך 8 רומים 17/28, משטח 15 ס"מ',make:()=>{const st=[[-800,0],[0,0]];for(let i=0;i<8;i++)st.push([i*280,-(i+1)*170],[(i+1)*280,-(i+1)*170]);st.push([3040,-1360],[3040,-1180],[2232,-1180],[-7,180],[-800,180]);
  return{set:{...DSET,N:25},assets:{},objs:[pl(st,{closed:true}),
  bar([[-700,149],[-16,149],[2392,-1313],[2700,-1313]],12,1,15,1,[1500,-200]),
  bar([[-480,137],[-168,137],[2240,-1325],[2940,-1325]],10,1,20,2,[700,-1300]),
  bar([[1777,-1031],[2033,-1199],[2940,-1199]],10,1,20,4,[3300,-1000]),bar([[-700,30],[160,30],[416,-126]],10,1,20,5,[-500,-400]),
  ...[400,800,1200,1600,2000].map(x=>({id:id(),t:'dot',p:[[x,Math.round(-.6071*x+139.2-12)]],d:8,g:'500W',col:c})),
  rl([1200,-602],[1900,500],8,1,25,3,0),
  dim([0,0],[2240,-1360],[1120,450]),dim([0,0],[2240,-1360],[3400,-680]),dim([1120,-850],[1400,-850],[1260,-1050]),dim([1120,-680],[1120,-850],[980,-765]),
  lvl([-600,0],'+0.00'),lvl([2600,-1360],'+1.36'),
  txt([1100,-1750],'פרט מדרגות · 8 רומים 17/28',5),txt([1100,700],'עובי משטח 15 ס"מ · כיסוי 2.5 ס"מ (דוגמה)',3,'#555555')]}}}]})();
function beamTpl(v){const g=(k,d)=>{const x=+v[k];return x>0?x:d},b=g('b',30)*10,h=g('h',50)*10,L=Math.round(g('L',560)),c=g('c',3)*10,nb=Math.max(2,Math.round(g('nb',4))),db=g('db',16),nt=Math.max(2,Math.round(g('nt',2))),dt=g('dt',12),ds=g('ds',8),ss=g('ss',15);
 const col='#1b1f24',r='#b3261e',id=nid,M=Math.max(b,h),N=M<=600?10:M<=1200?20:25,k=N/10,x0=c+ds/2,x1=b-x0,y0=x0,y1=h-x0,row=(n,d,y)=>Array.from({length:n},(_,i)=>{const a=c+ds+d/2,z=b-c-ds-d/2;return[Math.round(a+(z-a)*i/(n-1)),Math.round(y)]});
 const bot=row(nb,db,h-c-ds-db/2),top=row(nt,dt,c+ds+dt/2),lx=b+Math.max(130,b*.45)*k;
 const dsb=+v.dsb||0,ssb=g('ssb',20),ya=top[0][1],yb=bot[0][1],nr=dsb?Math.max(1,Math.ceil((yb-ya)/(ssb*10)-1e-6)-1):0,xs=[c+ds+dsb/2,b-c-ds-dsb/2],sy=Array.from({length:nr},(_,i)=>Math.round(ya+(yb-ya)*(i+1)/(nr+1))),
  side=nr?[...sy.flatMap(y=>xs.map(x=>({id:id(),t:'dot',p:[[x,y]],d:dsb,g:'500W',col}))),{id:id(),t:'rl',p:[[xs[1],sy[0]]],to:[[xs[0],sy[0]]],lab:[lx,sy[0]-70*k],d:dsb,g:'500W',n:2,nq:2*nr,s:ssb,mk:'4',Lc:L,col:r}]:[];
 return{set:{...DSET,N},assets:{},objs:[{id:id(),t:'rect',p:[[0,0],[b,h]],col,w:.5,lt:'solid',fill:'none'},
 ...(v.st===false?[]:[{id:id(),t:'bar',hk:2,p:stirP(x0,y0,x1,y1,ds,dt),col:r,d:ds,g:'500W',n:Math.floor(L/ss)+1,s:ss,mk:'1',lab:[lx,h*.6]}]),...side,
 ...bot.map(p=>({id:id(),t:'dot',p:[p],d:db,g:'500W',col})),...top.map(p=>({id:id(),t:'dot',p:[p],d:dt,g:'500W',col})),
 {id:id(),t:'rl',p:[bot[Math.floor(nb/2)]],lab:[lx,h+120*k],d:db,g:'500W',n:nb,s:0,mk:'2',Lc:L,col:r},
 {id:id(),t:'rl',p:[top[nt-1]],lab:[lx,-90*k],d:dt,g:'500W',n:nt,s:0,mk:'3',Lc:L,col:r},
 {id:id(),t:'dim',p:[[0,h],[b,h],[b/2,h+140*k]],col,th:2.5},{id:id(),t:'dim',p:[[0,0],[0,h],[-110*k,h/2]],col,th:2.5},
 {id:id(),t:'lvl',p:[[Math.min(60*k,b/3),0]],v:'+3.20',col,th:2.5},
 {id:id(),t:'text',p:[[b/2,-170*k]],s:tr('חתך א-א · קורה')+` ${b/10}/${h/10}`,th:5,col},
 {id:id(),t:'text',p:[[b/2,h+260*k]],s:tr('בטון ב-30, כיסוי')+` ${c/10} `+tr('ס"מ (דוגמה)'),th:3,col:'#555555'},
 {id:id(),t:'text',p:[[b/2,h+330*k]],s:tr('ברזל תחתון')+`: As=${(barA(db)*nb).toFixed(2)} `+tr('סמ"ר'),th:3,col:'#555555'},
 {id:id(),t:'text',p:[[b/2,h+390*k]],s:tr('ברזל עליון')+`: As=${(barA(dt)*nt).toFixed(2)} `+tr('סמ"ר'),th:3,col:'#555555'}]}}
async function useTpl(k,v){const T=TPL.find(x=>x.k===k);if(!T)return;await saveRecent();loadProject(T.make(v),newDocId());saveRecent();toast('נפתח: '+T.n+'. ערוך את המידות והברזל לפי הצורך')}
function tplDlg(){const d=$('#tplDlg');$('#tplList').innerHTML=TPL.map(T=>{let src='';try{const e=withProj(T.make(),exportSvg);if(e)src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(e.s)}catch(_){}return `<button class="tc" data-tpl="${T.k}"><img src="${esc(src)}" alt=""><b>${esc(T.n)}</b><span>${esc(T.d)}</span></button>`}).join('');d.showModal()}
$('#tplList').addEventListener('click',e=>{const b=e.target.closest('[data-tpl]');if(!b)return;const T=TPL.find(x=>x.k===b.dataset.tpl);if(!T.p){$('#tplDlg').close();useTpl(T.k);return}
 $('#tplList').innerHTML=`<div style="grid-column:1/-1"><h4 style="margin:4px 0 8px">${esc(T.n)}: מידות</h4><div class="arr" id="tplF">${T.p.map(([k,l,d])=>d===true?`<label class="chk"><input data-pk="${k}" type="checkbox" checked>${esc(l)}</label>`:`<label>${esc(l)}<input data-pk="${k}" type="number" min="0" step="any" value="${d}"></label>`).join('')}<button type="button" id="tplGo">צור שרטוט</button></div></div>`;
 $('#tplGo').onclick=()=>{const v={};document.querySelectorAll('#tplF [data-pk]').forEach(i=>v[i.dataset.pk]=i.type==='checkbox'?i.checked:i.value);$('#tplDlg').close();useTpl(T.k,v)}});
$('#mTpl').onclick=tplDlg;

