const I18N=PREF.lang==='en',KEN=Object.keys(L_EN).sort((a,b)=>b.length-a.length),HEB=/[\u0590-\u05FF]/;
const tr=s=>{if(!I18N||!s||!HEB.test(s))return s;for(const k of KEN)if(s.includes(k)){s=s.split(k).join(L_EN[k]);if(!HEB.test(s))break}return s};
const skipTr=n=>{const e=n.nodeType===1?n:n.parentElement;return !e||!!e.closest('svg,textarea,[data-nt],.nm,#ti,input')};
function trTree(root){if(!I18N||!root)return;if(root.nodeType===3){if(!skipTr(root)){const v=tr(root.nodeValue);if(v!==root.nodeValue)root.nodeValue=v}return}if(root.nodeType!==1)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const ts=[];while(n=w.nextNode())ts.push(n);for(const t of ts)if(HEB.test(t.nodeValue)&&!skipTr(t)){const v=tr(t.nodeValue);if(v!==t.nodeValue)t.nodeValue=v}
 for(const e of[root,...root.querySelectorAll('[title],[placeholder],[aria-label]')])for(const a of['title','placeholder','aria-label']){const v=e.getAttribute&&e.getAttribute(a);if(v&&HEB.test(v)&&!e.closest('svg')){const n=tr(v);if(n!==v)e.setAttribute(a,n)}}}
if(I18N){document.documentElement.lang='en';document.documentElement.dir='ltr';trTree(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trTree(m.target);else m.addedNodes.forEach(trTree);if(m.type==='attributes')trTree(m.target)}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label']})}
$('#bLang').textContent=I18N?'עברית':'English';
