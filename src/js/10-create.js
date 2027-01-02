/* ---------- object creation ---------- */
const nextMk=()=>1+Math.max(0,...doc.objs.filter(o=>o.mk).map(o=>parseInt(o.mk)||0));
function make(t,ps){const b={id:nid(),t,col:defs.col};const ann=()=>({...b,p:ps,th:2.5});switch(t){
 case'line':case'pen':case'zig':case'brk':return{...b,t:TSH[t]?'line':t,p:ps,w:defs.w,lt:defs.lt,hs:+defs.hs||0,...effOf(t),...endsOf(t)};
 case'arc':return{...b,p:ps,w:defs.w,lt:defs.lt,...effOf(t)};
 case'arrow':return{...b,p:ps,w:defs.w,lt:defs.lt,hs:+defs.hs||0,...effOf(t),...endsOf(t)};
 case'stir':case'stor':case'tie':case'wtie':return newTie(t,ps[0]);
 case'cloud':return{...b,t:'rect',p:ps,w:defs.w,lt:defs.lt,fill:defs.fill,...fcOf(),...effOf(t)};
 case'pline':case'poly':case'cloudp':return{...b,t:'pline',closed:t!=='pline',p:ps,w:defs.w,lt:defs.lt,hs:+defs.hs||0,fill:t==='pline'?'none':defs.fill,...(t==='pline'?{}:fcOf()),...effOf(t),...(t==='pline'?endsOf(t):{})};
 case'arc3':{const a=arc3(ps[0],ps[1],ps[2]);return a?{...b,t:'arc',p:a,w:defs.w,lt:defs.lt,...effOf('arc')}:{...b,t:'line',p:[ps[0],ps[1]],w:defs.w,lt:defs.lt}}
 case'rrect':return{...b,t:'rect',p:ps,w:defs.w,lt:defs.lt,fill:defs.fill,...fcOf(),rr:+defs.rr||4};
 case'penta':return{...b,t:'pline',closed:true,p:regPoly(ps[0],dist(ps[0],ps[1]),defs.ns_,defs.nr_),w:defs.w,lt:defs.lt,fill:defs.fill,...fcOf(),...effOf(t)};
 case'rect':case'circle':return{...b,p:ps,w:defs.w,lt:defs.lt,fill:defs.fill,...fcOf(),...effOf(t)};
 case'dim':case'adim':{const v=sub(ps[1],ps[0]),L=len(v)||1,ax=Math.min(Math.abs(v[0]),Math.abs(v[1]))/L;return{...b,t:t==='adim'||ax>.05?'adim':'dim',p:ps,th:2.5,...calK()}}
 case'rad':case'dia':return{...ann(),...calK()};
 case'ang':return ann();
 case'cal':return null;
 case'dot':return{...b,col:'#1b1f24',p:ps,d:defs.d,g:defs.g};
 case'bar':{const o={...b,col:'#b3261e',p:ps,d:defs.d,g:defs.g,dw:defs.dw||0,n:defs.n,s:defs.s,mk:String(nextMk())};const a=anchorOf(o),i=ps.findIndex((q,k)=>k&&dist(mul(add(ps[k-1],q),.5),a)<1e-6),u=nrm(sub(ps[i]||ps[1],ps[(i||1)-1])),n=perp(u);o.lab=add(a,mul(n[1]>0?mul(n,-1):n,P(10)));if(hasSeg(o)&&defs.sd!==false&&!defs.nt)o.sd=true;return barOpt(o)}
 case'prof':{const sd=defs.view==='side'&&ps.length===2?sideG(ps[0],ps[1]):null;if(ps.length===2&&!sd)return null;return{...b,p:[ps[0]],fam:defs.fam,sz:defs.sz,tk:defs.tk,view:defs.view,Lm:defs.Lm,rot:defs.rot,mx:!!defs.mx,w:defs.w,lt:'solid',fill:'gray',sl:defs.sl!==false,...(defs.hd&&canBack({t:'prof',fam:defs.fam,sz:defs.sz,view:defs.view})?{hd:true}:{}),...(sd||(defs.view==='side'&&+defs.pL>0?{Lm:+defs.pL}:{}))}}
 case'bolt':return newBolt(b,ps);case'weld':return newWeld(b,ps);
 case'call':return{...b,p:ps,s:'…',th:defs.th,w:defs.w,lt:defs.lt,fs:defs.fs,...(defs.fk?{fk:defs.fk}:{})};
 case'mesh':return{...b,...MD[t],t:'rl',p:[ps[0]],lab:ps[1],mk:String(nextMk())};
 case'rl':return{...b,col:'#b3261e',p:[ps[0]],lab:ps[1],d:defs.d,g:defs.g,n:defs.n,s:defs.s,mk:String(nextMk()),Lc:0};
}return null}
const fcOf=()=>defs.fc?{fc:defs.fc}:{},barOpt=(o,D=defs)=>{if(D.nt)o.nt=true;if(D.ns)o.ns=true;return o};
const calK=()=>+doc.set.cal&&+doc.set.cal!==1?{k:+doc.set.cal}:{};
/* arc through two end points; the third point sets the height (sagitta) from the chord */
function arc3(a,b,q){const ch=sub(b,a),L=len(ch);if(L<1e-6)return null;const u=mul(ch,1/L),n=perp(u),m=mul(add(a,b),.5);let h=dot(sub(q,m),n);if(+defs.arH>0)h=Math.sign(h||1)*(+defs.arH)*UF();if(Math.abs(h)<1e-6)return null;const pk=add(m,mul(n,h)),s=L/2,R=(s*s+h*h)/(2*Math.abs(h)),c=add(m,mul(n,Math.sign(h)*(Math.abs(h)-R)));
 const N=x=>((x%(2*Math.PI))+2*Math.PI)%(2*Math.PI),A1=angOf(sub(a,c)),A2=angOf(sub(b,c)),Ap=angOf(sub(pk,c));return N(Ap-A1)<N(A2-A1)?[c,[...a],[...b]]:[c,[...b],[...a]]}
function previewObj(){if(tool==='tie'&&tieA)return `<g opacity=".6">${R(tiePrev())}</g>`;if(TIEFAM.includes(tool))return `<g opacity=".6">${R(newTie(tool,mouse))}</g>`;if(tool==='bolt'&&defs.bv!=='side')return `<g opacity=".6">${R(make('bolt',[mouse]))}</g>`;if(!pts.length||tool==='pen')return'';if(tool==='pcut')return cutPrev(pts[0],mouse);const m=mouse,arr=[...pts,m];if(tool==='cal')return `<line x1="${num(pts[0][0])}" y1="${num(pts[0][1])}" x2="${num(m[0])}" y2="${num(m[1])}" stroke="#d97706" stroke-width="${2/view.z}" stroke-dasharray="${6/view.z} ${3/view.z}"/>`;if(tool==='area')return arr.length>1?R({t:'area',p:arr,col:defs.col,w:defs.w,lt:'solid',sl:arr.length>2,th:2.5,...calK()}):'';if(tool==='cropshape')return arr.length>1?`<polygon points="${arr.map(pt).join(' ')}" fill="rgba(37,99,235,.14)" stroke="#2563eb" stroke-width="${1/view.z}" stroke-dasharray="${5/view.z} ${3/view.z}"/>`:'';if(tool==='arc3'&&arr.length===2)return R({t:'line',p:arr,col:'#2563eb',w:.18,lt:'dash'});if(tool==='arc'&&+defs.arR>0&&arr.length===2){const r=+defs.arR*UF(),q=add(arr[0],mul(nrm(sub(arr[1],arr[0])),r));return `<circle cx="${num(arr[0][0])}" cy="${num(arr[0][1])}" r="${num(r)}" fill="none" stroke="#2563eb" stroke-width="${1/view.z}" stroke-dasharray="${4/view.z} ${3/view.z}"/>`+ln(arr[0],q,'#2563eb',1/view.z)}if(tool==='poly'||tool==='pline'||tool==='cloudp')return arr.length>1?R({...make(tool,arr),closed:tool!=='pline'&&arr.length>2}):'';if(tool==='bar')return arr.length>1?`<polyline points="${arr.map(pt).join(' ')}" stroke="#b3261e" stroke-width="${defs.dw?P(defs.dw):defs.d}" fill="none" opacity=".6" stroke-linejoin="round"/>`:'';const need=needOf(tool);if(arr.length>=need&&tool!=='text'&&tool!=='lvl'){const o=make(tool,arr.slice(0,need));return o?R(o):''}if(tool==='ang'&&arr.length===3){const o=make('ang',arr);return R(o)}return `<polyline points="${arr.map(pt).join(' ')}" stroke="#2563eb" stroke-width="${1/view.z}" stroke-dasharray="${4/view.z} ${3/view.z}" fill="none"/>`}
/* highlighter mark: freehand stroke, or a filled rectangle */
const hlObj=()=>HL.hsh==='rect'?{id:nid(),t:'rect',hl:1,p:[pts[0],pts[pts.length-1]],col:HL.col,w:0,lt:'solid',fill:'solid',op:.45}:{id:nid(),t:'pen',hl:1,p:pts,col:HL.col,w:HL.w,lt:'solid',op:.45};
function drawTmp(){let s='';if(tool==='hl'&&drag?.mode==='pen')s=pts.length>1?RG(hlObj()):'';else if(tool==='pen'&&drag?.mode==='pen')s=pts.length>1?R(make('pen',pts)):'';else s=previewObj();gTmp.innerHTML=s}
function push(o){doc.objs.push(o);commit()}
function addPoint(w,raw){
 if(tool==='tie'&&tiePick(raw))return;
 if(tool==='ldr'){const o=byId(ldrId);setTool('select');if(!o)return;(o.to=o.to||[]).push(raw);sel.clear();sel.add(o.id);commit();return}
 if((tool==='rad'||tool==='dia')&&!pts.length){const h=pick(raw);if(h&&(h.t==='circle'||h.t==='arc')){const c=h.p[0],r=dist(c,h.p[1]),u=nrm(sub(raw,c));push(make(tool,[[...c],add(c,mul(u,r))]));return}}
 if(tool==='text'){askText(w,'',(s,f)=>{keepF(f);push({id:nid(),t:'text',p:[w],s,th:defs.th,col:f.col,...fmtOf(f),...(defs.tfc?{fc:defs.tfc}:{}),...(defs.tfs?{fs:defs.tfs,w:defs.w,lt:defs.lt,...(defs.fk?{fk:defs.fk}:{})}:{})})},{bar:1,rich:1,f:{...TF,col:defs.col}});return}
 if(tool==='note'){askText(raw,'',s=>push(newNote(raw,s)),{bar:1});return}
 if(tool==='lvl'){askText(w,'+0.00',v=>push({id:nid(),t:'lvl',p:[w],v,col:defs.col,th:2.5}));return}
 if(tool==='arc'&&+defs.arR>0&&pts.length>=1)w=add(pts[0],mul(nrm(sub(w,pts[0])),+defs.arR*UF()));
 pts.push(w);if(MULTI[tool])return drawTmp();
 if(tool==='call'&&pts.length===2){const q=pts;pts=[];drawTmp();if(dist(q[0],q[1])*view.z<4)return;askText(q[1],'',(s,f)=>{keepF(f);push(setFmt({...make('call',q),s},f))},{bar:1,rich:1,f:{...TF,col:defs.col}});return}
 if(tool==='cal'&&pts.length===2){const a=pts[0],b=pts[1];pts=[];drawTmp();const d=dist(a,b);if(d<1e-6)return toast('בחר שתי נקודות שונות');const cur=fmt(d,{k:+doc.set.cal||1});askText(b,cur,v=>{const r=parseFloat(String(v).replace(',','.'));if(!(r>0))return toast('ערך לא תקין');doc.set.cal=r*(doc.set.u==='ftin'?25.4:(UK[doc.set.u]||1))/d;save();panel();toast(`כויל: ${fmt(d,{k:doc.set.cal})} ${UN()}. רק מידות ושטחים חדשים ישתמשו בכיול`)});toast(`הקלד את האורך האמיתי (${UN()}) ולחץ Enter`);return}
 if(tool==='pcut'&&pts.length>=2){const q=pts;pts=[];drawTmp();cutDone(q);return}
 if(pts.length>=needOf(tool)){const o=make(tool,pts);pts=[];if(o)push(o)}drawTmp()}
function finishBar(){const ps=pts.filter((q,i)=>!i||dist(q,pts[i-1])>1e-6);pts=[];if(tool==='cropshape'){clipShape(ps);drawTmp();return}if(tool==='area'){if(ps.length>=3)push({id:nid(),t:'area',p:ps,col:defs.col,...fcOf(),w:defs.w,lt:'solid',fo:.2,th:2.5,...calK()});else toast('צריך לפחות 3 נקודות');drawTmp();return}if(tool==='bar'){if(ps.length>=2)push(make('bar',ps))}else if(ps.length>=(tool==='pline'?2:3))push(make(tool,ps));drawTmp()}

/* the design chosen in the bar stays for the next text */
function keepF(f){for(const k of['b','i','u'])TF[k]=!!f[k];TF.ff=ffOf(f)}
