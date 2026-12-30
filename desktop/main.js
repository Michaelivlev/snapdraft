// SnapDraft desktop shell: tray, global hotkeys, screen capture, clipboard watch.
const { app, BrowserWindow, Tray, Menu, globalShortcut, desktopCapturer, screen, clipboard, ipcMain, dialog, nativeImage, shell, session } = require('electron');
const path = require('path');
const { pathToFileURL, fileURLToPath } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { Stitcher } = require('./stitch.js');

if (!app.requestSingleInstanceLock()) { app.quit(); return; }

// clipMode: 'open' = take copied images only while the SnapDraft window is open on screen (default),
// 'always' = every copied image anywhere, 'off' = never (Ctrl+V inside the app still works)
const DEF = { hkRegion: 'Ctrl+Alt+A', hkFull: 'Ctrl+Alt+F', hkWindow: 'Ctrl+Alt+W', hkScroll: 'Ctrl+Alt+S', clipMode: 'open', askScreen: true, closeQuits: false, autostart: true, newDoc: true, hkv: 2, lang: 'he' };
const EN = { 'צילום אזור': 'Region capture', 'צילום חלון': 'Window capture', 'צילום מסך מלא': 'Full screen capture', 'צילום גלילה': 'Scrolling capture', 'צילום אזור בעוד 5 שניות': 'Region in 5 seconds', 'פתח את SnapDraft': 'Open SnapDraft', 'הגדרות צילום': 'Capture settings', 'יציאה': 'Quit' };
const T = s => S.lang === 'en' ? EN[s] || s : s;
const OLD_HK = { hkRegion: 'PrintScreen', hkFull: 'Shift+PrintScreen', hkWindow: 'Ctrl+PrintScreen', hkScroll: 'Ctrl+Shift+PrintScreen' };
let S = { ...DEF };
const sFile = () => path.join(app.getPath('userData'), 'settings.json');
let saved = null;
try { saved = JSON.parse(fs.readFileSync(sFile(), 'utf8')); S = { ...DEF, ...saved }; } catch (e) {
  // first run: the installer leaves this marker when the user unticked "start with Windows"
  if (fs.existsSync(path.join(path.dirname(process.execPath), 'no-autostart'))) S.autostart = false;
}
const saveS = () => { try { fs.writeFileSync(sFile(), JSON.stringify(S, null, 2)); } catch (e) {} };
// 0.7.0: new default hotkeys (keys the user never changed move to the new defaults) and clipboard mode
if (saved && saved.hkv !== 2) {
  for (const k of Object.keys(OLD_HK)) if (!S[k] || S[k] === OLD_HK[k]) S[k] = DEF[k];
  S.clipMode = 'open'; delete S.clip; S.hkv = 2; saveS();
}

/* ---------- the window shows only the app itself ---------- */
const APP_FILE = path.join(__dirname, 'app', 'index.html'), APP_URL = pathToFileURL(APP_FILE).href;
const openOut = url => { if (/^(https:\/\/|mailto:)/i.test(url)) shell.openExternal(url); };
const isApp = url => String(url).split(/[?#]/)[0].toLowerCase() === APP_URL.toLowerCase();
// a file of the app itself; any other file, network share or web address is not loaded
const ownFile = url => { try { return (path.normalize(fileURLToPath(url)).toLowerCase() + path.sep).startsWith(path.normalize(__dirname).toLowerCase() + path.sep); } catch (e) { return false; } };
function lockDown() {
  const ses = session.defaultSession;
  ses.webRequest.onBeforeRequest((d, cb) => cb({ cancel: /^(https?|wss?|ftp):/i.test(d.url) || (/^file:/i.test(d.url) && !ownFile(d.url)) }));
  const ok = new Set(['clipboard-sanitized-write']);
  ses.setPermissionRequestHandler((wc, perm, cb, d) => cb(ok.has(perm) || (perm === 'openExternal' && /^(https:\/\/|mailto:)/i.test(d.externalURL || ''))));
  ses.setPermissionCheckHandler((wc, perm) => ok.has(perm));
}
app.on('web-contents-created', (e, wc) => {
  wc.on('will-attach-webview', ev => ev.preventDefault());
  wc.on('will-navigate', (ev, url) => { if (!isApp(url)) { ev.preventDefault(); openOut(url); } });
  wc.on('will-redirect', ev => ev.preventDefault());
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
});
// requests are taken only from the app page in the main window
const fromApp = e => !!(win && !win.isDestroyed() && e.sender === win.webContents && e.senderFrame && e.senderFrame === win.webContents.mainFrame && isApp(e.senderFrame.url));
const handle = (ch, fn) => ipcMain.handle(ch, (e, ...a) => { if (!fromApp(e)) throw new Error('blocked'); return fn(e, ...a); });

let win = null, tray = null, ov = null, busy = false, lastClip = '', failed = [];
const wait = ms => new Promise(r => setTimeout(r, ms));

function createWin(show) {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 800, minHeight: 500, show: false, title: 'SnapDraft',
    icon: path.join(__dirname, 'build', 'icon.png'), autoHideMenuBar: true, backgroundColor: '#e7e4df',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(APP_FILE);
  win.once('ready-to-show', () => { if (show) win.show(); });
  win.on('close', e => {
    if (app.isQuitting) return;
    if (S.closeQuits) { app.isQuitting = true; setImmediate(() => app.quit()); return; }
    e.preventDefault(); win.hide();
  });
  // PDF mode holds the window for a moment to finish saving the markups; then the quit goes on
  win.webContents.on('will-prevent-unload', () => { if (app.isQuitting) setTimeout(() => app.quit(), 600); });
  win.webContents.setWindowOpenHandler(({ url }) => { openOut(url); return { action: 'deny' }; });
}
function showWin() { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function deliver(dataUrl) { showWin(); win.webContents.send('image', dataUrl, { newDoc: S.newDoc }); }

async function grabDisplay(d) {
  const size = { width: Math.round(d.size.width * d.scaleFactor), height: Math.round(d.size.height * d.scaleFactor) };
  const srcs = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: size });
  const s = srcs.find(x => String(x.display_id) === String(d.id)) || srcs[0];
  return s.thumbnail;
}

// several screens: show them all first and let the user choose one (Enter = the screen with the mouse, digits = by number)
async function pickScreen() {
  const all = screen.getAllDisplays(), cur = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  if (all.length < 2 || !S.askScreen) return cur;
  const srcs = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 900, height: 600 } }), main = screen.getPrimaryDisplay().id;
  const ds = [...all].sort((a, b) => a.bounds.x - b.bounds.x || a.bounds.y - b.bounds.y);
  const list = ds.map((d, i) => {
    const s = srcs.find(x => String(x.display_id) === String(d.id)) || (srcs.length === all.length ? srcs[all.indexOf(d)] : null);
    return { n: i + 1, size: Math.round(d.size.width * d.scaleFactor) + ' × ' + Math.round(d.size.height * d.scaleFactor), main: d.id === main, cur: d.id === cur.id, img: s && !s.thumbnail.isEmpty() ? s.thumbnail.toDataURL() : '' };
  });
  const i = await overlay(cur, { mode: 'screens', list });
  if (!Number.isInteger(i) || !ds[i]) return null;
  await wait(200);
  return ds[i];
}

function overlay(d, data) {
  return new Promise(res => {
    let settled = false;
    const w = new BrowserWindow({
      x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height,
      frame: false, resizable: false, movable: false, skipTaskbar: true, alwaysOnTop: true, show: false,
      backgroundColor: '#000000', enableLargerThanScreen: true, hasShadow: false,
      webPreferences: { preload: path.join(__dirname, 'capture-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    ov = w;
    w.setAlwaysOnTop(true, 'screen-saver');
    w.loadFile(path.join(__dirname, 'capture.html'));
    const finish = r => { if (settled) return; settled = true; ipcMain.removeListener('ov:done', onDone); ov = null; if (!w.isDestroyed()) w.destroy(); res(r); };
    const onDone = (e, r) => { if (e.sender === w.webContents) finish(r); };
    ipcMain.on('ov:done', onDone);
    w.on('closed', () => finish(null));
    w.webContents.once('did-finish-load', () => { w.webContents.send('init', data); w.setBounds(d.bounds); w.show(); w.focus(); });
  });
}

async function capture(mode = 'region', delay = 0) {
  if (mode === 'scroll') return scrollCapture(delay);
  if (busy) return; busy = true;
  const wasShown = win && win.isVisible();
  try {
    if (wasShown) win.hide();
    await wait(250);
    const d = mode === 'window' ? screen.getDisplayNearestPoint(screen.getCursorScreenPoint()) : await pickScreen();
    if (!d) { if (wasShown) showWin(); return; }
    if (delay) await wait(delay * 1000);
    let r = null;
    if (mode === 'window') {
      const srcs = await desktopCapturer.getSources({ types: ['window'], thumbnailSize: { width: 2560, height: 1600 } });
      const list = srcs.filter(s => !s.thumbnail.isEmpty() && s.name !== 'SnapDraft').map(s => ({ name: s.name, img: s.thumbnail.toDataURL() }));
      r = await overlay(d, { mode: 'window', list });
    } else {
      const img = await grabDisplay(d);
      r = mode === 'full' ? img.toDataURL() : await overlay(d, { mode: 'region', img: img.toDataURL() });
    }
    if (r) { lastClip = await clipSig(); deliver(r); } else if (wasShown) showWin();
  } catch (e) {
    dialog.showErrorBox('SnapDraft', 'הצילום נכשל: ' + (e && e.message || e));
    if (wasShown) showWin();
  } finally { busy = false; }
}

/* ---------- scrolling capture ---------- */
let ps = null;
function wheelInit() {
  if (ps || process.platform !== 'win32') return;
  ps = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', '-'], { windowsHide: true });
  ps.on('exit', () => { ps = null; });
  ps.stdin.write("Add-Type -Namespace SD -Name U -MemberDefinition '[DllImport(\"user32.dll\")] public static extern bool SetProcessDPIAware(); [DllImport(\"user32.dll\")] public static extern bool SetCursorPos(int x,int y); [DllImport(\"user32.dll\")] public static extern void mouse_event(uint f,uint x,uint y,int d,UIntPtr e);'\r\n[SD.U]::SetProcessDPIAware() | Out-Null\r\n");
}
function wheel(pt, notches) {
  if (!ps) return false;
  const p = process.platform === 'win32' && screen.dipToScreenPoint ? screen.dipToScreenPoint(pt) : pt;
  ps.stdin.write(`[SD.U]::SetCursorPos(${Math.round(p.x)},${Math.round(p.y)}) | Out-Null; [SD.U]::mouse_event(0x0800,0,0,${-120 * notches},[UIntPtr]::Zero)\r\n`);
  return true;
}
function helperWin(opts, data, onCmd) {
  const w = new BrowserWindow({ frame: false, resizable: false, skipTaskbar: true, alwaysOnTop: true, show: false, ...opts,
    webPreferences: { preload: path.join(__dirname, 'capture-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  w.setAlwaysOnTop(true, 'screen-saver');
  if (data && data.protect) try { w.setContentProtection(true); } catch (e) {}
  w.loadFile(path.join(__dirname, 'capture.html'));
  const h = (e, c) => { if (e.sender === w.webContents) onCmd && onCmd(c); };
  ipcMain.on('ov:done', h);
  w.on('closed', () => ipcMain.removeListener('ov:done', h));
  w.webContents.once('did-finish-load', () => { w.webContents.send('init', data); opts.focusable === false ? w.showInactive() : w.show(); });
  return w;
}
async function grabRect(d, rect) {
  const img = await grabDisplay(d), sz = img.getSize(), k = sz.width / d.bounds.width, bmp = img.toBitmap();
  const x = Math.round(rect.x * k), y = Math.round(rect.y * k), w = Math.round(rect.w * k), h = Math.round(rect.h * k);
  const out = Buffer.alloc(w * h * 4);
  for (let r = 0; r < h; r++) bmp.copy(out, r * w * 4, ((y + r) * sz.width + x) * 4, ((y + r) * sz.width + x + w) * 4);
  return { w, h, buf: out };
}
// one live video of the screen in a hidden window; the frames are joined there in a worker (grab.html).
// Before 0.14.0 every frame was a new full picture of all the screens, joined in the main process: slow, and the buttons got stuck.
async function startGrab(d, rect, onSt) {
  const srcs = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 0, height: 0 } });
  const src = srcs.find(x => String(x.display_id) === String(d.id)) || (srcs.length === 1 ? srcs[0] : null);
  if (!src) return null;
  // its own session: only this window may take a screen, and only the one that was chosen
  const ses = session.fromPartition('grab');
  const w = new BrowserWindow({ show: false, width: 300, height: 200, skipTaskbar: true, webPreferences: { session: ses, preload: path.join(__dirname, 'capture-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false } });
  const mine = wc => !!wc && !w.isDestroyed() && wc === w.webContents, okP = p => p === 'display-capture' || p === 'media';
  ses.webRequest.onBeforeRequest((q, cb) => cb({ cancel: /^(https?|wss?|ftp):/i.test(q.url) || (/^file:/i.test(q.url) && !ownFile(q.url)) }));
  ses.setPermissionRequestHandler((wc, p, cb) => cb(mine(wc) && okP(p)));
  ses.setPermissionCheckHandler((wc, p) => mine(wc) && okP(p));
  ses.setDisplayMediaRequestHandler((q, cb) => cb({ video: src }));
  let first, last;
  const started = new Promise(r => { first = r; }), result = new Promise(r => { last = r; });
  const h = (e, m) => {
    if (w.isDestroyed() || e.sender !== w.webContents || !m) return;
    if (m.t === 'st') { first(true); onSt(m); } else if (m.t === 'res') last(m); else if (m.t === 'err') { first(false); last(null); onSt({ err: true }); }
  };
  ipcMain.on('ov:done', h);
  w.on('closed', () => { ipcMain.removeListener('ov:done', h); first(false); last(null); });
  const g = {
    close: () => { if (!w.isDestroyed()) w.destroy(); },
    end: () => { if (w.isDestroyed()) return null; w.webContents.executeJavaScript('end()').catch(() => last(null)); return Promise.race([result, wait(60000).then(() => null)]); }
  };
  try {
    await w.loadFile(path.join(__dirname, 'grab.html'));
    // "true" counts as a user click, which taking a screen needs
    w.webContents.executeJavaScript(`go(${JSON.stringify({ x: +rect.x, y: +rect.y, w: +rect.w, h: +rect.h, W: d.bounds.width })})`, true).catch(() => first(false));
    if (await Promise.race([started, wait(6000).then(() => false)])) return g;
  } catch (e) {}
  g.close(); return null;
}
async function scrollCapture(delay = 0) {
  if (busy) return; busy = true;
  const wasShown = win && win.isVisible();
  let bar = null, border = null, gr = null;
  try {
    if (wasShown) win.hide();
    await wait(250);
    const d = await pickScreen();
    if (!d) { if (wasShown) showWin(); return; }
    if (delay) await wait(delay * 1000);
    const shot = await grabDisplay(d);
    const rect = await overlay(d, { mode: 'region', pick: true, img: shot.toDataURL(), tip: 'צילום גלילה: סמן את האזור שנגלל · Esc לביטול' });
    if (!rect || rect.w < 20 || rect.h < 20) { if (wasShown) showWin(); return; }
    wheelInit();
    const B = d.bounds, abs = { x: B.x + rect.x, y: B.y + rect.y, w: rect.w, h: rect.h };
    // frame around the region: 4 thin strips placed OUTSIDE the region with a gap, excluded from screen capture
    // (setContentProtection = WDA_EXCLUDEFROMCAPTURE), and dropped if Windows grows one into the region.
    const G = 6, T = 3, inRegion = r => r.x < abs.x + abs.w && r.x + r.width > abs.x && r.y < abs.y + abs.h && r.y + r.height > abs.y;
    border = [[abs.x - G - T, abs.y - G - T, abs.w + 2 * (G + T), T], [abs.x - G - T, abs.y + abs.h + G, abs.w + 2 * (G + T), T], [abs.x - G - T, abs.y - G, T, abs.h + 2 * G], [abs.x + abs.w + G, abs.y - G, T, abs.h + 2 * G]].map(([x, y, w, h]) => {
      const bd = { x: Math.round(x), y: Math.round(y), width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) };
      const b = new BrowserWindow({ ...bd, minWidth: 1, minHeight: 1, frame: false, thickFrame: false, resizable: false, skipTaskbar: true, alwaysOnTop: true, focusable: false, show: false, hasShadow: false, backgroundColor: '#ff5a36' });
      try { b.setContentProtection(true); } catch (e) {}
      b.setIgnoreMouseEvents(true); b.setAlwaysOnTop(true, 'screen-saver'); b.loadURL('data:text/html,<body style="margin:0;background:%23ff5a36">');
      b.once('ready-to-show', () => { if (b.isDestroyed()) return; b.setBounds(bd); if (inRegion(b.getBounds())) { b.destroy(); return; } b.showInactive(); });
      return b;
    });
    const st = { stop: false, cancel: false, auto: false };
    const bw = 470, bh = 58, below = abs.y + abs.h + 10 + bh < B.y + B.height;
    bar = helperWin({ x: Math.round(Math.min(Math.max(abs.x, B.x), B.x + B.width - bw)), y: Math.round(below ? abs.y + abs.h + 10 : Math.max(B.y, abs.y - bh - 10)), width: bw, height: bh },
      { mode: 'bar', canAuto: !!ps, protect: true }, c => { if (c === 'auto') st.auto = !st.auto; else if (c === 'done') st.stop = true; else if (c === 'cancel') { st.stop = true; st.cancel = true; } });
    await wait(600);
    const center = { x: abs.x + abs.w / 2, y: abs.y + abs.h / 2 }, notches = Math.max(1, Math.min(5, Math.round(rect.h / 250)));
    const status = t => { if (bar && !bar.isDestroyed()) bar.webContents.send('status', t); };
    let url, size;
    const now = { h: 0, n: 1, lost: false, full: false, err: false };
    gr = await startGrab(d, rect, m => { if (m.err) { now.err = true; return; } if (m.h > now.h && now.h) now.n++; now.h = Math.max(now.h, m.h || 0); now.lost = !!m.lost; now.full = !!m.full; status({ frames: now.n, height: now.h, auto: st.auto, miss: now.lost }); });
    if (gr) {
      let still = 0, was = now.h;
      status({ frames: 1, height: now.h, auto: st.auto });
      while (!st.stop && !now.full && !now.err) {
        if (st.auto !== st.shown) { st.shown = st.auto; still = 0; status({ frames: now.n, height: now.h, auto: st.auto, miss: now.lost }); }
        if (!st.auto) { await wait(120); continue; }
        wheel(center, notches); await wait(450);
        if (now.h > was || now.lost) still = 0; else if (++still >= 3) st.stop = true;
        was = now.h;
      }
      if (!st.cancel) {
        const res = await gr.end();
        if (!res) throw new Error(T('הצילום נכשל. נסה שוב'));
        url = 'data:image/png;base64,' + Buffer.from(res.b).toString('base64'); size = { width: res.w, height: res.h };
      }
      gr.close(); gr = null;
    } else {
      // the screen video did not start on this computer: the old way, picture by picture
      const first = await grabRect(d, rect), J = new Stitcher(first.w, first.h);
      J.add(first.buf);
      let still = 0;
      status({ frames: 1, height: first.h, auto: st.auto });
      while (!st.stop) {
        if (st.auto) { wheel(center, notches); await wait(500); } else await wait(250);
        if (st.stop) break;
        const f = await grabRect(d, rect), r = J.add(f.buf);
        if (st.auto) { if (r.dy === 0) { if (++still >= 3) { st.stop = true; } } else still = 0; }
        status({ frames: J.frames, height: J.height(), auto: st.auto, miss: r.dy === null });
        if (J.height() >= J.maxH) st.stop = true;
      }
      if (!st.cancel) { size = J.result(); url = nativeImage.createFromBitmap(size.data, { width: size.width, height: size.height }).toDataURL(); }
    }
    for (const w of [bar, ...(border || [])]) if (w && !w.isDestroyed()) w.destroy();
    bar = border = null;
    if (st.cancel) { if (wasShown) showWin(); return; }
    const ok = await new Promise(resolve => {
      const wa = screen.getPrimaryDisplay().workArea;
      const pv = helperWin({ x: wa.x + Math.round(wa.width * .15), y: wa.y + Math.round(wa.height * .05), width: Math.round(wa.width * .7), height: Math.round(wa.height * .9), alwaysOnTop: true }, { mode: 'preview', img: url, w: size.width, h: size.height }, c => { resolve(c === 'paste'); if (!pv.isDestroyed()) pv.destroy(); });
      pv.on('closed', () => resolve(false));
    });
    if (ok) { lastClip = await clipSig(); deliver(url); } else if (wasShown) showWin();
  } catch (e) {
    dialog.showErrorBox('SnapDraft', 'צילום הגלילה נכשל: ' + (e && e.message || e));
    if (wasShown) showWin();
  } finally {
    if (gr) gr.close();
    for (const w of [bar, ...(border || [])]) if (w && !w.isDestroyed()) w.destroy();
    busy = false;
  }
}

function regKeys() {
  globalShortcut.unregisterAll(); failed = [];
  for (const [k, m] of [['hkRegion', 'region'], ['hkFull', 'full'], ['hkWindow', 'window'], ['hkScroll', 'scroll']]) {
    const acc = S[k]; if (!acc) continue;
    try { if (!globalShortcut.register(acc, () => capture(m))) failed.push(acc); } catch (e) { failed.push(acc); }
  }
  return failed;
}

async function clipPng() {
  try {
    if (!(await clipboard.has('image/png'))) return null;
    for (const it of await clipboard.read()) {
      if (it.types.includes('image/png')) return Buffer.from(await (await it.getType('image/png')).arrayBuffer());
    }
  } catch (e) {}
  return null;
}
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
async function clipSig() { const b = await clipPng(); return b ? sha(b) : ''; }
function watchClipboard() {
  let running = false;
  clipSig().then(s => { lastClip = s; });
  setInterval(async () => {
    if (S.clipMode === 'off' || busy || ov || running) return;
    running = true;
    try {
      const b = await clipPng();
      if (!b) { lastClip = ''; return; }
      const sig = sha(b);
      if (sig === lastClip) return;
      lastClip = sig;
      if (win && win.isFocused()) return; // inside the app the user pastes with Ctrl+V
      // default: only while the SnapDraft window is open on screen (e.g. Win+Shift+S while working in it)
      if (S.clipMode !== 'always' && !(win && win.isVisible() && !win.isMinimized())) return;
      deliver('data:image/png;base64,' + b.toString('base64'));
    } finally { running = false; }
  }, 900);
}

function applyAutostart() { try { app.setLoginItemSettings({ openAtLogin: !!S.autostart, args: ['--hidden'], name: 'SnapDraft' }); } catch (e) {} }

function trayMenu() {
  const k = a => a ? '\t' + a : '';
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: T('צילום אזור') + k(S.hkRegion), click: () => capture('region') },
    { label: T('צילום חלון') + k(S.hkWindow), click: () => capture('window') },
    { label: T('צילום מסך מלא') + k(S.hkFull), click: () => capture('full') },
    { label: T('צילום גלילה') + k(S.hkScroll), click: () => capture('scroll') },
    { label: T('צילום אזור בעוד 5 שניות'), click: () => capture('region', 5) },
    { type: 'separator' },
    { label: T('פתח את SnapDraft'), click: showWin },
    { label: T('הגדרות צילום'), click: () => { showWin(); win.webContents.send('open-settings'); } },
    { type: 'separator' },
    { label: T('יציאה'), click: () => { app.isQuitting = true; app.quit(); } }
  ]));
}
function buildTray() {
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'tray.png')));
  tray.setToolTip('SnapDraft');
  trayMenu();
  tray.on('click', showWin);
}

// a capture asked for by the page needs the user to be in the window (the hotkeys and the tray do not go through here)
handle('capture', (e, mode, delay) => { if (!win.isFocused() || !['region', 'window', 'full', 'scroll'].includes(mode)) return; return capture(mode, Math.max(0, Math.min(30, +delay || 0))); });
function eulaInstalled() { try { return fs.readFileSync(path.join(path.dirname(process.execPath), 'eula-accepted'), 'utf8').trim(); } catch (e) { return null; } }
handle('settings:get', () => ({ ...S, failed, version: app.getVersion(), defaults: DEF, eulaInstalled: eulaInstalled() }));
ipcMain.on('quit-app', e => { if (!fromApp(e)) return; app.isQuitting = true; app.quit(); });
handle('settings:set', (e, n) => {
  n = n && typeof n === 'object' ? n : {};
  for (const k of Object.keys(DEF)) if (k in n && typeof n[k] === typeof DEF[k] && String(n[k]).length < 60 && (k !== 'clipMode' || ['open', 'always', 'off'].includes(n[k]))) S[k] = n[k];
  saveS(); applyAutostart();
  const f = regKeys(); if (tray) trayMenu();
  return { ...S, failed: f };
});
handle('copy-image', async (e, dataUrl) => {
  const { ClipboardItem } = require('electron');
  const buf = Buffer.from(String(dataUrl).split(',')[1] || '', 'base64');
  await clipboard.write([new ClipboardItem({ 'image/png': new Blob([buf], { type: 'image/png' }) })]);
  lastClip = await clipSig(); // our own copy must not reopen as a new capture
  return true;
});
handle('save', async (e, name, data) => {
  name = path.basename(String(name));
  const ext = path.extname(name).slice(1) || 'dat';
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), name), filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, typeof data === 'string' ? data : Buffer.from(data));
  return r.filePath;
});

app.on('second-instance', showWin);
app.whenReady().then(() => {
  if (process.platform === 'win32') app.setAppUserModelId('com.snapdraft.app');
  lockDown();
  createWin(!process.argv.includes('--hidden'));
  buildTray(); regKeys(); applyAutostart(); watchClipboard();
});
app.on('will-quit', () => { globalShortcut.unregisterAll(); if (ps) try { ps.kill(); } catch (e) {} });
app.on('window-all-closed', e => { /* stay in tray */ });
