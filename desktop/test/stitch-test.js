const {Stitcher}=require('../stitch.js');
function rnd(seed){return()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}}
function makePage(w,H,seed){const r=rnd(seed),b=Buffer.alloc(w*H*4,255);// "text lines" with gaps, some blank areas, a repeated table
 let y=0;while(y<H){const kind=r();const lh=12+Math.floor(r()*10);if(kind<0.15){y+=lh*2;continue}
  for(let x=10;x<w-10;){const ww=4+Math.floor(r()*30);const c=Math.floor(r()*120);for(let yy=y+2;yy<Math.min(H,y+lh-3);yy++)for(let xx=x;xx<Math.min(w-10,x+ww);xx++){const p=(yy*w+xx)*4;b[p]=b[p+1]=b[p+2]=c;b[p+3]=255}x+=ww+3+Math.floor(r()*8)}
  y+=lh}return b}
function frame(page,w,off,h,hdr,ftr){const f=Buffer.alloc(w*h*4);for(let y=0;y<h;y++){let src;if(y<hdr){for(let x=0;x<w;x++){const p=(y*w+x)*4;f[p]=50;f[p+1]=90;f[p+2]=200;f[p+3]=255}if(y>hdr/3&&y<hdr*2/3)for(let x=20;x<120;x++){const p=(y*w+x)*4;f[p]=f[p+1]=f[p+2]=255}continue}
  if(y>=h-ftr){for(let x=0;x<w;x++){const p=(y*w+x)*4;f[p]=220;f[p+1]=220;f[p+2]=(x%40<20)?60:220;f[p+3]=255}continue}
  page.copy(f,y*w*4,(off+y)*w*4,(off+y+1)*w*4)}return f}
let ok=true;
for(const [hdr,ftr,steps,label] of [[0,0,[0,120,250,250,400,401,550,700,850,1000,1150,1300],'plain'],[48,30,[0,100,100,230,360,500,640,780,910,1050],'sticky header+footer'],[0,0,[0,333,333,666,999,1332,1600],'big steps']]){
 const w=600,h=500,page=makePage(w,4000,7+hdr),S=new Stitcher(w,h);let matched=0,fail=0;
 for(const off of steps){const r=S.add(frame(page,w,off,h,hdr,ftr));if(r.dy===null)fail++;else if(r.dy>0)matched++}
 const res=S.result(),last=steps[steps.length-1];const expH=hdr+(last+h-hdr-ftr)+ftr - 0;
 // ground truth: header + page rows [hdr .. last+h-ftr) + footer
 const exp=Buffer.alloc(w*expH*4);let y=0;const f0=frame(page,w,0,h,hdr,ftr),fl=frame(page,w,last,h,hdr,ftr);
 f0.copy(exp,0,0,hdr*w*4);y=hdr;page.copy(exp,y*w*4,hdr*w*4,(last+h-ftr)*w*4);y+=last+h-ftr-hdr;fl.copy(exp,y*w*4,(h-ftr)*w*4,h*w*4);
 const same=res.height===expH&&res.data.equals(exp);ok=ok&&same;
 console.log(label,'height',res.height,'expected',expH,'matched',matched,'failed',fail,same?'IDENTICAL':'DIFF');}
process.exit(ok?0:1)
