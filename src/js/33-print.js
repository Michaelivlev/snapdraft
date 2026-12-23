/* ---------- print: the sheet, the whole drawing or a marked area; paper, direction, scale, black and white ---------- */
const PRN={src:'page',paper:'A4',orient:'land',sc:'real',bw:false,box:null},prD=$('#prnDlg');
const PRP={A4:[210,297],A3:[297,420],A2:[420,594],A1:[594,841],A0:[841,1189],Letter:[215.9,279.4]};
function prnPlan(){const N=doc.set.N,all=allBox(doc.objs);if(!all)return null;const m0=P(4),box=PRN.src==='area'&&PRN.box?PRN.box:PRN.src==='page'&&pageRect()||[all[0]-m0,all[1]-m0,all[2]+m0,all[3]+m0],w=box[2]-box[0],h=box[3]-box[1];
 let[W,H]=PRP[PRN.paper]||PRP.A4;if(PRN.orient==='land')[W,H]=[H,W];
 const wm=w/N,hm=h/N,exact=PRN.src==='page'&&Math.abs(wm-W)<1&&Math.abs(hm-H)<1,m=exact?0:8,k0=Math.min((W-2*m)/wm,(H-2*m)/hm),fits=exact||k0>=.999,k=PRN.sc==='real'&&fits?1:exact?1:k0;
 return{box,W,H,w:wm*k,h:hm*k,k,fits,N:N/k}}
/* dark colours to black, light ones to grey; pictures by CSS */
const prnBw=s=>s.replace(/((?:fill|stroke)=")#([0-9a-f]{6})"/gi,(_,a,c)=>{const n=parseInt(c,16),l=(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255,g=l<.72?'000000':Math.round(l*255).toString(16).padStart(2,'0').repeat(3);return `${a}#${g}"`});
const prnSvg=pl=>{const s=exportSvg(pl.box).s;return PRN.bw?prnBw(s):s};
function prnView(){for(const[k,id]of[['src','#prSrc'],['paper','#prPap'],['orient','#prOr'],['sc','#prSc']])$(id).value=PRN[k];$('#prBw').checked=PRN.bw;$('#prMark').hidden=PRN.src!=='area';const pl=prnPlan(),v=$('#prView');if(!pl)return;const f=Math.min(300/pl.W,300/pl.H),im=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(prnSvg(pl))}`;
 v.innerHTML=`<div class="ppg" style="width:${pl.W*f}px;height:${pl.H*f}px"><img alt="" src="${esc(im)}" style="width:${pl.w*f}px;height:${pl.h*f}px${PRN.bw?';filter:grayscale(1)':''}"></div>`;
 const n=Math.abs(pl.N-Math.round(pl.N))<.02?Math.round(pl.N):pl.N.toFixed(1);$('#prInfo').textContent=(PRN.sc==='real'&&!pl.fits?tr('לא נכנס בדף בקנה מידה מלא, ולכן יוקטן. '):'')+tr('קנה מידה בהדפסה')+` 1:${n}`}
function printDlg(){if(!doc.objs.length)return toast('אין מה להדפיס');const S=doc.set;if(PRN.src!=='area'){PRN.src=S.page==='auto'?'all':'page';if(PRP[S.page])PRN.paper=S.page;const pr=pageRect();if(pr)PRN.orient=pr[2]-pr[0]>=pr[3]-pr[1]?'land':'port'}prnView();if(!prD.open)prD.showModal()}
function printArea(a,b){const E=boxOf([a,b]);setTool('select');if((E[2]-E[0])*view.z<8||(E[3]-E[1])*view.z<8){toast('האזור קטן מדי');return}PRN.src='area';PRN.box=E;PRN.sc='fit';PRN.orient=E[2]-E[0]>=E[3]-E[1]?'land':'port';printDlg()}
function doPrint(){const pl=prnPlan();if(!pl)return;const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;width:1px;height:1px;border:0;opacity:0;inset-inline-start:0;bottom:0';
 f.srcdoc=`<!DOCTYPE html><html><head><title>SnapDraft</title><style>@page{size:${pl.W}mm ${pl.H}mm;margin:0}html,body{margin:0;padding:0;background:#fff}.p{width:${pl.W}mm;height:${pl.H-.3}mm;display:flex;align-items:center;justify-content:center;overflow:hidden}svg{width:${num(pl.w)}mm;height:${num(pl.h)}mm;flex:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}${PRN.bw?'image{filter:grayscale(1)}':''}</style></head><body><div class="p">${prnSvg(pl)}</div></body></html>`;
 f.onload=()=>setTimeout(()=>{const w=f.contentWindow,end=()=>setTimeout(()=>f.remove(),500);w.addEventListener('afterprint',end);setTimeout(end,3e5);w.focus();w.print()},300);document.body.append(f)}
for(const[k,id]of[['src','#prSrc'],['paper','#prPap'],['orient','#prOr'],['sc','#prSc']])$(id).onchange=e=>{PRN[k]=e.target.value;if(k==='src'&&PRN.src==='area'&&!PRN.box)return markArea();prnView()};
$('#prBw').onchange=e=>{PRN.bw=e.target.checked;prnView()};
function markArea(){prD.close();setTool('prsel');toast(HINTS.prsel)}
$('#prMark').onclick=markArea;$('#prGo').onclick=()=>{prD.close();doPrint()};$('#bPrint').onclick=printDlg;
