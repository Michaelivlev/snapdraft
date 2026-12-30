<div dir="rtl">

# SnapDraft – איך ממשיכים עם Claude Code

בתיקייה הזו:

| קובץ | מה יש בו |
|---|---|
| [PROJECT.md](PROJECT.md) | סיכום הפרויקט: מה נבנה, החלטות, כללים, בנייה ושחרור גרסה |
| [TASKS.md](TASKS.md) | מה עוד פתוח, ומה מחכה להחלטה |

הקוד עצמו נמצא בתיקייה הראשית של המאגר, לא כאן. Claude Code קורא לבד את `CLAUDE.md` שבתיקייה הראשית, והוא מפנה לקבצים האלה.

## דרך א: בדפדפן, בלי התקנה

1. נכנסים ל-<https://claude.ai/code>.
2. בוחרים את המאגר `Michaelivlev/snapdraft`.
3. אם התיקייה `CLAUDE CODE` עוד לא נמצאת ב-`main`, בוחרים את הענף `claude/project-thread-vx0p9v`.

## דרך ב: במחשב Windows

1. מתקינים את [Git for Windows](https://git-scm.com/downloads/win) ואת [Node.js](https://nodejs.org) בגרסה 22 ומעלה.
2. פותחים PowerShell ומתקינים את Claude Code:

</div>

```powershell
irm https://claude.ai/install.ps1 | iex
```

<div dir="rtl">

3. פותחים חלון PowerShell חדש, מורידים את הפרויקט ומפעילים:

</div>

```powershell
git clone https://github.com/Michaelivlev/snapdraft.git
cd snapdraft
git checkout claude/project-thread-vx0p9v   # only until this branch is merged into main
claude
```

<div dir="rtl">

כדאי להוריד לתיקייה רגילה, למשל `C:\dev`, ולא לתוך OneDrive או Google Drive. סנכרון של תיקיית git עלול לקלקל אותה.

## הודעה ראשונה מוכנה להדבקה

</div>

```text
קרא את CLAUDE CODE/PROJECT.md, את CLAUDE CODE/TASKS.md ואת ARCHITECTURE.md.
כתוב לי בעברית, בקצרה, מה מצב הפרויקט ומה המשימות הפתוחות.
אל תשנה שום קובץ לפני שאני בוחר משימה ואומר "קדימה".
```

<div dir="rtl">

## חשוב

- אם עובדים גם כאן וגם בפרויקט ב-Claude, תמיד מתחילים ב-`git pull` ומסיימים ב-`git push`. אחרת נוצרות שתי גרסאות שונות.
- בסוף כל עבודה לבקש: "עדכן את PROJECT.md ואת TASKS.md".
- המאגר ציבורי. לא שמים בו סיסמאות, מפתחות, פרטים אישיים או חומר של לקוחות.

</div>
