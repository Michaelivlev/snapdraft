/* ---------- bolts and weld symbols ----------
   Bolt: t:'bolt'. Side view: p = [face of the plates under the head, face of the plates under the nut], so the grip is the
   distance between the two points. View on the head / on the nut: p = [centre].
   bM size, bv side|head|nut, bG grade, bL length (0 = automatic), bW washers 0|1|2, bN lock nut, bC centre line, bF hides what is under it,
   bR turn of the hexagon, bT own text, lab = place of the label (no lab = no label).
   Sizes: bolt ISO 4014, nut ISO 4032 (largest height), washer ISO 7089.
   Weld: t:'weld', p = [arrow tip, corner of the reference line]. Drawn by ISO 2553 system A (SI 2553). ---------- */
/* size: [s, k, pitch, thread length for l<=125 / <=200 / longer, nut height, washer diameter, washer thickness] */
const BOLT={'12':[18,7.5,1.75,30,36,49,10.8,24,2.5],'14':[21,8.8,2,34,40,53,12.8,28,2.5],'16':[24,10,2,38,44,57,14.8,30,3],'18':[27,11.5,2.5,42,48,61,15.8,34,3],'20':[30,12.5,2.5,46,52,65,18,37,3],'22':[34,14,2.5,50,56,69,19.4,39,3],'24':[36,15,3,54,60,73,21.5,44,4],'27':[41,17,3,60,66,79,23.8,50,4],'30':[46,18.7,3.5,66,72,85,25.6,56,4],'33':[50,21,3.5,72,78,91,28.7,60,5],'36':[55,22.5,4,78,84,97,31,66,5],'39':[60,25,4,84,90,103,33.4,72,6],'42':[65,26,4.5,90,96,109,34,78,8],'48':[75,30,5,102,108,121,38,92,8]};
const BGR=['4.6','5.6','8.8','10.9'],BVS=[['side','חתך / מבט צד','bolts'],['head','מבט על הראש','bolth'],['nut','מבט על האום','boltn']];
const boltD=o=>BOLT[o.bM]||BOLT['20'],boltGrip=o=>o.p.length>1?dist(o.p[0],o.p[1]):0;
/* next length that is made: steps of 5 up to 70, 10 up to 160, 20 above */
const boltStd=v=>v<=70?Math.max(25,Math.ceil(v/5)*5):v<=160?Math.ceil(v/10)*10:Math.ceil(v/20)*20;
/* lengths along the bolt, 0 = plate face under the head */
function boltG(o){const[s,k,pi,b1,b2,b3,m,D,t]=boltD(o),d=+o.bM||20,g=boltGrip(o),w=o.bW==null?1:+o.bW,tH=w>1?t:0,tN=w>0?t:0,stack=tH+g+tN+m*(o.bN?2:1),L=+o.bL>0?+o.bL:boltStd(stack+pi),b=L<=125?b1:L<=200?b2:b3;
 return{s,k,pi,m,D,t,d,g,tH,tN,L,stack,e:2*s/Math.sqrt(3),d3:d-1.2269*pi,ls:Math.max(0,L-b)-tH,end:L-tH}}
/* short by a pitch, or the nut meets the part without thread */
function boltBad(o){if(o.p.length<2)return'';const G=boltG(o);return G.L<G.stack+G.pi-.01?'הבורג קצר מדי: אחרי האום צריך לבלוט לפחות צעד הברגה אחד.':G.ls>G.g+G.tN+.01?'הבורג ארוך מדי: האום מגיע לחלק שבלי הברגה.':''}
function boltName(o){if(o.bT)return String(o.bT);return`M${o.bM}`+(o.bv==='side'?'×'+num(boltG(o).L):'')+(o.bG?' '+o.bG:'')}
/* arc a -> b through m */
function arcTo(a,m,b){const A=sub(m,a),B=sub(b,m),c=A[0]*B[1]-A[1]*B[0],l=len(A)*len(B)*dist(a,b);return Math.abs(c)<1e-9?`L${pt(b)}`:`A${num(l/2/Math.abs(c))} ${num(l/2/Math.abs(c))} 0 0 ${c>0?1:0} ${pt(b)}`}
function boltAx(o){const u=o.p.length>1&&dist(o.p[0],o.p[1])>1e-6?nrm(sub(o.p[1],o.p[0])):[1,0],v=perp(u);return(x,y)=>add(o.p[0],add(mul(u,x),mul(v,y)))}
function rBolt(o){const G=boltG(o),{s,k,m,D,t,d,g,tH,tN,e,d3}=G,W=+o.w||.35,thin=Math.min(.18,W*.5),st=stroke(o,W).replace('fill="none"',o.bF===false?'fill="none"':'fill="#fff"'),sn=stroke({...o,lt:'solid'},W),tn=stroke({...o,lt:'solid'},thin),cn=stroke({...o,lt:'center'},thin),ln_=(a,b,q=tn)=>`<path d="M${pt(a)}L${pt(b)}" ${q}/>`;let r='';
 if(o.bv!=='side'){const c=o.p[0],a0=(+o.bR||0)*Math.PI/180,ci=(R_,q)=>`<circle cx="${num(c[0])}" cy="${num(c[1])}" r="${num(R_)}" ${q}/>`;
  /* the hexagon is what one should see: the washer behind it only on request, in a thin line */
  if(o.bE)r+=ci(D/2,st.replace(/stroke-width="[^"]*"/,`stroke-width="${num(P(thin))}"`));
  r+=`<polygon points="${[0,1,2,3,4,5].map(i=>pt(add(c,[e/2*Math.cos(a0+i*Math.PI/3),e/2*Math.sin(a0+i*Math.PI/3)]))).join(' ')}" ${st}/>`;if(o.bv!=='nut')r+=ci(s*.475,tn);
  /* thread seen from its end: full circle outside, three quarters of a circle inside (ISO 6410-1) */
  if(o.bv==='nut'){const q=a=>add(c,[d3/2*Math.cos(a),d3/2*Math.sin(a)]);r+=ci(d/2,sn)+`<path d="M${pt(q(.15))}A${num(d3/2)} ${num(d3/2)} 0 1 1 ${pt(q(1.5*Math.PI+.15))}" ${tn}/>`}
  if(o.bC!==false){const x=(o.bE?Math.max(e,D):e)/2+P(1.5);r+=ln_(add(c,[-x,0]),add(c,[x,0]),cn)+ln_(add(c,[0,-x]),add(c,[0,x]),cn)}
  return r+boltLab(o)}
 const X=boltAx(o),poly=(l,q)=>`<polygon points="${l.map(a=>pt(X(...a))).join(' ')}" ${q}/>`;
 const bx=(x0,x1,y)=>poly([[x0,-y],[x1,-y],[x1,y],[x0,y]],st),y3=d3/2,ch=Math.min((d-d3)/2,G.end/4);
 /* head or nut seen across its corners: three faces, with the corners cut on the free side(s) */
 const hex=(x0,x1,c0,c1)=>{const E=e/2,S=s/2,c=Math.min(.12*(x1-x0)+.6,(x1-x0)*.3),A=c0?x0+c:x0,B=c1?x1-c:x1,out=[];
  if(c0)out.push([A,-E],[x0,-S],[x0,S],[A,E]);else out.push([x0,-E],[x0,E]);if(c1)out.push([B,E],[x1,S],[x1,-S],[B,-E]);else out.push([x1,E],[x1,-E]);
  let z=poly(out,st);for(const y of[-E/2,E/2])z+=ln_(X(A,y),X(B,y),sn);
  for(const[on,a,f]of[[c0,A,x0],[c1,B,x1]])if(on)for(const[y0,y1]of[[-E,-E/2],[-E/2,E/2],[E/2,E]])z+=`<path d="M${pt(X(a,y0))}${arcTo(X(a,y0),X(f,(y0+y1)/2),X(a,y1))}" ${tn}/>`;return z};
 /* the body shows between the plates' faces, and after the last nut */
 const nE=g+tN+m*(o.bN?2:1),E1=Math.max(G.end,1);
 const l0=Math.max(0,G.ls),gE=Math.min(g,E1);
 /* three turns of the thread are really drawn, next to the nut; the rest stays as the usual thin lines */
 const turns=(a,b,n)=>{const q=Math.max(G.pi,P(.7)),c=Math.min(n,Math.floor((b-a)/q+1e-6));return c>0?{n:c,q,a:b-c*q,b}:null},T1=turns(l0,gE,3),
  thr=(x0,x1,t,c)=>{const H=d/2,up=[],dn=[];for(let i=0;i<t.n;i++){const x=t.a+i*t.q;up.push([x,-H],[x+t.q/2,-y3]);dn.push([x,y3],[x+t.q/2,H])}
   let z=poly([[x0,-H],...up,[t.b,-H],...(x1>t.b?[[x1-c,-H],[x1,-y3],[x1,y3],[x1-c,H]]:[]),[t.b,y3],...dn.reverse(),...(x0<t.a-1e-6?[[t.a,H]]:[]),[x0,x0<t.a-1e-6?H:y3]],st);
   for(let i=0;i<t.n;i++){const x=t.a+i*t.q;z+=ln_(X(x,-H),X(x+t.q/2,H))+ln_(X(x+t.q/2,-y3),X(x+t.q,y3))}return z};
 if(g>0)r+=T1?thr(0,gE,T1,0):bx(0,gE,d/2);
 if(E1>nE){const c=Math.min(ch,E1-nE),T2=turns(nE,E1-c,3-(T1?T1.n:0));if(T2){r+=thr(nE,E1,T2,c);if(T2.a-nE>.01)for(const y of[-y3,y3])r+=ln_(X(nE,y),X(T2.a,y))}else{r+=poly([[nE,-d/2],[E1-c,-d/2],[E1,-y3],[E1,y3],[E1-c,d/2],[nE,d/2]],st);if(E1-c>nE)r+=ln_(X(E1-c,-d/2),X(E1-c,d/2));for(const y of[-y3,y3])if(E1-nE>c)r+=ln_(X(nE,y),X(E1,y))}}
 if(l0<gE){const a=T1?T1.a:gE;if(a>l0)for(const y of[-y3,y3])r+=ln_(X(l0,y),X(a,y));if(l0>0)r+=ln_(X(l0,-d/2),X(l0,d/2),sn)}
 if(tH)r+=bx(-tH,0,D/2);r+=hex(-tH-k,-tH,1,0);if(tN)r+=bx(g,g+tN,D/2);r+=hex(g+tN,g+tN+m,1,1);if(o.bN)r+=hex(g+tN+m,g+tN+2*m,1,1);
 if(o.bC!==false)r+=ln_(X(-tH-k-P(2),0),X(Math.max(E1,nE)+P(2),0),cn);
 return r+boltLab(o)}
const boltH=o=>P(+o.th||2.5);
/* the point that the label's line touches: the head, or the edge of the hexagon */
function boltTip(o){const G=boltG(o);if(o.bv!=='side'){const v=sub(o.lab,o.p[0]),L=len(v);return L>G.e/2?add(o.p[0],mul(v,G.s/2/L)):o.p[0]}return boltAx(o)(-G.tH-G.k/2,0)}
function boltLab(o){if(!o.lab)return'';const h=boltH(o),s=boltName(o),a=boltTip(o),L=o.lab,w=tw(s,h)+h*.4,right=L[0]>=a[0],E=add(L,[right?w:-w,0]),q=stroke({...o,lt:'solid'},.18);
 return`<path d="M${pt(a)}L${pt(L)}L${pt(E)}" ${q}/>`+tx([(L[0]+E[0])/2,L[1]-h*.3],s,h,0,o.col,'middle',/[\u0590-\u05FF]/.test(s)?'':' direction="ltr"')}
/* where a new label goes: above the head */
function boltLab0(o){const G=boltG(o),a=o.bv==='side'?boltAx(o)(-G.tH-G.k/2,0):o.p[0];return add(a,[-G.e/2-P(4),-G.e/2-P(6)])}
function boltGeom(o){const G=boltG(o),E=Math.max(G.e,(o.bv==='side'?G.tH||G.tN:o.bE)?G.D:0)/2;let s,box=null;
 if(o.bv!=='side'){const c=o.p[0];box=[c[0]-E,c[1]-E,c[0]+E,c[1]+E];s=[]}
 else{const X=boltAx(o),a=-G.tH-G.k,b=Math.max(G.end,G.stack-G.tH);s=[...chain([X(a,-E),X(b,-E),X(b,E),X(a,E),X(a,-E)]),[X(a,0),X(b,0)]]}
 if(o.lab){const t=boltTip(o),h=boltH(o),w=tw(boltName(o),h)+h*.4,F=add(o.lab,[o.lab[0]>=t[0]?w:-w,0]);s.push([t,o.lab],[o.lab,F],[add(o.lab,[0,-h*1.2]),add(F,[0,-h*1.2])])}
 return{s,box,pad:o.bv==='side'?G.d/2:0}}

/* ----- weld symbol ----- */
const WTY=[['fillet','מילאת (פינה)'],['v','V'],['bev','חצי V'],['y','Y'],['hy','חצי Y'],['u','U'],['j','J'],['sq','השקה ישרה (I)'],['plug','פקק / חריץ']];
const WSD=[['arrow','צד החץ'],['other','הצד השני'],['both','שני הצדדים']];
/* outline of a symbol h high that stands on the line; [lines to draw, width]. y up */
function weldSym(t,h){const S=2**-.5;switch(t){
 case'v':return[['M',[0,h],[h*.577,0],[h*1.155,h]],h*1.155];
 case'bev':return[['M',[0,h],[0,0],'M',[0,0],[h,h]],h];
 case'y':return[['M',[0,h],[h*.5,h*.4],[h,h],'M',[h*.5,h*.4],[h*.5,0]],h];
 case'hy':return[['M',[0,h],[0,0],'M',[0,h*.4],[h*.7,h]],h*.7];
 case'u':{const r=h*.42;return[['M',[0,h],['A',[r*(1-S),h-r*S],[r,h-r]],['A',[r*(1+S),h-r*S],[2*r,h]],'M',[r,h-r],[r,0]],2*r]}
 case'j':{const r=h*.55;return[['M',[0,h],[0,0],'M',[0,h-r],['A',[r*S,h-r*S],[r,h]]],r]}
 case'sq':return[['M',[0,h],[0,0],'M',[h*.35,h],[h*.35,0]],h*.35];
 case'plug':return[['M',[0,0],[0,h*.6],[h*1.1,h*.6],[h*1.1,0]],h*1.1];
}return[['M',[0,0],[0,h],[h,0],[0,0]],h]}
/* finish of the weld face: flat, convex, concave */
function weldFace(t,h,w,c){if(!c)return[];const k=h*.22;let a,b,n;if(t==='fillet'||!WTY.some(x=>x[0]===t)){const d=h*.2;a=[h*.12+d,h*.88+d];b=[h*.88+d,h*.12+d];n=[.707,.707]}else{const y=(t==='plug'?h*.6:h)+h*.28,x=w/2,q=Math.max(w,h*.7)/2;a=[x-q,y];b=[x+q,y];n=[0,1]}
 const m=mul(add(a,b),.5);if(c==='flat')return['M',a,b];return['M',a,['A',add(m,mul(n,c==='convex'?k:-k)),b]]}
const weldSize=o=>+o.wv>0?(o.wt==='fillet'?(['a','z'].includes(o.wa)?o.wa:'a'):'s')+num(o.wv):'';
const weldLen=o=>{const L=+o.wl>0?num(o.wl):'';if(!L)return'';const n=+o.wn>1?Math.round(o.wn):0,e=+o.we>0?num(o.we):'';return(n?n+'×':'')+L+(n&&e?`(${e})`:'')};
function weldG(o){const h=P(+o.wh||3),[S,sw]=weldSym(o.wt,h*1.1),a=weldSize(o),l=weldLen(o),g=h*.45,wa=a?tw(a,h)+g:0,wl=l?tw(l,h)+g:0,fx=o.wc&&o.wt==='fillet'?h*.35:0,body=wa+sw+fx+wl,pad=h*.9,W=body+2*pad,tip=o.p[0],J=o.p[1],right=(J[0]>=tip[0])!==!!o.wx,x0=right?J[0]:J[0]-W,T=String(o.wT||''),hT=h*.85,wT=T?lineW(T,hT,{})+hT*.5:0;
 return{h,S,sw,a,l,g,wa,wl,fx,W,J,tip,right,x0,xs:x0+pad+wa,T,hT,wT,E:[right?J[0]+W:J[0]-W,J[1]],both:o.wd==='both',dn:o.wd==='both'||o.wd==='other',up:o.wd!=='other',gap:h*.38}}
function rWeld(o){const G=weldG(o),{h,J,tip,right}=G,c=o.col,q=stroke({...o,lt:'solid'},+o.w||.35),L=(a,b,x='')=>`<path d="M${pt(a)}L${pt(b)}" ${q}${x}/>`;let s='';
 const v=sub(tip,J),d=len(v);if(d>1e-6){const u=mul(v,1/d),sz=Math.min(P(2.5),d*.6);s+=L(J,sub(tip,mul(u,sz*.8)))+head(tip,u,c,sz)}
 s+=L(J,G.E);if(!G.both)s+=`<path d="M${pt(add(J,[0,G.gap]))}L${pt(add(G.E,[0,G.gap]))}" ${stroke({...o,lt:'solid'},Math.min(.25,+o.w||.35)).replace(/stroke-dasharray="[^"]*"/,'')} stroke-dasharray="${num(P(1.6))} ${num(P(.9))}"/>`;
 /* k = 1: above the line, k = -1: hangs under it (the other side), y0 = the line it stands on */
 const sym=(k,y0)=>{const at=a=>[G.xs+a[0],y0-k*a[1]];let p='',prev=null;for(const e of[...G.S,...weldFace(o.wt,h*1.1,G.sw,o.wc)]){if(e==='M'){prev=null;continue}if(e[0]==='A'){p+=arcTo(at(prev),at(e[1]),at(e[2]));prev=e[2]}else{p+=(prev?'L':'M')+pt(at(e));prev=e}}
  let z=`<path d="${p}" ${q}/>`;const y=k>0?y0-h*.25:y0+h*.95,T=(t,x,w)=>t?tx([x+w/2,y],t,h,0,c,'middle',' direction="ltr"'):'';return z+T(G.a,G.xs-G.wa,G.wa-G.g)+T(G.l,G.xs+G.sw+G.fx+G.g,G.wl-G.g)};
 if(G.up)s+=sym(1,J[1]);if(G.dn)s+=sym(-1,J[1]+(G.both?0:G.gap));
 if(o.wo)s+=`<circle cx="${num(J[0])}" cy="${num(J[1])}" r="${num(h*.38)}" ${q}/>`;
 if(o.wf){const t=add(J,[0,-h*2.1]),m=right?1:-1;s+=L(J,t)+`<path d="M${pt(t)}L${pt(add(t,[m*h*.9,h*.32]))}L${pt(add(t,[0,h*.64]))}Z" fill="${esc(c)}"/>`}
 if(G.T){const m=right?1:-1,k=h*.8;s+=`<path d="M${pt(add(G.E,[m*k,-k]))}L${pt(G.E)}L${pt(add(G.E,[m*k,k]))}" ${q}/>`+tx([G.E[0]+m*(k*.7+G.hT*.25+G.wT/2),G.E[1]+G.hT*.35],G.T,G.hT,0,c,'middle',/[\u0590-\u05FF]/.test(G.T)?'':' direction="ltr"')}
 return s}
function weldGeom(o){const G=weldG(o),m=G.right?1:-1,X=[G.J[0],G.E[0]+(G.T?m*(G.h*.8+G.wT):0)],up=G.up?G.h*(o.wc?1.75:1.35):G.h*.3,t=o.wf?G.h*2.1:up;return{s:[[G.tip,G.J],[add(G.J,[0,-t]),G.J]],box:[Math.min(...X),G.J[1]-up,Math.max(...X),G.J[1]+(G.dn?G.h*1.35+G.gap:G.gap*1.3)]}}

/* ----- new items ----- */
function newBolt(b,ps){const side=defs.bv==='side';let p=ps.slice(0,1);if(side){if(ps.length<2||dist(ps[0],ps[1])<1e-6)return null;const g=+defs.gF>0?+defs.gF:Math.max(1,num(dist(ps[0],ps[1])));p=[ps[0],add(ps[0],mul(nrm(sub(ps[1],ps[0])),g)).map(num)]}
 const o={...b,t:'bolt',p,bM:defs.bM,bv:defs.bv,bG:defs.bG,bL:0,bW:+defs.bW,w:defs.w,lt:defs.lt,th:2.5};for(const k of['bN','bE'])if(defs[k])o[k]=true;for(const k of['bC','bF'])if(defs[k]===false)o[k]=false;if(!side&&+defs.bR)o.bR=+defs.bR;if(defs.bK)o.lab=boltLab0(o).map(num);return o}
const newWeld=(b,ps)=>dist(ps[0],ps[1])<1e-6?null:{...b,t:'weld',p:ps,wt:defs.wt,wa:defs.wa,wv:+defs.wv||0,wd:defs.wd,wh:3,w:defs.w,...(defs.wo?{wo:true}:{}),...(defs.wf?{wf:true}:{})};
/* ----- what may come in from a file, the clipboard or a shared session ----- */
function cleanSteel(o){const one=(k,l,d)=>{if(!l.includes(o[k]))o[k]=d},flag=ks=>{for(const k of ks)if(k in o){if(o[k])o[k]=true;else delete o[k]}},pos=(k,mx)=>{if(k in o)o[k]=Math.min(mx,Math.max(0,+o[k]||0))},txt=k=>{if(k in o){if(o[k])o[k]=String(o[k]).slice(0,300);else delete o[k]}};
 if(o.t==='bolt'){o.bM=String(o.bM);one('bM',Object.keys(BOLT),'20');one('bv',BVS.map(x=>x[0]),'head');if(!o.p.length)o.p=[[0,0]];if(o.bv==='side'&&o.p.length<2)o.p.push(add(o.p[0],[20,0]));o.p.length=Math.min(o.p.length,o.bv==='side'?2:1);o.bG=BGR.includes(String(o.bG))?String(o.bG):'';pos('bL',5000);o.bW=[0,1,2].includes(+o.bW)?+o.bW:1;flag(['bN','bE']);for(const k of['bC','bF'])if(k in o){if(o[k]===false)o[k]=false;else delete o[k]}if('bR' in o)o.bR=+o.bR||0;pos('gp',1e5);txt('bT')}
 if(o.t==='weld'){while(o.p.length<2)o.p.push(o.p[0]?add(o.p[0],[30,-20]):[0,0]);o.p.length=2;one('wt',WTY.map(x=>x[0]),'fillet');one('wd',WSD.map(x=>x[0]),'arrow');one('wa',['a','z'],'a');for(const k of['wv','wn','wl','we'])pos(k,1e6);o.wh=Math.min(50,Math.max(.5,+o.wh||3));flag(['wo','wf','wx']);if('wc' in o&&!['flat','convex','concave'].includes(o.wc))delete o.wc;txt('wT')}
 return o}
{const _c=cleanObj;cleanObj=function(o){_c(o);return o.t==='bolt'||o.t==='weld'?cleanSteel(o):o}}

/* ----- panel ----- */
const chk=(k,v)=>`<input data-k="${k}" type="checkbox"${v?' checked':''}>`;
function steelTop(os,one,T){if(!((!os.length&&tool==='bolt')||T==='bolt'))return'';const o=one||defs;return`<div class="stg vw" role="group" aria-label="תצוגה">${BVS.map(([v,n,i])=>`<button class="st${o.bv===v?' on':''}" data-bv="${v}">${icn(i)}${n}</button>`).join('')}</div>`}
function steelFlds(os,one,T){let h='';
 if((!os.length&&tool==='bolt')||T==='bolt'){const o=one||defs,side=o.bv==='side',G=one&&side?boltG(one):null,bad=one?boltBad(one):'';
  h+=fld('גודל',sl('bM',o.bM,Object.keys(BOLT).map(k=>[k,'M'+k])))+fld('דרגה',sl('bG',o.bG||'',[['','ללא'],...BGR.map(x=>[x,x])]));
  if(side)h+=one?fld('עובי הידוק (מ"מ)',inp('gp',num(G.g),'number','min="1" step="1"'))+fld('אורך הבורג (מ"מ)',inp('bL',one.bL||'','number',`min="0" step="5" placeholder="${esc(tr('אוטומטי')+': '+boltG({...one,bL:0}).L)}"`)):fld('עובי הידוק קבוע (מ"מ)',inp('gF',o.gF||'','number','min="0" step="1" placeholder="לפי שתי לחיצות"'));
  h+=!side?fld('הצג דיסקית מאחור',chk('bE',o.bE)):fld('דיסקיות',sl('bW',o.bW,[[0,'ללא'],[1,'בצד האום'],[2,'בשני הצדדים']]));
  if(side)h+=fld('אום נועל (שני אומים)',chk('bN',o.bN));else h+=fld('סיבוב המשושה',sl('bR',+o.bR||0,[...new Set([0,15,30,45,90,+o.bR||0])].map(a=>[a,num(a)+'°'])));
  h+=fld('הצג שם',chk('bK',one?one.lab:o.bK));if(one&&one.lab)h+=fld('טקסט השם',inp('bT',one.bT,'text',`placeholder="${esc(boltName({...one,bT:''}))}"`));
  h+=fld('קו ציר',chk('bC',o.bC!==false))+fld('מסתיר קווים שמתחתיו',chk('bF',o.bF!==false));
  if(bad)h+=`<p class="note wrn" role="alert">${bad}</p>`;
  h+=`<p class="note">${side?(one?'':esc(HINTS.bolt)+'. ')+'האורך האוטומטי: הידוק, דיסקיות, אום וצעד הברגה אחד, ועיגול לאורך הבא.':esc(HINTS.bolte)+'.'}</p><p class="note">מידות: בורג ISO 4014, אום ISO 4032, דיסקית ISO 7089.</p>`}
 if((!os.length&&tool==='weld')||T==='weld'){const o=one||defs,fl=o.wt==='fillet';
  h+=`<div class="stg wty" role="group" aria-label="סוג הריתוך">${WTY.map(([t,n])=>`<button class="st${o.wt===t?' on':''}" data-wt="${t}">${weldIco(t)}${n}</button>`).join('')}</div>`;
  if(fl)h+=fld('מידה לפי',sl('wa',o.wa,[['a','a – עובי הריתוך'],['z','z – אורך הניצב']]));
  h+=fld(fl?'מידה (מ"מ)':'עומק חדירה s (מ"מ)',inp('wv',o.wv||'','number',`min="0" step="0.5"${fl?'':' placeholder="ריק = חדירה מלאה"'}`))+fld('צד',sl('wd',o.wd,WSD))+fld('ריתוך היקפי',chk('wo',o.wo))+fld('ריתוך באתר (דגל)',chk('wf',o.wf));
  if(one)h+=fld('אורך (מ"מ)',inp('wl',one.wl||'','number','min="0" step="5" placeholder="ריק = לכל האורך"'))+(+one.wl>0?fld('מספר קטעים',inp('wn',one.wn||'','number','min="1" step="1"'))+(+one.wn>1?fld('רווח בין קטעים (מ"מ)',inp('we',one.we||'','number','min="0" step="5"')):''):'')+fld('גימור פני הריתוך',sl('wc',one.wc||'',[['','ללא'],['flat','שטוח'],['convex','קמור'],['concave','קעור']]))+fld('הערה בזנב',inp('wT',one.wT,'text','placeholder="למשל: 135"'))+fld('היפוך קו הייחוס',chk('wx',one.wx))+fld('גובה (מ"מ בדף)',inp('wh',one.wh,'number','min="0.5" max="50" step="0.5"'));
  h+=`<p class="note">${one?'':esc(HINTS.weld)+'. '}הסימון לפי ת"י 2553 (ISO 2553, שיטה A): סימן על הקו הרצוף = צד החץ, על הקו המקווקו = הצד השני.${['bev','hy','j'].includes(o.wt)?' החץ צריך להצביע על הפח שעובד (הפאזה).':''}</p>`}
 return h}
function weldIco(t){const[S,w]=weldSym(t,12),x=12-w/2;let p='',prev=null;const at=a=>[x+a[0],18-a[1]];for(const e of S){if(e==='M'){prev=null;continue}if(e[0]==='A'){p+=arcTo(at(prev),at(e[1]),at(e[2]));prev=e[2]}else{p+=(prev?'L':'M')+pt(at(e));prev=e}}return`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/><path class="a" d="M2 18h20"/></svg>`}
/* a changed field of a bolt or a weld; true = taken care of here */
const STK=['bM','bG','gp','gF','bL','bW','bN','bR','bK','bT','bC','bF','bE','wt','wa','wv','wd','wo','wf','wl','wn','we','wc','wT','wx','wh'];
function setSteel(t,k,v){if(!STK.includes(k))return false;if(t!==defs&&(k[0]==='w'?t.t!=='weld':t.t!=='bolt'))return true;
 if(k==='gp'){v=+v;if(v>0&&t.p&&t.p[1]){const u=boltAx(t);t.p[1]=u(v,0).map(num)}return true}
 if(k==='bK'){if(t===defs)t.bK=!!v;else if(v)t.lab=t.lab||boltLab0(t).map(num);else{delete t.lab;delete t.bT}return true}
 if(k==='wh'){if(+v>0)t.wh=Math.min(50,+v);return true}
 if(['bL','bW','bR','gF','wv','wl','wn','we'].includes(k))v=Math.max(0,+v||0);
 if(t===defs||['bC','bF'].includes(k)?true:!!v)t[k]=v;else if(['bL','bW','bG','wv'].includes(k))t[k]=v;else delete t[k];
 if(['bC','bF'].includes(k)&&v&&t!==defs)delete t[k];return true}
const STP=['bM','bG','bW','bN','bK','wa','wd'];
/* changing the view keeps the grip, so going back to the side view gives the same bolt */
function setBv(o,v){if(o.bv===v)return;if(v==='side'){if(o.p.length<2)o.p=[o.p[0],add(o.p[0],dirOf(+o.ga||0).map(x=>x*(+o.gp||20))).map(num)]}else if(o.p.length>1){o.gp=num(boltGrip(o));o.ga=num(degOf(sub(o.p[1],o.p[0])));o.p=[o.p[0]]}o.bv=v}
panelEl.addEventListener('click',e=>{const b=e.target.closest('[data-bv],[data-wt]');if(!b)return;const k=b.dataset.bv?'bv':'wt',v=b.dataset[k],os=[...sel].map(byId).filter(o=>o&&o.t===(k==='bv'?'bolt':'weld'));if(os.length){os.forEach(o=>k==='bv'?setBv(o,v):o.wt=v);commit()}else{defs[k]=v;setTool(k==='bv'?'bolt':'weld')}});
