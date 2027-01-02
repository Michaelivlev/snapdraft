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
/* ----- column base: plate, grout, cast-in headed anchors, ribs on request. Lengths in mm ----- */
const upN=(v,n)=>Math.ceil(v/n-1e-6)*n,
 cbProf=v=>{const q=spOf(v.mp||'HEA 200'),F=PR[q.fam];return{...q,...(F.t?{tk:F.t.reduce((a,b)=>Math.abs(b-(+v.tk||8))<Math.abs(a-(+v.tk||8))?b:a)}:{tk:4})}},
 cbDim=v=>{const d=profD(cbProf(v)).d;return{h:+d[0],b:+d[1]}},
 cbD=v=>Object.hasOwn(BOLT,v.bM)?+v.bM:cbBolt(v),cbBolt=v=>{const{h}=cbDim(v);return h<160?16:h<190?20:h<=450?24:30},
 cbA={bM:v=>String(cbBolt(v)),ax:v=>cbDim(v).h+2*upN(2.7*cbD(v),5),ay:v=>upN(Math.max((v.nb/2-1)*3*cbD(v),cbDim(v).b-10),5*(v.nb/2-1)),pw:v=>+v.ax+2*upN(2.25*cbD(v),5),pb:v=>Math.max(+v.ay+2*upN(2.25*cbD(v),5),cbDim(v).b+20),tp:v=>upN(cbD(v),5),emb:v=>upN(16*cbD(v),50),hs:v=>upN(.65*cbDim(v).b,10),ts:v=>cbDim(v).h>300?15:12};
/* numbers that are always usable: what is missing or wrong is filled by the rules above, in their order */
function cbVals(v){const o={...v,nb:['4','6','8'].includes(String(v.nb))?+v.nb:4};if(!Object.hasOwn(BOLT,o.bM))o.bM=cbA.bM(o);for(const k of['ax','ay','pw','pb','tp','emb','hs','ts'])o[k]=+v[k]>0&&+v[k]<1e4?+v[k]:cbA[k](o);o.gr=+v.gr>=0&&+v.gr<1e3&&v.gr!==''&&v.gr!=null?+v.gr:30;o.a=+v.a>0&&+v.a<100?+v.a:5;o.st=v.st!==false;o.dm=v.dm!==false;o.bG=BGR.includes(v.bG)?v.bG:'8.8';
 const n=o.nb/2;o.ys=Array.from({length:n},(_,i)=>-o.ay/2+o.ay*i/(n-1));o.rb=n===3?[-o.ay/4,o.ay/4]:[0];return o}
/* edge and spacing rules are Michael's: 2d to an edge, 3d between bolts */
function cbChk(v){const o=cbVals(v),{h,b}=cbDim(o),d=+o.bM,w=BOLT[o.bM][7]/2,sp=o.ay/(o.ys.length-1);
 if(o.pw<h||o.pb<b)return'הפלטה קטנה מהעמוד.';if(o.ax/2-h/2<w)return'העוגנים קרובים מדי לעמוד: הדיסקית נוגעת בפלנץ.';
 if((o.pw-o.ax)/2<2*d||(o.pb-o.ay)/2<2*d)return'המרחק מהעוגן לקצה הפלטה קטן מ-2d.';if(sp<3*d)return'המרווח בין העוגנים קטן מ-3d.';
 if(o.st&&o.rb.some(r=>o.ys.some(y=>Math.abs(y-r)<w+o.ts/2)))return'אין מקום לצלע בין העוגנים: הדיסקית נוגעת בה.';if(o.st&&o.rb.some(r=>Math.abs(r)+o.ts/2>b/2))return'הצלע יוצאת מרוחב העמוד.';return''}
function cbTpl(v){let R_;for(const N of[5,10,20,25,50]){const set={...DSET,N,u:'mm',page:'A3'};R_={set,assets:{}};const q=withProj({set,objs:[]},()=>{const objs=cbObjs(v);return{objs,b:allBox(objs)}});R_.objs=q.objs;if(q.b[2]-q.b[0]<395*N&&q.b[3]-q.b[1]<272*N)break}return R_}
function cbObjs(v){const o=cbVals(v),pr=cbProf(o),{h,b}=cbDim(o),{pw,pb,tp,gr,ax,ay,emb,hs,ts}=o,c='#1b1f24',O=[],d=+o.bM,T=-tp,name=profLabel({...pr,view:'sec'}),
 pl=(p,x={})=>O.push({id:nid(),t:'pline',closed:true,p:p.map(q=>q.map(num)),col:c,w:.5,lt:'solid',fill:'none',...x}),box=(x0,y0,x1,y1,x)=>pl([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],x),
 li=(p,q,x={})=>O.push({id:nid(),t:'line',p:[p.map(num),q.map(num)],col:c,w:.18,lt:'solid',...x}),tx=(x,y,s,th,x1={})=>O.push({id:nid(),t:'text',p:[[num(x),num(y)]],s,th,col:c,...x1}),
 D=(p,q,t)=>{if(o.dm)O.push({id:nid(),t:'dim',p:[p,q,t].map(z=>z.map(num)),col:c,th:2.5,um:true})},
 /* leader: dot on the part, text beyond the end */
 le=(p,q,s)=>{if(!o.dm)return;li(p,q,{e1:'dot'});tx(q[0]+Math.sign(q[0]-p[0])*(tw(s,P(2.5))/2+P(1.5)),q[1]+P(1),s,2.5)},
 wd=(p,q,x={})=>{if(o.dm)O.push({id:nid(),t:'weld',p:[p.map(num),q.map(num)],wt:'fillet',wa:'a',wv:o.a,wd:'both',wh:3,w:.25,col:c,...x})},
 B=(p,x)=>O.push({id:nid(),t:'bolt',p:p.map(q=>q.map(num)),bM:o.bM,bG:o.bG,bL:0,bW:2,w:.35,lt:'solid',th:2.5,col:c,...x});
 /* elevation, the concrete in section; 0,0 = underside of the plate on the column axis */
 const cw=pw/2+Math.max(100,pw*.27),cb=gr+emb+Math.max(80,4*d),H=Math.max(h*1.6,hs+h,300),yt=T-H;
 box(-cw,gr,cw,cb,{fill:'gray'});if(gr>0)box(-pw/2,0,pw/2,gr,{w:.25,fill:'solid',fc:'#ffffff'});box(-pw/2,T,pw/2,0,{fill:'hatch'});
 O.push({id:nid(),t:'prof',p:[[0,num(T-H/2)]],...pr,view:'side',Lm:num(H),rot:270,mx:false,w:.5,lt:'solid',fill:'solid',fc:'#ffffff',sl:false,col:c});
 const r=ax/2-h/2,k=Math.max(0,Math.min(20,r/3)),e1=Math.min(25,hs/3);
 if(o.st)for(const s of[-1,1])pl([[h/2+k,T],[ax/2,T],[ax/2,T-e1],[h/2+k,T-hs],[h/2,T-hs],[h/2,T-k]].map(q=>[s*q[0],q[1]]),{fill:'solid',fc:'#ffffff'});
 for(const s of[-1,1])B([[s*ax/2,gr+emb],[s*ax/2,T]],{bv:'side'});
 li([-h/2-P(6),yt],[h/2+P(6),yt],{w:.25,sh:'brk',eh:3});
 D([-cw,gr],[-cw,gr+emb],[-cw-P(9),gr+emb/2]);D([-ax/2,cb],[ax/2,cb],[0,cb+P(9)]);
 if(o.st)D([-ax/2,T],[-ax/2,T-hs],[-pw/2-P(9),T-hs/2]);
 le([-h/4,yt+H*.15],[-h/2-P(14),yt+H*.1],name);le([ax/2,gr+emb*.6],[cw+P(8),gr+emb*.5],`${o.nb}M${o.bM} ${o.bG}`);
 le([pw/2-P(2),T/2],[pw/2+P(12),T-P(14)],`PL ${num(tp)}`);if(gr>0)le([pw/2-P(2),gr/2],[cw+P(8),gr/2-P(5)],tr('דיוס')+' '+num(gr));
 if(o.st)wd([h/2,T-hs*.9],[h/2+P(16),T-hs-P(14)]);
 /* view from above */
 const cx=cw+pw/2+P(o.dm?58:25),cy=yt/2,X=x=>cx+x,Y=y=>cy+y;
 box(X(-pw/2),Y(-pb/2),X(pw/2),Y(pb/2));O.push({id:nid(),t:'prof',p:[[num(cx),num(cy)]],...pr,view:'sec',Lm:1000,rot:90,mx:false,w:.5,lt:'solid',fill:'hatch',sl:false,col:c});
 for(const s of[-1,1]){if(o.st)for(const y of o.rb)box(X(s*h/2),Y(y-ts/2),X(s*ax/2),Y(y+ts/2));for(const y of o.ys)B([[X(s*ax/2),Y(y)]],{bv:'nut',bE:true})}
 const l=pb/2,g=P(8),E=(a,z)=>{D([X(a),Y(l)],[X(z),Y(l)],[X((a+z)/2),Y(l+g)])},G=(a,z)=>D([X(pw/2),Y(a)],[X(pw/2),Y(z)],[X(pw/2+g),Y((a+z)/2)]);
 E(-pw/2,-ax/2);E(-ax/2,ax/2);E(ax/2,pw/2);D([X(-pw/2),Y(l)],[X(pw/2),Y(l)],[X(0),Y(l+2*g)]);
 G(-l,-ay/2);o.ys.slice(1).forEach((y,i)=>G(o.ys[i],y));G(ay/2,l);D([X(pw/2),Y(-l)],[X(pw/2),Y(l)],[X(pw/2+2*g),Y(0)]);D([X(h/2),Y(-l)],[X(ax/2),Y(-l)],[X(h/2+r/2),Y(-l-g)]);
 if(o.st)le([X(-h/2-r*.5),Y(o.rb[o.rb.length-1])],[X(-pw/2-P(5)),Y(o.rb[o.rb.length-1])],`${tr('צלע')} ${num(ts)}`);
 wd([X(-h/2+2),Y(-b/2)],[X(-h/2-P(4)),Y(-l-P(9))],{wo:true});
 const y0=Math.min(yt,Y(-l)-P(o.dm?16:4));tx(0,y0-P(10),tr('מבט צד, חתך בבטון'),3.5);tx(cx,y0-P(10),tr('מבט מלמעלה'),3.5);tx(cx/2,y0-P(24),tr('בסיס עמוד פלדה')+' · '+name,5);
 tx(cx,cb,tr('שרטוט לדוגמה, בלי חישוב חוזק'),3,{col:'#555555'});return O}
TPL.push({g:'steel',k:'colbase',n:'בסיס עמוד פלדה',d:'פלטה, עוגנים בבטון, דיוס וצלעות חיזוק לפי בחירה',make:v=>cbTpl(v||{}),auto:cbA,
 p:[['mp','פרופיל העמוד','HEA 200',spList(['I','IN','R'])],['tk','עובי דופן, רק ב-RHS / SHS (מ"מ)',8],['bM','גודל עוגן','24',Object.keys(BOLT).map(k=>[k,'M'+k])],['bG','דרגה','8.8',BGR.map(k=>[k,k])],['nb','כמות עוגנים','4',[['4','4'],['6','6'],['8','8']]],['emb','עומק העוגן בבטון (מ"מ)',400],['ax','בין עוגנים, לאורך ה-web (מ"מ)',320],['ay','בין עוגנים קיצוניים, לרוחב (מ"מ)',190],['pw','אורך הפלטה (מ"מ)',430],['pb','רוחב הפלטה (מ"מ)',300],['tp','עובי הפלטה (מ"מ)',25],['gr','דיוס (מ"מ)',30],['st','צלעות חיזוק עד העוגן',true],['dm','מידות וכיתובים',true],['hs','גובה הצלע (מ"מ)',130],['ts','עובי הצלע (מ"מ)',12],['a','ריתוך a (מ"מ)',5]],
 chk:v=>{const w=cbChk(v);return w?['bad',w]:['ok','המרחקים: לפחות 2d לקצה ו-3d בין עוגנים. זו לא בדיקת חוזק.']}});
