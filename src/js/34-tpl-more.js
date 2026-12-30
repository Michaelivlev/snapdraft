/* ---------- more ready-made drawings: column section, strip footing under a wall ---------- */
{const C='#1b1f24',RD='#b3261e',G='#555555',id=nid,gv=v=>(k,d)=>{const x=+v[k];return v[k]!==undefined&&v[k]!==''&&x>=0?x:d};
const bar=(p,d,n,s,mk,lab,x)=>({id:id(),t:'bar',p,col:RD,d,g:'500W',n,s,mk:String(mk),...(lab?{lab}:{}),...x}),dt=(x,y,d)=>({id:id(),t:'dot',p:[[num(x),num(y)]],d,g:'500W',col:C}),
 rc=(a,b,o)=>({id:id(),t:'rect',p:[a,b],col:C,w:.5,lt:'solid',fill:'none',...o}),dm=(a,b,f)=>({id:id(),t:'dim',p:[a,b,f],col:C,th:2.5}),tt=(p,s,th=4,col=C)=>({id:id(),t:'text',p:[p],s,th,col}),lv=(p,v)=>({id:id(),t:'lvl',p:[p],v,col:C,th:2.5}),li=(a,b,o)=>({id:id(),t:'line',p:[a,b],col:C,w:.5,lt:'solid',...o});
function colTpl(v){const g=gv(v),b=Math.max(150,g('b',40)*10),h=Math.max(150,g('h',40)*10),c=g('c',3)*10,nx=Math.max(2,Math.round(g('nx',3))),ny=Math.max(2,Math.round(g('ny',3))),db=g('db',16)||16,ds=g('ds',8)||8,ss=g('ss',15)||15,H=g('H',300)||300,ties=v.ti!==false;
 const M=Math.max(b,h),N=M<=600?10:M<=1200?20:25,k=N/10,x0=c+ds/2,x1=b-x0,y0=x0,y1=h-x0,e=c+ds+db/2,xs=Array.from({length:nx},(_,i)=>e+(b-2*e)*i/(nx-1)),ys=Array.from({length:ny},(_,i)=>e+(h-2*e)*i/(ny-1)),lx=b+180*k,n=Math.floor(H/ss)+1,of=(db+ds)/2,nb=2*nx+2*ny-4,o=[];
 o.push(rc([0,0],[b,h]),bar(stirP(x0,y0,x1,y1,ds,db),ds,n,ss,1,[lx,h*.15],{hk:2}));
 let mk=2;if(ties){const vt=xs.slice(1,-1).map(x=>bar(tieP([x-of,y0],[x-of,y1],-1,ds,db),ds,n,ss,'',null,{hk:2,ns:1})),hz=ys.slice(1,-1).map(y=>bar(tieP([x0,y-of],[x1,y-of],1,ds,db),ds,n,ss,'',null,{hk:2,ns:1})),same=Math.abs(b-h)<1,gs=same?[[...hz,...vt]]:[hz,vt];
  gs.filter(l=>l.length).forEach((l,i)=>{const a=l[0];a.mk=String(mk++);a.lab=[lx,h*.55+i*110*k];delete a.ns;a.nq=n*l.length;if(l.length>1)a.to=l.slice(1).map(q=>anchorOf(q));o.push(...l)})}
 xs.forEach(x=>o.push(dt(x,ys[0],db),dt(x,ys[ny-1],db)));ys.slice(1,-1).forEach(y=>o.push(dt(xs[0],y,db),dt(xs[nx-1],y,db)));
 o.push({id:id(),t:'rl',p:[[num(xs[nx-1]),num(ys[ny-1])]],lab:[lx,h+(mk>3?200:150)*k],d:db,g:'500W',n:nb,s:0,mk:String(mk),Lc:H,col:RD,sl:false},
  dm([0,h],[b,h],[b/2,h+140*k]),dm([0,0],[0,h],[-110*k,h/2]),tt([b/2,-190*k],tr('חתך עמוד')+` C1 · ${b/10}/${h/10}`,5));
 if(mk>2)o.push(tt([b/2,h+260*k],tr(mk>3?'מוטות 2, 3 = קלמרות, בכל חישוק (דוגמה)':'מוט 2 = קלמרה, בכל חישוק (דוגמה)'),3,G));
 o.push(tt([b/2,h+330*k],tr('ברזל אורכי')+`: As=${(barA(db)*nb).toFixed(2)} `+tr('סמ"ר')+` (${(barA(db)*nb*1e4/(b*h)).toFixed(2)}%)`,3,G));
 return{set:{...DSET,N},assets:{},objs:o}}
function wallTpl(v){const g=gv(v),B=Math.max(500,g('B',120)*10),h=Math.max(250,g('h',50)*10),tw=Math.max(120,g('tw',30)*10),db=g('db',12)||12,sb=g('sb',15)||15,dv=g('dv',12)||12,X=B/2,w=tw/2,c=50,xe=X-c-10,yb=h-c-db/2,yt=c+db/2,up=Math.min(150,h*.28),q=s=>Math.round(100/s),lx=X+300,o=[];
 const nd=Math.max(3,Math.round((2*xe-60)/165)+1),xd=Array.from({length:nd},(_,i)=>-xe+30+(2*xe-60)*i/(nd-1)),xm=w-40,xa=w-40-5-dv/2,leg=Math.min(X-c-60,xa+370);
 o.push(rc([-X-100,h],[X+100,h+50],{w:.25,fill:'gray'}),{id:id(),t:'pline',p:[[w,0],[X,0],[X,h],[-X,h],[-X,0],[-w,0]],col:C,w:.5,lt:'solid',fill:'none',closed:false},li([-w,0],[w,0],{col:'#8a8f96',sh:'zig',eh:1.6}),li([-w,-900],[-w,0]),li([w,-900],[w,0]),li([-w-50,-900],[w+50,-900],{w:.25,sh:'brk',eh:3}),
  bar([[-xe,yb-up],[-xe,yb],[xe,yb],[xe,yb-up]],db,q(sb),sb,1,[lx,h*.78]),bar([[-xe,yt+up],[-xe,yt],[xe,yt],[xe,yt+up]],12,5,20,4,[lx,yt]));
 xd.forEach(x=>o.push(dt(x,yb-db/2-6,12),dt(x,yt+12,12)));
 for(const s of[-1,1]){o.push(bar([[s*xm,-10],[s*xm,-850]],10,5,20,'',null,{ns:1,lt:'dash'}),bar([[s*xa,-850],[s*xa,yb-db-dv/2-8],[s*leg,yb-db-dv/2-8]],dv,5,20,2,[s*(w+570),-450]));for(let y=-200;y>=-800;y-=150)o.push(dt(s*(w-30),y,10))}
 o.push({id:id(),t:'rl',p:[[-xm,-600]],to:[[xm,-640]],lab:[-w-410,-740],d:10,g:'500W',n:1,s:20,s2:20,pre:'#',mk:'',ns:1,Lc:0,col:RD},
  dm([-X,h],[X,h],[0,h+220]),dm([-X,0],[-X,h],[-X-250,h/2]),dm([-w,-900],[w,-900],[0,-1080]),lv([-X+100,0],'-1.00'),lv([X+60,h+50],(-1-(h+50)/1000).toFixed(2)),
  tt([0,-1300],tr('יסוד תחת קיר')+` · ${B/10}/${h/10}, `+tr('קיר')+` ${tw/10}`,5),tt([0,h+360],tr('בטון רזה 5 ס"מ מתחת ליסוד · כיסוי 5 ס"מ · כמויות ל-1 מ\' אורך (דוגמה)'),3,G));
 return{set:{...DSET,N:20},assets:{},objs:o}}
TPL.splice(1,0,{k:'column',n:'חתך עמוד',d:'מוטות היקפיים, חישוקים וקלמרות. בוחרים מידות וברזל',make:v=>colTpl(v||{}),p:[['b','רוחב (ס"מ)',40],['h','גובה (ס"מ)',40],['c','כיסוי (ס"מ)',3],['nx','מוטות לאורך הרוחב',3],['ny','מוטות לאורך הגובה',3],['db','קוטר מוטות',16,'dia'],['ds','קוטר חישוק',8,'dia'],['ss','פסיעת חישוקים (ס"מ)',15],['H','גובה העמוד (ס"מ)',300],['ti','קלמרות',true]]});
TPL.splice(2,0,{k:'wallfoot',n:'יסוד תחת קיר',d:'יסוד עובר, קוצים לקיר ורשת בשני הצדדים',make:v=>wallTpl(v||{}),p:[['B','אורך יסוד בחתך (ס"מ)',120],['h','עובי יסוד (ס"מ)',50],['tw','עובי קיר (ס"מ)',30],['db','קוטר תחתון',12,'dia'],['sb','פסיעה תחתון (ס"מ)',15],['dv','קוטר קוצים',12,'dia']],chk:v=>+v.B<+v.tw+20?['bad','⚠ היסוד צר מדי ביחס לקיר']:null})}
