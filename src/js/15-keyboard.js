/* ---------- keyboard / clipboard / drop ---------- */
const typing=t=>!!t&&(t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&!['checkbox','radio','range','color','button','file'].includes(t.type)));
/* the letter on the key, also when the keyboard is in Hebrew or Russian (e.key is then not Latin) */
const keyOf=e=>{const k=e.key.toLowerCase(),m=/^Key([A-Z])$/.exec(e.code||'');return m&&!/^[a-z]$/.test(k)?m[1].toLowerCase():k};
const KEYS={};TOOLS.forEach(t=>{if(t&&t[2])KEYS[t[2].toLowerCase()]=t[0]});
document.addEventListener('keydown',e=>{const k=keyOf(e),c=e.ctrlKey||e.metaKey,tag=e.target.tagName;if(typing(e.target)||document.querySelector('dialog[open]')||e.altKey)return;
 if(!c&&(tag==='SELECT'||e.target.type==='range')&&!['Delete','Escape'].includes(e.key))return;if(!c&&(tag==='BUTTON'||tag==='SUMMARY')&&(e.key===' '||e.key==='Enter'))return;
 if(c&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(c&&k==='y'){e.preventDefault();redo();return}
 if(c&&k==='s'){e.preventDefault();saveFile('sketch.snapdraft.json',JSON.stringify(project()));return}
 if(c&&k==='a'){e.preventDefault();setTool('select');doc.objs.forEach(o=>{if(!o.lock)sel.add(o.id)});panel();drawOv();return}
 if(c&&e.shiftKey&&k==='c'){e.preventDefault();copyImage();return}if(c&&e.shiftKey&&k==='x'){e.preventDefault();cropBtn();return}if(c&&k==='c'){return}
 if(c&&k==='o'){e.preventDefault();$('#bOpen').click();return}if(c&&k==='p'){e.preventDefault();printDlg();return}
 if(c&&k==='d'){e.preventDefault();dup();return}
 if(c)return;
 if(e.key===' '){space=true;svg.classList.add('pan');e.preventDefault();return}
 if(e.key==='Escape'){tieA=null;if(ptEd){ptEd=null;drawOv();return}if((tool==='crop'||tool==='cropshape')&&!pts.length){cropId=null;setTool('select');return}if(pts.length){pts=[];drawTmp()}else{sel.clear();setTool('select')}panel();drawOv();return}
 if(e.key==='Enter'&&MULTI[tool]){finishBar();return}
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();if(!ptDel())delSel();return}
 if(k==='f'){fit();return}if(k==='g'){doc.set.gridOn=!doc.set.gridOn;applyView();panel();return}
 if(KEYS[k])setTool(KEYS[k])});
document.addEventListener('keyup',e=>{if(e.key===' '){space=false;svg.classList.toggle('pan',tool==='pan')}});
document.addEventListener('paste',e=>{if(typing(e.target)||document.querySelector('dialog[open]'))return;const own=e.clipboardData?.getData(CLIPT);const here=pstHere();if(own){e.preventDefault();pasteObjs(own,false,here);return}const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();readFile(it.getAsFile());clipSeen();return}if(clip){e.preventDefault();pasteObjs(clip,false,here)}});
/* copy / cut: our own clipboard type, so objects can also move to another SnapDraft tab, with their images */
const CLIPT='application/x-snapdraft';
const packSel=()=>{const os=[...sel].map(byId).filter(Boolean),as={};os.forEach(o=>{if(o.a&&doc.assets[o.a])as[o.a]=doc.assets[o.a]});return JSON.stringify({os,as})};
function delSel(){if(!sel.size)return;doc.objs=doc.objs.filter(o=>!sel.has(o.id));sel.clear();commit()}
function onCopy(e,cut){if(typing(document.activeElement)||!sel.size||document.querySelector('dialog[open]')||String(getSelection()))return;clip=packSel();e.preventDefault();e.clipboardData.setData(CLIPT,clip);e.clipboardData.setData('text/plain','SnapDraft');if(cut)delSel();toast(cut?'נגזר':'הועתק')}
document.addEventListener('copy',e=>onCopy(e));document.addEventListener('cut',e=>onCopy(e,true));
function copySel(cut){if(!sel.size)return;getSelection().removeAllRanges();const own=packSel(),n=doc.objs.length;clip=null;try{document.execCommand(cut?'cut':'copy')}catch(_){}if(clip===null){clip=own;if(cut&&doc.objs.length===n)delSel();toast(cut?'נגזר':'הועתק')}}
function pasteObjs(json,keep,here){let D;try{D=JSON.parse(json)}catch(_){return}const os=D.os||[],off=here?0:P(5),gm={};for(const k in D.as||{})if(!doc.assets[k]&&/^data:image\//.test(D.as[k])){doc.assets[k]=D.as[k];mkBlob(k)}sel.clear();for(const o of os){if(!o||!o.t||!Array.isArray(o.p))continue;cleanObj(o);o.id=nid();if(o.gid)o.gid=gm[o.gid]=gm[o.gid]||nid();mapPts(o,q=>add(q,[off,off]));if(o.mk&&o.t!=='dot')o.mk=String(nextMk());doc.objs.push(o);sel.add(o.id)}if(!keep)clip=JSON.stringify({os,as:D.as});commit()}
function dup(){if(sel.size)pasteObjs(packSel(),true)}
wrap.addEventListener('dragover',e=>e.preventDefault());wrap.addEventListener('drop',e=>{e.preventDefault();dropFiles(e.dataTransfer)});

