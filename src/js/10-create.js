/* ---------- object creation ---------- */
const nextMk=()=>1+Math.max(0,...doc.objs.filter(o=>o.mk).map(o=>parseInt(o.mk)||0));
function make(t,ps){const b={id:nid(),t,col:defs.col};const ann=()=>({...b,p:ps,th:2.5});switch(t){
 case'line':case'arc':case'pen':return{...b,p:ps,w:defs.w,lt:defs.lt};
 case'arrow':return{...b,p:ps,w:defs.w,lt:defs.lt,hs:+defs.hs||0};
 case'arc3':{const a=arc3(ps[0],ps[1],ps[2]);return a?{...b,t:'arc',p:a,w:defs.w,lt:defs.lt}:{...b,t:'line',p:[ps[0],ps[1]],w:defs.w,lt:defs.lt}}
 case'rect':case'circle':return{...b,p:ps,w:defs.w,lt:defs.lt,fill:defs.fill};
 case'dim':case'adim':{const v=sub(ps[1],ps[0]),L=len(v)||1,ax=Math.min(Math.abs(v[0]),Math.abs(v[1]))/L;return{...b,t:t==='adim'||ax>.05?'adim':'dim',p:ps,th:2.5,...calK()}}
 case'rad':case'dia':return{...ann(),...calK()};
 case'ang':return ann();
 case'cal':return null;
 case'dot':return{...b,col:'#1b1f24',p:ps,d:defs.d,g:defs.g};
 case'bar':{const o={...b,col:'#b3261e',p:ps,d:defs.d,g:defs.g,dw:defs.dw||0,n:defs.n,s:defs.s,mk:String(nextMk())};const a=anchorOf(o),i=ps.findIndex((q,k)=>k&&dist(mul(add(ps[k-1],q),.5),a)<1e-6),u=nrm(sub(ps[i]||ps[1],ps[(i||1)-1])),n=perp(u);o.lab=add(a,mul(n[1]>0?mul(n,-1):n,P(10)));return o}
 case'prof':return{...b,p:ps,fam:defs.fam,sz:defs.sz,tk:defs.tk,view:defs.view,Lm:defs.Lm,rot:defs.rot,mx:!!defs.mx,w:defs.w,lt:'solid',fill:'gray',sl:defs.sl!==false};
 case'rl':return{...b,col:'#b3261e',p:[ps[0]],lab:ps[1],d:defs.d,g:defs.g,n:defs.n,s:defs.s,mk:String(nextMk()),Lc:0};
}return null}
const calK=()=>+doc.set.cal&&+doc.set.cal!==1?{k:+doc.set.cal}:{};
/* arc through two end points; the third point sets the height (sagitta) from the chord */
function arc3(a,b,q){const ch=sub(b,a),L=len(ch);if(L<1e-6)return null;const u=mul(ch,1/L),n=perp(u),m=mul(add(a,b),.5);let h=dot(sub(q,m),n);if(+defs.arH>0)h=Math.sign(h||1)*(+defs.arH)*UF();if(Math.abs(h)<1e-6)return null;const pk=add(m,mul(n,h)),s=L/2,R=(s*s+h*h)/(2*Math.abs(h)),c=add(m,mul(n,Math.sign(h)*(Math.abs(h)-R)));
 const N=x=>((x%(2*Math.PI))+2*Math.PI)%(2*Math.PI),A1=angOf(sub(a,c)),A2=angOf(sub(b,c)),Ap=angOf(sub(pk,c));return N(Ap-A1)<N(A2-A1)?[c,[...a],[...b]]:[c,[...b],[...a]]}
function previewObj(){if(!pts.length||tool==='pen')return'';const m=mouse,arr=[...pts,m];if(tool==='cal')return `<line x1="${num(pts[0][0])}" y1="${num(pts[0][1])}" x2="${num(m[0])}" y2="${num(m[1])}" stroke="#d97706" stroke-width="${2/view.z}" stroke-dasharray="${6/view.z} ${3/view.z}"/>`;if(tool==='area')return arr.length>1?R({t:'area',p:arr,col:defs.col,w:defs.w,lt:'solid',sl:arr.length>2,th:2.5,...calK()}):'';if(tool==='cropshape')return arr.length>1?`<polygon points="${arr.map(pt).join(' ')}" fill="rgba(37,99,235,.14)" stroke="#2563eb" stroke-width="${1/view.z}" stroke-dasharray="${5/view.z} ${3/view.z}"/>`:'';if(tool==='arc3'&&arr.length===2)return R({t:'line',p:arr,col:'#2563eb',w:.18,lt:'dash'});if(tool==='arc'&&+defs.arR>0&&arr.length===2){const r=+defs.arR*UF(),q=add(arr[0],mul(nrm(sub(arr[1],arr[0])),r));return `<circle cx="${num(arr[0][0])}" cy="${num(arr[0][1])}" r="${num(r)}" fill="none" stroke="#2563eb" stroke-width="${1/view.z}" stroke-dasharray="${4/view.z} ${3/view.z}"/>`+ln(arr[0],q,'#2563eb',1/view.z)}if(tool==='poly'||tool==='pline')return arr.length>1?R({t:'pline',closed:tool==='poly'&&arr.length>2,p:arr,col:defs.col,w:defs.w,lt:defs.lt,fill:tool==='poly'?defs.fill:'none'}):'';if(tool==='bar')return arr.length>1?`<polyline points="${arr.map(pt).join(' ')}" stroke="#b3261e" stroke-width="${defs.dw?P(defs.dw):defs.d}" fill="none" opacity=".6" stroke-linejoin="round"/>`:'';const need=NEED[tool];if(arr.length>=need&&tool!=='text'&&tool!=='lvl'){const o=make(tool,arr.slice(0,need));return o?R(o):''}if(tool==='ang'&&arr.length===3){const o=make('ang',arr);return R(o)}return `<polyline points="${arr.map(pt).join(' ')}" stroke="#2563eb" stroke-width="${1/view.z}" stroke-dasharray="${4/view.z} ${3/view.z}" fill="none"/>`}
function drawTmp(){let s='';if(tool==='hl'&&drag?.mode==='pen')s=RG({t:'pen',hl:1,p:pts,col:HL.col,w:HL.w,lt:'solid',op:.45});else if(tool==='pen'&&drag?.mode==='pen')s=`<polyline points="${pts.map(pt).join(' ')}" ${stroke({col:defs.col,w:defs.w,lt:defs.lt})}/>`;else s=previewObj();gTmp.innerHTML=s}
function push(o){doc.objs.push(o);commit()}
function addPoint(w,raw){
 if((tool==='rad'||tool==='dia')&&!pts.length){const h=pick(raw);if(h&&(h.t==='circle'||h.t==='arc')){const c=h.p[0],r=dist(c,h.p[1]),u=nrm(sub(raw,c));push(make(tool,[[...c],add(c,mul(u,r))]));return}}
 if(tool==='text'){askText(w,'',s=>push({id:nid(),t:'text',p:[w],s,th:defs.th,col:defs.col}));return}
 if(tool==='lvl'){askText(w,'+0.00',v=>push({id:nid(),t:'lvl',p:[w],v,col:defs.col,th:2.5}));return}
 if(tool==='arc'&&+defs.arR>0&&pts.length>=1)w=add(pts[0],mul(nrm(sub(w,pts[0])),+defs.arR*UF()));
 pts.push(w);if(MULTI[tool])return drawTmp();
 if(tool==='cal'&&pts.length===2){const a=pts[0],b=pts[1];pts=[];drawTmp();const d=dist(a,b);if(d<1e-6)return toast('בחר שתי נקודות שונות');const cur=fmt(d,{k:+doc.set.cal||1});askText(b,cur,v=>{const r=parseFloat(String(v).replace(',','.'));if(!(r>0))return toast('ערך לא תקין');doc.set.cal=r*(doc.set.u==='ftin'?25.4:(UK[doc.set.u]||1))/d;save();panel();toast(`כויל: ${fmt(d,{k:doc.set.cal})} ${UN()}. רק מידות ושטחים חדשים ישתמשו בכיול`)});toast(`הקלד את האורך האמיתי (${UN()}) ולחץ Enter`);return}
 if(pts.length>=NEED[tool]){const o=make(tool,pts);pts=[];if(o)push(o)}drawTmp()}
function finishBar(){const ps=pts.filter((q,i)=>!i||dist(q,pts[i-1])>1e-6);pts=[];if(tool==='cropshape'){clipShape(ps);drawTmp();return}if(tool==='area'){if(ps.length>=3)push({id:nid(),t:'area',p:ps,col:defs.col,w:defs.w,lt:'solid',fo:.2,th:2.5,...calK()});else toast('צריך לפחות 3 נקודות');drawTmp();return}if(tool==='bar'){if(ps.length>=2)push(make('bar',ps))}else if(ps.length>=(tool==='poly'?3:2))push({id:nid(),t:'pline',closed:tool==='poly',p:ps,col:defs.col,w:defs.w,lt:defs.lt,fill:tool==='poly'?defs.fill:'none'});drawTmp()}

