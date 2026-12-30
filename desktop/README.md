# SnapDraft – גרסת Windows (שלבים 3–4)

האפליקציה עוטפת את `../index.html` , `../pdf-libs.js` ו-`../ocr-libs.js` (אותו קוד של גרסת הדפדפן) ב-Electron, ומוסיפה צילום מסך, מגש מערכת והפעלה עם Windows.

## התקנה
מריצים את `release/SnapDraft-Setup-0.12.0.exe`. המתקין מתקין ל-Program Files, יוצר קיצורי דרך בתפריט התחל ובשולחן העבודה, ומוסיף הסרה ב"אפליקציות מותקנות". "הפעלה עם Windows" היא אפשרות לבחירה.

## הרצה מהירה (בלי התקנה)
מחלצים את `release/SnapDraft-0.12.0-win.zip` לתיקייה, למשל `C:\SnapDraft`, ומריצים את `SnapDraft.exe`.
Windows SmartScreen עלול להזהיר כי הקובץ לא חתום דיגיטלית: "מידע נוסף" ואז "הפעל בכל זאת".

## מקשים (ניתן לשנות בתוכנה: צילום ▾ ← הגדרות צילום)
- Ctrl+Alt+A – צילום אזור
- Ctrl+Alt+W – בחירת חלון
- Ctrl+Alt+F – מסך מלא
- Ctrl+Alt+S – צילום גלילה: מסמנים אזור, גוללים (או "גלילה אוטומטית"), "סיום", תצוגה מקדימה ואז הדבקה
- תמונה שהועתקה (למשל Win+Shift+S) נכנסת אוטומטית רק כש-SnapDraft פתוחה על המסך. בהגדרות אפשר "תמיד" או "אף פעם".
- בהגדרות: X סוגר את התוכנה לגמרי או מסתיר למגש (ברירת מחדל: מגש).

אם בוחרים PrintScreen כקיצור, ב-Windows 11: הגדרות ← נגישות ← מקלדת ← לכבות את "השתמש במקש Print Screen כדי לפתוח את כלי החיתוך", כדי ש-PrintScreen יגיע ל-SnapDraft.

## בניית קובץ התקנה (Setup.exe) במחשב Windows
דרוש Node.js 22 ומעלה.
```
cd desktop
npm install
npm run dist        # dist\SnapDraft-Setup-0.12.0.exe
npm start           # הרצה לפיתוח
```

## בדיקת אלגוריתם התפירה
```
node test/stitch-test.js
```

## בניית המתקין בלי Windows (כך נבנה בענן)
1. `npm run copy`, ואז `npx electron-builder --win dir --x64` (עם `signAndEditExecutable: false`).
2. `node installer/edit.js dist/win-unpacked/SnapDraft.exe build/icon.ico 0.12.0` (דורש `npm i resedit`) – אייקון ופרטי גרסה.
3. מעתיקים את `dist/win-unpacked` ל-`installer/app` ומריצים `makensis installer/snapdraft.nsi`.
