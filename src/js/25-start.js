/* ---------- sample & start ---------- */
const sample=()=>beamTpl({});
buildTools();
let start=null;try{start=JSON.parse(localStorage.getItem('snapdraft.v1')||'null')}catch(e){}
try{loadProject(start&&start.objs?start:sample())}catch(e){loadProject(sample())}
setTool('select');requestAnimationFrame(fit);
}
