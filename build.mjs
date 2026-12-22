/* Static site generator for iskepr.github.io
   Run:  node build.mjs
   Reads data/projects.json and writes the HTML pages. */
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(new URL(import.meta.url).pathname);
const data = JSON.parse(fs.readFileSync(path.join(root, "data/projects.json"), "utf8"));
const site = data.site;
const projects = data.projects;

const escAttr = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");
const esc = escAttr;

const KIND = { app: "تطبيق", site: "موقع", extension: "إضافة" };

function head({ title, description, canonical, rel, ogImage, jsonld }) {
  const fullTitle = title ? `${title} | ${site.name}` : site.title;
  const img = ogImage || `${site.url}/assets/imgs/ScreenShot.webp`;
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${escAttr(description)}">
<link rel="canonical" href="${site.url}${canonical}">
<meta name="theme-color" content="#171717">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_EG">
<meta property="og:site_name" content="${escAttr(site.name)}">
<meta property="og:title" content="${escAttr(fullTitle)}">
<meta property="og:description" content="${escAttr(description)}">
<meta property="og:url" content="${site.url}${canonical}">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escAttr(fullTitle)}">
<meta name="twitter:description" content="${escAttr(description)}">
<meta name="twitter:image" content="${img}">
<link rel="icon" href="${rel}assets/imgs/me/mecofee.webp">
<link rel="stylesheet" href="${rel}assets/css/site.css">
<script>try{if(sessionStorage.getItem("skepr_visited")==="1")document.documentElement.classList.add("no-loader")}catch(e){}</script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ""}
</head>
<body data-root="${rel}">
<div id="loader"><h1>• السلام عليكم</h1></div>`;
}

function header(rel, active) {
  const cur = (k) => (active === k ? ' aria-current="page"' : "");
  return `
<div class="wrap">
<header class="site-header">
  <a class="brand" href="${rel}index.html">سكِيبر</a>
  <button class="menu-btn" aria-label="القائمة" aria-expanded="false">☰</button>
  <nav>
    <a href="${rel}index.html"${cur("home")}>الرئيسية</a>
    <a href="${rel}Work/index.html"${cur("work")}>أعمالي</a>
    <a href="${rel}index.html#contact"${cur("contact")}>التواصل</a>
  </nav>
</header>
</div>`;
}

function socials(rel) {
  return site.links.map((l) =>
    `<a href="${l.url}" target="_blank" rel="noopener noreferrer" aria-label="${escAttr(l.name)}"><img src="${rel}assets/svg/${l.icon}.svg" alt="${escAttr(l.name)}" width="20" height="20" loading="lazy"></a>`
  ).join("\n      ");
}

function footer(rel) {
  return `
<div class="wrap">
  <footer class="site-footer">
    <h2>تم تطوير الموقع بواسطتي <b>@سكيبر</b></h2>
    <div class="socials">
      ${socials(rel)}
    </div>
  </footer>
</div>
<script src="${rel}assets/js/site.js" defer></script>
</body>
</html>`;
}

function cardData(p) {
  return escAttr(JSON.stringify({
    slug: p.slug, name: p.name, repo: p.repo, branch: p.branch,
    res: p.res, private: !!p.private
  }));
}

function localShots(p) {
  const out = [];
  for (let i = 1; i <= (p.shots || 0); i++) out.push(`${i}.webp`);
  return out;
}

/* ---------------- home ---------------- */
function homePage() {
  const featured = projects.slice(0, 5);
  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: "محمد سيد",
        alternateName: ["Mohamed Sayed", "Skepr", "محمد سكيبر"],
        url: site.url,
        image: `${site.url}/assets/imgs/ScreenShot.webp`,
        jobTitle: "Full-Stack Developer",
        nationality: { "@type": "Country", name: "Egypt" },
        sameAs: site.links.map((l) => l.url)
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        inLanguage: "ar"
      }
    ]
  };

  const slides = featured.map((p) => `
      <a class="slide glass" href="Work/${p.slug}/index.html" data-project='${cardData(p)}'>
        <span class="icon-box"><img data-icon src="assets/imgs/${p.fallback}/icon.webp" alt="${escAttr(p.name)}" width="132" height="132" loading="lazy"></span>
        <span class="info">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.descript)}</p>
          <time>${esc(p.date)}</time>
        </span>
      </a>`).join("");

  return head({
    title: "",
    description: site.description,
    canonical: "/",
    rel: "",
    jsonld
  }) + header("", "home") + `
<main>
  <aside class="social-rail" aria-label="حساباتي">
    ${socials("")}
  </aside>

  <section class="hero">
    <img class="name-art" src="assets/imgs/myname.svg" alt="محمد سيد سكيبر" width="880" height="240">
    <img class="portrait" src="assets/imgs/me.png" alt="محمد سيد" width="520" height="640">
  </section>

  <a class="bottom-pill" href="#contact">
    <span>التواصل</span>
    <span class="bar"><i></i></span>
  </a>

  <section class="about wrap">
    <div>
      <p class="quote reveal">
        السلام عليكم، أنا محمد، مطور ومصمم مواقع باستخدام Next.js وتطبيقات باستخدام Flutter.
        بدأت رحلتي في عالم البرمجة عام ١٤٤٣هـ، لأنها تمكنني من تحويل أفكاري وخيالي إلى شيء حقيقي على أرض الواقع.
      </p>
      <div class="facts reveal">
        <span>مطور ويب وتطبيقات</span>
        <span>Flutter · Next.js</span>
        <span>مصر · متاح عن بعد</span>
        <span>أدوات عربية مفتوحة المصدر</span>
      </div>
    </div>
  </section>

  <section class="section wrap" id="work">
    <div class="section-head reveal">
      <h2>آخر أعمالي</h2>
      <span class="hint">صور المشاريع بتتحدث لوحدها من ريبو كل مشروع</span>
    </div>
    <div class="carousel" aria-label="آخر الأعمال">
      ${slides}
    </div>
    <div class="center" style="margin-top:1rem">
      <a class="btn" href="Work/index.html">كل أعمالي</a>
    </div>
  </section>

  <section class="contact wrap" id="contact">
    <div class="box glass reveal">
      <div>
        <h2>تواصل معي</h2>
        <p>لو عندك فكرة موقع أو تطبيق، أو محتاج مساعدة في مشروع، ابعتلي على تيليجرام أو الإيميل وهرد عليك.</p>
        <div class="actions">
          <a class="btn btn-glow" href="${site.telegram}" target="_blank" rel="noopener noreferrer">تيليجرام</a>
          <a class="btn" href="mailto:${site.email}">${site.email}</a>
          <a class="btn" href="${site.github}" target="_blank" rel="noopener noreferrer">جيت هب</a>
        </div>
      </div>
      <div class="portrait-box">
        <img src="assets/imgs/me/meAzhar.webp" alt="محمد سيد" width="300" height="300" loading="lazy">
      </div>
    </div>
  </section>
</main>
` + footer("");
}

/* ---------------- work index ---------------- */
function workPage() {
  const rel = "../";
  const cards = projects.map((p) => `
      <a class="card reveal" href="${p.slug}/index.html" data-project='${cardData(p)}'>
        <img data-cover src="${rel}assets/imgs/${p.fallback}/1.webp" alt="${escAttr(p.name)}" loading="lazy">
        <span class="shade"></span>
        <span class="body">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.descript)}</p>
          <span class="tags">${p.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</span>
        </span>
      </a>`).join("");

  return head({
    title: "أعمالي",
    description: "مشاريع محمد سيد: تطبيقات Flutter ومواقع Next.js وأدوات عربية مفتوحة المصدر.",
    canonical: "/Work/",
    rel: "../"
  }) + header("../", "work") + `
<main>
  <section class="page-head">
    <div class="wrap">
      <h1>أعمالي</h1>
      <p>اِنقُـــل عَمَلَك لِـــمُستَـوى آخَـــر</p>
    </div>
  </section>

  <section class="section wrap">
    <div class="grid">
      ${cards}
    </div>
  </section>

  <section class="contact wrap" id="contact">
    <div class="box glass reveal">
      <div>
        <h2>لنعمل معاً الآن</h2>
        <p>عندك مشروع في بالك؟ ابعتلي التفاصيل وأنا أرد عليك.</p>
        <div class="actions">
          <a class="btn btn-glow" href="${site.telegram}" target="_blank" rel="noopener noreferrer">تيليجرام</a>
          <a class="btn" href="../index.html#contact">تواصل معي</a>
        </div>
      </div>
      <div class="portrait-box">
        <img src="../assets/imgs/me/mecofee.webp" alt="محمد سيد" width="300" height="300" loading="lazy">
      </div>
    </div>
  </section>
</main>
` + footer("../");
}

/* ---------------- project page ---------------- */
function projectPage(p, index) {
  const rel = "../../";
  const next = projects[(index + 1) % projects.length];
  const shots = localShots(p);
  const cover = p.video
    ? `<video src="${rel}assets/imgs/${p.fallback}/${p.video}" autoplay muted loop playsinline></video>`
    : `<img data-cover src="${rel}assets/imgs/${p.fallback}/1.webp" alt="${escAttr(p.name)}">`;

  const primary = p.download
    ? `<a class="btn btn-glow" data-download href="https://github.com/${p.repo}/releases/latest/download/${p.download}">تحميل التطبيق</a>`
    : `<a class="btn btn-glow" href="${p.url}" target="_blank" rel="noopener noreferrer">${p.kind === "extension" ? "من الماركت بليس" : "زيارة الموقع"}</a>`;
  const secondary = p.download && p.url
    ? `<a class="btn" href="${p.url}" target="_blank" rel="noopener noreferrer">الموقع</a>`
    : "";

  const jsonld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: p.name,
    description: p.fullDescript,
    applicationCategory: p.kind === "app" ? "MobileApplication" : "WebApplication",
    operatingSystem: p.kind === "app" ? "Android" : "Web",
    url: `${site.url}/Work/${p.slug}/`,
    image: `${site.url}/assets/imgs/${p.fallback}/icon.webp`,
    author: { "@type": "Person", name: "محمد سيد", url: site.url }
  };

  return head({
    title: p.name,
    description: p.fullDescript,
    canonical: `/Work/${p.slug}/`,
    rel,
    ogImage: `${site.url}/assets/imgs/${p.fallback}/1.webp`,
    jsonld
  }) + header(rel, "work") + `
<main>
  <section class="proj-top wrap">
    <div class="proj-cover reveal">
      ${cover}
    </div>
    <div class="proj-ident">
      <span class="icon-box"><img data-icon src="${rel}assets/imgs/${p.fallback}/icon.webp" alt="${escAttr(p.name)}" width="116" height="116"></span>
      <div>
        <h1>${esc(p.name)}</h1>
        <p>${esc(p.descript)}</p>
      </div>
      <div class="proj-actions">
        ${primary}
        ${secondary}
      </div>
    </div>
    <div class="proj-meta">
      <span>النوع: <b>${KIND[p.kind] || p.kind}</b></span>
      <span>الأدوات: <b>${p.tools.map(esc).join(" · ")}</b></span>
      <span>التاريخ: <b>${esc(p.date)}</b></span>
      ${p.download ? `<span>آخر إصدار: <b data-version>الأحدث</b></span><span data-size-wrap hidden>الحجم: <b data-size>—</b></span>` : ""}
      ${p.private ? "" : `<span>الكود: <b><a href="https://github.com/${p.repo}" target="_blank" rel="noopener noreferrer">${p.repo}</a></b></span>`}
    </div>
  </section>

  <section class="wrap">
    <div class="shots" data-shots>
      ${shots.map((s) => `<img src="${rel}assets/imgs/${p.fallback}/${s}" alt="${escAttr(p.name)} — لقطة" loading="lazy">`).join("")}
    </div>
  </section>

  <section class="wrap">
    <div class="readme glass" data-readme data-fallback="${escAttr(p.fullDescript)}">
      <div class="md"><p>${esc(p.fullDescript)}</p></div>
    </div>
  </section>

  <a class="next-proj" href="../${next.slug}/index.html">
    <span class="label">مشروع تاني</span>
    <h2>${esc(next.name)}</h2>
    <img src="${rel}assets/imgs/${next.fallback}/1.webp" alt="${escAttr(next.name)}" loading="lazy">
  </a>
</main>
<script type="application/json" id="project-data">${JSON.stringify({
    slug: p.slug, name: p.name, repo: p.repo, branch: p.branch, res: p.res,
    private: !!p.private, download: p.download || null, readme: p.readme || "README.md"
  }).replace(/</g, "\\u003c")}</script>
` + footer(rel);
}

/* ---------------- 404 ---------------- */
function notFoundPage() {
  return head({
    title: "الصفحة غير موجودة",
    description: "الصفحة غير موجودة",
    canonical: "/404.html",
    rel: ""
  }) + header("", "") + `
<main class="wrap">
  <div class="notfound">
    <h1>404</h1>
    <p>الصفحة اللي بتدور عليها مش موجودة.</p>
    <a class="btn" href="index.html">ارجع للرئيسية</a>
  </div>
</main>
` + footer("");
}

/* ---------------- write ---------------- */
function write(file, content) {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
  console.log("wrote", file, (content.length / 1024).toFixed(1) + "kb");
}

write("index.html", homePage());
write("Work/index.html", workPage());
projects.forEach((p, i) => write(`Work/${p.slug}/index.html`, projectPage(p, i)));
write("404.html", notFoundPage());

/* robots + sitemap */
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
const urls = ["/", "/Work/", ...projects.map((p) => `/Work/${p.slug}/`)];
const today = new Date().toISOString().slice(0, 10);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u, i) => `  <url>
    <loc>${site.url}${u}</loc>
    <lastmod>${today}</lastmod>
    <priority>${i === 0 ? "1.00" : i === 1 ? "0.80" : "0.64"}</priority>
  </url>`).join("\n")}
</urlset>
`);
write(".nojekyll", "");
console.log("done");
