/* ---------- ready-made drawings: steel chapter ----------
   Beam to beam joint: the form fills the same values as the right-click dialog (56), so the joint can be changed there later. */
const spOf=s=>{const i=String(s).indexOf(' '),fam=String(s).slice(0,i),sz=String(s).slice(i+1);return Object.hasOwn(PR,fam)&&Object.hasOwn(PR[fam].d,sz)?{fam,sz}:{fam:'IPE',sz:'300'}},
 spList=t=>Object.keys(PR).filter(k=>t.includes(PR[k].k)).map(k=>[k,Object.keys(PR[k].d).map(z=>k+' '+z)]).filter(x=>x[1].length);
const tjMain=v=>({id:nid(),t:'prof',p:[[0,0]],...spOf(v.mp||'IPE 300'),tk:4,view:'sec',Lm:1000,rot:0,mx:false,w:.5,lt:'solid',fill:'hatch',sl:false,col:'#1b1f24'}),
 /* what fits the two profiles; the person's own values win after that */
 tjAuto=v=>{const m=tjMain(v),j=Object.assign(jnNew(m),{k:v.k||'fin'},v.bp?spOf(v.bp):{fam:m.fam,sz:m.sz},{off:+v.off||0});if(Object.hasOwn(BOLT,v.bM))j.bM=String(v.bM);return jnAuto(m,j)},
 tjVals=v=>{const j=tjAuto(v),g=(k,d)=>+v[k]>0?+v[k]:d;return jnClean({...j,n:g('n',j.n),p:g('p',j.p),tp:g('tp',j.tp),bG:v.bG||j.bG,st:v.sd!=='2'&&v.st===true,dm:v.dm!==false})};
function tjTpl(v){const m=tjMain(v),j=tjVals(v),two=v.sd==='2',M=ichD(m),S=ichD(j),H=Math.max(M.h/2,-M.h/2+(+j.off||0)+S.h),N=H*2>900?20:H*2>420?10:5,k=N/5,set={...DSET,N,u:'mm'};
 m.gid=nid();m.jn={r:j,...(two?{l:{...j}}:{})};/* right side last: its bolts go through both plates */
 const parts=withProj({set,objs:[]},()=>Object.keys(m.jn).reverse().flatMap(s=>jnObjs(m,s,m.jn[s],s==='r'?m.jn.l:m.jn.r).map(o=>({...o,gid:m.gid,jp:s})))),cx=two?0:(j.L-M.b/2)/2,
  tx=(y,s,th,col)=>({id:nid(),t:'text',p:[[cx,y]],s,th,col});
 return{set,assets:{},objs:[m,...parts,tx(-M.h/2-150*k,tr('חיבור קורה לקורה'),5,'#1b1f24'),tx(-M.h/2-112*k,profLabel({...m,view:'sec'})+' + '+profLabel({fam:j.fam,sz:j.sz,view:'sec'}),3.5,'#1b1f24'),tx(H+125*k,tr('שרטוט לדוגמה, בלי חישוב חוזק'),3,'#555555')]}}
TPL.push({g:'steel',k:'beamjoint',n:'חיבור קורה לקורה',d:'פח גזירה, זוויתן או פח קצה. בוחרים פרופילים, ברגים וצלע חיזוק',make:v=>tjTpl(v||{}),
 p:[['k','סוג החיבור','fin',JK.map(x=>[x[0],x[1]])],['sd','קורות מתחברות','1',[['1','מצד אחד'],['2','משני הצדדים']]],['mp','קורה ראשית (בחתך)','IPE 300',spList(['I','IN'])],['bp','קורה מתחברת','IPE 300',spList(['I','IN','U','UP'])],['off','ירידה מהפלנץ העליון (מ"מ)',0],['bM','גודל בורג','20',Object.keys(BOLT).map(k=>[k,'M'+k])],['bG','דרגה','8.8',BGR.map(k=>[k,k])],['n','ברגים בטור',3],['p','מרווח בין ברגים (מ"מ)',70],['tp','עובי הפח / הזוויתן (מ"מ)',10],['st','צלע חיזוק מהצד השני',false],['dm','מידות וכיתובים',true]],
 auto:{bp:v=>v.mp,bM:v=>jnNew(tjMain(v)).bM,n:v=>tjAuto(v).n,p:v=>tjAuto(v).p},
 chk:v=>{if(v.sd==='2'&&v.st)return['ok','צלע חיזוק מתאימה רק כשיש קורה בצד אחד'];const w=jnChk(tjMain(v),tjVals(v));return w?['bad',w]:['ok','אפשר לשנות הכול גם אחר כך, בקליק ימני על החיבור']}});
