/* ---------- level calibration: one level mark is the reference (o.dz). The value of every other mark is
   its height above the reference, and follows when the mark is moved. o.mv = value typed by hand, does not follow.
   The reference is an ordinary mark, so undo works and moving the whole drawing keeps the values ---------- */
const lvNum=s=>{const t=String(s??'').replace(/[±+\s]/g,'').replace('−','-').replace(',','.');return t&&!isNaN(+t)?+t:NaN};
const lvFmt=v=>Math.abs(v)<.005?'±0.00':(v>0?'+':'-')+Math.abs(v).toFixed(2);
const lvU=()=>PREF.sys==='imp'?304.8:1000;
const lvZero=o=>doc.objs.find(x=>x.t==='lvl'&&x.dz&&(!PDF.on||!o||pageAt(x.p[0])===pageAt(o.p[0])));
const lvAt=(z,y)=>lvFmt(lvNum(z.v)+(z.p[0][1]-y)*(+z.k||1)/lvU());
function syncLvl(){for(const o of doc.objs){if(o.t!=='lvl'||o.dz||o.mv)continue;const z=lvZero(o);if(z&&!isNaN(lvNum(z.v)))o.v=lvAt(z,o.p[0][1])}}
/* make o the reference; every mark (of the same PDF page) follows it from now on */
function setZero(o){if(isNaN(lvNum(o.v)))return toast('במפלס הזה אין מספר. הקלד ערך, למשל 0.00');const z=lvZero(o);if(z&&z!==o)delete z.dz;o.dz=true;delete o.mv;if(+doc.set.cal&&+doc.set.cal!==1)o.k=+doc.set.cal;else delete o.k;const l=doc.objs.filter(x=>x.t==='lvl'&&x!==o&&lvZero(x)===o);l.forEach(x=>delete x.mv);commit();toast(l.length?`המפלס ${o.v} הוא הייחוס. ${l.length} מפלסים חושבו מחדש. Ctrl+Z מבטל`:`המפלס ${o.v} הוא הייחוס. מפלסים חדשים יחושבו לפיו`)}
{const _ap=addPoint;addPoint=function(w,raw){
 if(tool==='lv0'){askText(w,'0.00',v=>{const n=lvNum(v);if(isNaN(n))return toast('ערך לא תקין');const o={id:nid(),t:'lvl',p:[w],v:lvFmt(n),col:defs.col,th:2.5};doc.objs.push(o);setZero(o);setTool('lvl')});return}
 if(tool==='lvl'){const z=lvZero({p:[w]});if(z){push({id:nid(),t:'lvl',p:[w],v:lvAt(z,w[1]),col:defs.col,th:2.5});return}}
 return _ap(w,raw)}}
{const _et=editTxt;editTxt=function(o){if(o.t!=='lvl'||o.dz||!lvZero(o))return _et(o);askText(o.p[0],o.v,v=>{o.v=v;o.mv=true;commit();toast('הערך נקבע ביד, ולא ישתנה בהזזה')})}}
/* panel fields */
function lvFlds(one,T){if(one&&T==='lvl'){const z=lvZero(one);return fld('ערך מפלס',inp('v',one.v))+(one.dz?`<p class="note">זה מפלס הייחוס. שינוי הערך או הזזה שלו מעדכנים את כל המפלסים.</p><div class="acts"><button data-lv="off">בטל כיול מפלסים</button></div>`:z?fld('ערך ידני',`<input data-k="mv" type="checkbox"${one.mv?' checked':''}>`)+`<p class="note">${one.mv?'הערך לא משתנה כשמזיזים את הסימון.':`מחושב לפי מפלס הייחוס ${esc(z.v)}, ומתעדכן כשמזיזים.`}</p><div class="acts"><button data-lv="this">קבע כמפלס ייחוס</button></div>`:`<div class="acts"><button data-lv="this">קבע כמפלס ייחוס</button></div>`)}
 if(!one&&!sel.size&&(tool==='lvl'||tool==='lv0')){const z=lvZero();return `<h4>כיול מפלסים</h4>`+(z?`<p class="note">מפלס הייחוס: <bdi>${esc(z.v)}</bdi>. כל מפלס חדש מחושב לפיו.</p><div class="acts"><button data-lv="set">קבע מחדש</button><button data-lv="off">בטל כיול מפלסים</button></div>`:`<p class="note">קבע נקודת 0.00, וכל מפלס יחושב לבד לפי המיקום שלו.</p>${tool==='lv0'?'':'<div class="acts"><button data-lv="set">קבע נקודת 0.00</button></div>'}`)}
 return''}
panelEl.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b)return;const a=b.dataset.lv;if(a==='set')return setTool('lv0');const o=byId([...sel][0]);if(a==='this'){if(o)setZero(o);return}
 const z=lvZero(o);if(z){delete z.dz;commit();toast('הכיול בוטל. הערכים נשארים כמו שהם')}});
