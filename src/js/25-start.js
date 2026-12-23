/* ---------- sample & start ---------- */
function sample(){const c='#1b1f24',r='#b3261e',id=nid;return{set:{...DSET},objs:[
 {id:id(),t:'rect',p:[[0,0],[300,500]],col:c,w:.5,lt:'solid',fill:'none'},
 {id:id(),t:'bar',p:[[65,65],[30,30],[270,30],[270,470],[30,470],[30,30]],col:r,d:8,n:35,s:15,mk:'1',lab:[430,250]},
 ...[46,115,185,254].map(x=>({id:id(),t:'dot',p:[[x,454]],d:16,col:c})),
 ...[44,256].map(x=>({id:id(),t:'dot',p:[[x,44]],d:12,col:c})),
 {id:id(),t:'rl',p:[[185,454]],lab:[430,600],d:16,n:4,s:0,mk:'2',Lc:560,col:r},
 {id:id(),t:'rl',p:[[256,44]],lab:[430,-90],d:12,n:2,s:0,mk:'3',Lc:560,col:r},
 {id:id(),t:'dim',p:[[0,500],[300,500],[150,640]],col:c,th:2.5},
 {id:id(),t:'dim',p:[[0,0],[0,500],[-110,250]],col:c,th:2.5},
 {id:id(),t:'lvl',p:[[60,0]],v:'+3.20',col:c,th:2.5},
 {id:id(),t:'text',p:[[150,-170]],s:tr('חתך א-א · קורה 30/50'),th:5,col:c},
 {id:id(),t:'text',p:[[150,760]],s:tr('בטון ב-30, כיסוי 3 ס"מ (דוגמה)'),th:3,col:'#555555'}],assets:{}}}
buildTools();
let start=null;try{start=JSON.parse(localStorage.getItem('snapdraft.v1')||'null')}catch(e){}
try{loadProject(start&&start.objs?start:sample())}catch(e){loadProject(sample())}
setTool('select');requestAnimationFrame(fit);
}
