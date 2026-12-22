# iskepr.github.io

الموقع الشخصي لمحمد سيد — نسخة static HTML خفيفة، بتتنشر على GitHub Pages من برانش `host`.

## إزاي بيشتغل

- كل صفحة HTML جاهزة ومكتوبة مسبقًا (مفيش framework، مفيش build في المتصفح).
- بيانات كل مشروع (الاسم، الوصف، الأدوات، الروابط، التاريخ) في ملف واحد: `data/projects.json`.
- **صور المشروع (الأيقونة والاسكرين شوتس) بتتجاب لايف من ريبو المشروع نفسه**، مش من الموقع.
  يعني لو غيّرت الأيقونة في ريبو المشروع، بتتغير على الموقع من غير ما تعمل build أو تلمس كود الموقع.

### مكان الصور جوه ريبو المشروع

```
<repo>/.skepr_res/icon.webp
<repo>/.skepr_res/screenshots/1.webp
<repo>/.skepr_res/screenshots/2.webp
...
```

- الأيقونة: `.skepr_res/icon.webp` (أو `.png` / `.jpg`).
- الاسكرين شوتس: `.skepr_res/screenshots/1.webp` ورقّم تصاعدي، ويقف عند أول رقم ناقص (بيسمح برقم ناقص واحد).
- الموقع بيقرا الملفات دي مباشرة من الريبو عبر jsDelivr CDN، ولو وقع بيرجع لـ `raw.githubusercontent.com`، ولو الاتنين مش موجودين بيستخدم النسخة المرفوعة جوه `assets/imgs/`.

### إضافة مشروع جديد

1. ضيف الصور في ريبو المشروع تحت `.skepr_res/`.
2. ضيف المشروع في `data/projects.json` (انسخ أي عنصر موجود وعدّل `slug`, `name`, `repo`, `branch`, `descript`, `kind`, `url`, `tools`, `date`, `fallback`, `shots`).
3. شغّل `node build.mjs` عشان تتولد صفحة المشروع في `Work/<slug>/`.
4. ارفع.

### أوامر

```bash
node build.mjs          # يبني index.html و Work/ وصفحات المشاريع و sitemap
python3 -m http.server  # معاينة محلية على http://localhost:8000
```

المعاينة محتاجة سيرفر مش `file://`، لأن قراءة README المشروع بتستخدم `fetch`.

### ملاحظات

- المشاريع الخاصة (private) زي `Natega` مش بتقرا من الريبو، وبتستخدم الصور المرفوعة جوه `assets/imgs/`.
- `Work/Natega/` مالوش لينك كود، لأن الريبو خاص.
