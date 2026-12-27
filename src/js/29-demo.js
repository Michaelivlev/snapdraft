/* ---------- demo content for the design preview only (tools/build.js --preview): a floor plan with a wall-footing
   section, and a few saved drawings in the recent strip. Real, editable objects; values are examples. ---------- */
function demoPlan(){const c='#1F2A37',r='#C2321F',id=nid,o=[],add_=x=>o.push({id:id(),...x});
 const rect=(a,b,w=.35,fill='none',col=c)=>add_({t:'rect',p:[a,b],col,w,lt:'solid',fill}),line=(a,b,w=.18,lt='solid',col=c)=>add_({t:'line',p:[a,b],col,w,lt}),
  txt=(p,s,th,col=c)=>add_({t:'text',p:[p],s:tr(s),th,col}),dim=(a,b,f,x={})=>add_({t:'dim',p:[a,b,f],col:'#24476B',th:3.4,...x}),
  poly=(p,x={})=>add_({t:'pline',p,col:c,w:.5,lt:'solid',fill:'none',closed:false,...x}),dotc=(x,y,q,col=c)=>add_({t:'circle',p:[[x,y],[x+q,y]],col,w:.1,lt:'solid',fill:'solid'}),
  rl=(p,lab,d,n,s,mk,Lc)=>add_({t:'rl',p:[p],lab,d,g:'500W',n,s,mk:String(mk),Lc,sl:false,col:r,th:3.4});
 txt([1350,7480],'תכנית קומה, מפלס 0.00',3.2);
 /* plan */
 const X=[0,5000,10000],Y=[0,3000,6000],k=250,b=130;
 for(const x of X)line([x,-1000],[x,6900],.13,'center','#7c8794');for(const y of Y)line([-900,y],[10800,y],.13,'center','#7c8794');
 for(const y of Y)for(const i of [0,1]){if(y===3000&&i===1)continue;rect([X[i]+k,y-b],[X[i+1]-k,y+b],.3,'gray')}
 for(const x of X)for(const i of [0,1])rect([x-b,Y[i]+k],[x+b,Y[i+1]-k],.3,'gray');
 for(const x of X)for(const y of Y){rect([x-k,y-k],[x+k,y+k],.5,'gray');rect([x-k,y-k],[x+k,y+k],.5,'tint')}
 dim([0,-k],[5000,-k],[2500,-1150]);dim([5000,-k],[10000,-k],[7500,-1150]);dim([-k,0],[-k,3000],[-1250,1500]);dim([-k,3000],[-k,6000],[-1250,4500]);
 rl([5700,b],[6900,1500],16,4,0,1,560);
 /* title box and scale bar */
 rect([-650,6950],[3350,8250],.25);txt([1350,8000],'קנה מידה 1:100',2.6,'#5B6B7C');
 for(let i=0;i<5;i++)rect([4900+i*1000,7800],[5900+i*1000,7980],.2,i%2?'none':'solid');for(let i=0;i<=5;i++)txt([4900+i*1000,7600],String(i),2.8);txt([10600,7600],I18N?'m':"מ'",2.8);
 /* wall footing section, drawn 1:10 (dimensions carry k=0.1) */
 const L=14600,W=8000,m=L+W/2,g=6000,t=3500,h=1000,k1={k:.1};
 rect([L-900,g],[L+W+900,g+480],.1,'hatch','#ffffff');line([L-900,g],[L+W+900,g],.5);
 poly([[L,g],[L,t],[m-h,t],[m-h,-600],[m-150,-600],[m-60,-850],[m+60,-350],[m+150,-600],[m+h,-600],[m+h,t],[L+W,t],[L+W,g]],{fill:'gray',closed:true});
 let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const inW=i%3===0,x=inW?m-h+150+rnd()*(2*h-300):L+200+rnd()*(W-400),y=inW?-250+rnd()*3600:t+200+rnd()*(g-t-400);dotc(Math.round(x),Math.round(y),14+rnd()*22,'#8d949c')}
 poly([[L+500,g-1500],[L+500,g-500],[L+W-500,g-500],[L+W-500,g-1500]],{w:.8,col:r});
 for(let i=0;i<6;i++)dotc(L+800+i*1280,g-640,75);
 poly([[m-h+300,-450],[m-h+300,g-760],[m-h-1100,g-760]],{w:.7,col:r});poly([[m+h-300,-450],[m+h-300,g-760],[m+h+1100,g-760]],{w:.7,col:r});
 for(let i=0;i<4;i++){dotc(m-h+410,300+i*950,65);dotc(m+h-410,300+i*950,65)}
 dim([L,g],[L+W,g],[m,g+1250],k1);dim([L,t],[L,g],[L-1150,4700],k1);dim([m-h,-600],[m+h,-600],[m,-1250],k1);
 rl([m+h-300,900],[m+2500,500],10,1,20,3,140);rl([L+W-1500,g-500],[L+W-900,2300],12,1,15,2,110);
 txt([m,g+2150],'חתך א-א, יסוד קיר 80/25, קנ"מ 1:10',3.2);
 return{id:'demo-plan',set:{...DSET,N:100,page:'A4',u:'cm',pr:0,tick:'arrow',grid:100},objs:o,assets:{}}}
function fitContent(){const b=allBox(doc.objs);if(!b)return fit();const W=svg.clientWidth,H=svg.clientHeight;view.z=Math.min(W/(b[2]-b[0]),H/(b[3]-b[1]))*.96;view.x=(b[0]+b[2])/2-W/2/view.z;view.y=(b[1]+b[3])/2-H/2/view.z;applyView()}
{const _lp=loadProject;loadProject=function(p,id){_lp(p,id);fitContent();requestAnimationFrame(()=>requestAnimationFrame(fitContent))}}
{let first=true;try{first=!localStorage.getItem('snapdraft.v1')}catch(e){}
 sample=demoPlan;defs.d=16;defs.s=15;defs.col='#C2321F';
 if(first){ (async()=>{try{const have=await store('readonly',s=>s.count());if(have)return;const now=Date.now(),H=36e5;
  for(const[k,ago]of[['footing',22],['beam',51],['stair',76],['pilecap',122]]){const T=TPL.find(x=>x.k===k),p=T.make(),th=await withProj(p,makeThumb),t=p.objs.find(x=>x.t==='text');await store('readwrite',s=>s.put({id:'demo-'+k,t:now-ago*H,name:String(t.s),thumb:th,proj:p}))}
  await saveRecent()}catch(e){}})()}}
