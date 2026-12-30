/* ---------- ready-made drawings, 2026-12-27: pile section, pile detail, pile cap, stair.
   After Michael's sketches (preview/templates-v2): spiral as parallel diagonal lines, S-shaped cylinder break,
   bottom 50 cm of the pile without steel, wheel spacers between the bars, CFA as an option ---------- */
{const C='#1b1f24',RD='#b3261e',G='#555555',GR='#8a8f96',GN='#1E8449',id=nid,n1=q=>q.map(num),cl={closed:true},
 gv=v=>(k,d)=>{const x=+v[k];return v[k]!==undefined&&v[k]!==''&&x>=0?x:d},per=s=>Math.max(1,Math.round(100/s)),
 bar=(p,d,s,mk,lab,x)=>({id:id(),t:'bar',p:p.map(n1),col:RD,d,g:'500W',n:1,s,mk:String(mk),...(lab?{lab:n1(lab)}:{}),...x}),
 rl=(p,lab,n,d,s,mk,x)=>({id:id(),t:'rl',p:[n1(p)],lab:n1(lab),d,g:'500W',n,s,mk:String(mk),Lc:0,col:RD,sl:false,...x}),
 dt=(x,y,d)=>({id:id(),t:'dot',p:[[num(x),num(y)]],d,g:'500W',col:C}),
 pl=(p,x)=>({id:id(),t:'pline',p:p.map(n1),col:C,w:.5,lt:'solid',fill:'none',closed:false,...x}),
 li=(a,b,x)=>({id:id(),t:'line',p:[n1(a),n1(b)],col:C,w:.5,lt:'solid',...x}),
 rc=(a,b,x)=>({id:id(),t:'rect',p:[n1(a),n1(b)],col:C,w:.5,lt:'solid',fill:'none',...x}),
 dm=(a,b,f,x)=>({id:id(),t:'dim',p:[a,b,f].map(n1),col:C,th:2.5,...x}),
 tt=(p,s,th=3,col=G)=>({id:id(),t:'text',p:[n1(p)],s,th,col}),lv=(p,v)=>({id:id(),t:'lvl',p:[n1(p)],v,col:C,th:2.5}),
 el=(cx,cy,rx,ry,a=0,b=360,n=72)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[cx+rx*Math.cos(t),cy+ry*Math.sin(t)]}),
 pol=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)],arcP=(r,a,b,n=40)=>el(0,0,r,r,a,b,n),
 sY=(R,x)=>R*.24*Math.sin(Math.PI*(x+R)/R),lvS=v=>(v<0?'-':'+')+Math.abs(v).toFixed(2);
/* cut end of a pile seen from the side */
function cutEnd(o,x,y,D){const R=D/2,a=R*.24,S=[],leaf=[];for(let i=0;i<=40;i++){const t=i/40;S.push([x-R+D*t,y+a*Math.sin(2*Math.PI*t)])}for(let i=0;i<=20;i++){const t=.5+i/40;leaf.push([x-R+D*t,y+a*Math.sin(2*Math.PI*t)])}for(let i=20;i>=0;i--){const t=.5+i/40;leaf.push([x-R+D*t,y-a*Math.sin(2*Math.PI*t)])}
 o.push(pl(leaf,{...cl,fill:'hatch',w:.35}),pl(S))}
/* spiral seen from the side; returns the point where its label is attached */
function diag(o,x,rs,a,b,s,ds,at=.5){const st=s*10,n=Math.max(0,Math.floor((b-a-st/2)/st)),L=Math.round(n*at);let q=null;for(let i=0;i<=n;i++){const y=a+i*st;o.push(bar([[x-rs,y],[x+rs,y+st/2]],ds,s,'',null,{ns:1}));if(i===L)q=[x+rs*.86,y+st*.465]}return q||[x+rs,a]}
const helix=(rs,len,s)=>Math.round(len/(s*10)*Math.hypot(2*Math.PI*rs,s*10)/10);

/* smooth curve through points */
const cr=(p,k=8)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let j=0;j<k;j++){const t=j/k;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)))}}o.push(p[p.length-1]);return o},
 clipP=s=>[[-s-16,34],[-s-16,2],[-s,-15],[-s+15,2],[-40,44],[-28,66],[0,77],[28,66],[40,44],[s-15,2],[s,-15],[s+16,2],[s+16,34]],
 call=(o,s,to,k,side,col=C)=>{o.push({id:id(),t:'arrow',p:[n1(k),n1(to)],col,w:.18,lt:'solid',hs:2.2},li(k,[k[0]+side*70,k[1]],{w:.18,col}),tt([k[0]+side*105,k[1]+12],s,3.2,col))},
 nTube=D=>D<90?2:3,tubeGaps=(n,nt)=>nt?Array.from({length:nt},(_,j)=>Math.round(j*n/nt)%n):[],
 /* spacers stand only in gaps between bars, and never in the gap of a tube */
 wheelGaps=(n,nt)=>{const T=new Set(tubeGaps(n,nt));for(let g=1;g<=n;g++){const q=[0,1,2,3].map(j=>(g+Math.round(j*n/4))%n);if(q.every(i=>!T.has(i)))return q}return Array.from({length:n},(_,i)=>i).filter(i=>!T.has(i)).slice(0,4)},
 earthA=(n,nt)=>{const T=new Set([...wheelGaps(n,nt),...tubeGaps(n,nt)]),l=Array.from({length:n},(_,i)=>i).filter(i=>!T.has(i));return(l.length?l:[0]).map(i=>-90+(i+.5)*360/n).sort((a,b)=>Math.abs(a-165)-Math.abs(b-165))[0]};
function wheel(o,x,y,r,k=1){o.push(pl(el(x,y,r,r,0,360,36).slice(0,-1),{...cl,w:.3*k,fill:'solid',col:'#ffffff'}),pl(el(x,y,r,r,0,360,36).slice(0,-1),{...cl,w:.3*k}),pl(el(x,y,r*.84,r*.84,0,360,36).slice(0,-1),{...cl,w:.18*k}),pl(el(x,y,r*.2,r*.2,0,360,20).slice(0,-1),{...cl,w:.18*k}));for(let i=0;i<8;i++){const a=pol(1,i*45+22);o.push(li([x+a[0]*r*.2,y+a[1]*r*.2],[x+a[0]*r*.84,y+a[1]*r*.84],{w:.18*k}))}}
/* enlarged details beside the section: geometry x f, moved to c; dimensions still show the real size */
function put(o,l,f,c,N){for(const q of l){mapPts(q,p=>n1([c[0]+p[0]*f,c[1]+p[1]*f]));if(q.t==='bar')q.dw=num(Math.max(.5,q.d*f/N));if(q.t==='dot')q.d=num(q.d*f);if(q.t==='dim')q.k=1/f;o.push(q)}}
function dWheel(c){const o=[];wheel(o,0,0,c,1.3);o.push(bar([[-c*.6,-190],[-c*.6,190]],20,0,'',null,{ns:1}),bar([[0,0],[-190,0]],16,0,'',null,{ns:1}),li([c,-190],[c,190],{w:.7}),dm([0,0],[c,0],[c/2,-150]),tt([0,245],tr('מבט מהצד'),2.8,C));const x=470;o.push(rc([x-c,-16],[x+c,16],{fill:'gray'}),li([x+c,-190],[x+c,190],{w:.7}),bar([[x,-190],[x,190]],16,0,'',null,{ns:1}),dt(x-18,-75,20),dt(x-18,75,20),tt([x,245],tr('מבט מלמעלה'),2.8,C));return o}
const dClip=()=>[pl(cr(clipP(73)),{w:.7}),pl(el(0,40,32,32,0,360,40).slice(0,-1),{...cl,w:.35}),dt(-73,0,20),dt(73,0,20),rl([30,66],[95,105],1,8,200,'',{sl:true,Lc:55,ns:1,g:'500W'})];
function dRing(D,c){const r=D/2-c,o=[bar([...arcP(r,-128,215,90)],16,0,'',null,{ns:1}),bar([pol(r,-145),pol(r-32,-141),...arcP(r-32,-138,-100,14)],16,0,'',null,{ns:1}),{id:id(),t:'dia',p:[[0,0],n1(pol(r,-14))],col:C,th:2.5,tx:'D-2c = '+num((D-2*c)/10)},rl(pol(r,130),[-r*.9-60,r+60],1,16,300,'',{ns:1})];return o}
function dLap(){const r=300,o=[],hook=(r,a,s)=>{const cB=pol(r-16,a),out=[];for(let i=0;i<=10;i++){const p=pol(16,a+s*13.5*i);out.push([cB[0]+p[0],cB[1]+p[1]])}const e=pol(60,a+s*225),q=out[10];out.push([q[0]+e[0],q[1]+e[1]]);return out},a1=-65,a2=-115;
 o.push(bar([...arcP(r+9,-150,a1,30),...hook(r+9,a1,1)],8,0,'',null,{ns:1}),bar([...arcP(r-3,-30,a2,30),...hook(r-3,a2,-1)],8,0,'',null,{ns:1}));for(const a of[-140,-115,-90,-65,-40])o.push(dt(...pol(r-17-(a===-65?-10:0),a),20));
 o.push(tt([0,-r-45],tr('חפייה: 2 היקפים לפחות'),2.8,C),tt([0,-r+130],tr('וו 135° בשני הקצוות'),2.8,C));return o}

/* pile section with numbered notes, optional enlarged details */
function pileSec(v){const g=gv(v),D=Math.max(300,g('D',80)*10),c=Math.min(D*.3,g('c',10)*10),n=Math.max(6,Math.round(g('n',12))),db=g('db',20)||20,ds=g('ds',8)||8,cfa=!!v.cfa,ear=v.ea!==false,sp=v.sp!==false,nt=v.tu===false?0:Math.min(4,Math.round(g('nt',nTube(D/10)))),R=D/2,rs=R-c-ds/2,rb=rs-ds/2-2-db/2,o=[],det=v.det!==false,N=det?(D>1000?12.5:10):D>1000?20:10,k=N/10;
 o.push(pl(el(0,0,R,R).slice(0,-1),cl),li([-30,0],[30,0],{w:.13}),li([0,-30],[0,30],{w:.13}));
 const wa=wheelGaps(n,nt).map(i=>-90+(i+.5)*360/n);if(sp)for(const a of wa){const U=pol(1,a),T=[-U[1],U[0]],q=(r,t)=>[U[0]*r+T[0]*t,U[1]*r+T[1]*t];o.push(pl([q(rs-c,-16),q(R,-16),q(R,16),q(rs-c,16)],{...cl,w:.35,fill:'gray'}))}
 o.push(bar(arcP(rs,-24,334,90),ds,0,'',null,{ns:1,lt:'dash',dw:.5}),bar([pol(rs,-26),pol(rs-26,-22),...arcP(rs-26,-19,15,14)],ds,0,'',null,{ns:1,lt:'dash',dw:.5}));
 for(let i=0;i<n;i++)o.push(dt(...pol(rb,-90+i*360/n),db));
 const s=rb*Math.sin(Math.PI/n),rm=rb*Math.cos(Math.PI/n);let tp=null;tubeGaps(n,nt).forEach((gp,j)=>{const a=-90+(gp+.5)*360/n,U=pol(1,a),T=[-U[1],U[0]],W=([u,w])=>[U[0]*(rm-w)+T[0]*u,U[1]*(rm-w)+T[1]*u],m=W([0,40]);
  o.push(pl(cr(clipP(Math.max(50,s))).map(W),{w:.45}),pl(el(m[0],m[1],32,32,0,360,36).slice(0,-1),{...cl,w:.5}));if(j===Math.min(1,nt-1))tp=m});
 const bd=pol(rb-4,90-Math.min(9,150/n));if(cfa)o.push(dt(bd[0],bd[1],28));
 const kx=R+90*k;if(ear){const e=pol(rb,earthA(n,nt)),q=13;o.push(pl(el(e[0],e[1],q,q,0,360,30).slice(0,-1),{...cl,col:GN,w:.5,fill:'solid'}),li([e[0]-8,e[1]],[e[0]+8,e[1]],{col:'#ffffff',w:.35}),li([e[0],e[1]-8],[e[0],e[1]+8],{col:'#ffffff',w:.35}));call(o,'7',[e[0]-q,e[1]],[-kx,R*.24],-1,GN)}
 call(o,'1',pol(R,-58),[kx*.86,-R*.98],1);call(o,cfa?'2; 8':'2',pol(rs,-162),[-kx,-R*.25],-1);call(o,'6',pol(R-c/2,-72),[R*.16,-R-90*k],-1);call(o,'3',pol(rs-10,-6),[kx,-R*.2],1);if(sp&&wa.length)call(o,'5',pol(R-25,wa[wa.length-1]),[-R*.86,-R*.98],-1);if(cfa)call(o,'9',bd,[R*.5,R+70*k],1);
 if(tp)call(o,'4',[tp[0]+(tp[0]>0?1:-1)*20,tp[1]+22],tp[0]>0?[kx,R*.55]:[-kx,R*.62],tp[0]>0?1:-1);
 o.push(dm([-R,0],[R,0],[0,R+190*k]),dm([-R,0],[-R+c,0],[-R+c/2,-R-200*k]),tt([0,-R-340*k],`${tr('חתך כלונס')} \u2066Ø${num(D/10)}\u2069 · \u2066${n}Ø${db}\u2069`,5,C),tt([0,R+290*k],`${tr('ברזל אורכי')}: As=${(barA(db)*n).toFixed(2)} ${tr('סמ"ר')} (${(barA(db)*n*1e4/(Math.PI*R*R)).toFixed(2)}%)`,3));
 let y=R+400*k;const nl=(i,s,col=G)=>{o.push(tt([0,y],`${i}. ${s}`,2.8,col));y+=52*k};
 nl(1,tr('כלונס קדוח.'));nl(2,`${tr('חישוק לולייני')} \u2066Ø${ds}\u2069, ${tr('פסיעות לפי תכנית ביסוס.')}`);nl(3,tr('חפייה לחישוק לולייני: 2 היקפים לפחות, וו 135° בקצוות.'));if(nt)nl(4,`${nt} ${tr('צינורות לבדיקה סונית')} \u2066Ø2.5"\u2069 ${tr('לכל אורך הכלוב.')}`);if(sp)nl(5,`${tr('שומרי מרחק מסוג גלגל, מקסימום כל')} ${num(g('sw',3))} ${tr("מ', בין המוטות.")}`);nl(6,`${tr('עובי כיסוי')} ${num(c/10)} ${tr('ס"מ, אלא אם צוין אחרת.')}`);if(ear)nl(7,tr('מוט הארקה נוסף, לפי מתכנן חשמל.'),GN);
 if(cfa){nl(8,tr('בכלונס CFA: חישוק לולייני מרותך, לפי הנחיות יועץ הקרקע.'),RD);nl(9,`${tr('בכלונס CFA: מוט אלכסוני או טבעות מרותכות')} \u2066Ø16@300\u2069 ${tr('לחיזוק הכלוב.')}`,RD)}
 if(det){const x=R+720*k,h=560*k,T=(a,b,s)=>o.push(tt([a,b],s,3.5,RD));let i=0;const at=()=>{const q=[x+(i%2)*900*k,-R+130*k+Math.floor(i/2)*(h+230*k)];i++;return q};
  if(sp){const q=at();T(q[0]+110*k,q[1]-270*k,tr('שומר מרחק: גלגל'));put(o,dWheel(c),.95*k,[q[0]-60*k,q[1]],N)}
  {const q=at();T(q[0],q[1]-270*k,tr('חפיית חישוק לולייני'));put(o,dLap(),1.1*k,[q[0],q[1]+290*k],N)}
  if(nt){const q=at();T(q[0],q[1]-270*k,tr('תפס לצינור סוני'));put(o,dClip(),2*k,[q[0],q[1]-60*k],N)}
  if(cfa){const q=at();T(q[0],q[1]-270*k,tr('טבעת קשיחה (CFA)'));put(o,dRing(D,c),200*k/(R-c),[q[0],q[1]+30*k],N)}}
 return{set:{...DSET,N,page:det?'A3':'A4',orient:det?'land':'port'},assets:{},objs:o}}

/* pile along its length */
function pileDet(v){const g=gv(v),D=Math.max(300,g('D',80)*10),L=Math.max(3,g('L',12)),n=Math.max(4,Math.round(g('n',12))),db=g('db',20)||20,ds=g('ds',8)||8,s1=g('s1',10)||10,s2=g('s2',20)||20,ld=Math.min(L-1,g('ld',3)),c=Math.min(D*.3,g('c',10)*10),nz=g('nz',50)*10,cfa=!!v.cfa,ear=v.ea!==false,sp=v.sp!==false,sw=g('sw',3)||3,nt=v.tu===false?0:Math.min(4,Math.round(g('nt',nTube(D/10)))),
 R=D/2,rs=R-c-ds/2,rb=rs-ds/2-db/2,o=[],up=800,H1=2300,yB=3900,yE=5250+Math.max(300,Math.min(900,nz)),yN=yE-(nz?Math.max(150,Math.min(900,nz)):0),K=R+420,X1=R+950,Q=x=>({...x}),lx=-R-1130;
 o.push(li([-R-500,0],[R+500,0]),li([-R-500,0],[-R-500,-1000]),li([R+500,0],[R+500,-1000]),li([-R-560,-1000],[R+560,-1000],{w:.25,sh:'brk',eh:3}));
 const u=yB-130,w=yB+130,yb=x=>w+Math.abs(sY(R,x))+25,ya=x=>u+sY(R,x)-25;
 const tx=nt===1?[0]:Array.from({length:nt},(_,i)=>-rb*.25+rb*.5*i/(nt-1));for(const m of tx){const a=m-30,b=m+30;o.push(pl([[a,-up-60],[b,-up-60],[b,ya(b)],[a,ya(a)]],{...cl,w:.25,fill:'gray'}),pl([[a,yb(a)],[b,yb(b)],[b,yN],[a,yN]],{...cl,w:.25,fill:'gray'}))}
 for(const s of[-1,1])o.push(li([s*R,0],[s*R,u]),li([s*R,w],[s*R,yE]));o.push(li([-R,yE],[R,yE]));cutEnd(o,0,u,D);cutEnd(o,0,w,D);
 for(const x of[-rb,-rb*.5,0,rb*.5,rb])o.push(bar([[x,-up],[x,ya(x)]],db,0,'',null,{ns:1}),bar([[x,yb(x)],[x,yN]],db,0,'',null,{ns:1}));
 const lead=(y,x,a,b,col=C)=>{o.push(tt([lx,y+(b?-20:40)],a,2.5,col));if(b)o.push(tt([lx,y+150],b,2.5,col));o.push(li([lx+480,y],[x,y],{w:.18,col}))};
 if(ear){const x=-rb*.74;o.push(li([x,-up-60],[x,ya(x)],{lt:'center',w:.7,col:GN}),li([x,yb(x)],[x,yN],{lt:'center',w:.7,col:GN}));lead(1150,x,tr('מוט הארקה'),tr('לפי מתכנן חשמל'),GN)}
 const wy=[300,3300,Math.min(4900,yN-200)];
 const q1=diag(o,0,rs,60,H1,s1,ds,.5),q2=diag(o,0,rs,H1+100,yB-240,s2,ds,.3);diag(o,0,rs,yB+250,yN,s2,ds);
 if(sp){for(const y of wy)for(const s of[-1,1])wheel(o,s*(R-c),y,Math.max(20,c-4));lead(300,-R+c/2,tr('שומר מרחק'),`${tr("מקס' כל")} ${num(sw)} ${tr(" מ'").trim()}`)}
 const lc=L*1000-nz;o.push(rl(q1,[X1,1150],1,ds,s1,1,{Lc:helix(rs,ld*1000,s1)}),rl(q2,[X1,2750],1,ds,s2,1,{Lc:helix(rs,Math.max(0,lc-ld*1000),s2)}),rl([rb,-450],[X1,-450],n,db,0,2,{Lc:Math.round((lc+up)/10)}));
 if(cfa){for(const y of wy)o.push(bar([[-rs,y],[rs,y]],16,300,'',null,{ns:1}));o.push(rl([rs*.97,300],[X1,350],Math.floor(lc/3000)+1,16,300,3,{Lc:Math.round(2*Math.PI*(R-c)/10+30)}))}
 /* CFA: diagonal bar that stiffens the cage, a zigzag along its whole length (item 6 in Michael's detail) */
 if(cfa){const H=3*rb,zx=y=>{const t=((y-60)/H)%2;return-rb+2*rb*(t<1?t:2-t)},run=(a,b)=>{const p=[[zx(a),a]];for(let i=Math.floor((a-60)/H)+1;60+i*H<b;i++)p.push([i%2?rb:-rb,60+i*H]);p.push([zx(b),b]);o.push(bar(p,16,0,'',null,{ns:1,col:C,dw:.35}))},fixY=(f,y)=>{for(let i=0;i<12;i++)y=f(zx(y));return y};
  run(60,fixY(ya,u));run(fixY(yb,w),yN);o.push(rl([zx(1950),1950],[X1,1950],1,16,0,4,{Lc:Math.round((lc-60)*Math.hypot(1,2*rb/H)/10)}));lead(3000,zx(3000),tr('מוט אלכסוני'),tr('לחיזוק הכלוב'))}
 if(nt)lead(2050,tx[0],tr('צינור סוני'),`${nt} ${tr("יח'")}, \u2066Ø2.5"\u2069`);
 o.push(dm([R,0],[R,H1],[K,H1/2],{tx:String(num(ld*100))}),dm([-R,0],[-R,yE],[-R-560,yE/2],{tx:String(num(L*100))}),dm([-R,yE],[R,yE],[0,yE+250]),dm([-rb,0],[-rb,-up],[-R-720,-up/2]),lv([-R-370,0],'-2.00'),tt([0,-1350],`${tr('פרט כלונס')} \u2066Ø${num(D/10)}\u2069 · \u2066L=${num(L)}\u2069 ${tr(" מ'").trim()}`,5,C));
 if(nz)o.push(dm([R,yN],[R,yE],[K,(yN+yE)/2],{tx:String(num(nz/10))}),tt([R+1150,(yN+yE)/2+45],tr('בטון בלבד, ללא ברזל'),2.5,C));
 for(const s of[-1,1])o.push(li([s*(R+60),1700],[s*(R+220),1700],{w:.7}),tt([s*(R+300),1750],I18N?'A':'א',4,C));
 o.push(tt([0,yE+470],`${tr('כיסוי')} ${num(c/10)} ${tr('ס"מ (דוגמה)')} · ${tr('אורך הלולב בטבלה הוא ללא חפיות')}`,2.8));if(cfa)o.push(tt([0,yE+680],tr('הערה: כלונס בשיטת CFA. הכלוב מוחדר אחרי היציקה.'),2.8,RD));
 return{set:{...DSET,N:50,orient:'port'},assets:{},objs:o}}

/* pile cap on two piles */
function pileCap(v){const g=gv(v),D=Math.max(200,g('D',80)*10),h=Math.max(300,g('h',120)*10),s=Math.max(D+50,g('s',0)*10||3*D),cw=Math.max(100,g('cw',50)*10),ov=g('ov',10)*10,db=g('db',20)||20,sb=g('sb',15)||15,dtp=g('dt',12)||12,st=g('st',20)||20,X=s/2+D/2+ov,cb=75,c=50,Lp=1300,N=X>2600?50:X>1500?30:25,k=N/25,o=[],yb=h-cb-db/2,yt=c+dtp/2,xe=X-c-db/2,up=Math.min(h*.3,350),lx=X+330*k,W=D+2*ov,qt=q=>Math.floor((W-100)/(q*10))+1;
 o.push(rc([-X,0],[X,h]),li([-cw/2,-800],[-cw/2,0]),li([cw/2,-800],[cw/2,0]),li([-cw/2-60,-800],[cw/2+60,-800],{w:.25,sh:'brk',eh:3}));
 for(const q of[-1,1]){const x=q*s/2;o.push(li([x-D/2,h],[x-D/2,h+Lp]),li([x+D/2,h],[x+D/2,h+Lp]),li([x,h-60],[x,h+Lp+D*.13+60],{w:.13,lt:'center',col:GR}));
  for(const r of[-1,1])o.push(bar([[x+r*(D/2-88),h+Lp+sY(D/2,r*(D/2-88))-25],[x+r*(D/2-88),yt+60]],20,0,'',null,{ns:1}));const a5=diag(o,x,D/2-74,h+40,h+Lp-70,10,8,.35);if(q>0)o.push(rl(a5,[q*(s/2+D/2+300*k),h+330],1,8,10,5,{ns:1}));cutEnd(o,x,h+Lp,D);
  o.push(rl([x+q*(D/2-85),h+690],[q*(s/2+D/2+300*k),h+860],12,20,0,3,{ns:1}))}
 o.push(bar([[-xe,yb-up],[-xe,yb],[xe,yb],[xe,yb-up]],db,sb,1,[lx,h*.72],{an:[2,.93],nq:qt(sb)}),bar([[-xe,yt+up],[-xe,yt],[xe,yt],[xe,yt+up]],dtp,st,2,[lx,h*.2],{an:[2,.93],nq:qt(st)}));
 const m=Math.max(2,Math.round((2*xe-80)/200));for(let i=0;i<=m;i++){const x=-xe+40+(2*xe-80)*i/m;o.push(dt(x,yb-db/2-8,16),dt(x,yt+dtp/2+7,12))}
 const xc=cw/2-55,yl=yb-db/2-26;for(const q of[-1,1])o.push(bar([[q*xc,-700],[q*xc,yl],[q*(xc+260),yl]],16,0,'',null,{ns:1}));o.push(rl([xc,-330],[cw/2+330*k,-520],8,16,0,4,{Lc:Math.round((700+yl+260)/10)}));
 const y1=h+Lp+D*.13+200*k,ds_=[dm([-s/2,h+Lp],[s/2,h+Lp],[0,y1]),dm([-s/2-D/2,h+Lp],[-s/2+D/2,h+Lp],[-s/2,y1+170*k]),dm([-X,0],[X,0],[0,-1050]),dm([-X,0],[-X,h],[-X-230*k,h/2]),dm([-cw/2,-800],[cw/2,-800],[0,-890])];if(ov)ds_.push(dm([-X,h],[-s/2-D/2,h],[-X+ov/2,h+250]),dm([s/2+D/2,h],[X,h],[X-ov/2,h+250]));
 o.push(...ds_,lv([-X+140,0],'-0.80'),tt([0,-1050-250*k],`${tr('ראש כלונס')} \u2066PC1\u2069 · ${tr('שני כלונסאות')} \u2066Ø${num(D/10)}\u2069`,5,C),tt([0,y1+330*k],`${tr('מרחק בין מרכזים')} = \u2066${num(s/D).toFixed(2).replace(/\.?0+$/,'')}D\u2069 · ${tr('כיסוי תחתון 7.5 ס"מ (דוגמה)')}`));
 if(s<3*D-1)o.push(tt([0,y1+430*k],tr('המרחק קטן מ-3D: לבדוק השפעת קבוצה מול יועץ הקרקע'),3,RD));
 return{set:{...DSET,N,page:'A3'},assets:{},objs:o}}

/* stair flight between two landings: n risers have n-1 treads */
function stairTpl(v){const f=gv(v),n=Math.max(2,Math.min(30,Math.round(f('n',8)))),r=Math.max(50,f('r',17)*10),g=Math.max(100,f('g',28)*10),t=Math.max(80,f('t',15)*10),tp=Math.max(80,f('tp',18)*10),H=n*r,m=r/g,cs=1/Math.hypot(1,m),Ln=1100,xT=(n-1)*g,xR=xT+Ln,o=[],fx=(y,a)=>((t-a)/cs-y)/m,fy=(x,a)=>(t-a)/cs-m*x,N=xT>4500?40:xT>2600?30:25,k=N/25;
 const p=[[-Ln,0],[0,0]];for(let i=0;i<n;i++)p.push([i*g,-(i+1)*r],[i<n-1?(i+1)*g:xR,-(i+1)*r]);p.push([xR,-H+tp],[fx(-H+tp,0),-H+tp],[fx(tp,0),tp],[-Ln,tp]);o.push(pl(p,cl));
 const a1=31,a2=t-32,y1=tp-31,y2=tp-43,e=500*cs,eL=-Ln+40,eR=xR-40,x1=fx(-H+47,a1),x4=fx(-H+tp-31,a2-12),x5=fx(31,a1+12);
 o.push(bar([[eL,y1],[fx(y1,a1),y1],[x1,-H+47],[x1+350,-H+47]],12,15,1,[xT*.36+480*k,-H*.06],{an:[2,.36],n:per(15)}),
  bar([[fx(y2,a2)-350,y2],[fx(y2,a2),y2],[fx(-H+35,a2),-H+35],[eR,-H+35]],10,20,2,[xT*.08,-H*.68-80],{an:[2,.3],n:per(20)}),
  bar([[x4-e,fy(x4-e,a2-12)],[x4,-H+tp-31],[eR,-H+tp-31]],10,20,4,[xR-420,-H+tp+400*k],{an:[2,.5],n:per(20)}),bar([[eL,31],[x5,31],[x5+e,fy(x5+e,a1+12)]],10,20,5,[-Ln+250,-330*k],{an:[1,.35],n:per(20)}));
 let nd=0;for(let x=fx(y1,a1)+200;x<x1-150;x+=250*cs){o.push(dt(x,fy(x,a1+12),8));nd++}const xd=fx(y1,a1)+200+(nd>1?250*cs:0);if(nd)o.push(rl([xd,fy(xd,a1+12)],[xd+500*k,320*k],nd,8,25,3,{Lc:100}));
 const i=Math.floor(n/2),sx=i*g,ix=Math.min(i,n-2)*g,iy=-(Math.min(i,n-2)+1)*r;o.push(dm([0,0],[xT,-H],[xT/2,560*k]),dm([xR,0],[xR,-H],[xR+330*k,-H/2]),dm([ix,iy],[ix+g,iy],[ix+g/2,iy-r-90*k]),dm([sx,-i*r],[sx,-(i+1)*r],[sx-g-60*k,-(i+.5)*r]),dm([-Ln,0],[-Ln,tp],[-Ln-150*k,tp/2]),dm([xR,-H],[xR,-H+tp],[xR+110*k,-H+tp/2]));
 {const x=fx(-H*.5,0),y=-H*.5,q=[x-t*m*cs,y-t*cs];o.push({id:id(),t:'adim',p:[n1([x,y]),n1(q),n1([(x+q[0])/2,(y+q[1])/2])],col:C,th:2.5,tx:' '},tt([x+75*k,y+95*k],String(num(t/10)),2.5,C))}
 o.push(lv([-Ln+500,0],'+0.00'),lv([xT+500,-H],lvS(H/1000)),tt([xT/2,-H-520*k],`${tr('פרט מדרגות')} · ${n} ${tr('רומים')} \u2066${num(r/10)}/${num(g/10)}\u2069`,5,C),tt([xT/2,720*k],`${tr('עובי משטח משופע')} ${num(t/10)} · ${tr('פודסט')} ${num(tp/10)} · ${tr('כיסוי 2.5 ס"מ (דוגמה) · כמויות ל-1 מ\' רוחב')}`));
 return{set:{...DSET,N},assets:{},objs:o}}

const pileP=[['D','קוטר כלונס D (ס"מ)',80],['n','מספר מוטות',12],['db','קוטר מוטות',20,'dia'],['ds','קוטר לולב',8,'dia'],['c','כיסוי (ס"מ)',10]],pileQ=[['tu','צינורות סוניים',true],['nt','כמות צינורות',2],['sp','שומרי מרחק (גלגלים)',true],['sw',"שומרי מרחק כל (מ')",3],['ea','מוט הארקה',true],['cfa','כלונס CFA',false]],
 pileA={nt:v=>nTube(+v.D||80)},pileC=v=>v.cfa?['ok','סימון CFA מוסיף: טבעות קשיחות, מוט אלכסוני, חישוק מרותך והערות']:null;
const del=k=>{const i=TPL.findIndex(t=>t.k===k);if(i>=0)TPL.splice(i,1)};['footing','pilecap','stair'].forEach(del);
TPL.push({k:'pilecap',n:'ראש כלונס',d:'על 2 כלונסאות. קוטר, עובי, מרחק וברזל לבחירה',make:v=>pileCap(v||{}),auto:{s:v=>3*(+v.D||80)},
  p:[['D','קוטר כלונס D (ס"מ)',80],['h','עובי ראש כלונס (ס"מ)',120],['s','מרחק בין כלונסאות (ס"מ)',240],['cw','עובי עמוד / קיר (ס"מ)',50],['ov','בליטה מהכלונס (ס"מ)',10],['db','ברזל תחתון: קוטר',20,'dia'],['sb','ברזל תחתון: פסיעה (ס"מ)',15],['dt','ברזל עליון: קוטר',12,'dia'],['st','ברזל עליון: פסיעה (ס"מ)',20]],
  chk:v=>+v.s<3*v.D-.05?['bad',`⚠ המרחק ${v.s} ס"מ קטן מ-3D (${num(3*v.D)} ס"מ). אפשר להמשיך, אבל יש לבדוק השפעת קבוצה מול יועץ הקרקע.`]:['ok',`✓ המרחק הוא ${num(v.s/v.D).toFixed(2).replace(/\.?0+$/,'')}D`]},
 {k:'pilesec',n:'חתך כלונס',d:'מוטות, לולב, צינורות סוניים, שומרי מרחק ומוט הארקה. סימון CFA',make:v=>pileSec(v||{}),auto:pileA,chk:pileC,p:[...pileP,...pileQ,['det','פרטים מוגדלים',true]]},
 {k:'piledet',n:'פרט כלונס לאורך',d:'לולב בשתי פסיעות, קטע תחתון ללא ברזל',make:v=>pileDet(v||{}),auto:pileA,chk:pileC,p:[pileP[0],['L',"אורך (מ')",12],...pileP.slice(1),['s1','פסיעה בחלק העליון (ס"מ)',10],['ld',"אורך החלק העליון (מ')",3],['s2','פסיעה בהמשך (ס"מ)',20],['nz','קטע תחתון ללא ברזל (ס"מ)',50],...pileQ]},
 {k:'stair',n:'פרט מדרגות',d:'כמות, רום, שלח, עובי משטח ופודסט',make:v=>stairTpl(v||{}),p:[['n','כמות רומים',8],['r','רום (ס"מ)',17],['g','שלח (ס"מ)',28],['t','עובי משטח משופע (ס"מ)',15],['tp','עובי פודסט (ס"מ)',18]],
  chk:v=>{const s=num(2*v.r+ +v.g),b=[];if(s<61||s>63)b.push(`2×${v.r}+${v.g} = ${s}, נדרש 61 עד 63`);if(+v.r>17.5)b.push('רום גדול מ-17.5 ס"מ');if(+v.g<26)b.push('שלח קטן מ-26 ס"מ');return b.length?['bad','⚠ '+b.join('. ')+'. לפי תקנות התכנון והבנייה, סעיף 3.2.2.5']:['ok',`✓ 2×${v.r}+${v.g} = ${s} (נדרש 61 עד 63, תקנות התכנון והבנייה 3.2.2.5)`]}})}
