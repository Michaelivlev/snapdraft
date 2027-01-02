/* ---------- geometry for picking & snapping ---------- */
function circPts(c,r,a0,sw,n){const o=[];for(let i=0;i<=n;i++){const a=a0+sw*i/n;o.push(add(c,[r*Math.cos(a),r*Math.sin(a)]))}return o}
const chain=ps=>ps.slice(1).map((q,i)=>[ps[i],q]);
function geom(o){const p=o.p;switch(o.t){
 case'line':case'arrow':return{s:[...ldSegs(o),...capSegs(o)],pad:effPad(o)};
 case'rect':{const[a,b]=p,c=[a,[b[0],a[1]],b,[a[0],b[1]],a];return{s:chain(c),box:o.fill&&o.fill!=='none'?[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:null}}
 case'circle':{const r=dist(p[0],p[1]);return{s:chain(circPts(p[0],r,0,2*Math.PI,48)),box:o.fill&&o.fill!=='none'?[p[0][0]-r,p[0][1]-r,p[0][0]+r,p[0][1]+r]:null}}
 case'arc':{const r=dist(p[0],p[1]),a1=angOf(sub(p[1],p[0])),sw=((angOf(sub(p[2],p[0]))-a1)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);return{s:chain(circPts(p[0],r,a1,sw,32))}}
 case'pen':return{s:chain(p),pad:o.hl?P(o.w)/2:effPad(o)};
 case'area':return{s:chain([...p,p[0]]),box:loopsBox([p])};
 case'pline':{const b=loopsBox([p]);return{s:[...chain(o.closed?[...p,p[0]]:p),...capSegs(o)],box:o.closed&&o.fill&&o.fill!=='none'?b:null,pad:effPad(o)}}
 case'bar':{const g=labOn(o)?labG(o):null;return{s:chain(p).concat(g?[...(g.lead?[[g.a,g.L]]:[]),...(o.to||[]).map(q=>[q,g.L])]:[],...segDims(o).map(d=>chain([...d.q,d.q[0]]))),box:g?.box,pad:(o.dw?P(o.dw):o.d)/2}}
 case'rl':{const g=labG(o);return{s:[...(g.lead?[[g.a,g.L]]:[]),...(o.to||[]).map(q=>[q,g.L])],box:g.box}}
 case'dim':case'adim':{const g=dimG(o);return{s:[[g.a,g.p1],[g.b,g.p2],[g.p1,g.p2]]}}
 case'rad':case'dia':{const r=dist(p[0],p[1]),u=nrm(sub(p[1],p[0]));return{s:[[o.t==='dia'?sub(p[0],mul(u,r)):p[0],p[1]]]}}
 case'ang':{const g=angG(o);return{s:chain(circPts(g.c,g.r,g.a1,g.sw,24))}}
 case'call':{const b=callBox(o),e=callEdge(o,b);return{s:e?[[e,p[0]]]:[],box:b}}
 case'text':{if(o.fs||o.fc||isFmt(o)||SYR.test(o.s))return{s:[],box:txBox(o)};const h=P(o.th||3.5),ls=String(o.s).split('\n'),w=Math.max(...ls.map(l=>l.length))*h*.55;return{s:[],box:[p[0][0]-w/2,p[0][1]-h,p[0][0]+w/2,p[0][1]+(ls.length-1)*h*1.25+h*.25]}}
 case'lvl':{const h=P(2.5),q=p[0];return{s:[],box:[q[0]-h*1.4,q[1]-h*2.4,q[0]+h*4.5+String(o.v).length*h*.4,q[1]+h*.2]}}
 case'prof':{const S=profShape(o),segs=S.loops.flatMap(l=>chain([...l,l[0]])).concat(S.lines.map(([a,b])=>[a,b]));return{s:segs,box:o.fill&&o.fill!=='none'?loopsBox(S.loops):null}}
 case'bolt':return boltGeom(o);case'weld':return weldGeom(o);
 case'note':return{s:[],box:[p[0][0]-P(3),p[0][1]-P(3),p[0][0]+P(3),p[0][1]+P(3)]};
 case'dot':return{s:[],box:[p[0][0]-o.d/2,p[0][1]-o.d/2,p[0][0]+o.d/2,p[0][1]+o.d/2]};
 case'img':return{s:[],box:[Math.min(p[0][0],p[1][0]),Math.min(p[0][1],p[1][1]),Math.max(p[0][0],p[1][0]),Math.max(p[0][1],p[1][1])]};
}return{s:[]}}
function bbox(o){const g=geom(o);let b=g.box?[...g.box]:[1e18,1e18,-1e18,-1e18];for(const[a,c]of g.s)for(const q of[a,c]){b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1])}if(o.t==='text'||o.t==='dim'||o.t==='adim'){const h=P(o.th||(o.t==='text'?3.5:2.5));b=[b[0]-h*.3,b[1]-h*1.6,b[2]+h*.3,b[3]+h*.3]}const ep=o.sh&&EFT.includes(o.t)?effPad(o):0;return ep?[b[0]-ep,b[1]-ep,b[2]+ep,b[3]+ep]:b}
function pick(w,all){const tol=7/view.z;for(let i=doc.objs.length-1;i>=0;i--){const o=doc.objs[i];if(o.lock&&!all)continue;const g=geom(o);if(g.box&&w[0]>=g.box[0]&&w[0]<=g.box[2]&&w[1]>=g.box[1]&&w[1]<=g.box[3])return o;for(const[a,b]of g.s)if(segD(w,a,b)<tol+(g.pad||0))return o}return null}
function snapPts(o){const p=o.p;switch(o.t){case'rect':return[p[0],p[1],[p[0][0],p[1][1]],[p[1][0],p[0][1]],mul(add(p[0],p[1]),.5)];case'circle':{const r=dist(p[0],p[1]);return[p[0],add(p[0],[r,0]),add(p[0],[-r,0]),add(p[0],[0,r]),add(p[0],[0,-r])]}
 case'line':case'arrow':return[p[0],p[1],mul(add(p[0],p[1]),.5)];case'arc':return[p[0],p[1],add(p[0],mul(nrm(sub(p[2],p[0])),dist(p[0],p[1])))];case'pen':return[p[0],p[p.length-1]];case'bar':case'dot':case'pline':case'area':case'weld':case'bolt':return p;case'prof':{const S=profShape(o);return[p[0],...S.loops[0].filter((q,i)=>o.fam==='CHS'?i%16===0:true)]}case'img':return[p[0],p[1],[p[0][0],p[1][1]],[p[1][0],p[0][1]]];}return[]}
function snap(w,e,except){if(e&&e.altKey){snapMk=null;return w}const tol=10/view.z;let best=null,bd=tol;if(doc.set.snap)for(const o of doc.objs){if(o===except||sel.has(o.id)&&drag?.mode==='move')continue;for(const q of snapPts(o)){const d=dist(q,w);if(d<bd){bd=d;best=q}}}if(best){snapMk=best;return[...best]}snapMk=null;if(e&&e.shiftKey&&pts.length){const l=pts[pts.length-1],v=sub(w,l),a=Math.round(angOf(v)/(Math.PI/4))*(Math.PI/4),L=len(v);w=add(l,[L*Math.cos(a),L*Math.sin(a)])}else if(doc.set.snap&&doc.set.gridOn){const g=+doc.set.grid||10;w=[Math.round(w[0]/g)*g,Math.round(w[1]/g)*g]}return w}

