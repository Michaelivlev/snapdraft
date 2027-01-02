/* ---------- properties panel: up / down arrows next to every value, and pickers that show the line itself ---------- */
const SPSEL=['w','d','dw','hs','hs1','hs2','sz','tk','rot'],SPG=['N','pr'];
const spKey=el=>el.id?'#'+el.id:el.dataset.k?`[data-k="${el.dataset.k}"]`:`[data-g="${el.dataset.g}"]`;
/* one step; dia = a diameter list, where only existing sizes can be chosen */
function stepEl(el,d){if(el.dataset.k==='w'){const v=+el.value||.35,q=d>0?WSTEP.find(x=>x>v+1e-6):[...WSTEP].reverse().find(x=>x<v-1e-6);if(!q)return false;el.value=q}
 else if(el.tagName==='SELECT'){const n=el.options.length,i=Math.max(0,Math.min(n-1,el.selectedIndex+d));if(i===el.selectedIndex)return false;el.selectedIndex=i}
 else if(el.type==='text'){const v=lvNum(el.value);if(isNaN(v))return false;el.value=lvFmt(v+d*.05)}
 else{const st=+el.getAttribute('step')||1,mn=el.min===''?-1e12:+el.min,mx=el.max===''?1e12:+el.max,dg=(String(st).split('.')[1]||'').length,cur=el.value===''?(+el.placeholder||0):+el.value||0,v=Math.max(mn,Math.min(mx,cur+d*st));if(el.value!==''&&v===cur)return false;el.value=+v.toFixed(Math.max(dg,3))}
 el.dispatchEvent(new Event('input',{bubbles:true}));return true}
const PKS={lt:v=>`<svg class="pkv" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 6h116" stroke-dasharray="${({dash:'9 6',ldash:'18 6',dot:'2 6',center:'16 5 3 5',dd:'16 5 3 5 3 5'})[v]||''}"/></svg>`,sh:v=>`<svg class="pkv" viewBox="0 0 30 12" aria-hidden="true"><path d="${CHIP[v]}"/></svg>`};
for(const k of['e1','e2','a1','a2'])PKS[k]=v=>`<svg class="pkv" viewBox="0 0 24 12" aria-hidden="true">${withN(()=>ln([1,6],[endX(v),6],'currentColor',1.5)+endMark(v,[21,6],[1,0],'currentColor',9,1.5))}</svg>`;
function dressVals(){for(const el of panelEl.querySelectorAll('select,input[type=number],input[data-k="v"]')){if(el.closest('.spn,.pdd'))continue;const k=el.dataset.k;
  if(PKS[k]&&el.tagName==='SELECT'){const w=el.closest('.lsw')||el,box=document.createElement('details'),op=[...el.options];box.className='pdd';box.dataset.pk=k;
   box.innerHTML=`<summary>${PKS[k](el.value)}${k==='lt'?'':`<span>${esc(tr(op[el.selectedIndex]?.text||''))}</span>`}</summary><div class="pdl" role="listbox">${op.map((o,i)=>`<button role="option" data-pv="${i}" aria-selected="${i===el.selectedIndex}"${k==='lt'?` title="${esc(tr(o.text))}" aria-label="${esc(tr(o.text))}"`:''}>${PKS[k](o.value)}${k==='lt'?'':`<span>${esc(tr(o.text))}</span>`}</button>`).join('')}</div>`;w.replaceWith(box);el.hidden=true;box.append(el);continue}
  if(el.tagName==='SELECT'?!(SPSEL.includes(k)||SPG.includes(el.dataset.g)):el.disabled||el.readOnly)continue;
  const s=document.createElement('div');s.className='spn';el.replaceWith(s);s.append(el);s.insertAdjacentHTML('beforeend',`<span class="spb"><button data-sp="1" tabindex="-1" aria-label="${esc(tr('הגדל'))}">▴</button><button data-sp="-1" tabindex="-1" aria-label="${esc(tr('הקטן'))}">▾</button></span>`)}}
{const _panel=panel;panel=function(){_panel();dressVals()}}
/* press and hold repeats; the panel can be rebuilt between steps, so the field is looked up again every time */
panelEl.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-sp]');if(!b||e.button)return;e.preventDefault();const q=spKey(b.closest('.spn').querySelector('input,select')),d=+b.dataset.sp,one=()=>{const el=panelEl.querySelector(q);return!!el&&stepEl(el,d)};
 one();let t=setTimeout(function f(){if(one())t=setTimeout(f,90)},420);const up=()=>{clearTimeout(t);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);const el=panelEl.querySelector(q);if(el)el.dispatchEvent(new Event('change',{bubbles:true}))};addEventListener('pointerup',up);addEventListener('pointercancel',up)});
panelEl.addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(!b)return;const el=b.closest('.pdd').querySelector('select');el.selectedIndex=+b.dataset.pv;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));panel()});
document.addEventListener('pointerdown',e=>{panelEl.querySelectorAll('.pdd[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
