// Copies the built app into desktop/app and adds a Content-Security-Policy to the page:
// only the app's own script (by its hash) may run, and nothing may be loaded from the network.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const from = path.join(__dirname, '..'), to = path.join(__dirname, 'app');
fs.mkdirSync(to, { recursive: true });
for (const f of ['pdf-libs.js', 'ocr-libs.js', 'live-libs.js']) fs.copyFileSync(path.join(from, f), path.join(to, f));
const html = fs.readFileSync(path.join(from, 'index.html'), 'utf8'), m = /<script>([\s\S]*?)<\/script>/.exec(html), at = '<meta charset="utf-8">';
if (!m || html.split(at).length !== 2) throw new Error('index.html changed: cannot add the security policy');
const sha = crypto.createHash('sha256').update(m[1], 'utf8').digest('base64');
const csp = ["default-src 'none'", `script-src 'self' blob: 'wasm-unsafe-eval' 'sha256-${sha}'`, 'worker-src blob:', "style-src 'unsafe-inline'", "img-src data: blob:", 'font-src data: blob:', 'connect-src data: blob:', "frame-src 'self'", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
fs.writeFileSync(path.join(to, 'index.html'), html.replace(at, () => at + `\n<meta http-equiv="Content-Security-Policy" content="${csp}">`));
// the scrolling capture joins the frames with the same worker as the website
const wsj = /const WSJ=`([\s\S]*?)`;/.exec(fs.readFileSync(path.join(from, 'src', 'js', '45-web-scroll.js'), 'utf8'));
if (!wsj || /[\\$]\{|\\/.test(wsj[1])) throw new Error('45-web-scroll.js changed: cannot take the worker');
fs.writeFileSync(path.join(__dirname, 'grab-worker.js'), '// made by copy-app.js from src/js/45-web-scroll.js, do not edit here\n' + wsj[1].trim() + '\n');
console.log('app/ ready, with security policy');
