/* ---------- cutting parts off a steel section, and a ready beam-to-beam joint. Both open with a right click on the section ----------
   Cut: o.cu = [{a,b,x,w,y,d,r}] in the section's own axes. a = -1 | 1: from the left / right end, w long; 0: x from the left end, w long;
   2: the whole length. b is the same for the height: -1 top, 1 bottom, 0 in the middle (y from the top), 2 whole height; d deep. r = corner radius.
   Cuts hold on to the ends, so they stay when the member is stretched. The area and weight are always of the full section.
   Joint: the main I section keeps its settings in jn = {r:{…}, l:{…}} (right and left side). The drawn parts are ordinary items in one group,
   marked jp = 'r' | 'l', and are made again when the settings change. ---------- */
const polyIn=(q,ls)=>{let c=false;for(const l of ls)for(let i=0,j=l.length-1;i<l.length;j=i++){const a=l[i],b=l[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const polyEd=l=>l.map((q,i)=>[q,l[(i+1)%l.length]]);
/* pieces of the sides S that pass the test, split where they meet the sides O */
function segCut(S,O,keep){const out=[],X=(a,b)=>a[0]*b[1]-a[1]*b[0];for(const[a,b]of S){const r=sub(b,a),ts=[0,1];for(const[c,d]of O){const s=sub(d,c),k=X(r,s);if(Math.abs(k)<1e-12)continue;const t=X(sub(c,a),s)/k,u=X(sub(c,a),r)/k;if(t>1e-9&&t<1-1e-9&&u>=0&&u<=1)ts.push(t)}ts.sort((p,q)=>p-q);
  for(let i=1;i<ts.length;i++){const p=add(a,mul(r,ts[i-1])),q=add(a,mul(r,ts[i]));if(dist(p,q)>1e-6&&keep(mul(add(p,q),.5)))out.push([ts[i-1]?p:a,ts[i]<1?q:b])}}return out}
/* the shape without the part inside B */
function polyCut(ls,B){const A=ls.flatMap(polyEd),E=polyEd(B),sg=[...segCut(A,E,m=>!polyIn(m,[B])),...segCut(E,A,m=>polyIn(m,ls))],out=[];
 while(sg.length){const l=[...sg.pop()];for(;;){const e=l[l.length-1];if(l.length>2&&dist(e,l[0])<1e-4){l.pop();break}const i=sg.findIndex(s=>dist(s[0],e)<1e-4||dist(s[1],e)<1e-4);if(i<0)break;const s=sg.splice(i,1)[0];l.push(dist(s[0],e)<1e-4?s[1]:s[0])}if(l.length>2&&shoe(l)>.01)out.push(l)}return out}
const cutBox=o=>loopsBox(profLocal(o).loops);
/* outline of one cut in the section's axes. A side that runs out of the section is moved far away, so its corner stays sharp */
function cutPoly(k,b){const F=Math.max(b[2]-b[0],b[3]-b[1])+1e3,e=.0007,ax=(a,lo,hi,x,w)=>a===-1?[lo-F,lo+w]:a===1?[hi-w,hi+F]:a===2?[lo-F,hi+F]:[lo+x,lo+x+w],[x0,x1]=ax(k.a,b[0],b[2],k.x||0,k.w),[y0,y1]=ax(k.b,b[1],b[3],k.y||0,k.d),w=x1-x0+2*e,h=y1-y0+2*e;return rrect(w,h,+k.r||0).map(q=>[q[0]+(x0+x1)/2,q[1]+(y0+y1)/2])}
const cutMemo=new Map();
function profCut(o){const key=[!!o.hd,o.fam,o.sz,o.tk,o.view,o.Lm,JSON.stringify(o.cu)].join('|');let S=cutMemo.get(key);if(S)return S;S=profLocal(o);const b=loopsBox(S.loops);for(const k of o.cu){const B=cutPoly(k,b),l=polyCut(S.loops,B);if(!l.length)continue;S={loops:l,lines:S.lines.flatMap(([p,q,ds])=>segCut([[p,q]],polyEd(B),m=>!polyIn(m,[B])).map(s=>[...s,ds]))}}
 if(cutMemo.size>200)cutMemo.clear();cutMemo.set(key,S);return S}
{const _ps=profShape;profShape=function(o){if(!Array.isArray(o.cu)||!o.cu.length)return _ps(o);const S=profCut(o),f=profXf(o);return{loops:S.loops.map(l=>l.map(f)),lines:S.lines.map(([a,b,d])=>[f(a),f(b),d])}}}
const profInv=o=>{const a=(+o.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return q=>{const d=sub(q,o.p[0]),x=d[0]*c+d[1]*s;return[o.mx?-x:x,d[1]*c-d[0]*s]}};
const up5=v=>Math.ceil(v/5-1e-6)*5;
/* h, b, web, flange, root radius of an I or a channel */
const ichK=o=>['I','IN','U','UP'].includes(profD(o).F.k),isI=o=>['I','IN'].includes(profD(o).F.k);
const ichD=o=>{const{d}=profD(o);return{h:d[0],b:d[1],tw:d[2],tf:d[3],r:isI(o)?+d[4]||0:0}};
/* the part inside a rectangle given by two points on the sheet */
function cutBy(o,p,q){const v=profInv(o),A=v(p),B=v(q),b=cutBox(o),x0=Math.min(A[0],B[0]),x1=Math.max(A[0],B[0]),y0=Math.min(A[1],B[1]),y1=Math.max(A[1],B[1]);
 if(x1<=b[0]+.5||x0>=b[2]-.5||y1<=b[1]+.5||y0>=b[3]-.5)return toast('המלבן לא נוגע בפרופיל');const T=2,end=(lo,hi,a,z)=>a<=lo+T?(z>=hi-T?2:-1):z>=hi-T?1:0,a=end(b[0],b[2],x0,x1),c=end(b[1],b[3],y0,y1);
 if(a===2&&c===2)return toast('המלבן מכסה את כל הפרופיל');
 const w=num(a===-1?x1-b[0]:a===1?b[2]-x0:a===2?0:x1-x0),d=num(c===-1?y1-b[1]:c===1?b[3]-y0:c===2?0:y1-y0);
 /* the whole height at one end: the member is simply shorter */
 if(o.view==='side'&&c===2&&(a===1||a===-1)){const f=profXf(o),L=num((+o.Lm||1000)-w);if(L<10)return;o.p[0]=f([a===-1?w/2:-w/2,0]).map(num);o.Lm=L}
 else{const k={a,b:c,w,d,r:o.view==='side'&&c!==2&&a!==2?Math.min(10,num(Math.min(w,d)/2)):0};if(a===0)k.x=num(x0-b[0]);if(c===0)k.y=num(y0-b[1]);o.cu=[...(o.cu||[]),k].slice(-20)}
 setTool('select');sel.clear();sel.add(o.id);commit();toast('החלק נחתך. המידות והרדיוס בחלונית. Ctrl+Z מבטל')}
let pcId=null,pcAt=[0,0];
function cutStart(o){const id=o.id;setTool('pcut');pcId=id}
function cutDone(ps){const o=byId(pcId);if(!o)return setTool('select');cutBy(o,ps[0],ps[1])}
function cutPrev(a,b){const o=byId(pcId);if(!o)return'';const v=profInv(o),f=profXf(o),A=v(a),B=v(b);return`<polygon points="${[A,[B[0],A[1]],B,[A[0],B[1]]].map(q=>pt(f(q))).join(' ')}" fill="rgba(200,55,30,.15)" stroke="#c8371e" stroke-width="${1.2/view.z}" stroke-dasharray="${5/view.z} ${3/view.z}"/>`}
/* cope of one flange at the end that is nearer to the click. Start values fit a beam of the same size */
function copeAt(o,b){const a=profInv(o)(pcAt)[0]<0?-1:1,D=ichD(o);o.cu=[...(o.cu||[]).filter(k=>!(k.a===a&&k.b===b)),{a,b,w:up5((D.b-D.tw)/2),d:up5(D.tf+D.r),r:10}];sel.clear();sel.add(o.id);commit()}
const dirN=v=>Math.abs(v[0])>=Math.abs(v[1])?v[0]<0?'שמאל':'ימין':v[1]<0?'למעלה':'למטה';
function cutFlds(o){if(!o.cu||!o.cu.length)return'';const f=profXf(o),D=q=>sub(f(q),f([0,0])),num_=(i,k,v,n,x='')=>`<div class="f"><label>${n}</label><input data-cu="${i}:${k}" type="number" min="${k==='r'?0:1}" step="1" value="${num(v)}" ${x}></div>`;let h='<h4>חיתוכים</h4>';
 o.cu.forEach((k,i)=>{const nm=[k.b===-1||k.b===1?dirN(D([0,k.b])):'',k.a===-1||k.a===1?dirN(D([k.a,0])):''].filter(Boolean).map(x=>tr(x)).join(', ')||tr('באמצע');h+=`<div class="cuh"><b>${i+1}. ${esc(nm)}</b><button type="button" data-cux="${i}" title="${esc(tr('מחק חיתוך'))}" aria-label="${esc(tr('מחק חיתוך'))}">✕</button></div>`+(k.a===2?'':num_(i,'w',k.w,'אורך (מ"מ)'))+(k.b===2?'':num_(i,'d',k.d,'עומק (מ"מ)'))+num_(i,'r',k.r||0,'רדיוס פינה (מ"מ)')});
 if(o.view==='side'){const b=cutBox(o),H=b[3]-b[1];for(const a of[-1,1]){const l=o.cu.filter(k=>k.a===a&&(k.b===1||k.b===-1));if(l.length)h+=`<div class="f"><label>${tr('גובה שנשאר')} (${tr(dirN(D([a,0])))})</label><input data-cu="h:${a}" type="number" min="1" step="1" value="${num(H-l.reduce((s,k)=>s+k.d,0))}"></div>`}}
 return h}
{const _sf=steelFlds;steelFlds=function(os,one,T){return _sf(os,one,T)+(one&&T==='prof'?cutFlds(one)+'<p class="note">קליק ימני על הפרופיל: חיתוך חלקים, וחיבור קורה או צלע חיזוק.</p>':'')}}
panelEl.addEventListener('change',e=>{const q=e.target.dataset.cu;if(!q)return;const o=byId([...sel][0]),v=+e.target.value,[i,k]=q.split(':');if(!o||!o.cu)return;
 if(i==='h'){const b=cutBox(o),l=o.cu.filter(c=>c.a===+k&&(c.b===1||c.b===-1)),t=b[3]-b[1]-v;if(v>0&&t>0&&l.length)l.forEach(c=>c.d=num(t/l.length));else toast('ערך לא תקין')}
 else{const c=o.cu[+i];if(c&&(k==='r'?v>=0:v>0))c[k]=v}commit()});
panelEl.addEventListener('click',e=>{const b=e.target.closest('[data-cux]');if(!b)return;const o=byId([...sel][0]);if(!o||!o.cu)return;o.cu=o.cu.filter((_,i)=>i!==+b.dataset.cux);if(!o.cu.length)delete o.cu;commit()});

/* ----- joint ----- */
const JK=[['fin','פח גזירה'],['ang','זוויתן'],['end','פח קצה']];
const jnMain=o=>o&&o.t==='prof'&&o.view!=='side'&&isI(o);
/* the values that follow the two sections */
function jnAuto(m,j){const M=ichD(m),S=ichD(j),d=+j.bM;j.c=up5((M.b-M.tw)/2+10-(j.k==='end'?j.tp:j.g));const top=-M.h/2+(+j.off||0),bot=top+S.h,z=M.tf+M.r,nt=up5(Math.max(S.tf+S.r,-M.h/2+z-top)),nb=up5(Math.max(S.tf+S.r,bot-(M.h/2-z)));j.ct=top<-M.h/2+z;j.dt=nt;j.cb=bot>M.h/2-z;j.db=nb;
 const av=S.h-(j.ct?nt:S.tf+S.r)-(j.cb?nb:S.tf+S.r);j.p=up5(3.5*d);j.e=up5(2*d);j.n=Math.max(1,Math.min(4,Math.floor((av-2*j.e)/j.p+1e-6)+1));return j}
function jnNew(m){const D=ichD(m);return jnAuto(m,{k:'fin',fam:m.fam,sz:m.sz,off:0,L:Math.max(500,Math.ceil(D.h*1.5/100)*100),g:10,rr:10,tp:10,bM:D.h<220?'16':D.h<450?'20':'24',bG:'8.8',a:5,st:false,dm:true})}
function jnClean(j){if(!j||typeof j!=='object')return null;const o={},n=(k,lo,hi,d)=>{const v=+j[k];o[k]=Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};o.k=JK.some(x=>x[0]===j.k)?j.k:'fin';o.fam=Object.hasOwn(PR,j.fam)?String(j.fam):'IPE';if(!ichK({fam:o.fam}))o.fam='IPE';o.sz=Object.hasOwn(PR[o.fam].d,j.sz)?String(j.sz):Object.keys(PR[o.fam].d)[0];o.bM=Object.hasOwn(BOLT,j.bM)?String(j.bM):'20';o.bG=BGR.includes(j.bG)?j.bG:'8.8';
 for(const[k,lo,hi,d]of[['off',-2000,2000,0],['L',50,50000,500],['g',0,200,10],['rr',0,200,10],['tp',3,100,10],['c',0,2000,80],['dt',1,2000,30],['db',1,2000,30],['n',1,20,3],['p',10,1000,70],['e',5,500,40],['a',1,50,5]])n(k,lo,hi,d);o.n=Math.round(o.n);for(const k of['ct','cb','st','dm'])o[k]=!!j[k];return o}
/* what is wrong with these values. The spacing and edge rules are Michael's: 3d between bolts, 2d to an edge */
function jnChk(m,j,ot){const M=ichD(m),S=ichD(j),d=+j.bM,G=jnG(m,j),y0=G.top+(j.ct?j.dt:0),y1=G.top+S.h-(j.cb?j.db:0);
 if(y1-y0<20)return'הקיצוץ עמוק מדי, לא נשאר web לחיבור.';
 if(y0<-M.h/2+M.tf&&y1>-M.h/2)return'הקורה מתנגשת בפלנץ העליון. קצץ את הפלנץ העליון או הגדל את העומק.';if(y1>M.h/2-M.tf&&y0<M.h/2)return'הקורה מתנגשת בפלנץ התחתון. קצץ את הפלנץ התחתון או הגדל את העומק.';
 if((j.ct||j.cb)&&G.xe+j.c<M.b/2&&(y0>-M.h/2+M.tf-1e-6||y1<M.h/2-M.tf+1e-6)&&((j.ct&&G.top<-M.h/2+M.tf)||(j.cb&&G.top+S.h>M.h/2-M.tf)))return'אורך הקיצוץ קצר מדי: הפלנץ נוגע בקורה הראשית.';
 if(G.hp>G.y2-G.y1+.5)return'אין מקום לכל הברגים בגובה ה-web. הקטן כמות, מרווח או קוטר.';
 if(ot&&j.k!=='fin'){const t=jnClean(ot);if(t.k!=='fin'){const q=jnG(m,t).ys,r=Math.max(d,+t.bM)*2.5;if(q.length!==G.ys.length||t.bM!==j.bM||q.some((y,i)=>Math.abs(y-G.ys[i])>.5)){if(q.some(y=>G.ys.some(z=>Math.abs(y-z)<r)))return'הברגים משני הצדדים מתנגשים ב-web של הקורה הראשית. קבע אותו סידור ברגים בשני הצדדים, או פח גזירה בצד אחד.'}}}
 if(j.n>1&&j.p<3*d)return'המרווח בין הברגים קטן מ-3d.';if(j.e<2*d)return'המרחק מהקצה קטן מ-2d.';return''}
function jnG(m,j){const M=ichD(m),S=ichD(j),top=-M.h/2+j.off,xw=M.tw/2,xe=xw+(j.k==='end'?j.tp:j.g),y1=Math.max(top+(j.ct?j.dt:S.tf+S.r),-M.h/2+M.tf+M.r),y2=Math.min(top+S.h-(j.cb?j.db:S.tf+S.r),M.h/2-M.tf-M.r),hp=(j.n-1)*j.p+2*j.e,ym=(y1+y2)/2,ys=Array.from({length:j.n},(_,i)=>ym-(j.n-1)*j.p/2+i*j.p);
 let bx=xe+j.e,lx=bx+j.e-xw;
 if(j.k==='ang'){/* the bolts through the beam's web stand clear of the nuts on the main web */
  const B=boltG({bM:j.bM,p:[[0,0],[M.tw+j.tp,0]],bW:1});bx=xw+up5(Math.max(bx-xw,B.end-M.tw+B.e/2+5));lx=[60,70,80,90,100,120,150,200].find(v=>v>=bx-xw+j.e)||up5(bx-xw+j.e)}
 if(j.k==='end')lx=j.tp;return{top,xw,xe,y1,y2,hp,ym,ys,bx,lx}}
/* stiffener between the flanges of the main section. s = side, corners cut for the root radius */
function stiffPts(m,s){const M=ichD(m),f=profXf({...m,mx:false}),x0=M.tw/2,x1=M.b/2,y=M.h/2-M.tf,k=Math.min(Math.max(15,up5(M.r+5)),(x1-x0)/2,y/2);return[[x0+k,-y],[x1,-y],[x1,y],[x0+k,y],[x0,y-k],[x0,-y+k]].map(q=>f([s*q[0],q[1]]).map(num))}
const stiffObj=(m,s)=>({id:nid(),t:'pline',closed:true,p:stiffPts(m,s),col:m.col,w:.35,lt:'solid',fill:'solid',fc:'#ffffff'});
/* end plates or angles on both sides with the same rows: one set of bolts goes through both, drawn with the right side */
const jnRows=(m,j)=>[j.bM,...jnG(m,j).ys.map(num)].join(),jnShare=(m,a,b)=>!!a&&!!b&&a.k!=='fin'&&b.k!=='fin'&&jnRows(m,a)===jnRows(m,b);
function jnObjs(m,side,j,ot){const sh=ot&&jnShare(m,j,ot=jnClean(ot)),s=side==='l'?-1:1,M=ichD(m),S=ichD(j),G=jnG(m,j),f0=profXf({...m,mx:false}),f=(x,y)=>f0([s*x,y]).map(num),c=m.col,O=[],near_=s===1?-1:1,pl=(l,x={})=>O.push({id:nid(),t:'pline',closed:true,p:l.map(q=>f(...q)),col:c,w:.35,lt:'solid',fill:'solid',fc:'#ffffff',...x}),li=(a,b,x={})=>O.push({id:nid(),t:'line',p:[f(...a),f(...b)],col:c,w:.35,lt:'solid',...x});
 const cu=[];if(j.ct)cu.push({a:near_,b:-1,w:j.c,d:j.dt,r:j.rr});if(j.cb)cu.push({a:near_,b:1,w:j.c,d:j.db,r:j.rr});
 O.push({id:nid(),t:'prof',p:[f(G.xe+j.L/2,G.top+S.h/2)],fam:j.fam,sz:j.sz,tk:m.tk,view:'side',Lm:j.L,rot:+m.rot||0,mx:false,w:+m.w||.35,lt:'solid',fill:'solid',fc:'#ffffff',col:c,tl:profLabel({fam:j.fam,sz:j.sz,view:'sec'}),sl:true,...(cu.length?{cu}:{})});
 if(j.st)O.push(stiffObj(m,-s));
 const a=G.ym-G.hp/2,b=G.ym+G.hp/2,W=G.xw+G.lx,wd=(t,J)=>O.push({id:nid(),t:'weld',p:[f(...t),f(...J)],wt:'fillet',wa:'a',wv:j.a,wd:'both',wh:3,w:.25,col:c}),B=(p,x)=>O.push({id:nid(),t:'bolt',p:p.map(q=>f(...q)),bM:j.bM,bG:j.bG,bL:0,bW:1,w:.35,lt:'solid',th:2.5,col:c,...x}),nm=(j.n>1?j.n:'')+'M'+j.bM+' '+j.bG;
 pl([[G.xw,a],[W,a],[W,b],[G.xw,b]]);
 if(j.k==='ang')li([G.xw+j.tp,a],[G.xw+j.tp,b]);if(j.k!=='end')li([G.xe,a],[G.xe,b],{w:.18,lt:'dash'});
 if(j.k!=='fin'&&!(sh&&side==='l'))G.ys.forEach((y,i)=>B([[-M.tw/2-(sh?ot.tp:0),y],[G.xw+(j.k==='end'?j.tp:j.tp),y]],{bv:'side',...(i===j.n-1?{lab:sh?f(-Math.max(M.b/2,G.xe+j.c)-P(14),G.ym+P(G.ys.length%2?4:0)):f(-M.b/2-P(6),y+P(8)),bT:nm}:{})}));
 if(j.k!=='end')G.ys.forEach((y,i)=>B([[G.bx,y]],{bv:'head',...(i===j.n-1?{lab:f(Math.max(W,G.xe+j.c)+P(20),b+P(3)),bT:nm}:{})}));
 if(j.k==='fin')wd([G.xw,a+Math.min(10,G.hp/4)],[-M.b/2-P(8),a+P(9)]);if(j.k==='end')wd([G.xe,b-Math.min(10,G.hp/4)],[G.xe+j.c+P(12),b+P(2)]);
 if(j.st){/* between two bolts, so the arrow does not land on a nut */const y=j.k==='fin'?(a+b)/2:j.n>1?(G.ys[0]+G.ys[1])/2:a+5;wd([-M.tw/2,y],[-M.b/2-P(8),y+P(j.k==='fin'?4:0)])}
 if(j.dm){const D=(p,q,t)=>O.push({id:nid(),t:'adim',p:[f(...p),f(...q),f(...t)],th:2.5,um:true,col:c}),X=Math.max(W,G.xe+j.c)+P(7),t=G.top,z=t+S.h;if(j.ct){D([G.xe,t],[G.xe+j.c,t],[G.xe+j.c/2,Math.min(t,-M.h/2)-P(7)]);D([G.xe+j.c,t],[G.xe+j.c,t+j.dt],[X,t+j.dt/2])}if(j.cb)D([G.xe+j.c,z-j.db],[G.xe+j.c,z],[X,z-j.db/2]);const bx=j.k==='end'?G.xw+j.tp:G.bx;for(let i=1;i<j.n;i++)D([bx,G.ys[i-1]],[bx,G.ys[i]],[X,(G.ys[i-1]+G.ys[i])/2]);
  const th=(j.k==='ang'?`L${num(G.lx)}×${num(j.tp)}`:`PL ${num(j.tp)}`)+` L=${num(G.hp)}`,tx0=(j.cb?z:Math.max(z,M.h/2))+P(8),q=[j.k==='end'?G.xw+j.tp/2:W-Math.min(8,G.lx/4),b-4],r=[Math.max(W,G.xe+j.c)+P(4),tx0];li(q,r,{w:.18,e1:'dot'});/* the drawing may be in cm, the dimensions of a steel detail are always in mm */O.push({id:nid(),t:'text',p:[add(f(...r),[s*(tw(th,P(2.5))/2+P(1.5)),P(1)])],s:th,th:2.5,col:c})}
 return O}
const jnOld=(m,side)=>m.gid?doc.objs.filter(o=>o.jp===side&&o.gid===m.gid):[];
function jnPut(m,side,j){const ot=side==='r'?'l':'r',oj=m.jn&&m.jn[ot];
 /* a beam comes in where the other side's joint has its stiffener: the stiffener gives way */
 if(j&&oj){j.st=false;if(oj.st){const n={...jnClean(oj),st:false};jnPut1(m,ot,n);toast('צלע החיזוק הוסרה, כי עכשיו יש קורה בצד הזה')}}
 const was=jnShare(m,oj&&jnClean(oj),m.jn&&m.jn[side]&&jnClean(m.jn[side]));jnPut1(m,side,j);/* the right side is put in first, so it lies on top with the bolts of both */
 if(oj&&(was||j&&jnShare(m,j,jnClean(oj))))for(const q of['r','l'])if(m.jn&&m.jn[q])jnPut1(m,q,jnClean(m.jn[q]));setTool('select');sel.clear();grpIds(m).forEach(i=>sel.add(i));commit()}
function jnPut1(m,side,j){const old=new Set(jnOld(m,side));if(!m.gid||doc.objs.some(o=>o!==m&&o.gid===m.gid&&!o.jp&&!o.jn))m.gid=m.gid||nid();doc.objs=doc.objs.filter(o=>!old.has(o));m.jn={...(m.jn||{})};if(j){m.jn[side]=j;const N=jnObjs(m,side,j,m.jn[side==='r'?'l':'r']);if([...old].some(o=>o.hd))N.filter(canBack).forEach(o=>o.hd=true);N.forEach(o=>{o.gid=m.gid;o.jp=side});doc.objs.splice(doc.objs.indexOf(m)+1,0,...N)}else{delete m.jn[side];if(!Object.keys(m.jn).length){delete m.jn;if(!doc.objs.some(o=>o!==m&&o.gid===m.gid))delete m.gid}}}
/* the form, with a live picture */
const jnDlg=document.createElement('dialog');jnDlg.id='jnDlg';document.body.append(jnDlg);
function jnOpen(m,side){const was=m.jn&&m.jn[side],J=was?jnClean(was):jnNew(m),had=!!was;let h=0;
 const f=(k,l,v,x='min="0" step="1"')=>`<label>${esc(tr(l))}<input data-j="${k}" type="number" ${x} value="${num(v)}"></label>`,s=(k,l,v,o)=>`<label>${esc(tr(l))}<select data-j="${k}">${o.map(([a,b])=>`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(tr(b))}</option>`).join('')}</select></label>`,c=(k,l,v)=>`<label class="chk"><input data-j="${k}" type="checkbox"${v?' checked':''}>${esc(tr(l))}</label>`,hw=()=>num(ichD(J).h-(J.ct?J.dt:0)-(J.cb?J.db:0));
 const draw=()=>{const H=t=>`<h4>${esc(tr(t))}</h4>`;jnDlg.innerHTML=`<form method="dialog"><h3>${esc(tr('חיבור קורה לקורה'))}</h3><div class="tpf"><div>
  ${H('סוג החיבור')}<div class="acts" role="group">${JK.map(([k,n])=>`<button type="button" class="seg" data-jk="${k}" aria-pressed="${J.k===k}">${esc(tr(n))}</button>`).join('')}</div>
  ${H('קורה מתחברת')}<div class="arr">${s('fam','סוג פרופיל',J.fam,[...new Set([...profFams(),J.fam])].filter(k=>ichK({fam:k})).map(k=>[k,k]))}${s('sz','גודל',J.sz,Object.keys(PR[J.fam].d).map(k=>[k,k]))}${f('off','ירידה מהפלנץ העליון (מ"מ)',J.off,'step="5"')}${f('L','אורך מצויר (מ"מ)',J.L,'min="50" step="50"')}</div>
  ${H('קיצוץ')}<div class="arr">${c('ct','קצץ פלנץ עליון',J.ct)}${c('cb','קצץ פלנץ תחתון',J.cb)}${f('dt','עומק למעלה (מ"מ)',J.dt)}${f('db','עומק למטה (מ"מ)',J.db)}${f('hw','גובה web שנשאר (מ"מ)',hw())}${f('c','אורך הקיצוץ (מ"מ)',J.c)}${f('rr','רדיוס פינה (מ"מ)',J.rr)}${J.k==='end'?'':f('g','מרווח מה-web (מ"מ)',J.g)}</div>
  ${H('ברגים')}<div class="arr">${s('bM','גודל',J.bM,Object.keys(BOLT).map(k=>[k,'M'+k]))}${s('bG','דרגה',J.bG,BGR.map(k=>[k,k]))}${f('n','כמות בטור',J.n,'min="1" max="20" step="1"')}${f('p','מרווח בין ברגים (מ"מ)',J.p,'min="10" step="5"')}${f('e','מרחק מהקצה (מ"מ)',J.e,'min="5" step="5"')}${f('tp',J.k==='ang'?'עובי הזוויתן (מ"מ)':'עובי הפח (מ"מ)',J.tp,'min="3" step="1"')}${J.k==='ang'&&!J.st?'':f('a','ריתוך a (מ"מ)',J.a,'min="1" step="1"')}</div>
  <div class="arr">${m.jn&&m.jn[side==='r'?'l':'r']?'':c('st','צלע חיזוק מהצד השני',J.st)}${c('dm','מידות וכיתובים',J.dm)}</div>
  <div class="jnb"><p id="jnW" class="note wrn" role="status"></p><div class="acts"><button type="button" class="pri" data-jg="ok">${esc(tr(had?'עדכן חיבור':'הוסף חיבור'))}</button>${had?`<button type="button" class="dng" data-jg="del">${esc(tr('הסר חיבור'))}</button>`:''}<button value="x">${esc(tr('ביטול'))}</button></div></div>
  <p class="note">${esc(tr('שרטוט בלבד, בלי חישוב חוזק. אחרי ההוספה אפשר להזיז ולשנות כל חלק. "עדכן חיבור" מצייר את החלקים מחדש.'))}</p></div><div class="tpv"><img id="jnV" alt=""></div></div></form>`;show()};
 const show=()=>{const w=jnChk(m,J,m.jn&&m.jn[side==='r'?'l':'r']);$('#jnW').textContent=w?tr(w):'';$('#jnW').hidden=!w;try{const mm={...JSON.parse(JSON.stringify(m)),gid:undefined,jn:undefined},x=withProj({set:{...doc.set},objs:[mm,...jnObjs(mm,side,J,m.jn&&m.jn[side==='r'?'l':'r'])]},exportSvg);if(x)$('#jnV').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x.s)}catch(_){}};
 jnDlg.oninput=e=>{const k=e.target.dataset.j;if(!k)return;const el=e.target,v=el.type==='checkbox'?el.checked:el.tagName==='SELECT'?el.value:+el.value;if(el.type==='number'&&(el.value===''||!Number.isFinite(v)))return;
  if(k==='fam'){J.fam=v;const ks=Object.keys(PR[v].d);if(!ks.includes(J.sz))J.sz=ks[Math.floor(ks.length/3)];jnAuto(m,J);return draw()}if(k==='sz'||k==='bM'){J[k]=v;jnAuto(m,J);return draw()}
  if(k==='hw'){const t=ichD(J).h-v,l=[J.ct&&'dt',J.cb&&'db'].filter(Boolean);if(l.length&&t>0){l.forEach(q=>{J[q]=num(t/l.length);jnDlg.querySelector(`[data-j=${q}]`).value=J[q]})}}
  else{J[k]=v;if(k==='off'){const q={...J};jnAuto(m,q);for(const x of['ct','dt','cb','db','n'])J[x]=q[x];for(const x of['dt','db','n'])jnDlg.querySelector(`[data-j=${x}]`).value=J[x];for(const x of['ct','cb'])jnDlg.querySelector(`[data-j=${x}]`).checked=J[x]}if(['dt','db','ct','cb','off'].includes(k))jnDlg.querySelector('[data-j=hw]').value=hw()}
  clearTimeout(h);h=setTimeout(show,100)};
 jnDlg.onclick=e=>{const t=e.target.closest('[data-jk]');if(t){J.k=t.dataset.jk;const q={...J};jnAuto(m,q);J.c=q.c;return draw()}const g=e.target.closest('[data-jg]');if(!g)return;jnDlg.close();jnPut(m,side,g.dataset.jg==='ok'?jnClean(J):null)};
 draw();jnDlg.showModal()}

/* ----- right click ----- */
const jnOf=o=>o.jn?o:o.jp&&o.gid?doc.objs.find(x=>x.gid===o.gid&&x.jn&&x.jn[o.jp]):null;
{const _oc=openCtx;openCtx=function(e,raw){_oc(e,raw);if(ctxV>=0||PDF.on)return;const o=pick(raw,true);if(!o||o.lock)return;pcAt=raw;pcId=o.id;const L=[],m=jnOf(o);
 const M=m||(jnMain(o)?o:null);if(M){const j=M.jn||{};for(const s of['r','l'])L.push(['jn'+s,j[s]?s==='r'?'עריכת החיבור מימין…':'עריכת החיבור משמאל…':s==='r'?'חבר קורה מימין…':'חבר קורה משמאל…'])}
 if(o.t==='prof'){if(o.view==='side'){if(ichK(o))L.push(['cpt','קצץ פלנץ עליון בקצה הזה'],['cpb','קצץ פלנץ תחתון בקצה הזה'])}else if(M===o)L.push(['sfr','צלע חיזוק מימין'],['sfl','צלע חיזוק משמאל'])
  if(canBack(o))L.push(['hdn',o.hd?'קווים פנימיים מלאים (מבט מהצד הפתוח)':'קווים פנימיים מקווקווים (מבט מהגב)']);
  L.push(['pcut','חתוך חלק במלבן']);if(o.cu)L.push(['pcx','בטל את כל החיתוכים'])}
 if(!L.length)return;ctxEl.insertAdjacentHTML('afterbegin',L.map(([a,t])=>`<button role="menuitem" data-x="${a}">${esc(tr(t))}</button>`).join('')+'<hr>');const r=ctxEl.getBoundingClientRect();ctxEl.style.top=Math.max(6,Math.min(innerHeight-r.height-6,e.clientY+2))+'px'}}
const pcO=()=>byId(pcId),stiffAdd=s=>{const m=pcO();if(!m)return;const o=stiffObj(m,s);if(m.gid)o.gid=m.gid;doc.objs.splice(doc.objs.indexOf(m)+1,0,o);commit()};
Object.assign(XA,{hdn:()=>{const o=pcO();if(!o)return;const v=!o.hd;for(const q of sel.has(o.id)?[...sel].map(byId).filter(x=>canBack(x)&&!x.lock):[o])if(v)q.hd=true;else delete q.hd;commit()},pcut:()=>{const o=pcO();if(o)cutStart(o)},pcx:()=>{const o=pcO();if(o){delete o.cu;commit()}},cpt:()=>{const o=pcO();if(o)copeAt(o,-1)},cpb:()=>{const o=pcO();if(o)copeAt(o,1)},jnr:()=>{const o=pcO(),m=o&&(jnOf(o)||o);if(m)jnOpen(m,'r')},jnl:()=>{const o=pcO(),m=o&&(jnOf(o)||o);if(m)jnOpen(m,'l')},sfr:()=>stiffAdd(1),sfl:()=>stiffAdd(-1)});
{const _c=cleanObj;cleanObj=function(o){_c(o);if('hd' in o){if(o.t==='prof'&&o.hd===true)o.hd=true;else delete o.hd}if('cu' in o){if(o.t==='prof'&&Array.isArray(o.cu)&&o.cu.length){o.cu=o.cu.slice(0,20).filter(k=>k&&typeof k==='object').map(k=>{const r={},n=v=>Math.min(1e6,Math.max(0,+v||0));for(const q of['a','b'])r[q]=[-1,0,1,2].includes(k[q])?k[q]:0;for(const q of['x','w','y','d','r'])if(k[q]!=null)r[q]=n(k[q]);r.w=r.w||0;r.d=r.d||0;return r})}else delete o.cu}
 if('jp' in o&&!['r','l'].includes(o.jp))delete o.jp;if('jn' in o){const j=o.jn,r={};if(j&&typeof j==='object'&&jnMain(o))for(const k of['r','l']){const q=jnClean(j[k]);if(q)r[k]=q}if(Object.keys(r).length)o.jn=r;else delete o.jn}return o}}
