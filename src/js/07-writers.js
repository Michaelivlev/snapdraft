/* ---------- DXF / PDF / ZIP writers ---------- */
function aci(c){const T=[[7,0,0,0],[1,255,0,0],[3,0,160,0],[5,0,0,255],[8,128,128,128],[30,255,127,0],[2,255,255,0],[4,0,255,255],[6,255,0,255]];const m=/^#([0-9a-f]{6})$/i.exec(c||'');if(!m)return 7;const n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255;let best=7,bd=1e12;for(const[i,R2,G,B]of T){const dd=(r-R2)**2+(g-G)**2+(b-B)**2;if(dd<bd){bd=dd;best=i}}return best}
const visHeb=s=>{if(!/[֐-׿]/.test(s))return s;const cls=c=>/[֐-׿]/.test(c)?'H':/[A-Za-z0-9À-ɏ]/.test(c)?'L':'N',ch=[...s],k=ch.map(cls);for(let i=0;i<k.length;i++)if(k[i]==='N'){let j=i;while(j<k.length&&k[j]==='N')j++;const a=i?k[i-1]:'H',b=j<k.length?k[j]:'H',r=a==='L'&&b==='L'?'L':'H';for(let t=i;t<j;t++)k[t]=r;i=j-1}const runs=[];ch.forEach((c,i)=>{const l=runs[runs.length-1];if(l&&l.k===k[i])l.s.push(c);else runs.push({k:k[i],s:[c]})});const mir={'(':')',')':'(','[':']',']':'[','<':'>','>':'<','{':'}','}':'{'};return runs.reverse().map(r=>r.k==='H'?r.s.reverse().map(c=>mir[c]||c).join(''):r.s.join('')).join('')};
const dxfTxt=s=>visHeb(String(s)).replace(/Ø/g,'%%c').replace(/°/g,'%%d').replace(/±/g,'%%p').replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
function pathSubs(d){const tk=d.match(/[MLAHVZlhvz]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[];let i=0,cur=[0,0],subs=[],sp=null,cmd='';const n=()=>+tk[i++];
 while(i<tk.length){if(/^[a-z]$/i.test(tk[i]))cmd=tk[i++];switch(cmd){
  case'M':cur=[n(),n()];sp={v:[{p:cur}],z:false};subs.push(sp);cmd='L';break;
  case'L':cur=[n(),n()];sp.v.push({p:cur});break;case'l':cur=[cur[0]+n(),cur[1]+n()];sp.v.push({p:cur});break;
  case'h':cur=[cur[0]+n(),cur[1]];sp.v.push({p:cur});break;case'H':cur=[n(),cur[1]];sp.v.push({p:cur});break;
  case'v':cur=[cur[0],cur[1]+n()];sp.v.push({p:cur});break;case'V':cur=[cur[0],n()];sp.v.push({p:cur});break;
  case'A':{const r=n();n();n();const lg=n(),sw=n(),p=[n(),n()],c=dist(cur,p),t0=2*Math.asin(Math.min(1,c/(2*r||1))),th=lg?2*Math.PI-t0:t0;sp.v[sp.v.length-1].b=Math.tan(th/4)*(sw?1:-1);cur=p;sp.v.push({p});break}
  case'Z':case'z':if(sp)sp.z=true;break;default:i++}}return subs}
function exportDxf(){const e=exportSvg();if(!e)return null;const dom=new DOMParser().parseFromString(e.s,'image/svg+xml'),o=[],E=(...kv)=>o.push(...kv.map(String)),f=v=>(+v).toFixed(4);
 const LAY=['0','DIM','REBAR','STEEL','TEXT'];
 E('0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','0','ENDSEC','0','SECTION','2','TABLES','0','TABLE','2','LTYPE','70','6','0','LTYPE','2','CONTINUOUS','70','0','3','Solid line','72','65','73','0','40','0.0');
 for(const[n,l]of[['DASH',[3,-1.5]],['LDASH',[8,-2.5]],['DOTS',[0,-1]],['CENTER',[8,-1.5,1,-1.5]],['DASHDD',[8,-1.5,1,-1.5,1,-1.5]]])E('0','LTYPE','2',n,'70','0','3',n,'72','65','73',l.length,'40',f(P(l.reduce((s,v)=>s+Math.abs(v),0))),...l.flatMap(v=>['49',f(P(v))]));
 E('0','ENDTAB','0','TABLE','2','LAYER','70',LAY.length);
 LAY.forEach((l,i)=>E('0','LAYER','2',l,'70','0','62',[7,3,1,5,7][i],'6','CONTINUOUS'));E('0','ENDTAB','0','ENDSEC','0','SECTION','2','ENTITIES');
 for(const g of dom.querySelectorAll('g[data-l]')){const L=g.getAttribute('data-l');
  for(const el of g.querySelectorAll('line,polyline,polygon,rect,circle,ellipse,path,text')){if(el.closest('defs'))continue;const tag=el.tagName.toLowerCase(),A=k=>el.getAttribute(k),st=A('stroke'),fl=A('fill'),hasS=st&&st!=='none',filled=fl&&fl!=='none'&&!fl.startsWith('url')&&fl!=='#fff',C=aci(hasS?st:fl),LT={dash:'DASH',ldash:'LDASH',dot:'DOTS',center:'CENTER',dd:'DASHDD'}[A('data-lt')],base=['8',L,...(LT?['6',LT]:[]),'62',C];
   const poly=(vs,closed,w)=>{E('0','POLYLINE',...base,'66','1','10','0','20','0','30','0','70',(closed?1:0)+(LT?128:0));if(w)E('40',f(w),'41',f(w));for(const v of vs){E('0','VERTEX','8',L,'10',f(v.p[0]),'20',f(-v.p[1]),'30','0');if(v.b)E('42',f(v.b))}E('0','SEQEND','8',L)};
   if(tag==='line')E('0','LINE',...base,'10',f(A('x1')),'20',f(-A('y1')),'30','0','11',f(A('x2')),'21',f(-A('y2')),'31','0');
   else if(tag==='polyline'||tag==='polygon')poly(A('points').trim().split(/\s+/).map(s=>({p:s.split(',').map(Number)})),tag==='polygon',L==='REBAR'?+A('stroke-width'):0);
   else if(tag==='rect'){const x=+A('x'),y=+A('y'),w=+A('width'),h=+A('height');poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>({p})),true,0)}
   else if(tag==='circle'){const cx=+A('cx'),cy=+A('cy'),r=+A('r');if(filled&&!hasS)poly([{p:[cx-r/2,cy],b:1},{p:[cx+r/2,cy],b:1}],true,r);else E('0','CIRCLE',...base,'10',f(cx),'20',f(-cy),'30','0','40',f(r))}
   else if(tag==='path'){for(const sp of pathSubs(A('d')||'')){if(filled&&!hasS&&sp.v.length===3){const[a,b,c]=sp.v.map(v=>v.p);E('0','SOLID',...base,'10',f(a[0]),'20',f(-a[1]),'30','0','11',f(b[0]),'21',f(-b[1]),'31','0','12',f(c[0]),'22',f(-c[1]),'32','0','13',f(c[0]),'23',f(-c[1]),'33','0')}else poly(sp.v,sp.z,0)}}
   else if(tag==='text'){const x=+A('x'),y=+A('y'),h=+A('font-size')*.7,an=A('text-anchor'),ha=an==='middle'?1:an==='end'?2:0,va=A('dominant-baseline')==='central'?2:0,m=/rotate\(([-\d.e]+)/.exec(A('transform')||''),rot=m?-m[1]:0;E('0','TEXT',...base,'10',f(x),'20',f(-y),'30','0','40',f(h),'1',A('data-dxf')||dxfTxt(el.textContent),'50',f(rot));if(ha||va)E('72',ha,'11',f(x),'21',f(-y),'31','0','73',va)}}}
 E('0','ENDSEC','0','EOF');let s='';for(let i=0;i<o.length;i+=2)s+=o[i].trim().padStart(3)+'\r\n'+o[i+1]+'\r\n';return s}
function crc32(u){let t=crc32.t;if(!t){t=crc32.t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip1(name,data){const te=new TextEncoder(),nm=te.encode(name),u=typeof data==='string'?te.encode(data):data,crc=crc32(u),L=new Uint8Array(30+nm.length),dv=new DataView(L.buffer);dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(12,33,true);dv.setUint32(14,crc,true);dv.setUint32(18,u.length,true);dv.setUint32(22,u.length,true);dv.setUint16(26,nm.length,true);L.set(nm,30);
 const C=new Uint8Array(46+nm.length),cv=new DataView(C.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,u.length,true);cv.setUint32(24,u.length,true);cv.setUint16(28,nm.length,true);C.set(nm,46);
 const Z=new Uint8Array(22),ev=new DataView(Z.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,1,true);ev.setUint16(10,1,true);ev.setUint32(12,C.length,true);ev.setUint32(16,L.length+u.length,true);return new Blob([L,u,C,Z])}
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
async function buildPdf(){const e=exportSvg();if(!e)return null;const N=doc.set.N,wmm=e.w/N,hmm=e.h/N,SZ=[[210,297,'A4'],[297,420,'A3'],[420,594,'A2'],[594,841,'A1']];let pg=null,k=1;
 for(const[a,b,n]of SZ){for(const[W,H]of(wmm>hmm?[[b,a],[a,b]]:[[a,b],[b,a]]))if(wmm<=W-20&&hmm<=H-20){pg=[W,H,n];break}if(pg)break}
 if(!pg){pg=wmm>hmm?[841,594,'A1']:[594,841,'A1'];k=Math.min((pg[0]-20)/wmm,(pg[1]-20)/hmm)}
 const fx=pageMM();if(fx){pg=[fx[0],fx[1],doc.set.page==='custom'?fx[0]+'×'+fx[1]+' מ"מ':doc.set.page];k=Math.min(1,(pg[0]-20)/wmm,(pg[1]-20)/hmm)}
 const dw=wmm*k,dh=hmm*k,px=Math.min(200/25.4,9000/Math.max(dw,dh)),cw=Math.round(dw*px),ch=Math.round(dh*px),img=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(e.s)),c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cw,ch);g.drawImage(img,0,0,cw,ch);
 const jpg=new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/jpeg',.92))).arrayBuffer()),q=v=>(v*72/25.4).toFixed(2),cs=`q ${q(dw)} 0 0 ${q(dh)} ${q((pg[0]-dw)/2)} ${q((pg[1]-dh)/2)} cm /Im0 Do Q`,te=new TextEncoder(),parts=[],offs=[];let size=0;
 const w=b=>{const u=typeof b==='string'?te.encode(b):b;parts.push(u);size+=u.length},obj=(n,body)=>{offs[n]=size;w(`${n} 0 obj\n`);body.forEach(w);w('\nendobj\n')};
 w('%PDF-1.4\n');obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,['<< /Type /Pages /Kids [3 0 R] /Count 1 >>']);obj(3,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${q(pg[0])} ${q(pg[1])}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`]);
 obj(4,[`<< /Type /XObject /Subtype /Image /Width ${cw} /Height ${ch} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,jpg,'\nendstream']);obj(5,[`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`]);
 const xr=size;let t=`xref\n0 6\n0000000000 65535 f \n`;for(let i=1;i<=5;i++)t+=String(offs[i]).padStart(10,'0')+' 00000 n \n';w(t+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
 return{blob:new Blob(parts,{type:'application/pdf'}),msg:k<1?`השרטוט גדול מהדף ${pg[2]} והוקטן להתאמה (לא בקנה מידה)`:`דף ${pg[2]}, קנ"מ 1:${N}`}}

