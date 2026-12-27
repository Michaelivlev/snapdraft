/* ---------- support: feedback + donation ---------- */
{const APP_VER='0.10.0',SUPPORT_MAIL='snapdraft.support@gmail.com',DONATE_URL='https://paypal.me/snapdraft',dlg=$('#supDlg');
 document.querySelectorAll('.ver').forEach(e=>e.textContent=APP_VER);$('#fbTo').textContent=SUPPORT_MAIL;
 const TYP={bug:'באג',idea:'רעיון',question:'שאלה'};
 const msg=()=>{const t=(document.querySelector('[name=fbType]:checked')||{}).value||'bug',text=$('#fbText').value.trim(),em=$('#fbMail').value.trim();return{text,su:`SnapDraft ${APP_VER} – ${TYP[t]}`,body:`${text}\n\n${em?'מייל לתשובה: '+em+'\n':''}---\nSnapDraft ${APP_VER} (${window.desktop?'desktop':'web'})\n${navigator.userAgent}`}};
 const prep=async()=>{const m=msg();if(!m.text){$('#fbText').focus();toast('כתוב משהו לפני השליחה');return null}if($('#fbImg').checked&&doc.objs.length){try{await copyImage()}catch(e){}}return m};
 const done=()=>{setTimeout(()=>toast($('#fbImg').checked&&doc.objs.length?'המייל נפתח. התמונה בלוח, הדבק אותה במייל עם Ctrl+V':'המייל נפתח. תודה על המשוב!'),400);dlg.close()};
 const open=()=>{dlg.showModal();setTimeout(()=>$('#fbText').focus(),30)};
 $('#mFb').onclick=open;$('#mDon').onclick=()=>{open();$('#donBtn').focus()};
 $('#donBtn').onclick=()=>window.open(DONATE_URL,'_blank','noopener');
 $('#fbSend').onclick=async()=>{const m=await prep();if(!m)return;const u=`mailto:${SUPPORT_MAIL}?subject=${encodeURIComponent(m.su)}&body=${encodeURIComponent(m.body)}`;window.desktop?window.open(u,'_blank'):(location.href=u);done()};
 $('#fbGmail').onclick=async()=>{const m=await prep();if(!m)return;window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SUPPORT_MAIL)}&su=${encodeURIComponent(m.su)}&body=${encodeURIComponent(m.body)}`,'_blank','noopener');done()};
 $('#fbCopy').onclick=async()=>{const m=msg();if(!m.text)return toast('כתוב משהו לפני ההעתקה');try{await navigator.clipboard.writeText(`אל: ${SUPPORT_MAIL}\nנושא: ${m.su}\n\n${m.body}`);toast('הטקסט הועתק. הדבק אותו במייל אל '+SUPPORT_MAIL)}catch(e){toast('ההעתקה נכשלה')}}}
{const mns=[...document.querySelectorAll('.mn')],close=()=>mns.forEach(m=>m.classList.remove('open'));
 mns.forEach(m=>{const t=m.querySelector('.mt');t.onclick=e=>{e.stopPropagation();const o=m.classList.contains('open');close();if(!o)m.classList.add('open')};t.onmouseenter=()=>{if(mns.some(x=>x.classList.contains('open'))){close();m.classList.add('open')}};m.querySelector('.dd').addEventListener('click',e=>{if(e.target.closest('button'))close()})});
 document.addEventListener('click',e=>{if(!e.target.closest('.mn'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()},true);
 $('#mUndo').onclick=undo;$('#mRedo').onclick=redo;$('#mDup').onclick=dup;$('#mDel').onclick=()=>{if(sel.size){doc.objs=doc.objs.filter(o=>!sel.has(o.id));sel.clear();commit()}};
 $('#mAll').onclick=()=>{setTool('select');doc.objs.forEach(o=>{if(!(o.t==='img'&&o.lock))sel.add(o.id)});panel();drawOv()};
 $('#mGrid').onclick=()=>{doc.set.gridOn=!doc.set.gridOn;applyView();panel();save()};$('#mSet').onclick=()=>{sel.clear();setTool('select');drawOv();panelEl.classList.remove('hid');panelEl.classList.add('open')};
 $('#mPanel').onclick=()=>{const h=$('main').classList.toggle('nopan');$('#mPanel').classList.toggle('on',!h)};$('#mPanel').classList.add('on');
 $('#mRecent').onclick=()=>$('#bRecent').click();$('#mCopy').onclick=()=>copyImage();$('#mSched').onclick=()=>$('#bSched').click();
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='o'&&!typing(e.target)){e.preventDefault();$('#file').click()}});
 const syncM=()=>{$('#mGrid').classList.toggle('on',!!doc.set.gridOn);$('#mRecent').classList.toggle('on',$('#bRecent').classList.contains('on'))};document.querySelectorAll('.mt').forEach(t=>t.addEventListener('click',syncM))}

