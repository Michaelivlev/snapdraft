/* ---------- history & storage ---------- */
function commit(){syncLvl();const s=JSON.stringify(doc.objs);if(s===last)return changed();hist.push(last);if(hist.length>300)hist.shift();last=s;fut=[];changed()}
function undo(){if(pts.length){pts=[];drawTmp();return}if(!hist.length)return toast('אין מה לבטל');fut.push(last);last=hist.pop();doc.objs=JSON.parse(last);sel.clear();changed()}
function redo(){if(!fut.length)return;hist.push(last);last=fut.pop();doc.objs=JSON.parse(last);sel.clear();changed()}
/* steel area in cm²: section dots count one bar each; labelled bars n bars, or per metre when they have spacing */
const barA=d=>Math.PI*d*d/400;
function asOf(list){let a=0,m=0;for(const o of list){if(o.t==='dot')a+=barA(o.d);else if((o.t==='bar'||o.t==='rl')&&!o.ns){if(+o.s>0)m+=barA(o.d)*100/o.s;else a+=barA(o.d)*(+o.n||1)}}return{a,m}}
function rbTotal(){const ss=[...sel].map(byId).filter(o=>o&&['dot','bar','rl'].includes(o.t)),all=doc.objs.filter(o=>o.t==='dot'),src=ss.length?ss:all,{a,m}=asOf(src),e=$('#rbt');e.hidden=!a&&!m;e.textContent=(ss.length?'As נבחר: ':'As בחתך: ')+(a?a.toFixed(2)+' סמ"ר':'')+(a&&m?' + ':'')+(m?m.toFixed(2)+' סמ"ר/מ\'':'');e.title=ss.length?'שטח הברזל של הפריטים שנבחרו':'שטח כל המוטות בחתך. בחר מוטות כדי לראות רק אותם'}
function changed(){renderObjs();panel();rbTotal();if(schedEl.classList.contains('open'))sched();save()}
function project(){const used=new Set(doc.objs.filter(o=>o.a).map(o=>o.a)),assets={};for(const k of used)if(doc.assets[k])assets[k]=doc.assets[k];return{app:'SnapDraft',version:1,id:curId,set:doc.set,objs:doc.objs,assets}}
function save(){clearTimeout(save.h);save.h=setTimeout(()=>{try{localStorage.setItem('snapdraft.v1',JSON.stringify(project()))}catch(e){try{const p=project();p.assets={};localStorage.setItem('snapdraft.v1',JSON.stringify(p));if(!save.warned){save.warned=1;toast('התמונה גדולה לשמירה אוטומטית. שמור קובץ פרויקט כדי לשמור אותה')}}catch(_){}}},400);clearTimeout(save.r);save.r=setTimeout(saveRecent,1500)}
/* files and clipboard come from outside: numbers must be numbers before they go into the SVG */
const NUMK=['w','th','d','dw','n','nq','s','s2','op','fo','k','hs','er','eh','hk','Lc','Lm','tk','rot','stB','stH','tiL','ra','bd'];
function cleanObj(o){const q=a=>[+(a&&a[0])||0,+(a&&a[1])||0];/* s is the spacing of a bar, but the words of a text or a PDF note */const T=o.t==='text'||o.t==='note';for(const k of NUMK)if(o[k]!=null&&o[k]!==''&&!(T&&k==='s'))o[k]=+o[k]||0;if(T)o.s=String(o.s??'');o.p=o.p.map(q);if(o.lab)o.lab=q(o.lab);if(Array.isArray(o.to))o.to=o.to.map(q);else delete o.to;if(o.an!=null){if(Array.isArray(o.an))o.an=[Math.round(+o.an[0])||0,Math.max(0,Math.min(1,+o.an[1]||0))];else delete o.an}return o}
function loadProject(p,id){curId=id||p.id||newDocId();if(!p||!Array.isArray(p.objs))throw new Error('bad');doc.set={...DSET,...(p.set||{})};doc.objs=p.objs.filter(o=>o&&o.t&&Array.isArray(o.p)).map(cleanObj);doc.assets={...(p.assets||{})};for(const k in doc.assets)mkBlob(k);sel.clear();pts=[];hist=[];fut=[];last=JSON.stringify(doc.objs);changed();syncSet();fit()}
const newDocId=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
