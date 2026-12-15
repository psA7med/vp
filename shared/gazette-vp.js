/* ============================================================================
   VISUAL PROGRAMMING GAZETTE — SHARED RUNTIME JS
   1. Multi-Wave Non-Blocking Theme Switcher (Zero Flicker, Zero Shift)
   2. Tab Engine + Winding Roadmap Station Jump Navigation
   3. Visual Studio C# Code Editor Upgrader (Clean Copy Without Line Numbers)
   4. Hands-On Practice Checklist Persistence (localStorage)
   ============================================================================ */
(function () {
  const THEME_KEY = "vp_gazette_theme_v1";
  const pageRoot = document.getElementById("page-root");
  const lectureId = (pageRoot && pageRoot.getAttribute("data-lecture")) || "lec1";
  const CHECK_KEY = "vp_gazette_checks_" + lectureId;

  let currentTheme = "light";
  let activeWaves = [];
  let waveZ = 9990;

  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") currentTheme = saved;
  } catch (e) {}

  function updateThemeButtonUI(theme, scopeEl) {
    const isDark = theme === "dark";
    const iconEl = scopeEl ? scopeEl.querySelector('[data-role="theme-icon"]') : document.getElementById("theme-toggle-icon");
    const btnEl = scopeEl ? scopeEl.querySelector(".theme-toggle-btn") : document.getElementById("theme-toggle-btn");
    if (iconEl) iconEl.textContent = isDark ? "☀️" : "🌙";
    if (btnEl) {
      const tip = isDark ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي";
      btnEl.setAttribute("aria-label", tip);
      btnEl.setAttribute("title", tip);
    }
  }

  function applyBaseTheme(theme) {
    const isDark = theme === "dark";
    const t = isDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    if (pageRoot) {
      pageRoot.classList.add("theme-snap");
      pageRoot.setAttribute("data-theme", t);
    }
    document.documentElement.style.backgroundColor = isDark ? "#241612" : "#f9f4f1";
    document.body.style.backgroundColor = isDark ? "#241612" : "#f9f4f1";
    updateThemeButtonUI(theme);
    if (pageRoot) {
      void pageRoot.offsetWidth;
      pageRoot.classList.remove("theme-snap");
    }
  }

  function flushWaves() {
    if (!activeWaves.length) return;
    activeWaves.forEach(function (w) {
      try { w.anim.cancel(); } catch (e) {}
      w.layer.remove();
    });
    activeWaves = [];
    applyBaseTheme(currentTheme);
  }
  window.vpFlushWaves = flushWaves;

  window.addEventListener("scroll", function () {
    if (activeWaves.length && pageRoot) {
      const top = pageRoot.getBoundingClientRect().top;
      for (let i = 0; i < activeWaves.length; i++) {
        activeWaves[i].inner.style.transform = "translateY(" + top + "px)";
      }
    }
  }, { passive: true });

  window.addEventListener("resize", flushWaves, { passive: true });

  window.toggleTheme = function (ev) {
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    currentTheme = nextTheme;
    queueMicrotask(function () {
      try { localStorage.setItem(THEME_KEY, nextTheme); } catch (e) {}
    });

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !pageRoot) {
      flushWaves();
      applyBaseTheme(nextTheme);
      return;
    }

    const btn = document.getElementById("theme-toggle-btn");
    const rootRect = pageRoot.getBoundingClientRect();
    const btnRect = btn ? btn.getBoundingClientRect() : null;
    const cx = (btnRect ? btnRect.left + btnRect.width / 2 : (ev ? ev.clientX : window.innerWidth / 2)) - rootRect.left;
    const cy = btnRect ? btnRect.top + btnRect.height / 2 : (ev ? ev.clientY : 0);
    const endRadius = Math.hypot(
      Math.max(cx, rootRect.width - cx),
      Math.max(cy, window.innerHeight - cy)
    ) + 4;

    const realSidebar = pageRoot.querySelector(".view-panel.active .editorial-sidebar");
    const realSidebarTop = realSidebar ? realSidebar.getBoundingClientRect().top : null;

    const clone = pageRoot.cloneNode(true);
    clone.removeAttribute("id");
    clone.removeAttribute("data-theme");
    clone.className = "theme-wave-inner";
    clone.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });

    // Preserve live input & checkbox states in clone
    const realInputs = pageRoot.querySelectorAll("input");
    const cloneInputs = clone.querySelectorAll("input");
    for (let i = 0; i < realInputs.length; i++) {
      if (!cloneInputs[i]) continue;
      if (realInputs[i].type === "checkbox") cloneInputs[i].checked = realInputs[i].checked;
      else cloneInputs[i].value = realInputs[i].value;
    }

    updateThemeButtonUI(nextTheme, clone);
    updateThemeButtonUI(nextTheme);

    const layer = document.createElement("div");
    layer.className = "theme-wave-layer";
    layer.setAttribute("data-theme", nextTheme);
    layer.style.left = rootRect.left + "px";
    layer.style.width = rootRect.width + "px";
    layer.style.zIndex = String(++waveZ);
    clone.style.transform = "translateY(" + rootRect.top + "px)";
    layer.appendChild(clone);
    document.body.appendChild(layer);

    if (realSidebarTop !== null) {
      const cloneSidebar = clone.querySelector(".view-panel.active .editorial-sidebar");
      if (cloneSidebar) {
        const delta = realSidebarTop - cloneSidebar.getBoundingClientRect().top;
        if (Math.abs(delta) > 0.5) {
          cloneSidebar.style.transform = "translateY(" + delta + "px)";
        }
      }
    }

    if (activeWaves.length >= 6) {
      const oldest = activeWaves.shift();
      try { oldest.anim.cancel(); } catch (e) {}
      oldest.layer.remove();
    }

    const anim = layer.animate(
      [
        { clipPath: "circle(0px at " + cx + "px " + cy + "px)" },
        { clipPath: "circle(" + endRadius + "px at " + cx + "px " + cy + "px)" }
      ],
      {
        duration: 950,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        fill: "forwards"
      }
    );

    const waveObj = { layer: layer, inner: clone, theme: nextTheme, anim: anim };
    activeWaves.push(waveObj);

    anim.onfinish = function () {
      const idx = activeWaves.indexOf(waveObj);
      if (idx === -1) return;
      applyBaseTheme(waveObj.theme);
      const toRemove = activeWaves.splice(0, idx + 1);
      updateThemeButtonUI(currentTheme);
      requestAnimationFrame(function () {
        toRemove.forEach(function (w) { w.layer.remove(); });
      });
    };
  };

  /* ==========================================================================
     2. TAB NAVIGATION, URL HASH SYNC & ROADMAP STATION JUMP ENGINE
     ========================================================================== */
  window.openLectureTab = function (tabId, scrollToId, opts) {
    const skipHash = opts && opts.skipHash;
    const skipScroll = opts && opts.skipScroll;
    flushWaves();
    document.querySelectorAll("#lecture-nav .nav-tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabId);
    });
    document.querySelectorAll(".view-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "panel-" + tabId);
    });

    if (!skipHash && window.history && window.history.replaceState) {
      const targetHash = "#" + (scrollToId || tabId);
      if (window.location.hash !== targetHash) {
        try { window.history.replaceState(null, "", targetHash); } catch (e) {}
      }
    }

    if (scrollToId) {
      requestAnimationFrame(function () {
        const target = document.getElementById(scrollToId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else if (!skipScroll) {
      const navWrap = document.querySelector(".quick-links-wrap");
      if (navWrap) {
        const y = navWrap.getBoundingClientRect().top + window.scrollY - 12;
        if (window.scrollY > y) window.scrollTo({ top: y, behavior: "smooth" });
      }
    }

    if (window.vpUpdateReadProgress) {
      requestAnimationFrame(window.vpUpdateReadProgress);
    }
  };

  function applyHashRoute(isInitial) {
    const raw = (window.location.hash || "").replace(/^#/, "").trim();
    if (!raw) return;
    const directPanel = document.getElementById("panel-" + raw);
    if (directPanel) {
      window.openLectureTab(raw, null, { skipHash: true, skipScroll: isInitial });
      return;
    }
    const targetEl = document.getElementById(raw);
    if (targetEl) {
      const parentPanel = targetEl.closest(".view-panel");
      if (parentPanel && parentPanel.id.startsWith("panel-")) {
        const tabId = parentPanel.id.slice(6);
        window.openLectureTab(tabId, raw, { skipHash: true });
      }
    }
  }

  document.querySelectorAll("#lecture-nav .nav-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.openLectureTab(btn.getAttribute("data-tab"));
    });
  });

  window.addEventListener("hashchange", function () { applyHashRoute(false); });

  /* ==========================================================================
     2B. TALL VERTICAL SCROLLABLE WINDING ROADMAP (MOBILE-FIRST + DESKTOP)
     ========================================================================== */
  window.renderWindingRoadmap = function (containerId, cfg) {
    const el = document.getElementById(containerId);
    if (!el || !cfg || !cfg.stations) return;
    const st = cfg.stations;
    const lecNum = parseInt(String(lectureId).replace(/\D/g, ""), 10) || 1;
    const flip = (lecNum % 2 === 0); // Odd lectures weave R->L, Even lectures weave L->R

    function roadCurveSvg(x1, x2) {
      const d = "M " + x1 + " 0 C " + x1 + " 46, " + x2 + " 38, " + x2 + " 84";
      const midX = Math.round((x1 + x2) / 2);
      return (
        '<svg class="wt-road-seg" viewBox="0 0 400 84" preserveAspectRatio="none" aria-hidden="true">' +
          '<path d="' + d + '" fill="none" stroke="var(--svg-stroke)" stroke-width="26" stroke-linecap="round" />' +
          '<path d="' + d + '" fill="none" stroke="var(--svg-box)" stroke-width="20" stroke-linecap="round" />' +
          '<path d="' + d + '" fill="none" stroke="var(--svg-primary)" stroke-opacity="0.55" stroke-width="2.4" stroke-dasharray="7 9" stroke-linecap="round" />' +
          '<circle cx="' + midX + '" cy="42" r="5" fill="var(--svg-primary)" />' +
        "</svg>"
      );
    }

    const posCenter = 200;
    const posRight = 290; // RTL visual start (right side of road)
    const posLeft = 110;  // RTL visual end (left side of road)

    let html =
      '<div class="wt-journey">' +
        '<div class="wt-header">' +
          '<div class="wt-kicker">' + escapeHtml(cfg.kicker || "LECTURE ROADMAP") + "</div>" +
          '<h2 class="wt-heading">WHAT YOU\'LL LEARN</h2>' +
        "</div>" +
        '<button type="button" class="wt-start-btn" data-go-tab="' + st[0].tab + '"' + (st[0].sec ? ' data-go-sec="' + st[0].sec + '"' : "") + ">START ▶</button>";

    let prevX = posCenter;

    st.forEach(function (item, idx) {
      const num = String(idx + 1).padStart(2, "0");
      const isRight = flip ? (idx % 2 === 1) : (idx % 2 === 0);
      const currX = isRight ? posRight : posLeft;
      const sideCls = isRight ? "side-right" : "side-left";

      html += roadCurveSvg(prevX, currX);
      html +=
        '<div class="wt-station-row ' + sideCls + '">' +
          '<button type="button" class="wt-card' + (item.practical ? " is-practical" : "") + '" data-go-tab="' + item.tab + '"' + (item.sec ? ' data-go-sec="' + item.sec + '"' : "") + ">" +
            '<span class="wt-badge">' + num + "</span>" +
            '<div class="wt-card-body">' +
              '<div class="wt-card-top">' +
                '<span class="wt-card-title">' + escapeHtml(item.ar) + "</span>" +
                '<span class="wt-card-meta">' + escapeHtml(item.meta) + "</span>" +
              "</div>" +
              (item.sub ? '<span class="wt-card-sub">' + escapeHtml(item.sub) + "</span>" : "") +
              '<span class="wt-card-go">اضغط للانتقال مباشرة ↗</span>' +
            "</div>" +
          "</button>" +
        "</div>";

      prevX = currX;
    });

    const finishTitle = cfg.practiceTitle || "التطبيق العملي";
    const finishSub = cfg.practiceSub || "05 • HANDS-ON LAB ⚡";
    html += roadCurveSvg(prevX, posCenter);
    html +=
        '<button type="button" class="wt-finish-card" data-go-tab="practice">' +
          '<div>' +
            '<span class="wt-finish-title">★ ' + escapeHtml(finishTitle) + "</span>" +
            '<span class="wt-finish-sub">' + escapeHtml(finishSub) + "</span>" +
          "</div>" +
          '<span class="wt-finish-icon">⚡</span>' +
        "</button>" +
      "</div>";

    el.innerHTML = html;

    el.querySelectorAll("[data-go-tab]").forEach(function (node) {
      node.addEventListener("click", function () {
        window.openLectureTab(node.getAttribute("data-go-tab"), node.getAttribute("data-go-sec"));
      });
    });
  };

  // Wire clickable SVG winding roadmap stations
  document.querySelectorAll("[data-go-tab]").forEach(function (el) {
    function go() {
      window.openLectureTab(el.getAttribute("data-go-tab"), el.getAttribute("data-go-sec"));
    }
    el.addEventListener("click", go);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  });

  /* ==========================================================================
     3. VISUAL STUDIO C# CODE EDITOR UPGRADER
     ========================================================================== */
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlightCSharpLines(lines) {
    let inBlock = false;
    const regex = /(\/\*[\s\S]*?\*\/|\/\*[\s\S]*$|\/\/.*$|"(?:\\.|[^"\\])*"|\b(?:using|namespace|public|private|protected|internal|partial|class|struct|static|void|this|new|return|if|else|switch|case|break|default|for|foreach|while|do|in|try|catch|finally|true|false|null|int|double|float|decimal|bool|char|string|object|var|const|out|ref)\b|\b(?:Form|Form1|Form2|Form3|Form4|Form5|EventArgs|MessageBox|Console|Button|Label|PictureBox|TextBox|ListBox|List|StreamReader|StreamWriter|File|OpenFileDialog|SaveFileDialog|DialogResult|Random|Math|Convert|String|Char|Environment|System)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\s*\())/g;

    return lines.map(function (line) {
      if (inBlock) {
        const endIdx = line.indexOf("*/");
        if (endIdx === -1) return '<span class="tok-cm">' + escapeHtml(line || " ") + "</span>";
        inBlock = false;
        const head = '<span class="tok-cm">' + escapeHtml(line.slice(0, endIdx + 2)) + "</span>";
        const rest = line.slice(endIdx + 2);
        return head + (rest ? highlightSeg(rest) : "");
      }
      return highlightSeg(line);
    });

    function highlightSeg(seg) {
      let out = "";
      let last = 0;
      let match;
      regex.lastIndex = 0;
      while ((match = regex.exec(seg)) !== null) {
        if (match.index > last) out += escapeHtml(seg.slice(last, match.index));
        const tok = match[0];
        let cls = "";
        if (tok.startsWith("/*") && !tok.endsWith("*/")) { cls = "tok-cm"; inBlock = true; }
        else if (tok.startsWith("//") || tok.startsWith("/*")) cls = "tok-cm";
        else if (tok.startsWith('"')) cls = "tok-str";
        else if (/^\d/.test(tok)) cls = "tok-num";
        else if (/^(?:using|namespace|public|private|protected|internal|partial|class|struct|static|void|this|new|return|if|else|switch|case|break|default|for|foreach|while|do|in|try|catch|finally|true|false|null|int|double|float|decimal|bool|char|string|object|var|const|out|ref)$/.test(tok)) cls = "tok-kw";
        else if (/^(?:Form|Form1|Form2|Form3|Form4|Form5|EventArgs|MessageBox|Console|Button|Label|PictureBox|TextBox|ListBox|List|StreamReader|StreamWriter|File|OpenFileDialog|SaveFileDialog|DialogResult|Random|Math|Convert|String|Char|Environment|System)$/.test(tok)) cls = "tok-type";
        else cls = "tok-method";
        out += '<span class="' + cls + '">' + escapeHtml(tok) + "</span>";
        last = regex.lastIndex;
      }
      if (last < seg.length) out += escapeHtml(seg.slice(last));
      return out || " ";
    }
  }

  function copyRawCode(text, btn) {
    function mark() {
      const orig = btn.textContent;
      btn.textContent = "✓ تم النسخ";
      btn.classList.add("copied");
      setTimeout(function () { btn.textContent = orig; btn.classList.remove("copied"); }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(mark).catch(function () { fallbackCopy(text, mark); });
    } else {
      fallbackCopy(text, mark);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
    cb();
  }

  function initCodeEditors() {
    document.querySelectorAll("pre.vs-code-raw").forEach(function (pre) {
      const raw = pre.textContent.replace(/^\r?\n/, "").replace(/\r?\n\s*$/, "");
      const lang = pre.getAttribute("data-lang") || "C#";
      const file = pre.getAttribute("data-file") || "Form1.cs";
      const startLine = Number(pre.getAttribute("data-start") || 1);

      const wrapper = document.createElement("div");
      wrapper.className = "vs-editor";

      const bar = document.createElement("div");
      bar.className = "vs-editor-bar";
      bar.innerHTML = '<div class="vs-bar-left"><span class="vs-lang-pill">' + escapeHtml(lang) + '</span><span class="vs-filename">' + escapeHtml(file) + "</span></div>";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "vs-copy-btn";
      copyBtn.textContent = "📋 نسخ الكود";
      copyBtn.addEventListener("click", function () { copyRawCode(raw, copyBtn); });
      bar.appendChild(copyBtn);

      const scroll = document.createElement("div");
      scroll.className = "vs-editor-scroll";

      const table = document.createElement("table");
      table.className = "vs-code-table";
      const tbody = document.createElement("tbody");

      const lines = raw.split(/\r?\n/);
      const highlighted = highlightCSharpLines(lines);
      lines.forEach(function (_, idx) {
        const tr = document.createElement("tr");
        const tdLn = document.createElement("td");
        tdLn.className = "vs-ln";
        tdLn.textContent = String(startLine + idx);
        const tdSrc = document.createElement("td");
        tdSrc.className = "vs-src";
        tdSrc.innerHTML = highlighted[idx];
        tr.appendChild(tdLn);
        tr.appendChild(tdSrc);
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      scroll.appendChild(table);
      wrapper.appendChild(bar);
      wrapper.appendChild(scroll);
      pre.replaceWith(wrapper);
    });
  }

  /* ==========================================================================
     4. HANDS-ON PRACTICE CHECKLIST PERSISTENCE
     ========================================================================== */
  function initPracticeChecklists() {
    let savedChecks = {};
    try { savedChecks = JSON.parse(localStorage.getItem(CHECK_KEY) || "{}") || {}; } catch (e) {}

    const boxes = document.querySelectorAll('input[type="checkbox"][data-check-id]');

    function updateTracker() {
      let done = 0;
      boxes.forEach(function (cb) {
        const lbl = cb.closest("label");
        if (lbl) lbl.classList.toggle("done", cb.checked);
        if (cb.checked) done++;
      });
      const pct = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
      document.querySelectorAll(".practice-progress-fill").forEach(function (el) { el.style.width = pct + "%"; });
      document.querySelectorAll(".practice-progress-text").forEach(function (el) { el.textContent = done + " / " + boxes.length + " (" + pct + "%)"; });
    }

    boxes.forEach(function (cb) {
      const id = cb.getAttribute("data-check-id");
      if (savedChecks[id]) cb.checked = true;
      cb.addEventListener("change", function () {
        flushWaves();
        savedChecks[id] = cb.checked;
        try { localStorage.setItem(CHECK_KEY, JSON.stringify(savedChecks)); } catch (e) {}
        updateTracker();
      });
    });

    updateTracker();
  }

  /* ==========================================================================
     5. SILKY CROSS-PAGE NAVIGATION (FADE TRANSITION + HOVER PREFETCH + BFCACHE)
     ========================================================================== */
  function initSmoothPageNavigation() {
    const prefetched = new Set();
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function prefetchHref(href) {
      if (!isHttp || !href || prefetched.has(href)) return;
      prefetched.add(href);
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = href;
      link.as = "document";
      document.head.appendChild(link);
    }

    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("http") || a.target === "_blank") return;

      a.addEventListener("pointerenter", function () { prefetchHref(href); }, { passive: true });
      a.addEventListener("focus", function () { prefetchHref(href); }, { passive: true });

      a.addEventListener("click", function (ev) {
        if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
        const targetUrl = new URL(href, window.location.href);
        if (targetUrl.href === window.location.href) {
          ev.preventDefault();
          return;
        }
        if (reduceMotion || !pageRoot) return;

        ev.preventDefault();
        flushWaves();
        pageRoot.classList.add("is-leaving");
        setTimeout(function () {
          window.location.href = targetUrl.href;
        }, 135);
      });
    });

    // Always restore visibility cleanly on browser Back / Forward (bfcache)
    window.addEventListener("pageshow", function () {
      if (pageRoot) pageRoot.classList.remove("is-leaving");
    });
  }

  /* ==========================================================================
     6. SLIDE-OUT LECTURES SIDE DRAWER + FLOATING EDGE BUTTON
     ========================================================================== */
  function initLecturesDrawer() {
    const lectures = [
      { id: "index", num: "⌂", href: "index.html", ar: "الصفحة الرئيسية (كل المحاضرات)", meta: "COURSE PORTAL • 8 LECTURES", pill: "" },
      { id: "lec1", num: "L1", href: "Lecture_01.html", ar: "مقدمة Visual C# و الأدوات", meta: "CHAPTER 1 + SHEET 1", pill: "" },
      { id: "lec2", num: "L2", href: "Lecture_02.html", ar: "معالجة البيانات و Math", meta: "CHAPTER 2 + SHEET 2", pill: "" },
      { id: "lec3", num: "L3", href: "Lecture_03.html", ar: "اتخاذ القرارات و ListBox", meta: "CHAPTER 3 + LISTBOX + SHEET 3", pill: "" },
      { id: "lec4", num: "L4", href: "Lecture_04.html", ar: "الحلقات والملفات و Random", meta: "CHAPTER 4 + SHEET 4", pill: "★ PRIORITY 2: FILES" },
      { id: "lec5", num: "L5", href: "Lecture_05.html", ar: "الدوال (Methods) و ref / out", meta: "CHAPTER 5 • METHODS", pill: "" },
      { id: "lec6", num: "L6", href: "Lecture_06.html", ar: "المصفوفات وقوائم List<T>", meta: "CHAPTER 6 + SHEET 5 & 6", pill: "★ PRIORITY 1: LISTS" },
      { id: "lec7", num: "L7", href: "Lecture_07.html", ar: "معالجة النصوص و Split و Structs", meta: "CHAPTER 7 + SHEET 7", pill: "★ PRIORITY 3: STRINGS" },
      { id: "lec8", num: "L8", href: "Lecture_08.html", ar: "تعدد النماذج وأدوات الواجهة", meta: "CHAPTER 8 • MULTIFORM & UI", pill: "" }
    ];

    const currentItem = lectures.find(function (l) { return l.id === lectureId; }) || lectures[0];
    const bar = document.querySelector(".top-utility-bar");
    const switcher = bar ? bar.querySelector(".lec-switcher") : null;

    // Make top-utility-bar clean: Drawer button + concise title + Icon-only theme button
    if (bar) {
      const firstSpan = bar.querySelector(":scope > span");
      if (firstSpan) firstSpan.classList.add("top-utility-title");
    }

    const triggerBtn = document.createElement("button");
    triggerBtn.type = "button";
    triggerBtn.className = "vp-drawer-btn";
    triggerBtn.setAttribute("aria-label", "فتح قائمة المحاضرات");
    triggerBtn.innerHTML = '<span>☰ المحاضرات</span><span class="vp-drawer-btn-badge">' + escapeHtml(currentItem.num) + "</span>";
    if (switcher) {
      switcher.replaceWith(triggerBtn);
      if (bar) bar.insertBefore(triggerBtn, bar.firstChild);
    }

    // Floating side-edge tab so user can open drawer from anywhere while scrolling
    const sideRailBtn = document.createElement("button");
    sideRailBtn.type = "button";
    sideRailBtn.className = "vp-side-rail-btn";
    sideRailBtn.setAttribute("aria-label", "قائمة المحاضرات الجانبية");
    sideRailBtn.setAttribute("title", "التنقل بين المحاضرات");
    sideRailBtn.innerHTML = '<span>☰</span><span>' + escapeHtml(currentItem.num) + "</span>";

    // Backdrop + Drawer
    const backdrop = document.createElement("div");
    backdrop.className = "vp-drawer-backdrop";

    const drawer = document.createElement("aside");
    drawer.className = "vp-drawer";
    drawer.setAttribute("aria-label", "قائمة محاضرات البرمجة المرئية");

    let listHtml = "";
    lectures.forEach(function (lec) {
      const isAct = lec.id === lectureId ? " active" : "";
      listHtml +=
        '<a class="vp-drawer-item' + isAct + '" href="' + lec.href + '">' +
          '<span class="vp-drawer-num">' + escapeHtml(lec.num) + "</span>" +
          '<span class="vp-drawer-info">' +
            '<span class="vp-drawer-ar">' + escapeHtml(lec.ar) + "</span>" +
            '<span class="vp-drawer-meta">' + escapeHtml(lec.meta) + "</span>" +
            (lec.pill ? '<span class="vp-drawer-pill">' + escapeHtml(lec.pill) + "</span>" : "") +
          "</span>" +
        "</a>";
    });

    drawer.innerHTML =
      '<div class="vp-drawer-header">' +
        '<span class="vp-drawer-title">📚 محاضرات البرمجة المرئية</span>' +
        '<button type="button" class="vp-drawer-close" aria-label="إغلاق القائمة">✕</button>' +
      "</div>" +
      '<div class="vp-drawer-list">' + listHtml + "</div>";

    document.body.appendChild(sideRailBtn);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    function openDrawer() {
      flushWaves();
      backdrop.classList.add("open");
      drawer.classList.add("open");
    }
    function closeDrawer() {
      backdrop.classList.remove("open");
      drawer.classList.remove("open");
    }

    triggerBtn.addEventListener("click", openDrawer);
    sideRailBtn.addEventListener("click", openDrawer);
    backdrop.addEventListener("click", closeDrawer);
    drawer.querySelector(".vp-drawer-close").addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
    });
  }

  /* ==========================================================================
     7. NEXT / PREV SECTION PAGER (AUTO-INJECTED ON LECTURE PANELS)
     ========================================================================== */
  function initSectionPager() {
    const tabBtns = Array.from(document.querySelectorAll("#lecture-nav .nav-tab"));
    if (!tabBtns.length) return;

    const tabs = tabBtns.map(function (b) {
      const t = b.querySelector(".tab-title");
      return {
        id: b.getAttribute("data-tab"),
        title: t ? t.textContent.trim() : b.getAttribute("data-tab")
      };
    });

    const lecNum = parseInt(String(lectureId).replace(/\D/g, ""), 10) || 0;
    const nextLecNames = {
      2: "المحاضرة 02 — Processing Data",
      3: "المحاضرة 03 — Making Decisions",
      4: "المحاضرة 04 — Loops, Files & Random",
      5: "المحاضرة 05 — Modularizing with Methods",
      6: "المحاضرة 06 — Arrays & Lists",
      7: "المحاضرة 07 — More About Processing Data",
      8: "المحاضرة 08 — Multiform & UI Controls"
    };

    tabs.forEach(function (tab, idx) {
      if (tab.id === "roadmap") return; // Roadmap has its own CTA buttons
      const panel = document.getElementById("panel-" + tab.id);
      if (!panel) return;
      const targetContainer = panel.querySelector(".reading-column") || panel;

      const pager = document.createElement("nav");
      pager.className = "vp-pager";
      pager.setAttribute("aria-label", "التنقل بين الأقسام");

      // Previous tab button
      const prevTab = tabs[idx - 1];
      if (prevTab) {
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "vp-pager-btn prev";
        prevBtn.innerHTML =
          '<span class="vp-pager-arrow">→</span>' +
          '<div><span class="vp-pager-label">القسم السابق</span><span class="vp-pager-title">' + escapeHtml(prevTab.title) + "</span></div>";
        prevBtn.addEventListener("click", function () { window.openLectureTab(prevTab.id); });
        pager.appendChild(prevBtn);
      }

      // Next tab OR Next Lecture link on the final tab
      const nextTab = tabs[idx + 1];
      if (nextTab) {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "vp-pager-btn next";
        nextBtn.innerHTML =
          '<div><span class="vp-pager-label">القسم التالي</span><span class="vp-pager-title">' + escapeHtml(nextTab.title) + "</span></div>" +
          '<span class="vp-pager-arrow">←</span>';
        nextBtn.addEventListener("click", function () { window.openLectureTab(nextTab.id); });
        pager.appendChild(nextBtn);
      } else if (lecNum >= 1 && lecNum <= 8) {
        const nextLink = document.createElement("a");
        nextLink.className = "vp-pager-btn next-lec";
        if (lecNum < 8) {
          const nextNum = lecNum + 1;
          nextLink.href = "Lecture_0" + nextNum + ".html";
          nextLink.innerHTML =
            '<div><span class="vp-pager-label">المحاضرة التالية • NEXT LECTURE</span><span class="vp-pager-title">' + escapeHtml(nextLecNames[nextNum]) + "</span></div>" +
            '<span class="vp-pager-arrow">←</span>';
        } else {
          nextLink.href = "index.html";
          nextLink.innerHTML =
            '<div><span class="vp-pager-label">أتممت كل المحاضرات ★</span><span class="vp-pager-title">العودة للصفحة الرئيسية للكورس</span></div>' +
            '<span class="vp-pager-arrow">⌂</span>';
        }
        pager.appendChild(nextLink);
      }

      targetContainer.appendChild(pager);
    });
  }

  /* ==========================================================================
     8. SLIDE IMAGE ZOOM LIGHTBOX (CLICK ANY PDF SCREENSHOT TO EXPAND)
     ========================================================================== */
  function initImageLightbox() {
    const figs = document.querySelectorAll(".slide-fig img");
    if (!figs.length) return;

    const lb = document.createElement("div");
    lb.className = "vp-lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "عرض الصورة مكبرة");
    lb.innerHTML =
      '<button type="button" class="vp-lightbox-close" aria-label="إغلاق الصورة">✕</button>' +
      '<img class="vp-lightbox-img" src="" alt="" />' +
      '<div class="vp-lightbox-cap"></div>';
    document.body.appendChild(lb);

    const lbImg = lb.querySelector(".vp-lightbox-img");
    const lbCap = lb.querySelector(".vp-lightbox-cap");
    const lbClose = lb.querySelector(".vp-lightbox-close");

    function closeLb() { lb.classList.remove("open"); }

    figs.forEach(function (img) {
      img.setAttribute("title", "اضغط لتكبير الصورة");
      img.addEventListener("click", function () {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || "";
        const fig = img.closest("figure");
        const capEl = fig ? fig.querySelector("figcaption span") : null;
        const capText = (capEl && capEl.textContent.trim()) || img.alt || "";
        lbCap.textContent = capText;
        lbCap.style.display = capText ? "block" : "none";
        lb.classList.add("open");
      });
    });

    lbClose.addEventListener("click", closeLb);
    lbImg.addEventListener("click", closeLb);
    lb.addEventListener("click", function (ev) { if (ev.target === lb) closeLb(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeLb(); });
  }

  /* ==========================================================================
     9. READING PROGRESS BAR (3PX) + BACK-TO-TOP BUTTON
     ========================================================================== */
  function initReadingProgressAndTopBtn() {
    const bar = document.createElement("div");
    bar.className = "vp-read-progress";
    bar.setAttribute("aria-hidden", "true");
    bar.innerHTML = '<div class="vp-read-progress-fill"></div>';
    document.body.appendChild(bar);
    const fill = bar.querySelector(".vp-read-progress-fill");

    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "vp-back-top";
    topBtn.setAttribute("aria-label", "العودة لأعلى الصفحة");
    topBtn.setAttribute("title", "العودة لأعلى");
    topBtn.textContent = "↑";
    document.body.appendChild(topBtn);

    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    let ticking = false;
    function update() {
      ticking = false;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 20 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      fill.style.width = pct.toFixed(1) + "%";
      topBtn.classList.toggle("visible", window.scrollY > 360);
    }
    window.vpUpdateReadProgress = update;

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  applyBaseTheme(currentTheme);
  initLecturesDrawer();
  initSectionPager();
  initCodeEditors();
  initPracticeChecklists();
  initImageLightbox();
  initReadingProgressAndTopBtn();
  applyHashRoute(true);
  initSmoothPageNavigation();
})();
