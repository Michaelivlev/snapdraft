/* ---------- desktop app (Electron) ---------- */
if(window.desktop){const D=window.desktop,bc=$('#bCap'),menu=$('#capMenu'),dlg=$('#capDlg');bc.hidden=false;$('#capSep').hidden=false;$('#mCap').hidden=false;$('#mCap').onclick=e=>{e.stopPropagation();setTimeout(()=>bc.click(),0)};
 const hideM=()=>{menu.hidden=true};
 bc.onclick=e=>{e.stopPropagation();const r=bc.getBoundingClientRect();menu.style.top=r.bottom+4+'px';menu.style.right=Math.max(8,innerWidth-r.right)+'px';menu.hidden=!menu.hidden};
 document.addEventListener('click',e=>{if(!menu.contains(e.target))hideM()});
 menu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;hideM();if(b.dataset.m==='set')return openSet();D.capture(b.dataset.m,+b.dataset.d||0)});
 D.onImage(async(d,o)=>{if(o&&o.newDoc&&(PDF.on||doc.objs.length))await newDoc();await addImage(d);fit();setTool('select')});
 const accOf=e=>{const k=e.key;if(['Control','Shift','Alt','Meta'].includes(k))return null;const m=[];if(e.ctrlKey)m.push('Ctrl');if(e.altKey)m.push('Alt');if(e.shiftKey)m.push('Shift');const cd=/^Key([A-Z])$/.exec(e.code)||/^Digit(\d)$/.exec(e.code);let key=k==='PrintScreen'?'PrintScreen':cd?cd[1]:k.length===1?k.toUpperCase():/^F\d{1,2}$/.test(k)?k:['Insert','Home','End','PageUp','PageDown'].includes(k)?k:null;if(!key)return null;if(!m.length&&key.length===1)return null;return m.concat(key).join('+')};
 dlg.addEventListener('keyup',e=>{const i=e.target;if(i.dataset.hk===undefined)return;e.preventDefault();if(e.key==='Backspace'||e.key==='Delete'){i.value='';return}const a=accOf(e);if(a)i.value=a});
 dlg.addEventListener('keydown',e=>{if(e.target.dataset.hk!==undefined&&e.key!=='Tab'){e.preventDefault();e.stopPropagation()}if(e.key==='Escape')dlg.close()});
 async function openSet(){const s=await D.getSettings();for(const k of['hkRegion','hkFull','hkWindow','hkScroll'])dlg.querySelector(`[name=${k}]`).value=s[k]||'';for(const k of['closeQuits','autostart','newDoc','askScreen'])dlg.querySelector(`[name=${k}]`).checked=!!s[k];dlg.querySelector('[name=clipMode]').value=s.clipMode||'open';DEFS=s.defaults||DEFS;$('#capErr').textContent=s.failed&&s.failed.length?'לא ניתן לתפוס: '+s.failed.join(', ')+'. מקש תפוס בידי Windows או תוכנה אחרת.':'';dlg.showModal()}
 $('#capSave').onclick=async e=>{e.preventDefault();const n={};for(const k of['hkRegion','hkFull','hkWindow','hkScroll'])n[k]=dlg.querySelector(`[name=${k}]`).value.trim();for(const k of['closeQuits','autostart','newDoc','askScreen'])n[k]=dlg.querySelector(`[name=${k}]`).checked;n.clipMode=dlg.querySelector('[name=clipMode]').value;const r=await D.setSettings(n);kbds(r);if(r.failed&&r.failed.length){$('#capErr').textContent='לא ניתן לתפוס: '+r.failed.join(', ')+'. בחר צירוף אחר.';return}dlg.close();toast('ההגדרות נשמרו')};
 $('#capCancel').onclick=e=>{e.preventDefault();dlg.close()};
 let DEFS={hkRegion:'Ctrl+Alt+A',hkFull:'Ctrl+Alt+F',hkWindow:'Ctrl+Alt+W',hkScroll:'Ctrl+Alt+S'};
 $('#capDef').onclick=()=>{for(const k of['hkRegion','hkFull','hkWindow','hkScroll'])dlg.querySelector(`[name=${k}]`).value=DEFS[k]||''};
 $('#empty').classList.add('dsk');
 const kbds=s=>document.querySelectorAll('[data-kb]').forEach(k=>{k.textContent=s[k.dataset.kb]||''});D.getSettings().then(kbds).catch(()=>{});
 D.onOpenSettings(openSet);
}

