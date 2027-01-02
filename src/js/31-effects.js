/* ---------- line effects: cloud, zigzag, break mark, line-end markers.
   o.sh = ''|cloud|zig|brk, o.er = cloud arc radius, o.eh = zigzag / break height (mm on the page), o.ef = flip side
   o.e1 / o.e2 = marker at the start / end of an open line ---------- */
const LTS=[['solid','רציף'],['dash','מקווקו (נסתר)'],['ldash','מקווקו ארוך'],['dot','נקודות'],['center','ציר (קו-נקודה)'],['dd','קו, שתי נקודות']];
const SHP=[['','רגיל'],['cloud','ענן'],['zig','זיגזג'],['brk','קו שבר (בטון)']];
const ENDS=[['none','ללא'],['arrow','חץ מלא'],['open','חץ פתוח'],['dot','נקודה'],['ring','עיגול ריק'],['tick','קו אלכסוני'],['tri','חץ סגור (ריק)'],['sq','ריבוע'],['dia','מעוין'],['butt','קו ניצב'],['ropen','חץ פתוח הפוך'],['rtri','חץ סגור הפוך']];
/* rebar label: position against the bar, text direction */
const LPS=[['','חופשי עם קו'],['on','על המוט'],['up','צמוד: מעל / משמאל'],['dn','צמוד: מתחת / מימין']],LAS=[['','אופקי'],['v','אנכי'],['b','לאורך המוט']];
const TSH={cloud:'cloud',cloudp:'cloud',zig:'zig',brk:'brk'},EFT=['line','arrow','rect','circle','arc','pline','pen'];
const isOpen=o=>['line','arrow','arc'].includes(o.t)||(o.t==='pen'&&!o.hl)||(o.t==='pline'&&!o.closed);
const hasEnds=o=>isOpen(o)&&o.t!=='arc';
const effOf=t=>{const sh=TSH[t]||defs.sh;return sh?{sh,er:+defs.er||4,eh:+defs.eh||4,...(defs.ef?{ef:true}:{})}:{}};
const endsOf=t=>t==='arrow'?{e1:defs.a1||'none',e2:defs.a2||'arrow'}:{...(defs.e1&&defs.e1!=='none'?{e1:defs.e1}:{}),...(defs.e2&&defs.e2!=='none'?{e2:defs.e2}:{})};
const endOf=(o,i)=>i===1?(o.e1||'none'):(o.e2||(o.t==='arrow'?'arrow':'none'));
const effPad=o=>o.sh==='cloud'?P(+o.er||4):o.sh?P(+o.eh||4):0;
/* outline of an object as points; smooth = curve sampled with many points */
function outline(o){const p=o.p;switch(o.t){
 case'rect':{const[a,b]=p,x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);return{ps:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],closed:true}}
 case'circle':return{ps:circPts(p[0],dist(p[0],p[1]),0,2*Math.PI,120).slice(0,-1),closed:true,smooth:true};
 case'arc':{const r=dist(p[0],p[1]),a1=angOf(sub(p[1],p[0])),sw=((angOf(sub(p[2],p[0]))-a1)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);return{ps:circPts(p[0],r,a1,sw,90),smooth:true}}
 case'pen':return{ps:p,smooth:true};
 case'pline':return{ps:p,closed:!!o.closed}}
 return{ps:p}}
function effPath(o,g){const{closed}=g,ps=g.ps.filter((q,i)=>!i||dist(q,g.ps[i-1])>1e-6);if(ps.length<2)return'';
 const loop=closed?[...ps,ps[0]]:ps,h=P(+o.eh||4),r=P(+o.er||4),M=l=>'M'+l.map(pt).join('L')+(closed?'Z':'');
 if(o.sh==='brk'){let bi=1,bd=-1;if(g.smooth)bi=Math.max(1,Math.floor(loop.length/2));else for(let i=1;i<loop.length;i++){const d=dist(loop[i-1],loop[i]);if(d>bd){bd=d;bi=i}}
  const a=loop[bi-1],b=loop[bi],u=nrm(sub(b,a)),n=mul(perp(u),o.ef?1:-1),m=mul(add(a,b),.5),w=g.smooth?2*h:Math.min(2*h,dist(a,b)*.8),k=w/(2*h),at=(x,y)=>add(m,add(mul(u,x*w),mul(n,y*h*k)));
  const far=q=>!g.smooth||dist(q,m)>w*.5,l=[...loop.slice(0,bi).filter(far),at(-.5,0),at(-.2,1),at(.2,-1),at(.5,0),...loop.slice(bi).filter(far)];if(closed)l.pop();return M(l)}
 /* equal steps: along each side, or along the whole curve */
 const step=o.sh==='cloud'?r*1.8:h*1.1,nd=[loop[0]];
 if(g.smooth){let L=0;for(let i=1;i<loop.length;i++)L+=dist(loop[i-1],loop[i]);const n=Math.max(closed?4:1,Math.min(4000,Math.round(L/step))),s=L/n;let acc=0,k=1;for(let i=1;i<loop.length&&k<=n;i++){const d=dist(loop[i-1],loop[i]);while(k<=n&&acc+d>=k*s-1e-9*L){nd.push(add(loop[i-1],mul(sub(loop[i],loop[i-1]),d?(k*s-acc)/d:0)));k++}acc+=d}if(nd.length<=n)nd.push(loop[loop.length-1])}
 else for(let i=1;i<loop.length;i++){const a=loop[i-1],b=loop[i],n=Math.max(1,Math.min(2000,Math.round(dist(a,b)/step)));for(let j=1;j<=n;j++)nd.push(add(a,mul(sub(b,a),j/n)))}
 let A=0;if(closed)ps.forEach((q,i)=>{const t=ps[(i+1)%ps.length];A+=q[0]*t[1]-t[0]*q[1]});
 const out=(A<0?-1:1)*(o.ef?-1:1);
 if(o.sh==='cloud'){let d='M'+pt(nd[0]);for(let i=1;i<nd.length;i++){const R_=num(dist(nd[i-1],nd[i])*.56);d+=`A${R_},${R_} 0 0 ${out>0?1:0} ${pt(nd[i])}`}return d+(closed?'Z':'')}
 const l=[nd[0]];for(let i=1;i<nd.length;i++){const a=nd[i-1],b=nd[i],n=mul(perp(nrm(sub(b,a))),-out);l.push(add(mul(add(a,b),.5),mul(n,closed?h:(i%2?h/2:-h/2))));if(closed||i===nd.length-1)l.push(b)}if(closed)l.pop();return M(l)}
/* marker at p, dir points outwards */
function endMark(k,p,dir,c,A,w){if(k==='arrow')return head(p,dir,c,A);if(k==='open'){const b=sub(p,mul(dir,A)),n=mul(perp(dir),A*.4);return ln(add(b,n),p,c,w)+ln(p,sub(b,n),c,w)}
 if(k==='dot')return `<circle cx="${num(p[0])}" cy="${num(p[1])}" r="${num(A*.28)}" fill="${esc(c)}"/>`;
 if(k==='ring')return `<circle cx="${num(p[0])}" cy="${num(p[1])}" r="${num(A*.3)}" fill="#fff" stroke="${esc(c)}" stroke-width="${w}"/>`;
 if(k==='tick'){const d=nrm(add(dir,perp(dir))),h=A*.5;return ln(sub(p,mul(d,h)),add(p,mul(d,h)),c,Math.max(w,P(.5)))}return endMore(k,p,dir,c,A,w)}
/* line, arrow, open polyline and freehand: body (with effect) + end markers */
function rOpen(o){const lead=ldSvg(o),p=ldPts(o),n=p.length;if(n<2)return'';const L1=dist(p[0],p[1]),L2=dist(p[n-2],p[n-1]),W=P(+o.w||.35),S2=[P(endSz(o,1)),P(endSz(o,2))],ks=[endOf(o,1),endOf(o,2)];let ps=p,mk='';
 [[0,1,L1],[n-1,n-2,L2]].forEach(([i,j,L],e)=>{const k=ks[e],S=S2[e];if(k==='none'||!(L>0))return;let u=nrm(sub(p[i],p[j]));if(o.t==='pen'){let q=j;const st=e?-1:1;while(p[q+st]&&dist(p[q],p[i])<S)q+=st;u=nrm(sub(p[i],p[q]))}
  const A=ARW.includes(k)?Math.min(S,o.t==='pen'?S:L*.9):S;mk+=endMark(k,p[i],u,o.col,A,W);
  const back=k==='arrow'?A*.8:['tri','rtri','ropen'].includes(k)?A:0;if(back&&o.t!=='pen'){ps=ps===p?[...p]:ps;ps[i]=sub(p[i],mul(u,Math.min(back,L*.95)))}});
 const st=ks.includes('arrow')?stroke(o).replace('stroke-linecap="round"','stroke-linecap="butt"'):stroke(o);
 const body=o.sh?`<path d="${effPath(o,{ps,smooth:o.t==='pen'})}" ${st}/>`:ps.length===2?`<line x1="${num(ps[0][0])}" y1="${num(ps[0][1])}" x2="${num(ps[1][0])}" y2="${num(ps[1][1])}" ${st}/>`:`<polyline points="${ps.map(pt).join(' ')}" ${st}/>`;
 return lead+capSvg(o,ps,body)+mk}
/* every point of an object through f (points, label, extra arrows of a label) */
function mapPts(o,f){o.p=o.p.map(f);if(o.lab)o.lab=f(o.lab);if(o.to)o.to=o.to.map(f);return o}

/* ---------- stirrup and cross-tie: b, h in cm between bar axes, 135° hooks (ext. max 5Ø, 50 mm).
   o.hk = segments at each end that belong to the hook: they are drawn, but the length is the perimeter,
   and the schedule adds the hook allowance by diameter ---------- */
const hookE=(d,m)=>Math.max(4,Math.min(Math.max(5*d,50)*Math.SQRT1_2,m*.35));
function stirP(x0,y0,x1,y1,d,bd){const m=Math.max(1,Math.min(x1-x0,y1-y0)),o=Math.min((bd||2*d)+d,m*.3),e=hookE(d,m);return[[x0+o+e,y0+e],[x0+o,y0],[x0,y0],[x0,y1],[x1,y1],[x1,y0],[x0,y0],[x0,y0+o],[x0+e,y0+o+e]].map(q=>q.map(num))}
/* tie from a to b; the hooks wrap the bars on side s (1 / -1) */
function tieP(a,b,s,d,bd){const L=dist(a,b),u=nrm(sub(b,a)),n=mul(perp(u),s),o=Math.min((bd||2*d)+d,L*.3),e=hookE(d,L);return[add(a,add(mul(n,o+e),mul(u,e))),add(a,mul(n,o)),a,b,add(b,mul(n,o)),add(b,add(mul(n,o+e),mul(u,-e)))].map(q=>q.map(num))}
/* o.ra = turn in degrees round the centre, o.bd = diameter of the bar inside the hooks */
function setTie(o,c){const d=+o.d||8;if(o.stH){const w=o.stB*5,h=o.stH*5;o.p=(o.tor?torP:stirP)(c[0]-w,c[1]-h,c[0]+w,c[1]+h,d,o.bd)}else{const l=o.tiL*5,hz=o.tiD==='h';o.p=tieP(hz?[c[0]-l,c[1]]:[c[0],c[1]-l],hz?[c[0]+l,c[1]]:[c[0],c[1]+l],o.ef?-1:1,d,o.bd)}if(o.ra)o.p=o.p.map(q=>turnP(q,c,o.ra).map(num));return o}
const turnP=(q,c,deg)=>{const a=deg*Math.PI/180,v=sub(q,c),x=Math.cos(a),y=Math.sin(a);return[c[0]+v[0]*x-v[1]*y,c[1]+v[0]*y+v[1]*x]};
const tieC=o=>{const q=o.p.slice(o.hk,-o.hk),x=q.map(a=>a[0]),y=q.map(a=>a[1]);return[(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2]};
function newTie(t,c,mk){const W=t==='wtie',D=W?MD.wtie:defs,o={id:nid(),t:'bar',col:D.col&&W?D.col:'#b3261e',p:[],hk:2,d:D.d,g:D.g,dw:D.dw||0,n:D.n,s:D.s,mk:mk||String(nextMk())};
 if(t==='stir'||t==='stor'){if(t==='stor')o.tor=true;o.stB=+defs.stB||20;o.stH=+defs.stH||50}else{o.tiL=+D.tiL||50;o.tiD=D.tiD||'v';if(W?D.ef:D.ef2)o.ef=true;if(W){o.pre='#';o.mt=true;o.s2=D.s2;for(const k of['mB','mH'])if(+D[k]>0)o[k]=+D[k]}}
 setTie(o,c);const xs=o.p.map(q=>q[0]);o.lab=[Math.max(...xs)+P(12),c[1]];return barOpt(o,D)}
