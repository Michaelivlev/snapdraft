# snapdraft
Screenshot and quick-sketch tool for structural engineers: capture the screen, draw sketches on top, and add rebar and steel profiles.


![SnapDraft screenshot](1796893431642_image.png)

## Download / הורדה
The Windows installer is on the [Releases](../../releases) page (zip file).
קובץ ההתקנה ל-Windows נמצא בדף [Releases](../../releases) (קובץ zip).

## What's in this repository / מה יש כאן
- `index.html` – the app itself (single file, runs in any browser). האפליקציה עצמה.
- `src/` – the app's source, split into small files (see `ARCHITECTURE.md`). קוד המקור מחולק לקבצים קטנים.
- `index-source.html` – readable single-file build of `src/`. גרסה קריאה בקובץ אחד.
- `tools/build.js` – builds the single files from `src/`. סקריפט הבנייה.
- `desktop/` – Windows desktop wrapper (Electron): tray, capture hotkeys, scrolling capture, NSIS installer. גרסת הדסקטופ ל-Windows.
- `preview/` – preview images and template sketches. תמונות תצוגה ושרטוטי תבניות.

## Build (Windows desktop)
See `desktop/README.md`.
