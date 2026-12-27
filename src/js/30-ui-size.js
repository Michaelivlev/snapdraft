/* ---------- interface size: the user scales toolbars and icons (70-150%), kept between runs ---------- */
let uiPct=100;try{uiPct=+localStorage.getItem('sd.ui')||100}catch(e){}
function setUi(p){uiPct=Math.max(70,Math.min(150,Math.round(p/5)*5||100));document.documentElement.style.setProperty('--ui',uiPct/100);$('#pUi').value=uiPct;$('#pUiV').textContent=uiPct+'%';const b=document.querySelector('[data-a="ui:0"] span');if(b)b.textContent=uiPct+'%';try{localStorage.setItem('sd.ui',uiPct)}catch(e){}}
$('#pUi').addEventListener('input',e=>setUi(+e.target.value));
$('#ribTabs').addEventListener('click',()=>setUi(uiPct));
setUi(uiPct);
