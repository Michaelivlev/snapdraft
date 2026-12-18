/* ---------- keyboard / clipboard / drop ---------- */
const typing=t=>t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT');
const KEYS={};TOOLS.forEach(t=>{if(t&&t[2])KEYS[t[2].toLowerCase()]=t[0]});
document.addEventListener('keydown',e=>{if(typing(e.target))return;const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
 if(c&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(c&&k==='y'){e.preventDefault();redo();return}
 if(c&&k==='s'){e.preventDefault();saveFile('sketch.snapdraft.json',JSON.stringify(project()));return}
 if(c&&k==='a'){e.preventDefault();setTool('select');doc.objs.forEach(o=>{if(!(o.t==='img'&&o.lock))sel.add(o.id)});panel();drawOv();return}
 if(c&&e.shiftKey&&k==='c'){e.preventDefault();copyImage();return}if(c&&e.shiftKey&&k==='x'){e.preventDefault();cropBtn();return}if(c&&k==='c'){if(sel.size){clip=JSON.stringify([...sel].map(byId));toast('הועתק')}return}
 if(c&&k==='d'){e.preventDefault();dup();return}
 if(c)return;
 if(e.key===' '){space=true;svg.classList.add('pan');e.preventDefault();return}
 if(e.key==='Escape'){if((tool==='crop'||tool==='cropshape')&&!pts.length){cropId=null;setTool('select');return}if(pts.length){pts=[];drawTmp()}else{sel.clear();setTool('select')}panel();drawOv();return}
 if(e.key==='Enter'&&MULTI[tool]){finishBar();return}
 if(e.key==='Delete'||e.key==='Backspace'){if(sel.size){doc.objs=doc.objs.filter(o=>!sel.has(o.id));sel.clear();commit()}return}
 if(k==='f'){fit();return}if(k==='g'){doc.set.gridOn=!doc.set.gridOn;applyView();panel();return}
 if(KEYS[k])setTool(KEYS[k])});
document.addEventListener('keyup',e=>{if(e.key===' '){space=false;svg.classList.toggle('pan',tool==='pan')}});
document.addEventListener('paste',e=>{if(typing(e.target))return;const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();readFile(it.getAsFile());return}if(clip){e.preventDefault();pasteObjs(clip)}});
function pasteObjs(json){const os=JSON.parse(json),off=P(5);sel.clear();for(const o of os){if(!o)continue;o.id=nid();o.p=o.p.map(q=>add(q,[off,off]));if(o.lab)o.lab=add(o.lab,[off,off]);if(o.mk&&o.t!=='dot')o.mk=String(nextMk());doc.objs.push(o);sel.add(o.id)}clip=JSON.stringify(os);commit()}
function dup(){if(sel.size)pasteObjs(JSON.stringify([...sel].map(byId)))}
wrap.addEventListener('dragover',e=>e.preventDefault());wrap.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)readFile(f)});

