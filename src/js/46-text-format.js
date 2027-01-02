/* ---------- text design: bold / italic / underline / font (o.b, o.i, o.u, o.ff), and rebar grade symbols inside a text.
   A symbol is one private character in the string. On the sheet it is drawn as lines, so every export shows it;
   only the text fields use the tiny SDSym font (css/v12.css) ---------- */
const SYC={'500W':'\uE500','400W':'\uE400','240':'\uE240',mesh:'\uE0ED'},SYK=Object.fromEntries(Object.entries(SYC).map(([k,v])=>[v,k])),SYR=/[\uE500\uE400\uE240\uE0ED]/;
const plainSym=s=>String(s).replace(/[\uE500\uE400]/g,'Φ').replace(/\uE240/g,'Ø').replace(/\uE0ED/g,'#');
/* key: name, css family, DXF font files: regular, bold, italic, both */
const FFS={'':['רגיל','Segoe UI,Arial,sans-serif',['arial','arialbd','ariali','arialbi']],david:['דוד',"David,'David Libre',serif",['david','davidbd','david','davidbd']],times:['Times New Roman',"'Times New Roman',serif",['times','timesbd','timesi','timesbi']],tahoma:['Tahoma','Tahoma,Verdana,sans-serif',['tahoma','tahomabd','tahoma','tahomabd']],cour:['Courier New',"'Courier New',monospace",['cour','courbd','couri','courbi']]};
const ffOf=o=>FFS[o&&o.ff]?o.ff:'',isFmt=o=>!!(o&&(o.b||o.i||ffOf(o)));
/* attributes of a <text>; data-f tells the DXF writer which font file to use */
const fnt=(o,u)=>!o?FONT:(ffOf(o)?`font-family="${FFS[o.ff][1]}"`:FONT)+(o.b?' font-weight="700"':'')+(o.i?' font-style="italic"':'')+(u&&o.u?' text-decoration="underline"':'')+(isFmt(o)?` data-f="${ffOf(o)||'arial'}${o.b?'-b':''}${o.i?'-i':''}"`:'');
const dxfFont=k=>{const[f,...x]=String(k).split('-'),F=FFS[f==='arial'?'':f]||FFS[''];return F[2][(x.includes('b')?1:0)+(x.includes('i')?2:0)]+'.ttf'};
/* a line that holds symbols, cut into pieces in the order they are seen (the browser itself orders Hebrew and numbers).
   All values for text height 1, from the left edge */
const richC=new Map();let richH=null;
function rich(s,o){s=String(s).replace(/ +/g,' ');const key=s+'|'+ffOf(o)+(o&&o.b?'b':'')+(o&&o.i?'i':''),hit=richC.get(key);if(hit)return hit;
 if(!richH){richH=document.createElementNS('http://www.w3.org/2000/svg','svg');richH.setAttribute('aria-hidden','true');richH.style.cssText='position:absolute;left:0;top:0;width:1px;height:1px;visibility:hidden;overflow:hidden;pointer-events:none';document.body.append(richH)}
 const rtl=HEB.test(s),W1=txW('W',1,o),swd=c=>symSvg(SYK[c],0,0,1,'#000').w+.12;
 richH.innerHTML=`<text font-size="100" style="white-space:pre" direction="${rtl?'rtl':'ltr'}" ${fnt(o)}>${[...s].map(c=>SYK[c]?`<tspan font-size="${num(swd(c)/W1*100)}">W</tspan>`:esc(c)).join('')}</text>`;
 const T=richH.firstChild,n=T.getNumberOfChars(),runs=[];let r=null,a=1e9,z=-1e9;
 /* a sign that opens a piece (a bracket, for example) follows Hebrew unless there is Latin or a symbol on both sides */
 const LT=/[A-Za-z\u00C0-\u024F\u0400-\u04FF\uE500\uE400\uE240\uE0ED]/,neu=i=>{const l=[...s.slice(0,i)].reverse().find(c=>HEB.test(c)||LT.test(c)),q=[...s.slice(i+1)].find(c=>HEB.test(c)||/\d/.test(c)||LT.test(c));return rtl&&!(l&&LT.test(l)&&q&&!HEB.test(q))?1:0};
 for(let i=0;i<Math.min(n,s.length);i++){const e=T.getExtentOfChar(i),x0=e.x/100,x1=(e.x+e.width)/100,c=s[i];a=Math.min(a,x0);z=Math.max(z,x1);
  if(SYK[c]){runs.push({k:SYK[c],x0});r=null;continue}
  const d=HEB.test(c)?1:/[A-Za-z0-9\u00C0-\u024F\u0400-\u04FF]/.test(c)?0:null,sp=c===' ';
  const nx=r&&(r.d===1?Math.abs(x1-r.x0)<.02:Math.abs(x0-r.x1)<.02);
  if(r&&nx&&(d===null||r.d===d)){r.s+=c;if(!sp){r.x0=Math.min(r.x0,x0);r.x1=Math.max(r.x1,x1);r.e=r.s.length}else if(r.d===1)r.x0=x0;else r.x1=x1;continue}
  if(sp){r=null;continue}r={s:c,d:d??neu(i),x0,x1,e:1};runs.push(r)}
 richH.textContent='';const out={w:Math.max(0,z-a),r:runs.map(q=>q.k?{k:q.k,x:q.x0-a+.06}:{s:q.s.slice(0,q.e),d:q.d,x0:q.x0-a,x1:q.x1-a})};
 if(richC.size>600)richC.clear();richC.set(key,out);return out}
/* x = left edge (0), centre (.5) or right edge (1) of the line, y = baseline */
function richSvg(s,x,y,h,c,o,al=0){const R_=rich(s,o),L=x-R_.w*h*al;let g=R_.r.map(q=>q.k?symSvg(q.k,L+q.x*h,y-.35*h,h,c).s:`<text x="${num(L+(q.d?q.x1:q.x0)*h)}" y="${num(y)}" font-size="${num(h)}" fill="${esc(c)}" text-anchor="start" ${fnt(o)} direction="${q.d?'rtl':'ltr'}">${esc(q.s)}</text>`).join('');
 if(o&&o.u)g+=ln([L,y+.13*h],[L+R_.w*h,y+.13*h],c,num(h*.06));return{s:g,w:R_.w*h}}
const tLine=(p,s,h,o)=>SYR.test(s)?richSvg(s,p[0],p[1],h,o.col,o,.5).s:tx(p,s,h,0,o.col,'middle','',fnt(o,1));
const tLines=(o,p,h)=>String(o.s).split('\n').map((l,i)=>tLine([p[0],p[1]+i*h*1.25],l,h,o)).join('');
const lineW=(l,h,o)=>SYR.test(l)?rich(l,o).w*h:txW(l,h,o);

/* ---------- a note in a frame with an arrow: p = [target, middle of the frame], o.fs = rect | cloud | round ---------- */
const FSS=[['rect','מלבן','M3 5h24v11H3z'],['round','מלבן מעוגל','M7 5h16a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z'],['cloud','ענן','M6 16a3 3 0 0 1 0-5.500a3 3 0 0 1 4-4a4 4 0 0 1 7-1a4 4 0 0 1 6 2a3.500 3.500 0 0 1 1 7a3 3 0 0 1-4 2a4 4 0 0 1-6 .5a4 4 0 0 1-8-1z']];
function callBox(o){const h=P(o.th||3.5),l=String(o.s).split('\n'),m=h*(o.fs==='cloud'?.75:.55),w=Math.max(h,...l.map(x=>lineW(x,h,o)))/2+m,k=((l.length-1)*1.25+1)*h/2+m*.8,[x,y]=o.p[1];return[x-w,y-k,x+w,y+k]}
function callEdge(o,b){const c=o.p[1],v=sub(o.p[0],c),w=(b[2]-b[0])/2,k=(b[3]-b[1])/2,t=Math.min(v[0]?w/Math.abs(v[0]):1e9,v[1]?k/Math.abs(v[1]):1e9);return t<1?add(c,mul(v,t)):null}
function rCall(o){const b=callBox(o),e=callEdge(o,b),h=P(o.th||3.5),n=String(o.s).split('\n').length,[x0,y0,x1,y1]=b,q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],st=stroke({...o,col:o.fk||o.col});let s='';
 if(e){const d=nrm(sub(o.p[0],e)),L=dist(o.p[0],e),A=Math.min(P(headSz(o)),L*.9);s+=`<line x1="${num(e[0])}" y1="${num(e[1])}" x2="${num(o.p[0][0]-d[0]*A*.8)}" y2="${num(o.p[0][1]-d[1]*A*.8)}" ${st}/>`+head(o.p[0],d,o.fk||o.col,A)}
 return s+frameSvg(o,b,o.fc||'#ffffff')+tLines(o,[o.p[1][0],o.p[1][1]-(n-1)*h*.625+h*.35],h)}
/* the frame itself, of a note or of a plain text: o.fk = its colour (else the colour of the words), o.w / o.lt = its line */
function frameSvg(o,b,fill){const h=P(o.th||3.5),[x0,y0,x1,y1]=b,q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
 const r=Math.min(h*.9,(y1-y0)*.45),d=o.fs==='cloud'?effPath({sh:'cloud',er:Math.max(1.2,(+o.th||3.5)*.55)},{ps:q,closed:true}):o.fs==='round'?`M${pt([x0+r,y0])}L${pt([x1-r,y0])}A${num(r)},${num(r)} 0 0 1 ${pt([x1,y0+r])}L${pt([x1,y1-r])}A${num(r)},${num(r)} 0 0 1 ${pt([x1-r,y1])}L${pt([x0+r,y1])}A${num(r)},${num(r)} 0 0 1 ${pt([x0,y1-r])}L${pt([x0,y0+r])}A${num(r)},${num(r)} 0 0 1 ${pt([x0+r,y0])}Z`:`M${q.map(pt).join('L')}Z`;
 return`<path d="${d}" ${stroke({...o,col:o.fk||o.col}).replace('fill="none"',`fill="${esc(fill)}"`)}/>`}
/* the frame box of a plain text: o.p[0] is the baseline of its first line */
const txFrame=o=>callBox({...o,p:[0,[o.p[0][0],o.p[0][1]+(String(o.s).split('\n').length-1)*P(o.th||3.5)*.625-P(o.th||3.5)*.35]]});

/* ---------- typing a text: the design bar above the field ---------- */
const TSYM=['Ø','°','±','²','≤','≥','@'],TF={b:false,i:false,u:false,ff:''};
const fmtOf=f=>({...(f.b?{b:true}:{}),...(f.i?{i:true}:{}),...(f.u?{u:true}:{}),...(ffOf(f)?{ff:f.ff}:{})});
function setFmt(o,f){for(const k of['b','i','u','ff'])delete o[k];Object.assign(o,fmtOf(f));if(f.col)o.col=f.col;return o}
const KSY={5:'500W',4:'400W',2:'240'},SYN={'500W':['פ-500','Ctrl+5'],'400W':['פ-400','Ctrl+4'],'240':['פ-240','Ctrl+2'],mesh:['רשת','']};
const symBtns=steel=>`<span class="tsy">${TSYM.map(c=>`<button type="button" data-sy="${c}" tabindex="-1">${c}</button>`).join('')}</span>`+(steel?`<span class="tsy">${GRADES.map(([g])=>`<button type="button" data-sy="${SYC[g]}" tabindex="-1" title="${esc(tr(SYN[g][0]))}${SYN[g][1]?' · '+SYN[g][1]:''}" aria-label="${esc(tr(SYN[g][0]))}">${symHtml({g})}<small>${g==='mesh'?'':g.replace('W','')}</small></button>`).join('')}</span>`:'');
const fmBtns=f=>[['b','B','מודגש','Ctrl+B'],['i','I','נטוי','Ctrl+I'],['u','U','קו תחתון','Ctrl+U']].map(([k,t,n,c])=>`<button type="button" class="fm${k}" data-fm="${k}" tabindex="-1" aria-pressed="${!!f[k]}" title="${esc(tr(n))} · ${c}" aria-label="${esc(tr(n))}">${t}</button>`).join('');
const ffSel=(v,x='')=>`<select ${x} aria-label="${esc(tr('גופן'))}">${Object.entries(FFS).map(([k,F])=>`<option value="${k}"${k===ffOf({ff:v})?' selected':''} style="font-family:${esc(F[1])}">${esc(tr(F[0]))}</option>`).join('')}</select>`;
function insSym(el,c){el.setRangeText(c,el.selectionStart,el.selectionEnd,'end');el.dispatchEvent(new Event('input',{bubbles:true}))}
const txb=document.createElement('div');txb.id='txb';txb.hidden=true;txb.setAttribute('role','toolbar');wrap.append(txb);let tiEnd=null,tiF=null,tiHold=false;
function tiStyle(){const f=tiF||{},s=ti.style;s.fontFamily='SDSym,'+FFS[ffOf(f)][1];s.fontWeight=f.b?700:'';s.fontStyle=f.i?'italic':'';s.textDecoration=f.u?'underline':'';s.color=f.col||''}
const tiDir=()=>{ti.dir=SYR.test(ti.value)&&HEB.test(ti.value)?'rtl':'auto'};
function txbShow(opt){txb.hidden=!opt.bar;if(!opt.bar)return;const f=tiF;
 txb.innerHTML=(f?`<span class="tfm">${fmBtns(f)}${ffSel(f.ff,'data-tf="ff"')}</span><span class="sw">${COLS.slice(0,5).map(c=>`<button type="button" data-tc="${c}" tabindex="-1" style="background:${c}" class="${f.col===c?'on':''}" aria-label="${esc(tr('צבע'))} ${c}"></button>`).join('')}<label class="cpl" title="${esc(tr('צבע אחר'))}">+<input type="color" data-tf="col" value="${esc(f.col||'#000000')}"></label>${eyeBtn()}</span>`:'')+symBtns(opt.rich);
 const r=ti.getBoundingClientRect(),w=wrap.getBoundingClientRect(),b=txb.getBoundingClientRect();let y=r.top-w.top-b.height-7;if(y<4)y=r.bottom-w.top+30;txb.style.top=y+'px';txb.style.left=Math.max(4,Math.min(w.width-b.width-4,r.left-w.left+r.width/2-b.width/2))+'px'}
/* opt: bar = show the bar, rich = steel symbols allowed, f = design to edit (without it only the symbols are shown) */
function askText(w,init,cb,opt={}){if(tiEnd)tiEnd(true);const q=toS(w);tiF=opt.f?{...opt.f}:null;ti.style.display='block';ti.style.left=Math.max(0,Math.min(q[0]-80,wrap.clientWidth-240))+'px';ti.style.top=Math.max(0,q[1]-40)+'px';ti.value=init;if(opt.rich)ti.dataset.rich='1';else delete ti.dataset.rich;
 const rows=()=>{ti.rows=Math.min(8,ti.value.split('\n').length);tiDir()};rows();tiStyle();ti.oninput=rows;txbShow(opt);const t0=Date.now();let done=false;
 const end=ok=>{if(done)return;done=true;tiEnd=null;tiHold=false;const f=tiF;tiF=null;ti.style.display='none';txb.hidden=true;ti.onkeydown=ti.onblur=null;ti.blur();const v=ti.value.trim();if(ok&&(v||opt.empty))cb(v,f)};tiEnd=end;
 setTimeout(()=>{if(!done){ti.focus();ti.select()}},0);
 ti.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();end(true)}else if(e.key==='Escape')end(false);else if((e.ctrlKey||e.metaKey)&&!e.altKey&&tiF&&['b','i','u'].includes(keyOf(e))){e.preventDefault();txbFm(keyOf(e))}};
 ti.onblur=e=>{if(tiHold||(e.relatedTarget&&txb.contains(e.relatedTarget)))return;if(Date.now()-t0<250){setTimeout(()=>{if(!done)ti.focus()},0);return}end(true)}}
function txbFm(k){tiF[k]=!tiF[k];const b=txb.querySelector(`[data-fm="${k}"]`);if(b)b.setAttribute('aria-pressed',tiF[k]);tiStyle()}
function txbCol(c){if(!tiF)return;tiF.col=c;tiStyle();txb.querySelectorAll('[data-tc]').forEach(b=>b.classList.toggle('on',b.dataset.tc===c))}
txb.addEventListener('pointerdown',e=>{e.stopPropagation();if(!e.target.closest('select,label'))e.preventDefault()});
txb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.sy)insSym(ti,d.sy);else if(d.fm)txbFm(d.fm);else if(d.tc)txbCol(d.tc);else if(d.eye!=null){tiHold=true;eyePick().then(c=>{if(c)txbCol(c)}).finally(()=>{tiHold=false;if(tiEnd)ti.focus()});return}ti.focus()});
txb.addEventListener('input',e=>{const k=e.target.dataset.tf;if(k==='col')txbCol(e.target.value);else if(k==='ff'&&tiF){tiF.ff=e.target.value;tiStyle()}});
txb.addEventListener('change',()=>{if(tiEnd)ti.focus()});
txb.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&tiEnd)tiEnd(false)});
txb.addEventListener('focusout',e=>{if(tiEnd&&!tiHold&&e.relatedTarget&&e.relatedTarget!==ti&&!txb.contains(e.relatedTarget))tiEnd(true)});
/* Ctrl+5 / 4 / 2 (or Alt) while writing: the steel symbol. Alt is a spare for browsers that keep Ctrl+digit for their tabs */
document.addEventListener('keydown',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.rich||e.shiftKey)return;const m=/^(Digit|Numpad)([245])$/.exec(e.code||''),c=e.ctrlKey||e.metaKey;if(!m||c===e.altKey||(e.altKey&&m[1]==='Numpad'))return;e.preventDefault();e.stopPropagation();insSym(el,SYC[KSY[m[2]]])},true);

/* ---------- eyedropper: any colour on the screen (Chrome and Edge) ---------- */
const eyeBtn=(k='')=>`<button type="button" class="eyd" data-eye="${k}" tabindex="-1" title="${esc(tr('פיפטה: לקחת צבע מהמסך'))}" aria-label="${esc(tr('פיפטה: לקחת צבע מהמסך'))}"><svg viewBox="0 0 24 24"><path d="M14 6l4 4M12.500 7.500l4 4L8 20H4v-4zM15 5l1.500-1.500a2.100 2.100 0 0 1 4 4L19 9"/></svg></button>`;
async function eyePick(){if(!window.EyeDropper){toast('הפיפטה עובדת רק בדפדפן Chrome או Edge במחשב');return null}try{const r=await new EyeDropper().open();return/^#[0-9a-f]{6}$/i.test(r.sRGBHex)?r.sRGBHex.toLowerCase():hexOf(r.sRGBHex)}catch(_){return null}}
const hexOf=s=>{const m=String(s).match(/\d+(\.\d+)?/g);return m&&m.length>=3?'#'+m.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(+v))).toString(16).padStart(2,'0')).join(''):null};

/* ---------- panel: text rows ---------- */
const txtFlds=(o,f)=>`<div class="f fmr"><label>${tr('עיצוב')}</label><div class="tfm">${fmBtns(f)}${ffSel(f.ff,'data-k="ff"')}</div></div>`;
const symRow=()=>`<div class="syr">${symBtns(true)}</div>`;
const FS0=['','בלי מסגרת (שקופה)','M3 8V5h3M9 5h3M15 5h3M21 5h3M27 5v3M27 11v5h-3M21 16h-3M15 16h-3M9 16H6M3 16v-5'];
const fsRow=(v,none)=>`<div class="f fsr"><label>${tr('צורת המסגרת')}</label><div class="fsb">${(none?[FS0,...FSS]:FSS).map(([k,n,d])=>`<button type="button" data-fs="${k}" aria-pressed="${(v||(none?'':'rect'))===k}" title="${esc(tr(n))}" aria-label="${esc(tr(n))}"><svg viewBox="0 0 30 21"><path d="${d}"/></svg></button>`).join('')}</div></div>`;
/* the frame: shape, and once there is one also its colour. Width and line type are the usual rows on top */
function frFlds(os,s){const call=os.length?os.every(o=>o.t==='call'):tool==='call',v=os.length?s.fs:call?defs.fs:defs.tfs,k=os.length?s.fk:defs.fk,A=tr('כמו צבע הטקסט');return fsRow(v,!call)+(v||call?`<div class="f fkr"><label>${tr('צבע המסגרת')}</label><div class="sw"><button type="button" data-fk="" class="nof${k?'':' on'}" title="${esc(A)}" aria-label="${esc(A)}"></button>${COLS.slice(0,5).map(c=>`<button type="button" data-fk="${c}" style="background:${c}" class="${k===c?'on':''}" aria-label="${esc(tr('צבע המסגרת'))} ${c}"></button>`).join('')}<label class="cpl${k&&!COLS.slice(0,5).includes(k)?' on':''}" title="${esc(tr('צבע אחר'))}">+<input data-k="fk" type="color" value="${esc(k||s.col||'#000000')}" aria-label="${esc(tr('צבע אחר'))}"></label></div></div>`:'')}
panelEl.addEventListener('pointerdown',e=>{if(e.target.closest('[data-sy]'))e.preventDefault()});
panelEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,os=[...sel].map(byId).filter(Boolean);
 if(d.sy){const t=panelEl.querySelector('textarea[data-rich],input[data-rich]');if(t){insSym(t,d.sy);t.focus()}return}
 if(d.fm){const l=os.length?os.filter(o=>o.t==='text'||o.t==='call'):[TF],v=!l[0]?.[d.fm];l.forEach(o=>{if(v||o===TF)o[d.fm]=v;else delete o[d.fm]});os.length?commit():panel();return}
 if(d.fs!=null){const set=o=>{if(o.t==='call'){if(d.fs)o.fs=d.fs}else if(o.t==='text'){if(d.fs){o.fs=d.fs;o.w=+o.w||defs.w||.35;o.lt=o.lt||'solid'}else for(const k of['fs','fk','w','lt'])delete o[k]}};if(os.length){os.forEach(set);commit()}else{if(tool==='text')defs.tfs=d.fs;else defs.fs=d.fs;panel()}return}
 if(d.fk!=null){const l=os.length?os.filter(o=>o.t==='text'||o.t==='call'):[defs];l.forEach(o=>{if(d.fk)o.fk=d.fk;else delete o.fk});os.length?commit():panel();return}
 if(d.eye){eyePick().then(c=>{const i=c&&panelEl.querySelector(`input[data-k="${d.eye}"]`);if(!i)return;i.value=c;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));panel()})}});
