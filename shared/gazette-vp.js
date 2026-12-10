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
    const labelEl = scopeEl ? scopeEl.querySelector('[data-role="theme-label"]') : document.getElementById("theme-toggle-label");
    if (iconEl) iconEl.textContent = isDark ? "☀️" : "🌙";
    if (labelEl) labelEl.textContent = isDark ? "الوضع النهاري" : "الوضع الليلي";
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
     2. TAB NAVIGATION & ROADMAP STATION JUMP ENGINE
     ========================================================================== */
  window.openLectureTab = function (tabId, scrollToId) {
    flushWaves();
    document.querySelectorAll("#lecture-nav .nav-tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabId);
    });
    document.querySelectorAll(".view-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "panel-" + tabId);
    });

    if (scrollToId) {
      requestAnimationFrame(function () {
        const target = document.getElementById(scrollToId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else {
      const navWrap = document.querySelector(".quick-links-wrap");
      if (navWrap) {
        const y = navWrap.getBoundingClientRect().top + window.scrollY - 12;
        if (window.scrollY > y) window.scrollTo({ top: y, behavior: "smooth" });
      }
    }
  };

  document.querySelectorAll("#lecture-nav .nav-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.openLectureTab(btn.getAttribute("data-tab"));
    });
  });

  /* ==========================================================================
     2B. REUSABLE CRYSTAL-CLEAR WINDING BOARD-GAME ROADMAP RENDERER
     ========================================================================== */
  window.renderWindingRoadmap = function (containerId, cfg) {
    const el = document.getElementById(containerId);
    if (!el || !cfg || !cfg.stations) return;
    const st = cfg.stations;
    const n = st.length;

    // Group into clean rows of 2 stations each — ultra-spacious, mathematically ZERO overlap!
    const rows = [];
    let i = 0;
    while (i < n) {
      rows.push(st.slice(i, i + 2));
      i += 2;
    }

    const rowY = [];
    const startY = 148;
    const pitchY = 236;
    for (let r = 0; r < rows.length; r++) rowY.push(startY + r * pitchY);
    const totalH = startY + (rows.length - 1) * pitchY + 168;

    // Build continuous S-curve winding path across all rows
    const leftX = 104;
    const rightX = 816;
    const rad = 74;
    let d = "M " + leftX + " " + rowY[0];

    for (let r = 0; r < rows.length; r++) {
      const y = rowY[r];
      const goingRight = (r % 2 === 0);
      const isLast = (r === rows.length - 1);

      if (goingRight) {
        if (!isLast) {
          const ny = rowY[r + 1];
          d += " L " + (rightX - rad) + " " + y;
          d += " C " + (rightX + 36) + " " + y + " " + (rightX + 36) + " " + ny + " " + (rightX - rad) + " " + ny;
        } else {
          d += " L " + rightX + " " + y;
        }
      } else {
        if (!isLast) {
          const ny = rowY[r + 1];
          d += " L " + (leftX + rad) + " " + y;
          d += " C " + (leftX - 36) + " " + y + " " + (leftX - 36) + " " + ny + " " + (leftX + rad) + " " + ny;
        } else {
          d += " L " + leftX + " " + y;
        }
      }
    }

    // Build station circles + clean section-matching cards directly below each node
    let nodesSvg = "";
    let arrowsSvg = "";
    let globalIdx = 0;

    rows.forEach(function (rowItems, r) {
      const y = rowY[r];
      const goingRight = (r % 2 === 0);
      const isLast = (r === rows.length - 1);

      // Spacious non-overlapping X coordinates
      let xs;
      if (r === 0) {
        xs = rowItems.length === 2 ? [365, 685] : [500];
      } else if (isLast && rowItems.length === 2) {
        xs = goingRight ? [285, 575] : [690, 380];
      } else if (isLast && rowItems.length === 1) {
        xs = goingRight ? [430] : [500];
      } else {
        xs = goingRight ? [305, 635] : [635, 305];
      }

      const arrowX = goingRight ? (r === 0 ? 525 : 465) : 535;
      arrowsSvg += '<text x="' + arrowX + '" y="' + (y + 6) + '" text-anchor="middle" font-family="Saira Condensed, sans-serif" font-size="16" font-weight="700" fill="var(--svg-primary)">' + (goingRight ? "→" : "←") + "</text>";

      rowItems.forEach(function (item, idx) {
        globalIdx++;
        const x = xs[idx];
        const num = String(globalIdx).padStart(2, "0");
        const hasSub = Boolean(item.sub);
        const boxW = hasSub ? 286 : 244;
        const boxH = hasSub ? 86 : 68;
        const boxX = Math.max(20, Math.min(920 - boxW - 20, x - boxW / 2));
        const boxY = y + 40;
        const accentFill = item.practical ? "var(--svg-accent)" : "var(--svg-primary)";
        const textCenterX = boxX + (boxW - 6) / 2;

        nodesSvg +=
          '<g class="rm-hit" tabindex="0" role="button" data-go-tab="' + item.tab + '"' + (item.sec ? ' data-go-sec="' + item.sec + '"' : "") + ">" +
            '<line x1="' + x + '" y1="' + (y + 24) + '" x2="' + x + '" y2="' + boxY + '" stroke="var(--svg-stroke)" stroke-width="1.8" stroke-dasharray="3 3" />' +
            '<circle class="rm-node-circle" cx="' + x + '" cy="' + y + '" r="24" fill="var(--svg-box)" stroke="var(--svg-stroke)" stroke-width="2.6" />' +
            '<text class="rm-node-num" x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-family="Saira Condensed, sans-serif" font-size="18" font-weight="700" fill="var(--svg-ink)">' + num + "</text>" +
            '<rect class="rm-callout-box" x="' + boxX + '" y="' + boxY + '" width="' + boxW + '" height="' + boxH + '" rx="2" fill="var(--svg-box)" stroke="var(--svg-stroke)" stroke-width="2" />' +
            '<rect x="' + (boxX + boxW - 6) + '" y="' + boxY + '" width="6" height="' + boxH + '" fill="' + accentFill + '" />' +
            '<text x="' + textCenterX + '" y="' + (boxY + 28) + '" text-anchor="middle" direction="rtl" font-family="Firjar, IBM Plex Sans Arabic, sans-serif" font-size="16" font-weight="700" fill="var(--svg-ink)">' + escapeHtml(item.ar) + "</text>" +
            '<text x="' + textCenterX + '" y="' + (boxY + 50) + '" text-anchor="middle" font-family="Saira Condensed, sans-serif" font-size="12.5" font-weight="700" fill="var(--svg-primary)">' + escapeHtml(item.meta) + "</text>" +
            (hasSub ? '<text x="' + textCenterX + '" y="' + (boxY + 72) + '" text-anchor="middle" direction="rtl" font-family="IBM Plex Sans Arabic, sans-serif" font-size="11.5" font-weight="600" fill="var(--svg-ink)" fill-opacity="0.78">' + escapeHtml(item.sub) + "</text>" : "") +
          "</g>";
      });
    });

    // Finish Practice Tab button at exact end of last row (matching Section 05)
    const lastRowIdx = rows.length - 1;
    const lastY = rowY[lastRowIdx];
    const lastGoingRight = (lastRowIdx % 2 === 0);
    const finishW = 152;
    const finishX = lastGoingRight ? (rightX - finishW + 30) : (leftX - 58);
    const finishTitle = cfg.practiceTitle || "التطبيق العملي";
    const finishSub = cfg.practiceSub || "05 • HANDS-ON LAB ⚡";

    const svgHtml =
      '<svg class="board-svg" direction="ltr" viewBox="0 0 920 ' + totalH + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lecture Interactive Roadmap">' +
        '<text x="460" y="34" text-anchor="middle" font-family="Saira Condensed, sans-serif" font-size="14" font-weight="700" letter-spacing="2" fill="var(--svg-primary)">' + escapeHtml(cfg.kicker || "LECTURE ROADMAP") + "</text>" +
        '<text x="460" y="70" text-anchor="middle" font-family="Bespoke Serif, Georgia, serif" font-size="28" font-weight="700" fill="var(--svg-ink)">WHAT YOU\'LL LEARN</text>' +
        '<path d="' + d + '" fill="none" stroke="var(--svg-stroke)" stroke-width="48" stroke-linecap="round" stroke-linejoin="round" />' +
        '<path d="' + d + '" fill="none" stroke="var(--svg-box)" stroke-width="42" stroke-linecap="round" stroke-linejoin="round" />' +
        '<path d="' + d + '" fill="none" stroke="var(--svg-stroke)" stroke-opacity="0.16" stroke-width="42" stroke-dasharray="2 52" />' +
        arrowsSvg +
        '<g class="rm-hit" tabindex="0" role="button" data-go-tab="' + st[0].tab + '"' + (st[0].sec ? ' data-go-sec="' + st[0].sec + '"' : "") + ">" +
          '<rect x="' + (leftX - 36) + '" y="' + (rowY[0] - 24) + '" width="88" height="48" rx="2" fill="var(--svg-accent)" stroke="var(--svg-stroke)" stroke-width="2.4" />' +
          '<text x="' + (leftX + 8) + '" y="' + (rowY[0] + 6) + '" text-anchor="middle" font-family="Saira Condensed, sans-serif" font-size="16" font-weight="700" fill="var(--svg-on-accent)">START ▶</text>' +
        "</g>" +
        nodesSvg +
        '<g class="rm-hit" tabindex="0" role="button" data-go-tab="practice">' +
          '<rect x="' + finishX + '" y="' + (lastY - 28) + '" width="' + finishW + '" height="56" rx="2" fill="var(--svg-primary)" stroke="var(--svg-stroke)" stroke-width="2.4" />' +
          '<text x="' + (finishX + finishW / 2) + '" y="' + (lastY - 2) + '" text-anchor="middle" direction="rtl" font-family="Firjar, IBM Plex Sans Arabic, sans-serif" font-size="15" font-weight="700" fill="var(--svg-on-primary)">' + escapeHtml(finishTitle) + "</text>" +
          '<text x="' + (finishX + finishW / 2) + '" y="' + (lastY + 18) + '" text-anchor="middle" font-family="Saira Condensed, sans-serif" font-size="11.5" font-weight="700" fill="var(--svg-on-primary)">' + escapeHtml(finishSub) + "</text>" +
        "</g>" +
      "</svg>";

    el.innerHTML = svgHtml;

    el.querySelectorAll("[data-go-tab]").forEach(function (node) {
      function go() {
        window.openLectureTab(node.getAttribute("data-go-tab"), node.getAttribute("data-go-sec"));
      }
      node.addEventListener("click", go);
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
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

  applyBaseTheme(currentTheme);
  initCodeEditors();
  initPracticeChecklists();
  initSmoothPageNavigation();
})();
