# snapdraft
Screenshot and quick-sketch tool for structural engineers: capture the screen, draw sketches on top, and add rebar and steel profiles.


![SnapDraft screenshot](1796893431642_image.png)

## Download / הורדה
The Windows installer is on the [Releases](../../releases) page (zip file).
קובץ ההתקנה ל-Windows נמצא בדף [Releases](../../releases) (קובץ zip).

Use it in the browser: https://snapdraft-app.netlify.app
שימוש בדפדפן, בלי התקנה: https://snapdraft-app.netlify.app

## What's in this repository / מה יש כאן
- `index.html` – the app itself (single file, runs in any browser). האפליקציה עצמה.
- `pdf-libs.js` – the PDF libraries (pdf.js, pdf-lib), needed next to `index.html`. ספריות ה-PDF.
- `src/` – the app's source, split into small files (see `ARCHITECTURE.md`). קוד המקור מחולק לקבצים קטנים.
- `index-source.html` – readable single-file build of `src/`. גרסה קריאה בקובץ אחד.
- `tools/build.js` – builds the single files from `src/`. סקריפט הבנייה.
- `desktop/` – Windows desktop wrapper (Electron): tray, capture hotkeys, scrolling capture, NSIS installer. גרסת הדסקטופ ל-Windows.
- `preview/` – preview images and template sketches. תמונות תצוגה ושרטוטי תבניות.

## Build (Windows desktop)
See `desktop/README.md`.
