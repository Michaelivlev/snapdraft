/* ---------- small windows: no tool may hide. The ribbon and the tool rail get tighter step by step until everything is seen:
   f1 closer, f2 smaller, f3 icons only (the name is in the tooltip), f4 a second row. On a phone the ribbon is swiped as before ---------- */
const FITS=['f1','f2','f3','f4'];
function ribFit(){const b=$('#ribBody'),r=$('#rail');if(b){b.classList.remove(...FITS);if(innerWidth>760)for(const f of FITS){if(b.scrollWidth<=b.clientWidth+1)break;b.classList.add(f)}
  const ic=b.classList.contains('f3');b.querySelectorAll('.rbb').forEach(x=>{const s=x.querySelector('span');if(ic&&!x.title&&s){x.title=s.textContent;x.dataset.ft=1}else if(!ic&&x.dataset.ft){x.removeAttribute('title');delete x.dataset.ft}})}
 if(r){r.classList.remove('f1','f2');for(const f of['f1','f2']){if(r.scrollHeight<=r.clientHeight+1)break;r.classList.add(f)}}}
{let q=0;const go=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;ribFit()})};
 const ro=new ResizeObserver(go);for(const s of['#ribbon','main'])if($(s))ro.observe($(s));
 new MutationObserver(go).observe($('#ribBody'),{childList:true});addEventListener('resize',go);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go);
 const _b=buildRibbon;buildRibbon=function(){_b();ribFit()};ribFit()}
