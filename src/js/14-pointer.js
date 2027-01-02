/* ---------- pointer ---------- */
let lastDown={t:0,x:0,y:0};
svg.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button===0&&!pts.length&&!drag&&e.target.closest&&e.target.closest('[data-pg]')){openPgPop(e.clientX,e.clientY);return}if(e.button===0){const now=Date.now(),isDbl=now-lastDown.t<400&&Math.hypot(e.clientX-lastDown.x,e.clientY-lastDown.y)<6;lastDown={t:isDbl?0:now,x:e.clientX,y:e.clientY};if(isDbl&&ti.style.display!=='block'&&(MULTI[tool]||(tool==='select'&&(o=>o&&['text','call','note','lvl','dim','adim','rad','dia','ang','area'].includes(o.t)||isLab(o))(pick(toW(e)))))){onDbl(e);return}}if(tiEnd){tiEnd(true);return}if(document.activeElement&&document.activeElement!==document.body&&panelEl.contains(document.activeElement))document.activeElement.blur();svg.setPointerCapture(e.pointerId);const raw=toW(e);
 if((tool==='crop'||tool==='prsel'||tool==='ocr')&&e.button===0){drag={mode:'crop',w0:raw,w1:raw};return}
 if(e.button===1||space||tool==='pan'){drag={mode:'pan',s:[e.clientX,e.clientY],v:{...view}};return}
 if(e.button===2){if(drag)return;if(MULTI[tool]&&pts.length>=2)finishBar();else if(pts.length){pts=[];drawTmp()}else openCtx(e,raw);return}if(e.button!==0)return;
 if(tool==='select'){
  if(ptDown(raw))return;
  if(sel.size===1){const o=byId([...sel][0]),a=anH(o);if(a&&!(o.hk?[]:o.p).some(v=>near(v,raw))&&near(a,raw)){drag={mode:'anchor',o};return}}
  if(sel.size===1){const o=byId([...sel][0]);if(o){const hs=handles(o);for(const h of hs){const q=toS(h),m=toS(raw);if(Math.abs(q[0]-m[0])<8&&Math.abs(q[1]-m[1])<8){drag={mode:'handle',o,h,orig:[...h]};return}}}}
  if(barDown(raw))return;
  const o=pick(raw,e.altKey),ct=e.ctrlKey||e.metaKey;
  /* Ctrl or Shift + click: add / remove. Ctrl + drag: copy. Ctrl + drag that starts on a picture that is not selected: box */
  if(o&&!(ct&&o.t==='img'&&!sel.has(o.id))){const was=sel.has(o.id),ids=grpIds(o);let off=null;if(ct||e.shiftKey){if(was)off=ids;else ids.forEach(i=>sel.add(i))}else if(!was){sel.clear();ids.forEach(i=>sel.add(i))}
   if(off&&!ct){off.forEach(i=>sel.delete(i));off=null}drag={mode:'move',w0:raw,s:[e.clientX,e.clientY],ct:ct&&!e.shiftKey?{o,was}:null,off,orig:moveOrig(),moved:false};panel();drawOv();return}
  if(!e.shiftKey&&!ct)sel.clear();drag={mode:'box',w0:raw,w1:raw,tg:o};panel();drawOv();return}
 if(tool==='cropshape'&&e.button===0&&!pts.length){pts=[raw];mouse=raw;drag={mode:'lasso',s:[e.clientX,e.clientY]};drawTmp();return}
 const w=snap(raw,e);mouse=w;
 if(tool==='pen'||tool==='hl'){pts=[tool==='hl'?raw:w];drag={mode:'pen'};return}
 drag={mode:'draw',s:[e.clientX,e.clientY],n:pts.length};addPoint(w,raw)});
svg.addEventListener('pointermove',e=>{const raw=toW(e);$('#xy').textContent=`X ${fmt(raw[0])} · Y ${fmt(-raw[1])} ${doc.set.u==='ftin'?'':UN()}`;
 if(drag?.mode==='pan'){view.x=drag.v.x-(e.clientX-drag.s[0])/view.z;view.y=drag.v.y-(e.clientY-drag.s[1])/view.z;applyView();return}
 if(drag?.mode==='move'){if(drag.ct&&!drag.cp){if(Math.hypot(e.clientX-drag.s[0],e.clientY-drag.s[1])<5)return;drag.cp=true;drag.off=null;if(!drag.ct.was){sel.clear();grpIds(drag.ct.o).forEach(i=>sel.add(i))}copyHere();drag.orig=moveOrig()}let d=sub(raw,drag.w0);if(doc.set.snap&&doc.set.gridOn&&!e.altKey){const g=+doc.set.grid||10;d=[Math.round(d[0]/g)*g,Math.round(d[1]/g)*g]}if(len(d)>0)drag.moved=true;for(const[o,s]of drag.orig)Object.assign(o,mapPts({...s},q=>add(q,d)));renderObjs();return}
 if(drag?.mode==='anchor'){drag.o.an=anProj(drag.o,raw);renderObjs();return}
 if(drag?.mode==='fn'){drag.fn(raw,e);renderObjs();return}
 if(drag?.mode==='handle'){const w=barLock(drag,snap(raw,e,drag.o),raw,e);drag.h[0]=w[0];drag.h[1]=w[1];renderObjs();return}
 if(drag?.mode==='box'||drag?.mode==='crop'){drag.w1=raw;drawOv();return}
 if(drag?.mode==='lasso'){if(dist(raw,pts[pts.length-1])>2/view.z)pts.push(raw);mouse=raw;drawTmp();return}
 if(drag?.mode==='pen'){if(tool==='hl'&&HL.hsh==='rect'){pts=[pts[0],raw];drawTmp();return}if(e.shiftKey){if(drag.sa==null)drag.sa=pts.length-1;const o=pts[drag.sa],v=sub(raw,o),L=len(v),a=Math.atan2(v[1],v[0]),q=Math.round(a/(Math.PI/4))*Math.PI/4,aa=Math.abs(a-q)<5*Math.PI/180?q:a;pts=pts.slice(0,drag.sa+1);pts.push(add(o,[L*Math.cos(aa),L*Math.sin(aa)]))}else{drag.sa=null;if(dist(raw,pts[pts.length-1])>2/view.z)pts.push(raw)}drawTmp();return}
 if(tool==='area'&&pts.length&&(e.buttons&1)&&drag?.mode==='draw'&&dist(raw,pts[pts.length-1])>4/view.z){pts.push(raw);mouse=raw;drawTmp();return}
 if(tool!=='select'&&tool!=='pan'){mouse=snap(raw,e);drawTmp();drawOv()}});
svg.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d)return;
 if(d.mode==='move'&&d.off&&!d.moved){d.off.forEach(i=>sel.delete(i));panel();drawOv();return}
 if(d.mode==='box'&&d.tg&&dist(d.w0,d.w1)*view.z<4){const ids=grpIds(d.tg),w=sel.has(d.tg.id);ids.forEach(i=>w?sel.delete(i):sel.add(i));panel();drawOv();return}
 if(d.mode==='move'||d.mode==='handle'||d.mode==='anchor'||d.mode==='fn'){commit();return}
 if(d.mode==='box'){const x0=Math.min(d.w0[0],d.w1[0]),x1=Math.max(d.w0[0],d.w1[0]),y0=Math.min(d.w0[1],d.w1[1]),y1=Math.max(d.w0[1],d.w1[1]);if(x1-x0>1e-9)for(const o of doc.objs){if(o.lock)continue;const b=bbox(o);if(b[0]>=x0&&b[2]<=x1&&b[1]>=y0&&b[3]<=y1)grpIds(o).forEach(i=>sel.add(i))}panel();drawOv();return}
 if(d.mode==='crop'){tool==='ocr'?ocrArea(d.w0,d.w1):tool==='prsel'?printArea(d.w0,d.w1):doCrop(d.w0,d.w1);return}
 if(d.mode==='lasso'){if(pts.length>=3&&pts.some(q=>dist(q,pts[0])*view.z>6))finishBar();else{pts=[pts[0]];drawTmp()}return}
 if(d.mode==='pen'){if(pts.length>1)push(tool==='hl'?hlObj():make('pen',pts));pts=[];drawTmp();return}
 if(d.mode==='draw'&&needOf(tool)===2&&pts.length===1&&d.n===0&&Math.hypot(e.clientX-d.s[0],e.clientY-d.s[1])>6)addPoint(snap(toW(e),e),toW(e))});
function onDbl(e){if(MULTI[tool]){finishBar();return}if(tool!=='select')return;const o=pick(toW(e));if(o)editTxt(o)}
const txtKey=o=>o.cp?'cp':o.t==='text'||o.t==='call'||o.t==='note'?'s':o.t==='lvl'?'v':['dim','adim','rad','dia','ang','area'].includes(o.t)?'tx':null;
function editTxt(o){if(isLab(o))return labEdit(o);const k=txtKey(o);if(!k)return;if(o.t==='text'||o.t==='call'){const at=o.t==='call'?o.p[1]:o.p[0];askText(at,o.s,(v,f)=>{o.s=v;setFmt(o,f);commit()},{bar:1,rich:1,f:{...fmtOf(o),col:o.col}});return}askText(o.t==='area'?centroid(o.p):o.p[0]&&o.t!=='dim'&&o.t!=='adim'?o.p[o.t==='ang'?3:0]:dimG(o).p1,o[k]||'',v=>{o[k]=v;commit()},{bar:o.t!=='lvl'})}
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)))},{passive:false});
new ResizeObserver(()=>applyView()).observe(wrap);

