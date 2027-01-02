/* ---------- tools rail ---------- */
const kbT=r=>r&&r[2]?` (${r[2]})`:'';
function buildTools(){$('#tools').innerHTML=GROUPS.map(G=>{const t=grpLast[G.g]||G.ts[0],r=TOOLS.find(x=>x&&x[0]===t);return `<button class="gb${G.rb?' rb':''}" data-g="${G.g}" title="${esc(G.ts.length>1?G.n+': '+SHORT[t]+kbT(r):r[1]+kbT(r))}">${ticon(t)}${G.n}</button>`}).join('')}
function setTool(t){tool=t;ptEd=null;tieA=null;lastDown={t:0,x:0,y:0};pts=[];drawTmp();const G=grpOf(t);if(G&&grpLast[G.g]!==t){grpLast[G.g]=t;buildTools()}document.querySelectorAll('.gb[data-g]').forEach(b=>b.classList.toggle('on',!!G&&b.dataset.g===G.g));svg.classList.toggle('sel',t==='select');svg.classList.toggle('pan',t==='pan');$('#hint').textContent=HINTS[t==='prof'&&defs.view==='side'?'profs':t==='bolt'&&defs.bv!=='side'?'bolte':t]||'';if(t!=='select'){sel.clear();drawOv()}panel();syncTl()}
$('#tools').addEventListener('click',e=>{const b=e.target.closest('.gb');if(!b)return;const G=GROUPS.find(x=>x.g===b.dataset.g);setTool(grpLast[G.g]||G.ts[0]);if(innerWidth<=760&&G.ts.length>1)panelEl.classList.add('open')});

