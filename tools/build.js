#!/usr/bin/env node
/* SnapDraft build: src/ modules -> one file.
   node tools/build.js           assemble src/index.html -> index-source.html (readable, one file)
   node tools/build.js --check   only verify that index-source.html matches src/ (exit 1 if not)
   node tools/build.js --obf     also write the shipped, obfuscated index.html (needs: cd tools && npm install)
   node tools/build.js --preview FILE   design preview with demo drawings and separate storage (not shipped)
   node tools/build.js --libs    pack pdf.js + pdf-lib into pdf-libs.js (needed next to index.html for PDF mode)
                                 and supabase-js into live-libs.js (live sessions)
   node tools/build.js --ocr     pack Tesseract + heb/eng data into ocr-libs.js (needed next to index.html for text recognition)
   node tools/build.js --single FILE   index.html with pdf-libs.js and live-libs.js inside it, one file to send for review
   Each "<!--@include path-->" line in src/index.html is replaced by that file (path relative to src/). */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),SRC=path.join(ROOT,'src');
const args=process.argv.slice(2);

function assemble(preview){
  const tpl=fs.readFileSync(path.join(SRC,'index.html'),'utf8').split('\n');
  return tpl.map(line=>{
    const pv=/^<!--@preview (.+?)-->$/.exec(line);
    if(pv&&!preview)return null;
    const m=pv||/^<!--@include (.+?)-->$/.exec(line);
    if(!m)return line;
    const f=path.join(SRC,m[1]);
    if(!fs.existsSync(f))throw new Error('missing include: '+m[1]);
    return fs.readFileSync(f,'utf8').replace(/\n$/,'');
  }).filter(l=>l!==null).join('\n');
}

/* design preview: adds the "<!--@preview path-->" files (demo drawings) and keeps its own storage,
   so opening it never shows or changes the drawings of the real app */
const pi=args.indexOf('--preview');
if(pi>=0){
  const f=args[pi+1];
  if(!f)throw new Error('--preview needs an output file');
  const html=assemble(true).replace(/'snapdraft\.v1'/g,"'snapdraft.pv2'").replace(/'sd\.(\w+)'/g,"'sd.pv2.$1'").replace('if(acc!==EULA_VER){','if(false){').replace("indexedDB.open('snapdraft',1)","indexedDB.open('snapdraft-pv2',1)");
  fs.writeFileSync(f,html);
  console.log('wrote preview '+f+' ('+html.length+' chars)');
  process.exit(0);
}

/* PDF mode libraries: gzip + base64, unpacked in the browser only when a PDF is opened (js/35-pdf.js) */
if(args.includes('--libs')){
  const nm=p=>path.join(__dirname,'node_modules',p),z=p=>require('zlib').gzipSync(fs.readFileSync(nm(p)),{level:9}).toString('base64');
  const v=p=>JSON.parse(fs.readFileSync(nm(p+'/package.json'))).version;
  const js='/* pdf.js '+v('pdfjs-dist')+' (Mozilla, Apache-2.0) and pdf-lib '+v('pdf-lib')+' (Andrew Dillon, MIT), packed by tools/build.js --libs */\nwindow.SDPDFLIB='+JSON.stringify({pdf:z('pdfjs-dist/legacy/build/pdf.min.mjs'),worker:z('pdfjs-dist/legacy/build/pdf.worker.min.mjs'),lib:z('pdf-lib/dist/pdf-lib.min.js')})+';\n';
  fs.writeFileSync(path.join(ROOT,'pdf-libs.js'),js);
  console.log('wrote pdf-libs.js ('+js.length+' chars)');
  const lv='/* supabase-js '+v('@supabase/supabase-js')+' (Supabase, MIT), packed by tools/build.js --libs */\nwindow.SDLIVELIB="'+z('@supabase/supabase-js/dist/umd/supabase.js')+'";\n';
  fs.writeFileSync(path.join(ROOT,'live-libs.js'),lv);
  console.log('wrote live-libs.js ('+lv.length+' chars)');
  process.exit(0);
}
/* text recognition: Tesseract + Hebrew and English data, loaded only on the first use (js/42-ocr.js) */
if(args.includes('--ocr')){
  const nm=p=>path.join(__dirname,'node_modules',p),z=p=>require('zlib').gzipSync(fs.readFileSync(nm(p)),{level:9}).toString('base64'),b=p=>fs.readFileSync(nm(p)).toString('base64');
  const v=p=>JSON.parse(fs.readFileSync(nm(p+'/package.json'))).version;
  /* tesseract.js 7.0.0: when languages are given as {code,data}, the engine is started with the data instead of the code */
  const bad='"string"==typeof t?t:t.data})).join("+")',src=fs.readFileSync(nm('tesseract.js/dist/worker.min.js'),'utf8');
  if(src.split(bad).length!==2)throw new Error('tesseract.js worker changed: check the language code fix in tools/build.js');
  const worker=src.replace(bad,bad.replace('t.data','t.code')),pack=x=>require('zlib').gzipSync(x,{level:9}).toString('base64');
  const js='/* tesseract.js '+v('tesseract.js')+', tesseract.js-core '+v('tesseract.js-core')+' and Tesseract language data heb, eng (Apache-2.0), packed by tools/build.js --ocr */\nwindow.SDOCR='+JSON.stringify({main:z('tesseract.js/dist/tesseract.min.js'),worker:pack(worker),core:z('tesseract.js-core/tesseract-core-simd-lstm.wasm.js'),heb:b('@tesseract.js-data/heb/4.0.0_best_int/heb.traineddata.gz'),eng:b('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz')})+';\n';
  fs.writeFileSync(path.join(ROOT,'ocr-libs.js'),js);
  console.log('wrote ocr-libs.js ('+js.length+' chars)');
  process.exit(0);
}
const si=args.indexOf('--single');
if(si>=0){
  const f=args[si+1];
  if(!f)throw new Error('--single needs an output file');
  const lib=fs.readFileSync(path.join(ROOT,'pdf-libs.js'),'utf8').replace(/^[\s\S]*?window\.SDPDFLIB=/,'').replace(/;\s*$/,'');
  const live=/SDLIVELIB="([^"]+)"/.exec(fs.readFileSync(path.join(ROOT,'live-libs.js'),'utf8'))[1];
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace('</head>',()=>'<script type="application/json" id="pdfLibs">'+lib+'</script>\n<script type="text/plain" id="liveLibs">'+live+'</script>\n</head>');
  fs.writeFileSync(f,html);
  console.log('wrote '+f+' ('+html.length+' chars)');
  process.exit(0);
}

const out=assemble(),srcFile=path.join(ROOT,'index-source.html');
if(args.includes('--check')){
  const cur=fs.existsSync(srcFile)?fs.readFileSync(srcFile,'utf8'):'';
  if(cur===out){console.log('OK: index-source.html matches src/');process.exit(0)}
  console.error('DIFFERENT: index-source.html does not match src/ (run node tools/build.js)');process.exit(1);
}
fs.writeFileSync(srcFile,out);
const ver=(/APP_VER='([^']+)'/.exec(out)||[])[1];
console.log('wrote index-source.html ('+out.length+' chars, APP_VER '+ver+')');

if(args.includes('--obf')){
  const JO=require(path.join(__dirname,'node_modules','javascript-obfuscator'));
  const re=/<script>([\s\S]*?)<\/script>/;
  const m=re.exec(out);if(!m)throw new Error('no <script> block');
  const code=JO.obfuscate('(()=>{'+m[1]+'})();',{
    compact:true,renameGlobals:true,stringArray:true,stringArrayEncoding:['base64'],
    splitStrings:true,splitStringsChunkLength:10,numbersToExpressions:true,
    controlFlowFlattening:false,deadCodeInjection:false,selfDefending:false,
    unicodeEscapeSequence:false,target:'browser'
  }).getObfuscatedCode();
  const html=out.replace(re,()=>'<script>'+code+'</script>');
  fs.writeFileSync(path.join(ROOT,'index.html'),html);
  console.log('wrote index.html (obfuscated, '+html.length+' chars)');
  /* security headers of the web site. The only inline script that may run is this exact build, by its hash,
     so _headers must always be deployed together with the index.html it was built with */
  const sha=require('crypto').createHash('sha256').update(code,'utf8').digest('base64');
  const LIVE=/LV_URL='https:\/\/([a-z0-9.-]+)'/.exec(out)[1]; // the server of the live sessions
  const csp=["default-src 'none'","script-src 'self' blob: 'wasm-unsafe-eval' 'sha256-"+sha+"'","worker-src blob:","style-src 'unsafe-inline'","img-src 'self' data: blob:","font-src data: blob:","connect-src 'self' data: blob: https://"+LIVE+" wss://"+LIVE,"frame-src 'self'","base-uri 'none'","form-action 'none'","object-src 'none'","frame-ancestors 'none'"].join('; ');
  fs.writeFileSync(path.join(ROOT,'_headers'),['/*','  Content-Security-Policy: '+csp,'  X-Frame-Options: DENY','  X-Content-Type-Options: nosniff','  Referrer-Policy: no-referrer','  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',''].join('\n'));
  console.log('wrote _headers (site security headers for this build)');
}
