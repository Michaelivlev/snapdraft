/* ---------- 0.14.0, after two pictures Michael sent: rounded rectangle, regular polygon, more line ends with a size for each end,
   opacity, blend mode, leader lines and a caption on a line.
   o.rr = corner radius, o.hs1 / o.hs2 = size of each end (else o.hs, else by the line width), o.ll = distance of the line from its points,
   o.le = leader beyond the line, o.lo = gap at the point (all in mm on the page), o.cp = caption, o.ci = caption inside the line, o.bm = blend mode ---------- */
Object.assign(defs,{rr:4,ns_:5,nr_:0,op:1,bm:''});
function rrPath(o){const r0=P(+o.rr||0);if(!(r0>0)||o.sh)return'';const[a,b]=o.p,x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]),r=num(Math.min(r0,(x1-x0)/2,(y1-y0)/2));if(!(r>0))return'';
 const A=q=>`A${r},${r} 0 0 1 ${pt(q)}`;return`M${pt([x0+r,y0])}L${pt([x1-r,y0])}${A([x1,y0+r])}L${pt([x1,y1-r])}${A([x1-r,y1])}L${pt([x0+r,y1])}${A([x0,y1-r])}L${pt([x0,y0+r])}${A([x0+r,y0])}Z`}
/* regular polygon, flat side down, then turned by deg (counter-clockwise) */
function regPoly(c,r,n,deg){n=Math.max(3,Math.min(24,Math.round(+n||5)));const a0=-Math.PI/2+(n%2?0:Math.PI/n)-(+deg||0)*Math.PI/180;return Array.from({length:n},(_,i)=>{const a=a0+i*2*Math.PI/n;return[num(c[0]+r*Math.cos(a)),num(c[1]+r*Math.sin(a))]})}

/* ----- line ends ----- */
const ARW=['arrow','open','tri','ropen','rtri'],endX=v=>v==='arrow'?14:['tri','ropen','rtri'].includes(v)?12:21;
const endSz=(o,i)=>+(o['hs'+i]??o.hs)||headSz({w:o.w});
function endMore(k,p,dir,c,A,w){const b=sub(p,mul(dir,A)),n=mul(perp(dir),A*.4),st=`fill="#fff" stroke="${esc(c)}" stroke-width="${w}" stroke-linejoin="round"`,poly=l=>`<polygon points="${l.map(pt).join(' ')}" ${st}/>`;
 if(k==='tri')return poly([p,add(b,n),sub(b,n)]);if(k==='rtri')return poly([b,add(p,n),sub(p,n)]);if(k==='ropen')return ln(b,add(p,n),c,w)+ln(b,sub(p,n),c,w);
 if(k==='sq'||k==='dia'){const h=A*(k==='sq'?.27:.36),u=mul(dir,h),v=mul(perp(dir),h);return poly(k==='sq'?[add(p,add(u,v)),add(p,sub(u,v)),sub(p,add(u,v)),sub(p,sub(u,v))]:[add(p,u),add(p,v),sub(p,u),sub(p,v)])}
 if(k==='butt'){const v=mul(perp(dir),A*.42);return ln(add(p,v),sub(p,v),c,w)}return''}

/* ----- leader lines: the line stands away from its two points, like a dimension ----- */
const hasLd=o=>(o.t==='line'||o.t==='arrow')&&!!+o.ll&&o.p.length===2&&dist(o.p[0],o.p[1])>1e-6;
/* positive = up, or left of a vertical line, whatever the drawing direction */
const upOf=(a,b)=>{const n=perp(nrm(sub(b,a)));return n[1]>1e-9||(Math.abs(n[1])<=1e-9&&n[0]>0)?mul(n,-1):n};
function ldPts(o){if(!hasLd(o))return o.p;const n=mul(upOf(o.p[0],o.p[1]),P(+o.ll));return o.p.map(q=>add(q,n))}
function ldLines(o){if(!hasLd(o))return[];const L=+o.ll,s=Math.sign(L),n=mul(upOf(o.p[0],o.p[1]),s),lo=Math.min(Math.max(0,+o.lo||0),Math.abs(L)),e=Math.abs(L)+Math.max(0,+o.le||0);return o.p.map(q=>[add(q,mul(n,P(lo))),add(q,mul(n,P(e)))])}
const ldSvg=o=>ldLines(o).map(([a,b])=>ln(a,b,o.col,num(P(+o.w||.35)*.6))).join('');
const ldSegs=o=>{const q=ldPts(o);return[[q[0],q[1]],...ldLines(o)]};

/* ----- caption: beside the longest part of the line, or inside it ----- */
const capOn=o=>!!o.cp&&['line','arrow','pline'].includes(o.t)&&!o.closed&&o.p.length>1;
function capG(o){const p=ldPts(o);let i=1,b=-1;for(let k=1;k<p.length;k++){const d=dist(p[k-1],p[k]);if(d>b+1e-6){b=d;i=k}}if(!(b>0))return null;
 const h=P(+o.th||3),s=plainSym(o.cp),a=p[i-1],c=p[i],u=nrm(sub(c,a)),ang=rd(angOf(u)*180/Math.PI),r=ang*Math.PI/180,ut=[Math.cos(r),Math.sin(r)],up=[Math.sin(r),-Math.cos(r)],w=txW(s,h,{}),m=mul(add(a,c),.5),
  off=o.ci?-h*.35:Math.max(P(1),P((+o.w||.35)/2+.6))+effPad(o),q=add(m,mul(up,off)),box=[[-w/2,h*.25],[w/2,h*.25],[w/2,-h*.85],[-w/2,-h*.85]].map(([x,y])=>add(q,add(mul(ut,x),mul(up,-y))));
 return{i,L:b,a,c,u,h,s,w,ang,q,m,box}}
const capSegs=o=>{const g=capOn(o)?capG(o):null;return g?chain([...g.box,g.box[0]]):[]};
function capSvg(o,ps,body){const g=capOn(o)?capG(o):null;if(!g)return body;const t=tx(g.q,g.s,g.h,g.ang,o.col);if(!o.ci)return body+t;const k=g.w/2+g.h*.3;
 /* a line without a fill is really cut around the words; a wavy or filled one gets a white patch behind them */
 if(!o.sh&&(o.t!=='pline'||!o.fill||o.fill==='none')){const i=g.i,A=ps[i-1],B=ps[i],d1=dot(sub(g.m,A),g.u)-k,d2=dot(sub(B,g.m),g.u)-k,L=l=>l.length<2?'':`<polyline points="${l.map(pt).join(' ')}" ${stroke(o)}/>`;return L([...ps.slice(0,i),...(d1>0?[sub(g.m,mul(g.u,k))]:[])])+L([...(d2>0?[add(g.m,mul(g.u,k))]:[]),...ps.slice(i)])+t}
 return body+`<polygon data-bg="1" points="${g.box.map(pt).join(' ')}" fill="#fff"/>`+t}

/* ----- opacity and blend mode ----- */
const BMS=[['','רגיל'],['multiply','הכפלה (מרקר)'],['darken','הכהיה'],['lighten','הבהרה'],['screen','מסך'],['overlay','שכבה'],['difference','הפרש']];
const blOf=o=>o.hl?'multiply':BMS.some(x=>x[0]&&x[0]===o.bm)?o.bm:'';
const bmPdf=o=>{const b=blOf(o);return b?b[0].toUpperCase()+b.slice(1):''};
const LTOOL=['line','rect','rrect','penta','poly','pline','circle','arc','arc3','arrow','pen','cloud','cloudp','zig','brk'];
const opFlds=o=>fld('שקיפות',inp('op',o.op??1,'range',`min="0.1" max="1" step="0.05" dir="ltr" title="${esc(tr('ימין = מלא, שמאל = שקוף'))}"`))+fld('מצב מיזוג',sl('bm',o.bm||'',BMS));
{const _make=make;make=function(t,ps){const o=_make(t,ps);if(!o||!LTOOL.includes(t))return o;if(+defs.op<1)o.op=+defs.op;if(defs.bm)o.bm=defs.bm;if((o.t==='line'||o.t==='arrow'||(o.t==='pline'&&!o.closed)||o.t==='pen')){for(const k of['hs1','hs2'])if(defs[k]!=null)o[k]=+defs[k]}
  if((o.t==='line'||o.t==='arrow')&&+defs.ll){o.ll=+defs.ll;if(+defs.le)o.le=+defs.le;if(+defs.lo)o.lo=+defs.lo}return o}}

/* ----- fields ----- */
const LINK=k=>['hs1','hs2','rr','ll','le','lo','cp','ci','op','bm'].includes(k);
function setLn(t,k,v){if(k==='rr'){if(v>0)t.rr=v;else if(t===defs)t.rr=4;else delete t.rr}else if(k==='cp'){if(String(v).trim()){t.cp=String(v).slice(0,300);t.th=+t.th||3}else delete t.cp}
 else if(k==='op')t.op=v;else if(k==='hs1'||k==='hs2')t[k]=Math.max(0,v);else if(k==='le'||k==='lo'){v=Math.max(0,v);if(v)t[k]=v;else delete t[k]}else if(v)t[k]=v;else delete t[k]}
const HSZ=[[0,'אוטומטי לפי עובי הקו'],...[2,3,4,5,6,8,10,15,20,30].map(n=>[n,n+' מ"מ'])];
function lineFlds(os,one,s0){let h='';const free=!os.length,all=f=>os.length&&os.every(f),v=free?endsOf(tool):{e1:endOf(s0,1),e2:endOf(s0,2)};
 if(free?tool==='rrect':all(o=>o.t==='rect'&&!o.hl&&!o.sh))h+=fld('עיגול פינות (מ"מ בדף)',inp('rr',s0.rr||0,'number','min="0" max="200" step="1"'));
 if(free&&tool==='penta')h+=fld('מספר צלעות',inp('ns_',defs.ns_,'number','min="3" max="24" step="1"'))+fld('סיבוב (מעלות)',inp('nr_',defs.nr_||0,'number','min="-180" max="180" step="5"'));
 if(free?['line','pline','pen','arrow','zig','brk'].includes(tool):all(hasEnds))for(const i of[1,2]){if((v['e'+i]||'none')==='none')continue;const z=s0['hs'+i]??s0.hs??0;h+=fld(i===1?'גודל בהתחלה':'גודל בסוף',sl('hs'+i,z,HSZ.some(x=>x[0]===+z)?HSZ:[...HSZ,[z,z+' מ"מ']]))}
 if(free?tool==='line'||tool==='arrow':all(o=>o.t==='line'||o.t==='arrow'))h+=`<h4>${tr('קו מוביל')}</h4>`+fld('אורך (מ"מ בדף)',inp('ll',s0.ll||0,'number','min="-500" max="500" step="1"'))+fld('המשך מעבר לקו',inp('le',s0.le||0,'number','min="0" max="100" step="0.5"'))+fld('מרווח מהנקודה',inp('lo',s0.lo||0,'number','min="0" max="100" step="0.5"'))+`<p class="note">${tr('הקו מתרחק מהנקודות ומתחבר אליהן בשני קווים, כמו במידה. ערך שלילי: לצד השני. 0 = בלי.')}</p>`;
 if(one&&['line','arrow','pline'].includes(one.t)&&!one.closed)h+=`<h4>${tr('כיתוב על הקו')}</h4>`+fld('טקסט הכיתוב',`<input data-k="cp" dir="auto" value="${esc(one.cp||'')}" placeholder="${esc(tr('בלי כיתוב'))}">`)+fld('בתוך הקו',`<input data-k="ci" type="checkbox"${one.ci?' checked':''}>`)+(one.cp?fld('גובה (מ"מ בדף)',inp('th',one.th||3,'number','step="0.5" min="1"')):'');
 return h}

