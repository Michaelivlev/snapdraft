/* ---------- rendering ---------- */
function stroke(o,w){const W=P(w??o.w??0.35);let da='';const DA={dash:[3,1.5],ldash:[8,2.5],dot:[.05,Math.max(1,(+(w??o.w)||.35)*2.6)],center:[8,1.5,1,1.5],dd:[8,1.5,1,1.5,1,1.5]}[o.lt];if(DA)da=` data-lt="${o.lt}" stroke-dasharray="${DA.map(v=>num(P(v))).join(' ')}"`;return `stroke="${esc(o.col)}" stroke-width="${W}" fill="none" stroke-linecap="round" stroke-linejoin="round"${da}`}
const fillOf=o=>o.fill==='gray'?'#e4e4e4':o.fill==='hatch'?'url(#hatch)':o.fill==='tint'?esc(o.fc||o.col)+'" fill-opacity="0.25':o.fill==='solid'?esc(o.fc||o.col):'none';
/* o.fc = fill colour (empty: like the line), on a text it is the colour behind the words. o.nt = a bar without its label */
const labOn=o=>!!o.lab&&!o.nt;
const txW=(()=>{let g=null;return(s,h,o)=>{g=g||document.createElement('canvas').getContext('2d');g.font=isFmt(o)?`${o.i?'italic ':''}${o.b?'bold ':''}100px ${FFS[ffOf(o)][1]}`:'100px "Segoe UI",Arial,sans-serif';return g.measureText(s).width*h/100}})();
function txBox(o){if(o.fs)return txFrame(o);const h=P(o.th||3.5),l=String(o.s).split('\n'),w=Math.max(...l.map(x=>lineW(x,h,o)))/2+h*.35,[x,y]=o.p[0];return[x-w,y-h*1.08,x+w,y+(l.length-1)*h*1.25+h*.42]}
const RG=(o,ex)=>{const r=R(o,ex);if(o.t==='img')return r;const op=o.op!=null&&+o.op<1?` opacity="${+o.op}"`:'',bm=blOf(o),bl=bm?` style="mix-blend-mode:${bm}"`:'';return op||bl?`<g${op}${bl}>${r}</g>`:r};
const ln=(a,b,c,w)=>`<line x1="${num(a[0])}" y1="${num(a[1])}" x2="${num(b[0])}" y2="${num(b[1])}" stroke="${esc(c)}" stroke-width="${w}" stroke-linecap="round"/>`;
const headSz=o=>+o.hs||Math.max(3,(+o.w||.35)*5);
const centroid=l=>{let a=0,x=0,y=0;l.forEach((q,i)=>{const r=l[(i+1)%l.length],c=q[0]*r[1]-r[0]*q[1];a+=c;x+=(q[0]+r[0])*c;y+=(q[1]+r[1])*c});if(Math.abs(a)<1e-9){const n=l.length||1;return[l.reduce((s,q)=>s+q[0],0)/n,l.reduce((s,q)=>s+q[1],0)/n]}return[x/(3*a),y/(3*a)]};
function head(p,dir,c,sz){const b=sub(p,mul(dir,sz)),n=mul(perp(dir),sz*.22);return `<path d="M${pt(p)}L${pt(add(b,n))}L${pt(sub(b,n))}Z" fill="${esc(c)}"/>`}
function term(p,dir,c){const s=doc.set.tick,A=P(2.5);if(s==='arrow')return head(p,dir,c,A);if(s==='dot')return `<circle cx="${num(p[0])}" cy="${num(p[1])}" r="${A*.22}" fill="${esc(c)}"/>`;const d=nrm(add(dir,perp(dir))),h=A*.45;return ln(sub(p,mul(d,h)),add(p,mul(d,h)),c,P(.5))}
function tx(p,s,h,ang,c,anchor='middle',extra='',font=FONT){if(/[\u0590-\u05FF]/.test(s)&&!extra.includes('direction'))extra+=' direction="rtl" unicode-bidi="plaintext"';return `<text x="${num(p[0])}" y="${num(p[1])}" font-size="${h}" fill="${esc(c)}" text-anchor="${anchor}" ${font}${ang?` transform="rotate(${num(ang)} ${num(p[0])} ${num(p[1])})"`:''}${extra}>${esc(s)}</text>`}
function dimG(o){const[a,b,f]=o.p;let p1,p2;if(o.t==='dim'){const m=mul(add(a,b),.5);if(Math.abs(f[1]-m[1])>=Math.abs(f[0]-m[0])){p1=[a[0],f[1]];p2=[b[0],f[1]]}else{p1=[f[0],a[1]];p2=[f[0],b[1]]}}else{const u=nrm(sub(b,a)),n=perp(u),d=dot(sub(f,a),n);p1=add(a,mul(n,d));p2=add(b,mul(n,d))}return{a,b,p1,p2,val:dist(p1,p2)}}
function txtAlong(p1,p2,s,h,c,off){const u=nrm(sub(p2,p1)),ang=rd(angOf(u)*180/Math.PI),r=ang*Math.PI/180,up=[Math.sin(r),-Math.cos(r)],m=mul(add(p1,p2),.5);return{svg:tx(add(m,mul(up,off)),s,h,ang,c),c:add(m,mul(up,off+h*.35)),w:String(s).length*h*.6,h}}
function rDim(o){const g=dimG(o),c=o.col,lw=P(.18);let s='';const ext=(f,t)=>{const v=sub(t,f),L=len(v);if(L<1e-6)return'';const u=mul(v,1/L);return ln(add(f,mul(u,Math.min(P(1),L))),add(t,mul(u,P(1.5))),c,lw)};s+=ext(g.a,g.p1)+ext(g.b,g.p2);if(g.val<1e-6)return s;const u=nrm(sub(g.p2,g.p1));s+=ln(g.p1,g.p2,c,lw)+term(g.p1,mul(u,-1),c)+term(g.p2,u,c);s+=txtAlong(g.p1,g.p2,o.tx||fmt(g.val,o),P(o.th||2.5),c,P(1)).svg;return s}
function rRad(o){const[c,e]=o.p,r=dist(c,e);if(r<1e-6)return'';const u=nrm(sub(e,c)),dia=o.t==='dia',s0=dia?sub(c,mul(u,r)):c,A=P(2.5),lw=P(.18);let s=ln(s0,e,o.col,lw)+head(e,u,o.col,A);if(dia)s+=head(s0,mul(u,-1),o.col,A);else s+=ln(add(c,[-A*.4,0]),add(c,[A*.4,0]),o.col,lw)+ln(add(c,[0,-A*.4]),add(c,[0,A*.4]),o.col,lw);const lab=o.tx||(dia?'Ø':'R')+fmt(dia?2*r:r,o);s+=txtAlong(dia?c:s0,e,lab,P(o.th||2.5),o.col,P(1)).svg;return s}
function angG(o){const[c,p1,p2,q]=o.p,N=x=>((x%(2*Math.PI))+2*Math.PI)%(2*Math.PI);let a1=angOf(sub(p1,c)),a2=angOf(sub(p2,c)),sw=N(a2-a1);if(q&&N(angOf(sub(q,c))-a1)>sw){[a1,a2]=[a2,a1];sw=2*Math.PI-sw}return{c,a1,sw,r:q?dist(c,q):Math.min(dist(c,p1),dist(c,p2))*.6}}
function rAng(o){const g=angG(o),{c,a1,sw,r}=g,lw=P(.18),A=P(2.5),col=o.col,at=a=>add(c,[r*Math.cos(a),r*Math.sin(a)]);let s='';const P1=at(a1),P2=at(a1+sw);[[o.p[1],a1],[o.p[2],a1+sw]].forEach(([p,a])=>{const d=dist(c,p),u=[Math.cos(a),Math.sin(a)];if(d<r)s+=ln(add(c,mul(u,d)),add(c,mul(u,r+P(1.5))),col,lw)});s+=`<path d="M${pt(P1)}A${num(r)},${num(r)} 0 ${sw>Math.PI?1:0} 1 ${pt(P2)}" stroke="${esc(col)}" stroke-width="${lw}" fill="none"/>`;const tg=a=>[-Math.sin(a),Math.cos(a)];if(r*sw>A*2.2)s+=head(P1,mul(tg(a1),-1),col,A)+head(P2,tg(a1+sw),col,A);const am=a1+sw/2,tp=add(c,mul([Math.cos(am),Math.sin(am)],r+P(3)));s+=tx(tp,o.tx||(sw*180/Math.PI).toFixed(doc.set.pr?1:0)+'°',P(o.th||2.5),0,col,'middle',' dominant-baseline="central"');return s}
function rLvl(o){const p=o.p[0],h=P(2.5),c=o.col,lw=P(.25);return `<path d="M${pt(p)}l${-h*.6},${-h}h${h*1.2}Z" fill="none" stroke="${esc(c)}" stroke-width="${lw}" stroke-linejoin="round"/><path d="M${pt(p)}l${-h*.6},${-h}h${h*.6}Z" fill="${esc(c)}"/>`+ln([p[0]-h*1.4,p[1]],[p[0]+h*4.5,p[1]],c,lw)+tx([p[0]+h*.9,p[1]-h*1.3],o.v,P(o.th||2.5),0,c,'start',' direction="ltr"')}
const barPre=o=>(o.pre||'')+(isMesh(o)?'':o.s>0?(o.t==='rl'&&o.n>1?String(o.n):''):String(o.n)),barPost=o=>o.s>0?`${o.d}@${o.s}${o.s2?'/'+o.s2:''}`:`${o.d}`;
const symPlain=o=>({'500W':'Φ','400W':'Φ','240':'Ø',mesh:'רשת Ø'})[grOf(o)];
const barTxt=o=>o.tx?plainSym(o.tx):barPre(o)+symPlain(o)+barPost(o)+(o.sx?' '+plainSym(o.sx):'');
const barHtml=o=>o.tx?`<span class="sym">${esc(o.tx)}</span>`:`<span class="sym">${esc(barPre(o))}</span>${symHtml(o)}<span class="sym">${esc(barPost(o))}</span>${o.sx?` <span class="sym" dir="auto">${esc(o.sx)}</span>`:''}`;
const CW={'0':.556,'@':1.015,' ':.278,'=':.584,'L':.556,'.':.278,'/':.278};const tw=(s,h)=>[...s].reduce((a,c)=>a+(CW[c]??.6),0)*h;
/* label text with the grade symbol; returns svg markup, width */
const qb=(a,c,b,n=10)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]});
/* rebar grade symbols drawn as lines (approved by Michael): unit height 1, centred on y=0, x from 0 */
const SYMG={'240':{w:.62,sw:.075,p:[{c:[.3,0,.24]},{l:[.03,.34,.57,-.34]}]},
 '400W':{w:.62,sw:.075,sub:1,p:[{c:[.3,0,.24]},{l:[.02,-.48,.58,-.48]},{l:[.3,-.48,.29,.48]}]},
 '500W':{w:.62,sw:.075,sub:1,p:[{c:[.3,0,.24]},{l:[0,-.44,.6,-.44]},{l:[0,.44,.6,.44]},{l:[.3,-.44,.3,.44]}]},
 mesh:{w:.6,sw:.08,p:[{l:[.04,-.44,.56,-.44]},{l:[.3,-.44,.3,.44]},{pl:qb([.02,-.2],[.42,.12],[.04,.44])},{pl:qb([.58,-.2],[.18,.12],[.56,.44])}]}};
function symSvg(g,x,y,h,c){const S=SYMG[g],k=v=>num(v*h),st=`stroke="${esc(c)}" stroke-width="${k(S.sw)}" style="stroke-width:${k(S.sw)}px" stroke-linecap="round" fill="none"`;let s=S.p.map(q=>q.c?`<circle cx="${num(x+q.c[0]*h)}" cy="${num(y+q.c[1]*h)}" r="${k(q.c[2])}" ${st}/>`:q.l?`<line x1="${num(x+q.l[0]*h)}" y1="${num(y+q.l[1]*h)}" x2="${num(x+q.l[2]*h)}" y2="${num(y+q.l[3]*h)}" ${st}/>`:`<polyline points="${q.pl.map(p=>num(x+p[0]*h)+','+num(y+p[1]*h)).join(' ')}" ${st}/>`).join('');let w=S.w*h;
 if(S.sub){s+=`<text x="${num(x+.6*h)}" y="${num(y+.44*h)}" font-size="${k(.6)}" fill="${esc(c)}" ${FONT} text-anchor="start" direction="ltr" style="stroke:none">w</text>`;w=1.03*h}return{s,w}}
const symHtml=o=>{const g=grOf(o),S=SYMG[g],W=S.sub?1:S.w+.06;return `<svg class="sym" viewBox="-.04 -.56 ${W+.04} 1.12" style="width:${(W+.04).toFixed(2)}em;height:1.12em;vertical-align:-.3em;overflow:visible">${symSvg(g,0,0,1,'currentColor').s}</svg>`};
function barLabSvg(o,x,y,h,c,right,suf){if(o.tx){const t=richSvg(o.tx,x,y+.36*h,h,c,null,right?0:1);return{s:t.s,w:t.w}}const sx=o.sx?rich(o.sx).w*h+.35*h:0;const g=grOf(o),pre=barPre(o),post=barPost(o)+suf,f=`font-size="${h}" fill="${esc(c)}" ${FONT} dominant-baseline="central" text-anchor="start" direction="ltr"`,gap=.06*h;
 const sym0=symSvg(g,0,0,h,c),W=tw(pre,h)+(pre?gap:0)+sym0.w+gap+tw(post,h)+sx;let cx=right?x:x-W,s='';
 if(pre){s+=`<text x="${num(cx)}" y="${num(y)}" ${f}>${esc(pre)}</text>`;cx+=tw(pre,h)+gap}
 const sy=symSvg(g,cx,y,h,c);s+=sy.s;cx+=sy.w+gap;s+=`<text x="${num(cx)}" y="${num(y)}" ${f}>${esc(post)}</text>`;if(sx)s+=richSvg(o.sx,cx+tw(post,h)+.35*h,y+.36*h,h,c,null).s;return{s,w:W}}
function barLen(o){let L=0;const k=o.hk||0;for(let i=1+k;i<o.p.length-k;i++)L+=sgL(o,i);return L}
const lenCm=o=>o.t==='bar'?Math.round(barLen(o)/10):(+o.Lc||0);
/* point of a bar where its label is attached: o.an = [side, 0..1] when the user moved it, else the middle of the longest side */
function anSeg(o){const k=o.hk||0,n=o.p.length;if(o.an&&o.an[0]>k&&o.an[0]<n-k)return o.an;let best=0,bi=1+k;for(let i=1+k;i<n-k;i++){const d=dist(o.p[i-1],o.p[i]);if(o.hk?d>=best-1e-6:d>best){best=d;bi=i}}return[bi,.5]}
function anchorOf(o){if(o.t==='rl')return o.p[0];const[i,t]=anSeg(o);return add(o.p[i-1],mul(sub(o.p[i],o.p[i-1]),t))}
function anProj(o,q){const k=o.hk||0;let b=1e18,r=[1+k,.5];for(let i=1+k;i<o.p.length-k;i++){const a=o.p[i-1],v=sub(o.p[i],a),L2=dot(v,v);if(L2<1e-9)continue;const t=Math.max(0,Math.min(1,dot(sub(q,a),v)/L2)),d=dist(q,add(a,mul(v,t)));if(d<b-1e-9){b=d;r=[i,num(t)]}}return r}
/* change the points of a bar and keep its label attached to the same place */
function keepAn(o,fn){const a=o.t==='bar'&&o.an?anchorOf(o):null;fn();if(a)o.an=anProj(o,a)}
/* label geometry. o.lp: '' free with a leader, on / up / dn = on the bar or beside it; o.la: '' horizontal, v vertical, b along the bar
   x values are measured from L along the text */
function labG(o){const a=anchorOf(o),att=o.t==='bar'&&!!o.lp,tk=(+o.th||2.5)/2.5,r=o.mk?P(3*tk):0,h=P(2.5*tk),c=o.col,suf=labSuf(o),w=barLabSvg(o,0,0,h,c,true,suf).w,g=P(1);
 let u=[1,0],ang=0;if(o.t==='bar'){const i=anSeg(o)[0];u=nrm(sub(o.p[i],o.p[i-1]))}
 if(o.la==='v')ang=-90;else if(o.la==='b'&&o.t==='bar'){ang=angOf(u)*180/Math.PI;if(ang>=90-1e-6)ang-=180;if(ang<-90-1e-6)ang+=180}
 const A=ang*Math.PI/180,ut=[Math.cos(A),Math.sin(A)],vt=perp(ut),hh=Math.max(r,h*.62);let L=o.lab,right=true,x0,x1,cx=0,tx0;
 if(att){const W=w+(r?2*r+g:0);x0=-W/2;x1=W/2;cx=x0+r;tx0=x0+(r?2*r+g:0);let n=perp(u);if(n[1]>1e-6||(Math.abs(n[1])<=1e-6&&n[0]>0))n=mul(n,-1);if(o.lp==='dn')n=mul(n,-1);
  L=o.lp==='on'?a:add(a,mul(n,(o.dw?P(o.dw):o.d)/2+P(.8)+Math.abs(dot(n,ut))*W/2+Math.abs(dot(n,vt))*hh))}
 else{right=dot(sub(L,a),ut)>=-1e-6;if(right){x0=-r;x1=r+g+w}else{x0=-r-g-w;x1=r}tx0=right?r+g:-r-g}
 const cs=[[x0,-hh],[x1,-hh],[x1,hh],[x0,hh]].map(([x,y])=>add(L,add(mul(ut,x),mul(vt,y))));
 return{L,a,r,h,right,ang,att,cx,tx0,x0,x1,hh,ut,vt,suf,lead:!o.nl&&!att,box:[Math.min(...cs.map(q=>q[0])),Math.min(...cs.map(q=>q[1])),Math.max(...cs.map(q=>q[0])),Math.max(...cs.map(q=>q[1]))]}}
/* length of every side of a bent bar (o.sd): written along the side, on the outer face of the bend.
   It moves to the inner face when the bar label is already there. Hooks are left out; a stirrup shows each size once */
const hasSeg=o=>o.t==='bar'&&o.p.length-2*(o.hk||0)>2;
function segDims(o){if(!o.sd||!hasSeg(o))return[];const k=o.hk||0,n=o.p.length-k,g=labOn(o)?labG(o):null,gi=g?anSeg(o)[0]:-1,h=P(+o.th||2.5),seen=[],out=[];
 for(let i=1+k;i<n;i++){const a=o.p[i-1],b=o.p[i],L=sgL(o,i),s=String(Math.round(L/10));if(L<5||(k&&seen.includes(s)))continue;seen.push(s);
  const u=nrm(sub(b,a)),m=mul(add(a,b),.5);let v=perp(u),q=0;if(i-2>=k)q+=dot(sub(o.p[i-2],a),v);if(i+1<n)q+=dot(sub(o.p[i+1],b),v);
  if(q>1e-6||(Math.abs(q)<=1e-6&&(v[1]>1e-6||(Math.abs(v[1])<=1e-6&&v[0]>0))))v=mul(v,-1);
  if(i===gi&&dot(sub(g.L,g.a),v)>P(.5))v=mul(v,-1);
  const A=rd(angOf(u)*180/Math.PI),c=add(m,mul(v,(o.dw?P(o.dw):o.d)/2+P(.8)+h*.5)),w=s.length*h*.3,y=h*.5;
  out.push({s,c,h,ang:Math.abs(A-90)<.01?-90:A,q:[[-w,-y],[w,-y],[w,y],[-w,y]].map(([x,z])=>add(c,add(mul(u,x),mul(v,z))))})}
 return out}
const rSeg=o=>segDims(o).map(d=>tx(d.c,d.s,d.h,d.ang,o.col,'middle',' dominant-baseline="central"')).join('');
function rLab(o){const g=labG(o),c=o.col;let s='',b='';
 for(const q of[...(g.lead?[g.a]:[]),...(o.to||[])]){const v=sub(g.L,q),dL=len(v);if(dL<1e-6)continue;let e=g.r;if(g.att){const x=Math.abs(dot(v,g.ut)),y=Math.abs(dot(v,g.vt));e=dL*Math.min(1,Math.min(x?g.x1/x:1e9,y?g.hh/y:1e9))}
  if(dL>e)s+=ln(q,sub(g.L,mul(v,e/dL)),c,P(.18));s+=(o.t==='rl'||q!==g.a)&&dL>e?head(q,mul(nrm(v),-1),c,P(2)):`<circle cx="${num(q[0])}" cy="${num(q[1])}" r="${P(.6)}" fill="${esc(c)}"/>`}
 if(g.att&&o.lp==='on')b+=`<rect data-bg="1" x="${num(g.L[0]+g.x0-P(.6))}" y="${num(g.L[1]-g.hh)}" width="${num(g.x1-g.x0+P(1.2))}" height="${num(2*g.hh)}" fill="#fff"/>`;
 const C=[g.L[0]+g.cx,g.L[1]];if(o.mk)b+=`<circle cx="${num(C[0])}" cy="${num(C[1])}" r="${g.r}" fill="#fff" stroke="${esc(c)}" stroke-width="${P(.25)}"/>`+tx(C,o.mk,g.h,0,c,'middle',' dominant-baseline="central"');
 b+=barLabSvg(o,g.L[0]+g.tx0,g.L[1],g.h,c,g.right,g.suf).s;
 return s+(g.ang?`<g transform="rotate(${num(g.ang)} ${num(g.L[0])} ${num(g.L[1])})" data-rot="${num(g.ang)},${num(g.L[0])},${num(g.L[1])}">${b}</g>`:b)}
function R(o,ex){const p=o.p,c=o.col;if(o.sh&&(['rect','circle','arc'].includes(o.t)||(o.t==='pline'&&o.closed))&&(o.t!=='arc'||p.length>2)){const g=outline(o);return `<path d="${effPath(o,g)}" ${g.closed?stroke(o).replace('fill="none"',`fill="${fillOf(o)}"`):stroke(o)}/>`}switch(o.t){
 case'line':case'arrow':return rOpen(o);
 case'area':{const A=shoe(p),cc=centroid(p),h=P(o.th||2.5);return `<polygon points="${p.map(pt).join(' ')}" fill="${esc(o.fc||o.col)}" fill-opacity="${o.fo??.2}" ${stroke(o).replace(' fill="none"','')}/>`+(o.sl!==false?tx(cc,o.tx||areaTxt(A,o),h,0,o.col,'middle',' dominant-baseline="central" direction="ltr" font-weight="600"'):'')}
 case'rect':{const rr=rrPath(o);if(rr)return `<path d="${rr}" ${stroke(o).replace('fill="none"',`fill="${fillOf(o)}"`)}/>`;const x=Math.min(p[0][0],p[1][0]),y=Math.min(p[0][1],p[1][1]);return `<rect x="${num(x)}" y="${num(y)}" width="${num(Math.abs(p[1][0]-p[0][0]))}" height="${num(Math.abs(p[1][1]-p[0][1]))}" ${stroke(o).replace('fill="none"',`fill="${fillOf(o)}"`)}/>`}
 case'circle':return `<circle cx="${num(p[0][0])}" cy="${num(p[0][1])}" r="${num(dist(p[0],p[1]))}" ${stroke(o).replace('fill="none"',`fill="${fillOf(o)}"`)}/>`;
 case'arc':{if(p.length<3)return '';const r=dist(p[0],p[1]),a1=angOf(sub(p[1],p[0])),a2=angOf(sub(p[2],p[0]));let sw=((a2-a1)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);const e=add(p[0],[r*Math.cos(a2),r*Math.sin(a2)]);return `<path d="M${pt(p[1])}A${num(r)},${num(r)} 0 ${sw>Math.PI?1:0} 1 ${pt(e)}" ${stroke(o)}/>`}
 case'pen':return o.hl?`<polyline points="${p.map(pt).join(' ')}" ${stroke(o)}/>`:rOpen(o);
 case'pline':return o.closed?`<polygon points="${p.map(pt).join(' ')}" ${stroke(o).replace('fill="none"',`fill="${fillOf(o)}"`)}/>`:rOpen(o);
 case'text':{const h=P(o.th||3.5);if(o.fs)return frameSvg(o,txFrame(o),o.fc||'none')+tLines(o,p[0],h);const b=o.fc?txBox(o):null;return(b?`<rect data-bg="1" x="${num(b[0])}" y="${num(b[1])}" width="${num(b[2]-b[0])}" height="${num(b[3]-b[1])}" rx="${num(h*.18)}" fill="${esc(o.fc)}"/>`:'')+tLines(o,p[0],h)}
 case'call':return rCall(o);
 case'dim':case'adim':return rDim(o);
 case'rad':case'dia':return rRad(o);
 case'ang':return rAng(o);
 case'lvl':return rLvl(o);
 case'dot':return `<circle cx="${num(p[0][0])}" cy="${num(p[0][1])}" r="${o.d/2}" fill="${esc(c)}"/>`;
 case'bar':return `<polyline points="${p.map(pt).join(' ')}" stroke="${esc(c)}" stroke-width="${o.dw?P(o.dw):o.d}" fill="none" stroke-linejoin="round" stroke-linecap="round"${(/ data-lt.*$/.exec(stroke(o))||[''])[0]}/>`+rSeg(o)+(labOn(o)?rLab(o):'');
 case'rl':return rLab(o);
 case'prof':return rProf(o);
 case'bolt':return rBolt(o);case'weld':return rWeld(o);
 case'note':return `<circle cx="${num(p[0][0])}" cy="${num(p[0][1])}" r="${P(3)}" fill="${esc(c)}" stroke="#fff" stroke-width="${P(.35)}"/>`+tx(p[0],String(o.mk||''),P(3.2),0,'#ffffff','middle',' dominant-baseline="central" font-weight="700"');
 case'img':{const x=Math.min(p[0][0],p[1][0]),y=Math.min(p[0][1],p[1][1]),src=ex?doc.assets[o.a]:(blobUrl[o.a]||doc.assets[o.a]);if(!src)return'';return `<image href="${esc(src)}" x="${num(x)}" y="${num(y)}" width="${num(Math.abs(p[1][0]-p[0][0]))}" height="${num(Math.abs(p[1][1]-p[0][1]))}" preserveAspectRatio="none" opacity="${o.op??1}"/>`}
}return''}
const defsSvg=()=>{const k=P(2.5);return `<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="${k}" height="${k}" patternTransform="rotate(45)"><rect width="${k}" height="${k}" fill="#fff"/><line x1="0" y1="0" x2="0" y2="${k}" stroke="#666" stroke-width="${P(.13)}"/></pattern></defs>`};

