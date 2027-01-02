# SnapDraft – code map

The app is one HTML page (vanilla JS + SVG, Hebrew RTL). It is **edited as small files in `src/`** and
**built** into the single files that ship. Read only the file you need; never read the built files.

## Build

```
node tools/build.js            # src/ -> index-source.html (readable single file)
node tools/build.js --preview FILE   # design preview with demo drawings, own storage (never shipped)
node tools/build.js --check    # verify index-source.html matches src/
cd tools && npm install        # once, for the obfuscator and the PDF libraries
node tools/build.js --libs     # pack pdf.js + pdf-lib into pdf-libs.js (only when their version changes)
node tools/build.js --ocr      # pack Tesseract + heb/eng data into ocr-libs.js (only when its version changes)
node tools/build.js --single F # index.html + pdf-libs.js in one file, for sending a preview
node tools/build.js --obf      # also writes index.html (obfuscated, this is what ships) and _headers (site security headers)
```

`src/index.html` is the page skeleton; each `<!--@include path-->` line is replaced by that file.
All JS files are pasted in order into **one** `<script>` block (one shared `{ }` scope: `01-core.js`
opens it, `25-start.js` closes it), so a name defined in one file is visible in the later ones —
no imports. Order matters only for top-level code that runs at load.

Desktop release: run `npm run copy` in `desktop/` (copies the built files to `desktop/app/` and adds the security policy to the page; do not copy by hand) and follow `desktop/README.md`.
Bump `APP_VER` (in `src/js/21-support.js`) + `desktop/package.json` + `desktop/installer/snapdraft.nsi`.

## Where things live (`src/`)

| File | What is in it | Main names |
|---|---|---|
| `css/app.css` | all styles | |
| `html/body.html` | header menus, toolbar, canvas, panels, all dialogs (templates, settings, support, EULA, capture) | element ids `#cv #panel #tplDlg #prefDlg #capDlg #pgPop` |
| `js/01-core.js` | DOM handles, constants, tool list + hints + groups, rebar grades, page sizes, default doc settings, user prefs | `TOOLS HINTS GROUPS GRADES NEED doc PAGES DSET PREF` |
| `js/02-i18n-dict.js` | Hebrew→English phrase dictionary (32 KB, data only) | `L_EN` |
| `js/03-i18n.js` | translation helpers | `I18N tr trTree` |
| `js/04-util.js` | default object props, math/format helpers, toast | `defs nid esc P fmt areaTxt toast byId` |
| `js/05-render.js` | SVG rendering of every object type: lines, dims, levels, rebar symbols/labels, defs | `R rDim rRad rAng rLvl rLab symSvg barLabSvg barLen` |
| `js/06-profiles.js` | steel profile tables (EU/US/UK) and their drawing | `PR STD FAMN profShape rProf profLabel` |
| `js/07-writers.js` | DXF, PDF and ZIP writers | `exportDxf buildPdf zip1` |
| `js/08-geometry.js` | hit testing, bounding boxes, snapping | `geom bbox pick snap` |
| `js/09-view.js` | zoom/pan, grid, page frame, render loop, selection overlay | `applyView fit pageMM pageSvg renderObjs drawOv` |
| `js/10-create.js` | creating objects from clicks, previews, arc-3pt, rebar bars | `make previewObj addPoint finishBar arc3` |
| `js/11-history.js` | undo/redo, steel area As, save/load project | `commit undo redo rbTotal changed save loadProject` |
| `js/12-recents.js` | recents (IndexedDB), file save, SVG/PNG export, copy image | `saveRecent showRecent exportSvg copyImage exportPng` |
| `js/13-images-text.js` | add image, inline text input | `addImage askText` |
| `js/14-pointer.js` | mouse/pen handlers on the canvas | `onDbl` + listeners |
| `js/15-keyboard.js` | shortcuts, clipboard paste, drop | `KEYS pasteObjs dup` |
| `js/16-tools-rail.js` | toolbar buttons | `buildTools setTool` |
| `js/17-panel.js` | properties panel, image crop, page/scale popup | `panel setVal doCrop applyCrop clipShape openPgPop` |
| `js/18-schedule.js` | bar schedule table, bend allowance, steel table, CSV | `bendAllow schedRows sched schedCsv` |
| `js/19-header.js` | header buttons, recents strip | `applyRecent toggleRecent` |
| `js/20-eula.js` | terms of use text (HE+EN) and accept dialog | |
| `js/21-support.js` | **`APP_VER`**, feedback mail | `APP_VER` |
| `js/22-desktop.js` | Electron bridge: capture hotkeys, settings | `openSet` |
| `js/23-templates.js` | beam template, template list and the form with live preview (`chk` = value check, `auto` = dependent defaults) | `TPL beamTpl useTpl tplDlg tplForm` |
| `js/24-settings.js` | general settings: language, units, standards | |
| `css/design.css`, `css/brand.css` | 2026-12 look: ribbon, rail, panel title, status bar; logo/icon as CSS data URLs (kept out of the obfuscated script) | `.brand-logo .brand-icon` |
| `js/27-ribbon.js` | logo header, ribbon tabs (בית/קובץ/עריכה/תצוגה/ייצוא/הגדרות), side tool rail, status bar page label; buttons click the hidden old menu/toolbar ids or call setTool | `RIB RAIL IC ribAct syncTl pgLabel RIB_EN` |
| `js/28-props.js` | properties card layout: shape row, colour, line, rebar strip with As, advanced options | `dressPanel barStrip` |
| `js/30-ui-size.js` | toolbar and icon size chosen by the user | `setUi` |
| `js/31-effects.js` | line shapes (cloud, zigzag, break), line types, end markers, stirrup and cross-tie geometry | `LTS SHP ENDS effPath rOpen mapPts stirP tieP newTie` |
| `js/32-context.js` | right-click menu, point editing, splitting a line, label arrows | `openCtx XA ptMode ptOv splitAt` |
| `js/33-print.js` | print dialog: page, drawing or marked area | `PRN prnPlan printDlg doPrint` |
| `js/34-tpl-more.js` | column and strip-footing templates | `colTpl wallTpl` |
| `js/29-demo.js` | demo drawings, only in the design preview build | `demoPlan` |
| `js/25-start.js` | sample drawing, start-up, `window.SnapDraft` API | `sample` |
| `js/35-pdf.js` | PDF mode: open, page layer, scroll/zoom, scale per page, comments, autosave per file (IndexedDB `snapdraft-pdf`), ribbon tab | `PDF openPdf pdfExit pdfDraw showPsc notesPanel` |
| `js/36-pdf-save.js` | writes the markups into the PDF (vectors, text as picture, real PDF comments) | `buildMarked savePdf` |
| `css/pdf.css` | styles of PDF mode | |
| `js/37-bar-mouse.js` | rebar by mouse: turn handle with angle lock, stretching stirrups, ties and bar sides, cross-tie between two bars | `barHs barOv barDown lockA tieDots tiePick` |
| `js/38-steppers.js` | up/down arrows for panel values, line and marker pickers with pictures | |
| `js/39-levels.js` | level calibration: reference mark `o.dz`, hand-typed value `o.mv` | `syncLvl setZero lvFlds` |
| `js/40-web-capture.js` | web only: choosing a region of a capture, automatic paste of a new clipboard picture | `pickRegion autoPaste clipSeen` |
| `js/41-pdf-tabs.js` | several PDFs or a folder as sheets; the PDF ribbon tab returns to the open sheet | `TABS openPdfs tabGo openFiles dropFiles` |
| `js/42-ocr.js` | text recognition of a marked area (heb+eng, on the computer) | `ocrArea ocrWorker` |
| `js/43-tpl-pile.js` | pile section, pile detail, pile cap and stair templates | `pileSec pileDet pileCap stairTpl` |
| `css/v10.css` | styles of files 37-43 | |
| `js/44-pdf-heavy.js` | very heavy PDF pages (hundreds of thousands of lines): draws only what is in view, smaller page pictures on screen only | `cullMap cullOps pdfRender pdfMeasure` |
| `js/45-web-scroll.js` | web only: scrolling capture by hand (shared window, frames joined in a worker; the worker source is a string on purpose) | `scrollDlg webScroll wsEnd WSJ` |
| `js/50-live.js`, `css/live.css` | shared live session on a PDF: sign-in, request for access, invites, sending own changes, receiving others' | `LV lvFlush lvRow lvSame lvOpen lvLeave lvDlg lvGive` |
| `js/51-people.js` | "people" ribbon tab, only for the admin: requests, invitations, who may enter which session | `PP ppTab ppDraw PPA` |
| `css/v11.css` | 0.11.0: fill colours, sketch-PDF switch, scrolling capture, icon fills | |
| `js/46-text-format.js` | text format (bold, italic, underline, font), steel symbols, framed note with arrow, text bar, eyedropper | `FFS rich tLines rCall callBox askText eyePick` |
| `js/47-rebar-more.js` | mesh and wall ties, torsion stirrup, free-shape stirrup, editing a label or a schedule row | `isMesh meshRows labText labEdit torP toFree` |
| `js/48-shortcuts.js` | multi-select, group, lock, order, nudge, shortcuts list | `grpIds groupSel lockSel stepZ nudge KLIST keysDlg` |
| `css/v12.css` | styles of files 46-48 and a tiny embedded font for the steel symbols in text fields | |
| `js/52-line-more.js` | 0.14.0: rounded rectangle, regular polygon, more line ends with a size each, leader line, caption on a line, opacity, blend mode. Object fields: `rr` corner radius, `hs1 hs2` end sizes, `ll le lo` leader length / extension / offset, `cp ci` caption / inside the line, `op bm` | `rrPath regPoly endMore ldPts capG capSvg lineFlds opFlds setLn BMS` |
| `js/53-pdf-light.js` | light view of a heavy PDF: a page is drawn once as a picture (small one + tiles). `PDF.lite`, screen only | `ltDraw ltTiles pdfLite` |
| `js/54-fit.js` | small windows: `ribFit` adds classes f1-f4 to `#ribBody` and f1-f2 to `#rail` until no tool is cut off | `ribFit FITS` |
| `js/55-steel-more.js` | bolts (M12-M48: section, view on head, view on nut) and weld symbols (ISO 2553 system A): drawing, picking, panel, cleaning of files | `BOLT boltG rBolt boltGeom weldSym weldG rWeld weldGeom newBolt newWeld cleanSteel steelTop steelFlds setSteel` |
| `js/56-steel-joint.js` | cutting parts off a steel profile (copes, rectangle), beam-to-beam joint dialog, stiffeners; all opened by right-click | `profCut copeAt cutStart cutDone cutFlds jnOpen jnObjs jnChk jnPut stiffAdd` |
| `js/57-tpl-steel.js` | steel chapter of the ready-made drawings (`g:'steel'` in `TPL`; no `g` = concrete): beam-to-beam joint, built from the values of 56; column base (plate, anchors, grout, ribs) | `tjTpl tjVals tjAuto cbTpl cbObjs cbVals cbChk cbA spList spOf` |
| `css/v14.css` | styles of files 52-54 and the text frame | |

Object flags added in 0.11.0: `fc` fill colour (shapes, areas, text background), `nt` no label on a bar, `ns` not counted in the bar schedule. A recent drawing keeps its place in field `o` (`ordOf`).

Added in 0.14.3. Steel member in side view: `needOf(t)` says how many clicks a tool takes, `defs.pL` = fixed length, `sideE`/`sideG` (06) turn centre + length + angle into two ends and back. Bolt `t:'bolt'`: `bv` side/head/nut, side view has `p=[plate face at the head, plate face at the nut]` (grip = distance), `bM` size, `bL` 0 = automatic length, `bW` washers, `bN` lock nut, `lab` = label on. `bE` = washer behind a head/nut view; side view draws 3 real thread turns (`turns`, `thr`) next to the nut. Weld `t:'weld'`: `p=[arrow tip, corner of the reference line]`, `wt` type, `wa`+`wv` size, `wd` arrow/other/both, `wl wn we` length, `wo` all round, `wf` site, `wc` face, `wT` tail. Both go to the STEEL layer. Bolts are not offered on a PDF, weld symbols are.

Added in 0.14.4. Cuts on a profile: `cu=[{a,b,x,y,w,d,r}]`, `a`/`b` = -1/1 tied to an end/edge, 0 free (x,y used), `w` length, `d` depth, `r` corner radius; `profShape` is wrapped to draw them. Tool `pcut` = two corners of a rectangle. Joint: the main section holds `jn={r,l}` (values of each side), the drawn parts carry `jp:'r'|'l'` and share its `gid`; updating a joint removes its parts and draws them again. A dimension with `um` always shows mm. Weight and bar tables ignore cuts. Side view of a profile open on one side (`canBack`): `hd` = seen from the back, inner lines dashed.

Added in 0.12.0. Text: `b i u ff`. Framed note: `t:'call'`, `p=[target, frame centre]`, `fs` rect/round/cloud. Bars: mesh `pre:'#'` with `s` / `s2` spacing along / across, `mB mH` size in cm, `mL` layers, `mt` wall ties with length `Lc` (old label, `t:rl`) or, since 0.14.2, a drawn tie (`t:bar`, `tiL`, tool `wtie`, reached by the "for a wall" box; `TIEFAM` = tools behind the one stirrup button); `sx` added words, `tx` free label, `tor` torsion stirrup, `fr` free-shape stirrup. Any object: `gid` group, `lock`. Every new field must be cleaned in `cleanObj` (11-history.js).
Steel symbols are private characters: U+E500 (500W), U+E400 (400W), U+E240 (240), U+E0ED (mesh). They are drawn as lines on the sheet and in exports; never write them out as plain text.

`_headers` allows only the inline script of the build it was made with: always deploy it together with the same `index.html`, or the site will not start.

PDF mode needs `pdf-libs.js` next to `index.html` (deploy both). It is loaded when the first PDF is opened.
Text recognition needs `ocr-libs.js` (6.7 MB) next to `index.html` too; it is loaded on the first use.

Model: world units are real millimetres; `doc.set.N` is the scale; objects are `{t, p:[[x,y]..], ...}`;
images in `doc.assets`.

Scrolling capture (desktop, since 0.14.0): `desktop/grab.html` is a hidden window with one live video of the chosen screen; frames are joined in `grab-worker.js`, which `copy-app.js` makes from `WSJ` in `js/45-web-scroll.js`. `stitch.js` is only the fallback when the video does not start. With several screens `pickScreen()` in `main.js` asks which one first (setting `askScreen`).

Desktop wrapper (Electron): `desktop/main.js` (tray, hotkeys, clipboard watch), `capture.html`,
`stitch.js` (scrolling capture), `installer/` (NSIS).

## Live sessions (server)

Supabase project `snapdraft`. `supabase/migrations/` = tables and access rules (RLS), `supabase/functions/join/` = turns an
invite code into an account and takes requests for access (deployed without JWT check, the one-time code is the permission).
Access is decided only on the server: no invite, no profile, no data. Members change only their own markups, the admin all.
`live-libs.js` must be deployed next to `index.html`; it is loaded when the session window is opened, or when somebody signed in before.
The build adds the server's address (LV_URL in 50-live.js) to `connect-src` in `_headers`.
Access rules test, on a local server only: `supabase/tests/access.mjs` (run it after every change of the SQL).
Text from the server is cleaned in `lvClean`; a new object type or a new free-text field must be added there.

## Adding a new file

Create it in `src/js/`, add an `<!--@include js/NN-name.js-->` line in `src/index.html` at the right
place, run the build, and add a row above.
