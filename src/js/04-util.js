const defs={fs:'rect',sh:'',er:4,eh:4,stB:24,stH:44,tiL:44,tiD:'v',hs:0,arR:0,arH:0,g:'500W',dw:0,col:'#1b1f24',w:0.35,lt:'solid',fill:'none',th:3.5,d:12,n:4,s:0,fam:'IPE',sz:'200',tk:4,view:'sec',Lm:1000,rot:0,mx:false,bM:'20',bv:'side',bG:'8.8',bW:1,bN:false,bC:true,bF:true,bR:0,bK:false,gF:0,wt:'fillet',wa:'a',wv:5,wd:'arrow',wo:false,wf:false};
let ptEd=null,vtx=-1,ldrId=null;
let curId=null,view={x:0,y:0,z:1},sel=new Set(),tool='select',pts=[],mouse=[0,0],snapMk=null,drag=null,space=false,hist=[],fut=[],last='',clip=null,uid=1;
const blobUrl={};
/* the random part keeps ids different between people who draw in the same live session */
const NIDX=Math.random().toString(36).slice(2,6);
const nid=()=>'o'+Date.now().toString(36)+(uid++)+NIDX;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],len=a=>Math.hypot(a[0],a[1]),dist=(a,b)=>len(sub(a,b)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l]},perp=a=>[-a[1],a[0]];
const segD=(p,a,b)=>{const ab=sub(b,a),t=Math.max(0,Math.min(1,dot(sub(p,a),ab)/(dot(ab,ab)||1)));return dist(p,add(a,mul(ab,t)))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>+(+v).toFixed(3);
const P=v=>v*doc.set.N;
const pt=p=>num(p[0])+','+num(p[1]);
const FONT='font-family="Segoe UI,Arial,sans-serif"';
const UK={mm:1,cm:10,m:1000,in:25.4,ft:304.8,ftin:25.4};
function fmt(v,o){v*=(o&&o.k)||1;if(o&&o.um)return String(Math.round(v*10)/10);const s=doc.set;if(s.u==='ftin'){const neg=v<0;v=Math.abs(v)/25.4;const den=[1,2,4,8,16][Math.min(4,+s.pr||0)]||1;let ft=Math.floor(v/12),inch=Math.round((v-ft*12)*den)/den;if(inch>=12){ft++;inch=0}const w=Math.floor(inch),fr=Math.round((inch-w)*den);let g=fr?(w?w+' ':'')+(fr/den===.5?'1/2':(()=>{let a=fr,b=den;while(a%2===0&&b%2===0){a/=2;b/=2}return a+'/'+b})()):String(w);return (neg?'-':'')+(ft?ft+"'-"+g+'"':g+'"')}return (v/(UK[s.u]||1)).toFixed(s.pr)}
const areaTxt=(A,o)=>{const k=(o&&o.k)||1;A*=k*k;if(PREF.sys==='imp'){const f=A/92903.04;return f>=1?f.toFixed(2)+' ft²':(A/645.16).toFixed(1)+' in²'}const m=A/1e6;return m>=.01?m.toFixed(2)+' m²':(A/100).toFixed(1)+' cm²'};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}
const byId=id=>doc.objs.find(o=>o.id===id);
const angOf=v=>Math.atan2(v[1],v[0]);
const rd=a=>{a=((a%360)+360)%360;if(a>90&&a<=270)a-=180;return a};

