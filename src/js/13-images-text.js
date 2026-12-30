/* ---------- images ---------- */
function addImage(dataUrl){return new Promise(res=>{const im=new Image();im.onload=()=>{const k='a'+nid();doc.assets[k]=dataUrl;mkBlob(k);const W=svg.clientWidth,H=svg.clientHeight,vw=W/view.z,vh=H/view.z;let w=im.naturalWidth/view.z,h=im.naturalHeight/view.z;const f=Math.min(1,vw*.9/w,vh*.9/h);w*=f;h*=f;const c=[view.x+vw/2,view.y+vh/2],o={id:nid(),t:'img',a:k,p:[[c[0]-w/2,c[1]-h/2],[c[0]+w/2,c[1]+h/2]],lock:false,op:1};doc.objs.unshift(o);commit();saveRecent();toast('התמונה הודבקה. גרור אותה כדי להזיז, או שרטט עליה');res(o)};im.onerror=()=>{toast('לא ניתן לקרוא את התמונה');res(null)};im.src=dataUrl})}
function readFile(f){if(isPdf(f)){openPdf(f);return}const r=new FileReader();if(f.type.startsWith('image/')){r.onload=()=>addImage(r.result);r.readAsDataURL(f)}else{r.onload=()=>{try{loadProject(JSON.parse(r.result));toast('הפרויקט נפתח')}catch(e){toast('הקובץ אינו פרויקט SnapDraft')}};r.readAsText(f)}}
window.SnapDraft={addImage,getProject:project,loadProject,exportDxf:()=>exportDxf(),exportSvg:()=>exportSvg()?.s,buildPdf:()=>buildPdf()};

/* ---------- inline text input ---------- */

