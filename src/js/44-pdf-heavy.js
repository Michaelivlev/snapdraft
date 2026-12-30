/* ---------- heavy PDF sheets (AutoCAD: hundreds of thousands of lines, big transparent pictures).
   After the first drawing of a page its drawing commands are measured once, so a zoomed part draws only what is inside it,
   and pictures that take too much memory together are made smaller. The PDF itself is never changed.
   Uses the operator list that pdf.js 4.10.38 keeps in page._intentStates; if it is not there, everything is drawn as usual ---------- */
const HVN=60000,HVMS=700,HVPX=40e6;
const heavy=p=>p.n>HVN||p.ms>HVMS;
const opState=p=>{try{for(const s of p.pg._intentStates.values())if(s.operatorList&&s.operatorList.lastChunk)return s}catch(e){}return null};
const nap=()=>new Promise(r=>setTimeout(r,0));
/* units: a path with its paint, a picture, or a whole save...restore block. S,E = first and last command, B = box in PDF points */
async function cullMap(p,L){const O=PDF.js.OPS,F=L.fnArray,A=L.argsArray,n=F.length,S=[],E=[],B=[],inf=1e30;
 const set=k=>new Set(k.map(x=>O[x]).filter(x=>x!=null)),PAINT=set(['stroke','closeStroke','fill','eoFill','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke']),PIC=set(['paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintSolidColorImageMask']),
  FREE=set(['dependency','setLineCap','setLineJoin','setDash','setRenderingIntent','setFlatness','clip','eoClip','endPath','setStrokeColorSpace','setFillColorSpace','setStrokeColor','setStrokeColorN','setFillColor','setFillColorN','setStrokeGray','setFillGray','setStrokeRGBColor','setFillRGBColor','setStrokeCMYKColor','setFillCMYKColor','setStrokeTransparent','setFillTransparent']);
 let m=[1,0,0,1,0,0],lw=1,ml=10,f={ok:true,b:null},G=0,path=null;const st=[];
 const mul6=q=>{m=[m[0]*q[0]+m[2]*q[1],m[1]*q[0]+m[3]*q[1],m[0]*q[2]+m[2]*q[3],m[1]*q[2]+m[3]*q[3],m[0]*q[4]+m[2]*q[5]+m[4],m[1]*q[4]+m[3]*q[5]+m[5]]},
  box=(x0,y0,x1,y1,pad)=>{const a=m[0]*x0,b=m[0]*x1,c=m[2]*y0,d=m[2]*y1,e=m[1]*x0,g=m[1]*x1,h=m[3]*y0,k=m[3]*y1;return[Math.min(a,b)+Math.min(c,d)+m[4]-pad,Math.min(e,g)+Math.min(h,k)+m[5]-pad,Math.max(a,b)+Math.max(c,d)+m[4]+pad,Math.max(e,g)+Math.max(h,k)+m[5]+pad]},
  join=(q,b)=>{if(!b)return;if(!q.b)q.b=[...b];else{const w=q.b;if(b[0]<w[0])w[0]=b[0];if(b[1]<w[1])w[1]=b[1];if(b[2]>w[2])w[2]=b[2];if(b[3]>w[3])w[3]=b[3]}},
  unit=(a,z,b)=>{if(!G){S.push(a);E.push(z);B.push(b)}join(f,b)},
  open=i=>{st.push([m,lw,ml,f]);f={ok:!G,b:null,u:-1};if(!G){f.u=S.length;S.push(i);E.push(-1);B.push(null)}},
  shut=i=>{if(!st.length)return;const c=f;[m,lw,ml,f]=st.pop();if(!c.ok)f.ok=false;join(f,c.b);if(c.u>=0&&c.ok&&c.b){E[c.u]=i;B[c.u]=c.b}};
 for(let i=0;i<n;i++){if(i%40000===39999){await nap();if(!PDF.on||!PDF.pages.includes(p))return null}
  const k=F[i],a=A[i];
  if(path&&PAINT.has(k)){unit(path.i,i,path.b);path=null;continue}
  if(k===O.constructPath){const ops=a[0],v=a[1];let x0=inf,y0=inf,x1=-inf,y1=-inf,j=0;const see=(x,y)=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y};
   for(let q=0;q<ops.length;q++){const o=ops[q]|0;if(o===O.rectangle){see(v[j],v[j+1]);see(v[j]+v[j+2],v[j+1]+v[j+3]);j+=4}else{const c=o===O.moveTo||o===O.lineTo?1:o===O.curveTo?3:o===O.curveTo2||o===O.curveTo3?2:0;for(let w=0;w<c;w++,j+=2)see(v[j],v[j+1])}}
   path=x1>=x0?{i,b:box(x0,y0,x1,y1,lw/2*Math.max(1.5,Math.min(10,ml))*Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))+1)}:null;continue}
  if(k===O.clip||k===O.eoClip||k===O.endPath){path=null;continue}
  if(k===O.save)open(i);else if(k===O.restore)shut(i);
  else if(k===O.transform)mul6(a);else if(k===O.setLineWidth)lw=+a[0]||0;else if(k===O.setMiterLimit)ml=+a[0]||10;
  else if(k===O.setGState){for(const[x,y]of a[0]||[]){if(x==='LW')lw=+y||0;else if(x==='ML')ml=+y||10}}
  else if(k===O.paintFormXObjectBegin){open(i);if(a[0])mul6(a[0])}else if(k===O.paintFormXObjectEnd)shut(i);
  else if(k===O.beginGroup){G++;f.ok=false}else if(k===O.endGroup)G=Math.max(0,G-1);
  else if(k===O.beginAnnotation)break;
  else if(PIC.has(k))unit(i,i,box(0,0,1,1,1));
  else if(!FREE.has(k))f.ok=false}
 return{n,S,E,B}}
/* the commands that touch the box, in the same order */
function cullOps(L,C,b){const F=L.fnArray,A=L.argsArray,fn=[],ar=[];let at=0;const copy=z=>{for(;at<z;at++){fn.push(F[at]);ar.push(A[at])}};
 for(let u=0;u<C.S.length;u++){const s=C.S[u],e=C.E[u],q=C.B[u];if(e<0||s<at)continue;if(q[2]<b[0]||q[0]>b[2]||q[3]<b[1]||q[1]>b[3]){copy(s);at=e+1}}
 copy(C.n);return{fnArray:fn,argsArray:ar,lastChunk:true,separateAnnots:L.separateAnnots}}
/* like page.render, but only with the commands inside b (a box in PDF points) */
function pdfRender(p,arg,b){const s=b&&p.cull?opState(p):null;if(!s||s.operatorList.fnArray.length!==p.cull.n)return p.pg.render(arg);const L=s.operatorList;try{s.operatorList=cullOps(L,p.cull,b);return p.pg.render(arg)}finally{s.operatorList=L}}
/* once per page, after its first drawing */
async function pdfMeasure(p){if(p.cull!==undefined)return;p.cull=null;const s=opState(p);if(!s)return;p.n=s.operatorList.fnArray.length;if(p.n>HVN/3){try{p.cull=await cullMap(p,s.operatorList)}catch(e){p.cull=null}if(!PDF.pages.includes(p)){p.cull=undefined;return}}
 try{const O=PDF.js.OPS,L=s.operatorList,l=[];let px=0;const ids=new Set();L.fnArray.forEach((k,i)=>{if(k===O.paintImageXObject)ids.add(L.argsArray[i][0])});for(const id of ids){if(!p.pg.objs.has(id))continue;const d=p.pg.objs.get(id);if(d&&d.bitmap){px+=d.width*d.height;l.push(d)}}
  if(px>HVPX){const k=Math.sqrt(HVPX/px);for(const d of l){if(d.width*d.height<250000||!PDF.on||!PDF.pages.includes(p))continue;await nap();const w=Math.max(1,Math.round(d.width*k)),h=Math.max(1,Math.round(d.height*k)),old=d.bitmap,b=await createImageBitmap(old,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});if(d.bitmap!==old||!PDF.on){b.close();continue}d.bitmap=b;d.width=w;d.height=h;old.close()}}}catch(e){}}
