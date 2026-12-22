/* =========================================================
   skepr.me — static build
   Project assets (icon, screenshots, README, release) are read
   live from each project's GitHub repo, so changing the icon in
   the repo changes the site with no rebuild.
   ========================================================= */
(function () {
  "use strict";

  var ROOT = document.body.getAttribute("data-root") || "./";
  var IMG_EXT = ["webp", "png", "jpg"];

  /* ---------------- loader ---------------- */
  function initLoader() {
    var el = document.getElementById("loader");
    if (!el) return;
    var seen = false;
    try { seen = sessionStorage.getItem("skepr_visited") === "1"; } catch (e) {}
    if (seen) { el.classList.add("is-done"); return; }
    try { sessionStorage.setItem("skepr_visited", "1"); } catch (e) {}

    var greetings = [
      "السلام عليكم", "Peace be upon you", "Que la paix soit sur vous",
      "La paz sea contigo", "La pace sia su di te", "Friede sei mit dir",
      "Selamün aleyküm", "愿你平安", "Amani iwe juu yako", "平和があなたにありますように"
    ];
    var h = el.querySelector("h1");
    var i = 0;
    var timer = setInterval(function () {
      i = (i + 1) % greetings.length;
      if (h) {
        h.style.opacity = 0;
        setTimeout(function () { h.textContent = "• " + greetings[i]; h.style.opacity = 1; }, 140);
      }
    }, 220);
    setTimeout(function () {
      clearInterval(timer);
      el.classList.add("is-done");
    }, 1500);
  }

  /* ---------------- reveal on scroll ---------------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------------- mobile menu ---------------- */
  function initMenu() {
    var btn = document.querySelector(".menu-btn");
    var nav = document.querySelector(".site-header nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------------- carousel ---------------- */
  function initCarousel() {
    document.querySelectorAll(".carousel").forEach(function (track) {
      var paused = false, down = false, startX = 0, startLeft = 0, moved = false;

      track.addEventListener("pointerdown", function (e) {
        down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
        track.classList.add("dragging");
      });
      window.addEventListener("pointerup", function () {
        down = false; track.classList.remove("dragging");
      });
      track.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 6) moved = true;
        track.scrollLeft = startLeft - dx;
      });
      track.addEventListener("click", function (e) {
        if (moved) e.preventDefault();
      }, true);
      track.addEventListener("mouseenter", function () { paused = true; });
      track.addEventListener("mouseleave", function () { paused = false; });

      setInterval(function () {
        if (paused || down || document.hidden) return;
        var slide = track.querySelector(".slide, .card");
        if (!slide) return;
        var gap = parseFloat(getComputedStyle(track).columnGap || "16") || 16;
        var step = slide.getBoundingClientRect().width + gap;
        var max = track.scrollWidth - track.clientWidth - 4;
        if (max <= 0) return;
        var next = track.scrollLeft + step;
        track.scrollTo({ left: next >= max - 2 ? 0 : next, behavior: "smooth" });
      }, 6000);
    });
  }

  /* ---------------- project assets from the repo ----------------
     The convention inside every project repo is:
        <res>/icon.(webp|png|jpg)
        <res>/screenshots/N.(webp|png|jpg)
     The site looks for those files directly (jsDelivr CDN first,
     raw.githubusercontent.com second), so no listing call and no
     GitHub API rate limit is involved. ---------------- */
  function resBase(project) {
    return (project.res || ".skepr_res").replace(/^\/+|\/+$/g, "");
  }
  function cdnUrl(repo, branch, path) {
    return "https://cdn.jsdelivr.net/gh/" + repo + "@" + branch + "/" +
      path.split("/").map(encodeURIComponent).join("/");
  }
  function rawUrl(repo, branch, path) {
    return "https://raw.githubusercontent.com/" + repo + "/" + branch + "/" +
      path.split("/").map(encodeURIComponent).join("/");
  }

  var probeCache = {};
  function tryImage(project, path) {
    var key = project.repo + "@" + project.branch + "/" + path;
    if (key in probeCache) return Promise.resolve(probeCache[key]);
    return new Promise(function (resolve) {
      var urls = [cdnUrl(project.repo, project.branch, path),
                  rawUrl(project.repo, project.branch, path)];
      var i = 0, img = new Image();
      img.onload = function () { probeCache[key] = urls[i]; resolve(urls[i]); };
      img.onerror = function () {
        i++;
        if (i < urls.length) { img.src = urls[i]; return; }
        probeCache[key] = null;
        resolve(null);
      };
      img.src = urls[0];
    });
  }

  function firstOf(paths, project) {
    if (!paths.length) return Promise.resolve(null);
    return tryImage(project, paths[0]).then(function (hit) {
      return hit || firstOf(paths.slice(1), project);
    });
  }

  function findIcon(project) {
    var base = resBase(project);
    var queue = [];
    ["icon", "logo", "app_icon", "app-icon"].forEach(function (n) {
      IMG_EXT.forEach(function (e) { queue.push(base + "/" + n + "." + e); });
    });
    return firstOf(queue, project);
  }

  function findShots(project, max) {
    var base = resBase(project);
    var found = [], misses = 0;
    max = max || 12;
    function step(n) {
      if (n > max || misses >= 2) return Promise.resolve(found);
      var paths = IMG_EXT.map(function (e) {
        return base + "/screenshots/" + n + "." + e;
      });
      return firstOf(paths, project).then(function (hit) {
        if (hit) { found.push(hit); misses = 0; } else { misses++; }
        return step(n + 1);
      });
    }
    return step(1);
  }

  /* point an <img> at a repo asset, keeping the bundled copy as last resort */
  function setImg(img, url) {
    if (!img || !url) return;
    var current = img.getAttribute("src");
    if (!img.dataset.fallback && current) img.dataset.fallback = current;
    var fallback = img.dataset.fallback;
    img.onerror = function () {
      img.onerror = null;
      if (fallback) img.src = fallback;
    };
    img.src = url;
  }

  function projectOf(el) {
    try { return JSON.parse(el.getAttribute("data-project")); } catch (e) { return null; }
  }

  function initCards() {
    Array.prototype.slice.call(document.querySelectorAll("[data-project]")).forEach(function (el) {
      var project = projectOf(el);
      if (!project || project.private) return;
      var icon = el.querySelector("[data-icon]");
      var cover = el.querySelector("[data-cover]");
      if (icon) findIcon(project).then(function (url) { setImg(icon, url); });
      if (cover) findShots(project, 1).then(function (shots) { if (shots.length) setImg(cover, shots[0]); });
    });
  }

  /* ---------------- markdown ---------------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function inline(s) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g, '<img alt="$1" src="$2" loading="lazy">');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    return s;
  }
  function renderMarkdown(md) {
    var lines = String(md).replace(/\r\n?/g, "\n").split("\n");
    var out = [], list = null, para = [];

    function flushPara() {
      if (para.length) { out.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; }
    }
    function flushList() {
      if (list) { out.push("</" + list + ">"); list = null; }
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];

      if (/^\s*```/.test(line)) {
        flushPara(); flushList();
        var code = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i]); i++; }
        out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>");
        continue;
      }
      if (/^\s*$/.test(line)) { flushPara(); flushList(); continue; }

      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) {
        flushPara(); flushList();
        var lvl = Math.min(h[1].length, 4);
        out.push("<h" + lvl + ">" + inline(h[2].replace(/\s*#+\s*$/, "")) + "</h" + lvl + ">");
        continue;
      }
      if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        flushPara(); flushList(); out.push("<hr>"); continue;
      }
      var ul = line.match(/^\s*[-*+]\s+(.*)$/);
      if (ul) {
        flushPara();
        if (list !== "ul") { flushList(); out.push("<ul>"); list = "ul"; }
        out.push("<li>" + inline(ul[1]) + "</li>");
        continue;
      }
      var ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (ol) {
        flushPara();
        if (list !== "ol") { flushList(); out.push("<ol>"); list = "ol"; }
        out.push("<li>" + inline(ol[1]) + "</li>");
        continue;
      }
      var q = line.match(/^>\s?(.*)$/);
      if (q) {
        flushPara(); flushList();
        out.push("<blockquote>" + inline(q[1]) + "</blockquote>");
        continue;
      }
      flushList();
      para.push(line.trim());
    }
    flushPara(); flushList();
    return out.join("\n");
  }

  function fetchText(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.text();
    });
  }

  /* ---------------- project page ---------------- */
  function initProjectPage() {
    var node = document.getElementById("project-data");
    if (!node) return;
    var project;
    try { project = JSON.parse(node.textContent); } catch (e) { return; }
    if (!project || !project.repo) return;

    var readmeBox = document.querySelector("[data-readme]");
    var shotsBox = document.querySelector("[data-shots]");
    var cover = document.querySelector("[data-cover]");
    var versionEl = document.querySelector("[data-version]");
    var sizeEl = document.querySelector("[data-size]");
    var downloadEl = document.querySelector("[data-download]");

    if (project.private) return;

    var icon = document.querySelector("[data-icon]");
    if (icon) findIcon(project).then(function (url) { setImg(icon, url); });

    findShots(project, 12).then(function (shots) {
      if (!shots.length) return;
      if (cover) setImg(cover, shots[0]);
      if (shotsBox) {
        shotsBox.innerHTML = "";
        shots.forEach(function (url) {
          var img = document.createElement("img");
          img.loading = "lazy";
          img.alt = project.name + " — لقطة من التطبيق";
          setImg(img, url);
          shotsBox.appendChild(img);
        });
      }
    });

    if (readmeBox) {
      var readmeUrl = rawUrl(project.repo, project.branch, project.readme || "README.md");
      fetchText(readmeUrl).then(function (md) {
        if (!md || !md.trim()) throw new Error("empty");
        readmeBox.innerHTML = '<div class="md">' + renderMarkdown(md) + "</div>" +
          '<div class="src">المحتوى ده بيتقرا مباشرة من README المشروع على جيت هب.</div>';
      }).catch(function () {});
    }

    if (project.download) {
      fetch("https://api.github.com/repos/" + project.repo + "/releases/latest", {
        headers: { Accept: "application/vnd.github+json" }
      }).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      }).then(function (rel) {
        var tag = rel.tag_name || rel.name;
        if (versionEl && tag) versionEl.textContent = tag;
        var assets = rel.assets || [];
        var asset = assets.filter(function (a) { return a.name === project.download; })[0] ||
          assets.filter(function (a) { return /\.apk$/i.test(a.name); })[0];
        if (downloadEl && asset) downloadEl.href = asset.browser_download_url;
        if (sizeEl && asset && asset.size) {
          sizeEl.textContent = (asset.size / 1048576).toFixed(1) + " ميجا";
          var wrap = document.querySelector("[data-size-wrap]");
          if (wrap) wrap.hidden = false;
        }
      }).catch(function () {});
    }
  }

  /* ---------------- scroll progress pill ---------------- */
  function initProgress() {
    var bar = document.querySelector(".bottom-pill .bar i");
    if (!bar) return;
    function update() {
      var h = document.body.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = Math.max(0, Math.min(100, p)) + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    initLoader();
    initMenu();
    initReveal();
    initCarousel();
    initProgress();
    initCards();
    initProjectPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
