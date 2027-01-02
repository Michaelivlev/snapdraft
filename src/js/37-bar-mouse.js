/* ---------- rebar with the mouse: turn handle, stretch handles of bars, stirrups and cross-ties,
   and a cross-tie hooked between two bars of a section ---------- */
const LOCK_TOL=6;
/* nearest of 0/30/45/60/90... degrees, or null when none is close enough */
function lockA(deg,tol){let b=null,bd=tol;for(let k=0;k<360;k+=15){if(k%30&&k%45)continue;const d=Math.abs((((deg-k)%360)+540)%360-180);if(d<bd){bd=d;b=k}}return b}
const degOf=v=>angOf(v)*180/Math.PI,dirOf=a=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)];
/* the angle as an engineer reads it: 0-180, counter-clockwise, y up */
const showA=a=>Math.round((((-a)%180)+180)%180*10)/10;
const tieKind=o=>o.t==='bar'&&o.hk===2&&!o.fr?(o.p.length===9||o.tor?'s':o.p.length===6?'t':null):null;
const canTurn=o=>!!o&&!o.hl&&!o.lock&&['bar','line','arrow','pline','pen','area','arc','bolt'].includes(o.t);
/* diameter of the bar inside the hooks, read back from the drawn hook */
const hookBd=(o,m)=>{if(o.bd)return o.bd;const d=+o.d||8,k=dist(o.p[1],o.p[2]);return k<m*.299&&k>d?num(k-d):2*d};
/* frame of a stirrup: corner, two unit directions and the size */
function stirG(o){const A=o.p[o.tor?6:2],U=sub(o.p[o.tor?7:5],A),V=sub(o.p[o.tor?5:3],A);return{A:[...A],u:nrm(U),v:nrm(V),W:len(U),H:len(V)}}
const mainSeg=o=>{const k=o.hk||0,p=o.p;let b=-1,r=0;if(tieKind(o)==='s')return degOf(stirG(o).v);for(let i=1+k;i<p.length-k;i++){const d=dist(p[i-1],p[i]);if(d>b+1e-6){b=d;r=degOf(sub(p[i],p[i-1]))}}return r};
/* handles: {q:[x,y], k:'turn'|'stir'|'tie'|'side'} */
function barHs(){if(tool!=='select'||sel.size!==1||edOb())return[];const o=byId([...sel][0]);if(o&&o.t==='prof'&&o.view==='side'&&!o.lock)return sideE(o).map((q,i)=>({k:'pe',o,i,q}));if(!canTurn(o)||o.p.length<2)return[];const r=[],b=boxOf(o.p),k=tieKind(o);
 if(k==='s'){const g=stirG(o);for(const ix of[0,.5,1])for(const iy of[0,.5,1])if(ix!==.5||iy!==.5)r.push({k:'stir',o,ix,iy,q:add(g.A,add(mul(g.u,g.W*ix),mul(g.v,g.H*iy)))})}
 else if(k==='t')for(const i of[2,3])r.push({k:'tie',o,i,q:o.p[i]});
 else if(o.t==='bar'&&o.p.length>2&&o.p.length<=12){const a=anH(o);const hk=o.hk||0;for(let i=1+hk;i<o.p.length-hk;i++){const at=t=>add(o.p[i-1],mul(sub(o.p[i],o.p[i-1]),t));let q=at(.5);if(a&&near(a,q,15))q=at(.3);if(dist(o.p[i-1],o.p[i])*view.z>44)r.push({k:'side',o,i,q})}}
 const t=toS([(b[0]+b[2])/2,b[1]]),up=t[1]>44,bt=toS([0,b[3]])[1];r.push({k:'turn',o,q:toW0([t[0],up?t[1]-30:bt+30]),c:[(b[0]+b[2])/2,(b[1]+b[3])/2],s:[t[0],up?t[1]-6:bt+6]});return r}
const toW0=s=>[s[0]/view.z+view.x,s[1]/view.z+view.y];
function barOv(){let s='';for(const h of barHs()){const q=toS(h.q);
  if(h.k==='turn'){if(drag&&drag.mode==='fn'&&!drag.turn)continue;s+=`<line x1="${h.s[0]}" y1="${h.s[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#2563eb"/><g data-bh="turn"><title>${esc(tr('סיבוב. ננעל ב-30°, 45°, 60°, 90°. Alt מבטל נעילה'))}</title><circle cx="${q[0]}" cy="${q[1]}" r="9" fill="#fff" stroke="#2563eb" stroke-width="1.6"/><path d="M${q[0]+4} ${q[1]-2.500}a4.500 4.500 0 1 0 .4 3.500M${q[0]+4.600} ${q[1]-5}v3h-3" fill="none" stroke="#2563eb" stroke-width="1.6"/></g>`}
  else if(h.k==='side')s+=`<path d="M${q[0]} ${q[1]-6}l6 6-6 6-6-6z" fill="#fff" stroke="#2563eb" stroke-width="1.5"/>`;
  else s+=`<rect x="${q[0]-5}" y="${q[1]-5}" width="10" height="10" fill="#fff" stroke="#2563eb" stroke-width="1.5"/>`}
 if(drag&&drag.deg!=null&&drag.at){const q=toS(drag.at),t=drag.deg+'°'+(drag.lock?' 🔒':'');s+=`<g transform="translate(${q[0]+16} ${q[1]-30})"><rect width="${t.length*8+14}" height="22" rx="5" fill="${drag.lock?'#15803d':'#1B2838'}"/><text x="7" y="15.500" font-size="13" fill="#fff" ${FONT} direction="ltr">${t}</text></g>`}
 return s}
function barDown(raw){const hs=barHs(),h=hs.find(x=>near(x.q,raw,x.k==='turn'?12:9));if(!h)return false;
 const o=h.o,S=JSON.parse(JSON.stringify(o)),go=fn=>{drag={mode:'fn',fn};return true};
 if(h.k==='pe'){const E=sideE(S),F=E[1-h.i];return go((w,e)=>{const r=lockEnd(F,snap(w,e,o),w,e),g=h.i?sideG(F,r.q,S):sideG(r.q,F,S);if(!g)return;o.p=g.p;o.Lm=g.Lm;o.rot=g.rot;Object.assign(drag,r.o,{at:w})})}
 if(h.k==='turn'){const c=h.c,a0=degOf(sub(raw,c)),base=mainSeg(o);go((w,e)=>{let a=base+degOf(sub(w,c))-a0;const l=e.altKey?null:lockA(a,LOCK_TOL);a=l!=null?l:Math.round(a);const d=a-base;o.p=S.p.map(q=>turnP(q,c,d).map(num));if(S.lab)o.lab=turnP(S.lab,c,d).map(num);if(o.stH||o.tiL){const r=num((((+S.ra||0)+d)%360+360)%360);if(r)o.ra=r;else delete o.ra}drag.deg=showA(a);drag.lock=l!=null;drag.at=w});drag.turn=true;return true}
 if(h.k==='stir'){const g=stirG(S),bd=hookBd(S,Math.min(g.W,g.H)),R10=(v,e)=>e.altKey?num(v):Math.round(v/10)*10;return go((w,e)=>{const q=snap(w,e,o),r=sub(q,g.A);let x0=0,x1=g.W,y0=0,y1=g.H;const lx=dot(r,g.u),ly=dot(r,g.v);
   if(h.ix===1)x1=Math.max(50,R10(lx,e));if(h.ix===0)x0=Math.min(g.W-50,g.W-R10(g.W-lx,e));if(h.iy===1)y1=Math.max(50,R10(ly,e));if(h.iy===0)y0=Math.min(g.H-50,g.H-R10(g.H-ly,e));
   o.p=(o.tor?torP:stirP)(x0,y0,x1,y1,+o.d||8,bd).map(p=>add(g.A,add(mul(g.u,p[0]),mul(g.v,p[1]))).map(num));o.bd=bd;if(o.stH){o.stB=num((x1-x0)/10);o.stH=num((y1-y0)/10)}})}
 if(h.k==='tie'){const j=h.i===2?3:2,F=S.p[j],bd=hookBd(S,dist(S.p[2],S.p[3])),sd=dot(sub(S.p[1],S.p[2]),perp(nrm(sub(S.p[3],S.p[2]))))<0?-1:1;return go((w,e)=>{let q=snap(w,e,o);const r=lockEnd(F,q,w,e);q=r.q;if(dist(q,F)<50)return;const a=j===2?F:q,b=j===2?q:F;o.p=tieP(a,b,sd,+o.d||8,bd);o.bd=bd;o.tiL=num(dist(a,b)/10);const v=o.tiD!=='h',ra=num(((degOf(sub(b,a))-(v?90:0))%360+360)%360);o.tiD=v?'v':'h';if(ra)o.ra=ra;else delete o.ra;if(sd<0)o.ef=true;else delete o.ef;Object.assign(drag,r.o,{at:w})})}
 /* side of a bent bar: moves parallel to itself, the neighbours stretch */
 const i=h.i,A=S.p[i-1],n=perp(nrm(sub(S.p[i],A)));return go((w,e)=>{let d=dot(sub(w,raw),n);if(!e.altKey)d=Math.round(d/10)*10;if(o.hk){hkMove(o,S,[[i-1,add(A,mul(n,d))],[i,add(S.p[i],mul(n,d))]]);return}o.p=S.p.map(q=>[...q]);o.p[i-1]=add(A,mul(n,d)).map(num);o.p[i]=add(S.p[i],mul(n,d)).map(num)})}
/* the free end q of a side that starts at f: lock the angle, keep whole centimetres */
function lockEnd(f,q,raw,e){const a=degOf(sub(raw,f));if(e.altKey||snapMk)return{q,o:{deg:showA(degOf(sub(q,f))),lock:false}};const l=lockA(a,4);if(l==null)return{q,o:{deg:showA(degOf(sub(q,f))),lock:false}};return{q:add(f,mul(dirOf(l),Math.round(dist(f,raw)/10)*10)).map(num),o:{deg:showA(l),lock:true}}}
/* dragging the end of a drawn bar uses the same lock */
function barLock(d,w,raw,e){const o=d.o,i=o.t==='bar'?o.p.indexOf(d.h):-1,n=o.p.length;if(i<0||(i&&i!==n-1)||n>12)return w;const r=lockEnd(o.p[i?i-1:1],w,raw,e);Object.assign(d,r.o,{at:raw});return r.q}

/* ----- cross-tie in a section: click a bar, then the bar opposite ----- */
let tieA=null;
const dotAt=w=>{let b=null,bd=12/view.z;for(const o of doc.objs)if(o.t==='dot'){const d=Math.max(0,dist(o.p[0],w)-o.d/2);if(d<bd){bd=d;b=o}}return b};
/* the stirrup around a point: the new tie takes its diameter, quantity and spacing */
const stirAt=w=>doc.objs.find(o=>{if(tieKind(o)!=='s')return false;const g=stirG(o),r=sub(w,g.A),x=dot(r,g.u),y=dot(r,g.v);return x>0&&y>0&&x<g.W&&y<g.H});
function tieBetween(a,b,da,db,st){const d=st?+st.d:+defs.d||8,bd=Math.max(da,db),of=(bd+d)/2,u=nrm(sub(b,a)),sd=defs.ef2?-1:1,n=mul(perp(u),sd),A=add(a,add(mul(n,-of),mul(u,-of))),B=add(b,add(mul(n,-of),mul(u,of)));
 const ra=num(((degOf(u)-90)%360+360)%360),o={id:nid(),t:'bar',col:'#b3261e',p:tieP(A,B,sd,d,bd),hk:2,d,g:st?st.g:defs.g,dw:defs.dw||0,n:st?st.n:defs.n,s:st?st.s:defs.s,mk:String(nextMk()),bd,tiL:num(dist(A,B)/10),tiD:'v',...(ra?{ra}:{}),...(sd<0?{ef:true}:{})};
 const x=Math.max(...(st?st.p:o.p).map(q=>q[0])),m=mul(add(a,b),.5);o.lab=[x+P(14),m[1]+P(6)];return barOpt(o)}
const tieDots=(a,b)=>tieBetween(a.p[0],b.p[0],a.d,b.d,stirAt(mul(add(a.p[0],b.p[0]),.5)));
function tiePrev(){const b=dotAt(mouse),q=b&&b!==tieA?b.p[0]:mouse;return dist(q,tieA.p[0])<1?newTie('tie',mouse):{...tieBetween(tieA.p[0],q,tieA.d,b?b.d:tieA.d,stirAt(tieA.p[0])),lab:null}}
/* true when the click was used here */
function tiePick(raw){const h=dotAt(raw);if(!tieA){if(!h)return false;tieA=h;toast('עכשיו לחץ על המוט שמולו. Esc לביטול');drawTmp();return true}
 if(!h||h===tieA){toast(h?'בחר מוט אחר':'לחץ על מוט בחתך. Esc לביטול');return true}
 const o=tieDots(tieA,h);tieA=null;push(o);sel.clear();drawTmp();toast('הקלמרה נוספה. הקוטר והפסיעה לפי החישוק, ואפשר לשנות בחלונית');return true}
