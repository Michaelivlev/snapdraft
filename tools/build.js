#!/usr/bin/env node
/* SnapDraft build: src/ modules -> one file.
   node tools/build.js           assemble src/index.html -> index-source.html (readable, one file)
   node tools/build.js --check   only verify that index-source.html matches src/ (exit 1 if not)
   node tools/build.js --obf     also write the shipped, obfuscated index.html (needs: cd tools && npm install)
   Each "<!--@include path-->" line in src/index.html is replaced by that file (path relative to src/). */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),SRC=path.join(ROOT,'src');
const args=process.argv.slice(2);

function assemble(){
  const tpl=fs.readFileSync(path.join(SRC,'index.html'),'utf8').split('\n');
  return tpl.map(line=>{
    const m=/^<!--@include (.+?)-->$/.exec(line);
    if(!m)return line;
    const f=path.join(SRC,m[1]);
    if(!fs.existsSync(f))throw new Error('missing include: '+m[1]);
    return fs.readFileSync(f,'utf8').replace(/\n$/,'');
  }).join('\n');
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
}
