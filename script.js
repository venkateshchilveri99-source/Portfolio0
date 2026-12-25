/* ==========================================================================
   Venkatesh Chilveri — Portfolio scripts (vanilla JS, no libraries)
   ========================================================================== */
(function () {
  "use strict";
  if (window.__vxLoaded) return;
  window.__vxLoaded = true;
  document.documentElement.classList.add("js");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isDesktop = window.matchMedia("(hover: hover) and (min-width: 901px)").matches;

  /* ---------------- Page loader ---------------- */
  var loader = document.getElementById("loader");
  var NAMES = { "index.html": "Home", "about.html": "About", "skills.html": "Skills", "projects.html": "Projects", "contact.html": "Contact" };
  var nameOf = function (f) { return NAMES[f || "index.html"] || "Portfolio"; };
  var fileOf = function (path) { return path.split("/").pop() || "index.html"; };
  var opened = false, leaving = false, face = null, ldName, ldCount, ldBar;

  /* ---------------- Intro decoration: corner lightning, thunder strikes, sparks ---------------- */
  var ZB = '<path d="M0 0 L46 34 L26 50 L74 88 L52 100 L108 156"/><path class="b2" d="M46 34 L86 26 M74 88 L114 78 M26 50 L10 84"/>';
  var BOLT_ICON = '<svg class="ld-bolt-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
  function decoHTML() {
    var sparks = "";
    for (var i = 0; i < 16; i++) {
      sparks += '<i class="spark" style="--x:' + (Math.random() * 100).toFixed(1) + '%;--d:' + (4 + Math.random() * 5).toFixed(1) + 's;--dl:-' + (Math.random() * 8).toFixed(1) +
        's;--dx:' + Math.round((Math.random() - 0.5) * 120) + 'px;--s:' + (2 + Math.random() * 3).toFixed(1) + 'px"></i>';
    }
    var tick = "WEB DEVELOPER \u2022 PROGRAMMER \u2022 BROWSER GAMES \u2022 C \u2022 C++ \u2022 HTML \u2022 CSS \u2022 JAVASCRIPT \u2022 ";
    return '<div class="ld-deco" aria-hidden="true"><div class="ld-grid"></div><div class="ld-glow"></div><div class="ld-scan"></div>' + sparks +
      '<div class="ld-tick top"><span>' + tick + tick + tick + '</span></div><div class="ld-tick bot"><span>' + tick + tick + tick + '</span></div>' +
      '<svg class="zb tl" viewBox="0 0 120 160">' + ZB + '</svg><svg class="zb tr" viewBox="0 0 120 160">' + ZB + '</svg>' +
      '<svg class="zb bl" viewBox="0 0 120 160">' + ZB + '</svg><svg class="zb br" viewBox="0 0 120 160">' + ZB + '</svg>' +
      '<i class="ld-brk a"></i><i class="ld-brk b"></i><i class="ld-brk c"></i><i class="ld-brk d"></i><div class="ld-flash"></div></div>';
  }
  function startThunder(deco) {
    var NS = "http://www.w3.org/2000/svg", flash = deco.querySelector(".ld-flash"), timer, alive = true;
    function path(x, y, endY, spread, step) {
      var d = "M" + x.toFixed(0) + " " + y.toFixed(0);
      while (y < endY) { y += step * (0.6 + Math.random() * 0.8); x += (Math.random() - 0.5) * spread; d += " L" + x.toFixed(0) + " " + y.toFixed(0); }
      return d;
    }
    function strike() {
      var W = window.innerWidth, H = window.innerHeight, left = Math.random() < 0.5;
      var x0 = left ? W * (0.05 + Math.random() * 0.2) : W * (0.75 + Math.random() * 0.2);
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "ld-strike"); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.innerHTML = '<path d="' + path(x0, -10, H * (0.5 + Math.random() * 0.35), 70, H / 14) + '"/>' +
        '<path class="br" d="' + path(x0 + (Math.random() - 0.5) * 40, H * 0.2, H * 0.55, 80, H / 18) + '"/>';
      deco.appendChild(svg);
      var a = svg.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.15, offset: 0.2 }, { opacity: 1, offset: 0.32 }, { opacity: 0 }], { duration: 560 });
      a.onfinish = function () { svg.remove(); };
      if (flash) flash.animate([{ opacity: 0 }, { opacity: 0.17, offset: 0.1 }, { opacity: 0.03, offset: 0.25 }, { opacity: 0.11, offset: 0.35 }, { opacity: 0 }], { duration: 560 });
    }
    function next(first) { timer = setTimeout(function () { if (!alive) return; strike(); next(false); }, first ? 450 : 800 + Math.random() * 1200); }
    next(true);
    return { stop: function () { alive = false; clearTimeout(timer); } };
  }

  /* ---------------- Intro portrait: turns through different front angles and blinks ---------------- */
  var EYES = [
    { x: 51.6, y: 33.4, w: 8.2, h: 3.5, r: 12, sx: 51.6, sy: 36.8 },
    { x: 65.4, y: 36.3, w: 7.2, h: 3.4, r: 13, sx: 65.4, sy: 39.3 }
  ];
  function firstVisit() {
    try {
      if (sessionStorage.getItem("vx-intro")) return false;
      sessionStorage.setItem("vx-intro", "1");
      return true;
    } catch (err) { return fileOf(location.pathname) === "index.html"; }
  }
  function faceFX(root) {
    var card = root.querySelector(".face-card"), inner = root.querySelector(".face-inner"),
        img = root.querySelector(".face-img"), sheen = root.querySelector(".face-sheen"),
        eyes = Array.prototype.slice.call(root.querySelectorAll(".eye"));
    var tx = 0, ty = 0, cx = 0, cy = 0, lastMove = 0, t0 = performance.now(), alive = true, timer;

    function layout() {
      var W = card.clientWidth, H = card.clientHeight;
      if (!W || !H) return;
      eyes.forEach(function (el, i) {
        var E = EYES[i], w = E.w * W / 100, h = E.h * H / 100, lid = el.querySelector(".lid");
        el.style.left = E.x + "%"; el.style.top = E.y + "%";
        el.style.width = w + "px"; el.style.height = h + "px";
        el.style.transform = "translate(-50%,-50%) rotate(" + E.r + "deg)";
        lid.style.backgroundImage = 'url("' + (img.currentSrc || img.src) + '")';
        lid.style.backgroundSize = W + "px " + H + "px";
        lid.style.backgroundPosition = (w / 2 - E.sx / 100 * W) + "px " + (h / 2 - E.sy / 100 * H) + "px";
      });
    }
    if (img.complete) layout(); else img.addEventListener("load", layout);
    window.addEventListener("resize", layout);

    function move(e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      lastMove = performance.now();
    }
    window.addEventListener("pointermove", move);

    function frame(now) {
      if (!alive) return;
      if (now - lastMove > 1500) {            /* idle: sweep through different angles on its own */
        var t = (now - t0) / 1000;
        tx = Math.sin(t * 1.1) * 0.9; ty = Math.sin(t * 0.7 + 1) * 0.35;
      }
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      card.style.transform = "rotateY(" + (cx * 18).toFixed(2) + "deg) rotateX(" + (-cy * 12).toFixed(2) + "deg)";
      inner.style.transform = "translate(" + (-cx * 7).toFixed(2) + "px," + (-cy * 5).toFixed(2) + "px) scale(1.07)";
      sheen.style.background = "radial-gradient(circle at " + (50 + cx * 38) + "% " + (38 + cy * 30) + "%, rgba(255,255,255,.22), transparent 58%)";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    function blink() {
      eyes.forEach(function (el) {
        el.querySelector(".lid-wrap").animate(
          [{ transform: "scaleY(0)" }, { transform: "scaleY(1)", offset: 0.38 }, { transform: "scaleY(1)", offset: 0.54 }, { transform: "scaleY(0)" }],
          { duration: 280, easing: "ease-in-out" });
      });
    }
    function schedule(first) {
      timer = setTimeout(function () {
        blink();
        if (Math.random() < 0.2) setTimeout(blink, 380);   /* sometimes a quick double blink */
        schedule(false);
      }, first ? 900 : 1900 + Math.random() * 2600);
    }
    schedule(true);

    return { stop: function () { alive = false; clearTimeout(timer); window.removeEventListener("pointermove", move); window.removeEventListener("resize", layout); } };
  }

  function setName(t) {
    ldName.innerHTML = "";
    Array.prototype.forEach.call(t, function (ch, i) {
      var s = document.createElement("span");
      s.className = "ld-char"; s.style.setProperty("--i", i); s.textContent = ch;
      ldName.appendChild(s);
    });
  }
  function countTo100(ms, cb) {
    var t0 = performance.now();
    (function f(now) {
      var p = Math.min((now - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3);
      ldCount.textContent = ("00" + Math.round(e * 100)).slice(-3);
      ldBar.style.transform = "scaleX(" + e + ")";
      if (p < 1) requestAnimationFrame(f); else if (cb) cb();
    })(t0);
  }
  function openPage() {
    if (opened) return;
    opened = true;
    loader.classList.add("done");
    document.body.classList.add("opened");
    window.dispatchEvent(new Event("vx-open"));
    if (face) setTimeout(function () { face.stop(); }, 1500);
  }
  if (loader) {
    var strips = "";
    for (var k = 0; k < 6; k++) strips += '<i style="--k:' + k + '"></i>';
    var intro = !reduced && firstVisit();
    var photo = intro ? '<div class="ld-photo"><div class="ld-face"><div class="face-card"><div class="face-inner">' +
      '<img class="face-img" src="images/profile.jpg" alt="Portrait of Venkatesh Chilveri" onerror="this.onerror=null;this.src=\'profile.jpg\'" />' +
      '<i class="eye"><b class="lid-wrap"><span class="lid"></span><span class="lash"></span></b></i>' +
      '<i class="eye"><b class="lid-wrap"><span class="lid"></span><span class="lash"></span></b></i></div><span class="face-sheen"></span></div>' +
      '<span class="face-ring"></span><span class="face-arc"></span></div></div>' : "";
    loader.innerHTML = '<div class="ld-strips">' + strips + '</div>' + (intro ? decoHTML() : "") + '<div class="ld-center">' + photo +
      '<div class="ld-name" aria-hidden="true"></div>' + (intro ? '<p class="ld-role">' + BOLT_ICON + '<span>Web Developer &amp; Programmer</span>' + BOLT_ICON + '</p>' : "") +
      '<div class="ld-meta"><span class="ld-count">000</span><span class="ld-line"><b></b></span></div></div>' +
      (intro ? '<button class="ld-skip" type="button">Skip intro</button>' : "");
    loader.classList.add("strips");
    if (intro) loader.classList.add("intro");
    ldName = loader.querySelector(".ld-name"); ldCount = loader.querySelector(".ld-count"); ldBar = loader.querySelector(".ld-line b");
    setName(intro ? "Venkatesh Chilveri" : nameOf(fileOf(location.pathname)));
    if (intro) {
      var fx = faceFX(loader.querySelector(".ld-face")), th = startThunder(loader.querySelector(".ld-deco"));
      face = { stop: function () { fx.stop(); th.stop(); } };
      loader.querySelector(".ld-skip").addEventListener("click", openPage);
    }

    var loaded = document.readyState === "complete", counted = false;
    var tryOpen = function () { if (loaded && counted) openPage(); };
    window.addEventListener("load", function () { loaded = true; tryOpen(); });
    countTo100(reduced ? 1 : (intro ? 3200 : 550), function () { counted = true; tryOpen(); });
    setTimeout(openPage, intro ? 7000 : 2200);

    /* Leaving: curtain closes over the page, shows the destination name, then navigates */
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced || leaving) return;
      var a = e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !/\.html$/.test(u.pathname)) return;
      if (u.pathname === location.pathname) return;
      e.preventDefault();
      leaving = true;
      if (face) { face.stop(); face = null; }
      loader.classList.remove("intro");
      setName(nameOf(fileOf(u.pathname)));
      ldCount.textContent = "000"; ldBar.style.transform = "scaleX(0)";
      loader.classList.add("reset", "leaving");
      loader.classList.remove("done");
      void loader.offsetWidth;
      loader.classList.remove("reset");
      setTimeout(function () { countTo100(400); }, 250);
      setTimeout(function () { location.href = u.href; }, 750);
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) { leaving = false; loader.classList.remove("leaving"); loader.classList.add("done"); }
    });
  }

  /* ---------------- Scroll progress + nav state + back to top ---------------- */
  var progress = document.getElementById("progress");
  var nav = document.querySelector(".nav");
  var toTop = document.getElementById("toTop");

  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? (window.scrollY / h) * 100 : 0;
    if (progress) progress.style.width = p + "%";
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 8);
    if (toTop) toTop.classList.toggle("show", window.scrollY > 420);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------------- Mobile fullscreen menu ---------------- */
  var menuBtn = document.querySelector(".menu-btn");
  var overlay = document.querySelector(".overlay-menu");
  function closeMenu() { document.body.classList.remove("menu-open"); document.body.style.overflow = ""; if (menuBtn) menuBtn.setAttribute("aria-expanded", "false"); }
  if (menuBtn && overlay) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      document.body.style.overflow = open ? "hidden" : "";
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    overlay.addEventListener("click", function (e) { if (e.target.tagName === "A") closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* ---------------- Mark active nav link ---------------- */
  var page = location.pathname.split("/").pop() || "index.html";
  Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
    if (a.getAttribute("data-nav") === page) a.classList.add("active");
  });

  /* ---------------- Ripple on buttons ---------------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".btn");
    if (!btn || reduced) return;
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height);
    var span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = size + "px";
    span.style.left = e.clientX - r.left - size / 2 + "px";
    span.style.top = e.clientY - r.top - size / 2 + "px";
    btn.appendChild(span);
    setTimeout(function () { span.remove(); }, 700);
  });

  /* ---------------- Section reveal on scroll ---------------- */
  var revealables = document.querySelectorAll(".reveal, .tl-item");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px" });
    Array.prototype.forEach.call(revealables, function (el, i) {
      el.style.transitionDelay = Math.min(i % 6, 5) * 70 + "ms";
      io.observe(el);
    });
  } else {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add("in"); });
  }

  /* ---------------- Timeline progress line ---------------- */
  var tl = document.querySelector(".timeline");
  if (tl) {
    var fill = tl.querySelector(".line-fill");
    var updateLine = function () {
      var r = tl.getBoundingClientRect();
      var seen = Math.min(Math.max(window.innerHeight * 0.7 - r.top, 0), r.height);
      if (fill) fill.style.height = seen + "px";
    };
    window.addEventListener("scroll", updateLine, { passive: true });
    updateLine();
  }

  /* ---------------- Typing effect ---------------- */
  var typed = document.querySelector("[data-typed]");
  if (typed) {
    var words = JSON.parse(typed.getAttribute("data-typed"));
    var w = 0, c = 0, del = false;
    (function type() {
      var word = words[w];
      typed.textContent = word.slice(0, c);
      if (!del && c < word.length) { c++; setTimeout(type, 70); }
      else if (!del && c === word.length) { del = true; setTimeout(type, 1500); }
      else if (del && c > 0) { c--; setTimeout(type, 34); }
      else { del = false; w = (w + 1) % words.length; setTimeout(type, 260); }
    })();
  }

  /* ---------------- Animated counters ---------------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var target = parseInt(el.getAttribute("data-count"), 10);
        var suffix = el.getAttribute("data-suffix") || "";
        var start = performance.now(), dur = 1600;
        (function step(now) {
          var t = Math.min((now - start) / dur, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased) + (t === 1 ? suffix : "");
          if (t < 1) requestAnimationFrame(step);
        })(start);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    Array.prototype.forEach.call(counters, function (el) { cio.observe(el); });
  }

  /* ---------------- 3D skills cube ---------------- */
  var stage = document.querySelector(".cube-stage");
  var cube = document.querySelector(".cube");
  if (cube && stage) {
    var size = 0, rx = -18, ry = -24, vx = 0, vy = 0.28, dragging = false, hover = false, lastX = 0, lastY = 0;

    function layout() {
      size = cube.offsetWidth;
      var d = size / 2;
      var faces = cube.querySelectorAll(".face");
      var tf = [
        "rotateY(0deg) translateZ(" + d + "px)",
        "rotateY(180deg) translateZ(" + d + "px)",
        "rotateY(-90deg) translateZ(" + d + "px)",
        "rotateY(90deg) translateZ(" + d + "px)",
        "rotateX(90deg) translateZ(" + d + "px)",
        "rotateX(-90deg) translateZ(" + d + "px)"
      ];
      faces.forEach(function (f, i) { f.style.transform = tf[i]; });
    }
    layout();
    window.addEventListener("resize", layout);

    function render() {
      if (!dragging && !hover && !reduced) { ry += vy; rx += vx; vx *= 0.94; }
      cube.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      requestAnimationFrame(render);
    }
    render();

    stage.addEventListener("mouseenter", function () { hover = true; });
    stage.addEventListener("mouseleave", function () { hover = false; });

    function down(x, y) { dragging = true; lastX = x; lastY = y; }
    function move(x, y) {
      if (!dragging) return;
      ry += (x - lastX) * 0.45;
      rx -= (y - lastY) * 0.45;
      rx = Math.max(-88, Math.min(88, rx));
      lastX = x; lastY = y;
    }
    function up() { dragging = false; }

    stage.addEventListener("mousedown", function (e) { e.preventDefault(); down(e.clientX, e.clientY); });
    window.addEventListener("mousemove", function (e) { move(e.clientX, e.clientY); });
    window.addEventListener("mouseup", up);
    stage.addEventListener("touchstart", function (e) { down(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    stage.addEventListener("touchmove", function (e) {
      if (dragging) e.preventDefault();
      move(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    window.addEventListener("touchend", up);
  }

  /* ---------------- Tilt effect on project cards ---------------- */
  if (isDesktop && !reduced) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-tilt]"), function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateY(" + px * 8 + "deg) rotateX(" + -py * 8 + "deg) translateY(-6px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------------- Mouse glow + custom cursor ---------------- */
  if (isDesktop && !reduced) {
    var glow = document.getElementById("glow");
    var cur = document.querySelector(".cursor");
    var dot = document.querySelector(".cursor-dot");
    document.addEventListener("mousemove", function (e) {
      if (glow) { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; glow.style.opacity = 1; }
      if (dot) { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; dot.style.opacity = 1; }
      if (cur) {
        cur.animate(
          [{ left: cur.style.left || e.clientX + "px", top: cur.style.top || e.clientY + "px" }],
          { duration: 0 }
        );
        cur.style.left = e.clientX + "px";
        cur.style.top = e.clientY + "px";
        cur.style.opacity = 1;
        cur.style.transition = "left .12s ease-out, top .12s ease-out, width .25s, height .25s, background .25s";
        cur.classList.toggle("hot", !!e.target.closest("a, button, .project, .cube-stage"));
      }
    });
  }

  /* ---------------- Floating particles (canvas) ---------------- */
  var canvas = document.getElementById("particles");
  if (canvas && !reduced) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var parts = [];
    function sizeCanvas() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = window.innerWidth < 700 ? 26 : 52;
      parts = [];
      for (var i = 0; i < count; i++) {
        parts.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: Math.random() * 2 + 0.6,
          dx: (Math.random() - 0.5) * 0.25,
          dy: -(Math.random() * 0.3 + 0.06),
          a: Math.random() * 0.35 + 0.08
        });
      }
    }
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
    (function loop() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.dx; p.y += p.dy;
        if (p.y < -10) { p.y = window.innerHeight + 10; p.x = Math.random() * window.innerWidth; }
        if (p.x < -10) p.x = window.innerWidth + 10;
        if (p.x > window.innerWidth + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(17, 17, 17, " + p.a + ")";
        ctx.fill();
      }
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------- Toast helper ---------------- */
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------------- Copy email ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      var done = function () { toast("Email copied to clipboard"); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, function () { toast(value); });
      } else {
        var ta = document.createElement("textarea");
        ta.value = value; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { toast(value); }
        ta.remove();
      }
    });
  });

  /* ==========================================================================
     CONTACT FORM — real email delivery + paper-airplane send animation
     Delivery goes through the service set in contact.html (window.CONTACT_FORM).
     The airplane only launches after the service confirms the message was accepted.
     ========================================================================== */
  (function contact() {
    var form = document.getElementById("contactForm");
    if (!form) return;
    var cfg = window.CONTACT_FORM || {}, demo = location.hash === "#demo";
    var btn = form.querySelector(".send-btn"), label = btn.querySelector(".sb-text");
    var note = form.querySelector(".form-note"), panel = form.querySelector(".send-success"), again = form.querySelector(".send-again");
    var LABEL = label.textContent, busy = false;
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var RULES = {
      name: function (v) { return v.length >= 2 || "Please enter your name."; },
      email: function (v) { return EMAIL.test(v) || "Please enter a valid email address."; },
      subject: function (v) { return v.length >= 3 || "Please add a short subject."; },
      message: function (v) { return v.length >= 10 || "Your message is a little short (10 characters minimum)."; }
    };
    var PLANE_INNER = '<i class="wing u"><i class="pn"></i><i class="wl"><i class="pn"></i></i></i><i class="wing d"><i class="pn"></i><i class="wl"><i class="pn"></i></i></i><i class="keel"></i><i class="pk"></i>';
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

    if (demo) {
      var banner = document.createElement("p");
      banner.className = "demo-banner";
      banner.textContent = "Demo mode \u2014 this previews the animation only. No email is sent.";
      form.insertBefore(banner, form.firstChild);
    }

    function setErr(el, msg) {
      var wrap = el.closest(".field"), e = wrap.querySelector(".err");
      if (!e) { e = document.createElement("small"); e.className = "err"; e.id = el.id + "-err"; wrap.appendChild(e); }
      wrap.classList.toggle("invalid", !!msg);
      e.textContent = msg || "";
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (msg) el.setAttribute("aria-describedby", e.id); else el.removeAttribute("aria-describedby");
    }
    function validate() {
      var ok = true, first = null;
      Object.keys(RULES).forEach(function (k) {
        var el = form.elements[k], r = RULES[k](el.value.trim());
        if (r !== true) { setErr(el, r); ok = false; first = first || el; } else setErr(el, "");
      });
      if (first) first.focus();
      return ok;
    }
    form.addEventListener("input", function (e) {
      var el = e.target;
      if (RULES[el.name] && el.closest(".field").classList.contains("invalid") && RULES[el.name](el.value.trim()) === true) setErr(el, "");
    });
    function say(msg, kind) { note.textContent = msg || ""; note.className = "form-note" + (kind ? " is-" + kind : ""); }
    function setState(s) {
      var loading = s === "loading";
      btn.disabled = loading; btn.classList.toggle("is-loading", loading); btn.setAttribute("aria-busy", loading ? "true" : "false");
      label.textContent = loading ? "Sending\u2026" : (s === "retry" ? "Try again" : LABEL);
    }

    /* ---- real delivery ---- */
    async function deliver(data) {
      if (demo) { await wait(1100); return; }
      var ctrl = new AbortController(), timer = setTimeout(function () { ctrl.abort(); }, 15000);
      try {
        var res = await fetch(cfg.endpoint, {
          method: "POST", signal: ctrl.signal,
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(Object.assign({}, cfg.extra || {}, data))
        });
        var j = {};
        try { j = await res.json(); } catch (err) { /* some services reply without JSON */ }
        if (!res.ok || j.success === false || j.ok === false) throw new Error((j.message || (j.errors && j.errors[0] && j.errors[0].message)) || "The email service rejected the message.");
      } finally { clearTimeout(timer); }
    }

    /* ---- paper airplane ---- */
    function bit(x, y, kind) {
      var i = document.createElement("i");
      i.className = "fx-bit " + kind; i.style.left = x + "px"; i.style.top = y + "px";
      document.body.appendChild(i);
      var dx = (Math.random() - 0.5) * 60, dy = Math.random() * 40 + 6;
      i.animate([
        { opacity: kind === "dot" ? 0.45 : 0.85, transform: "translate(-50%,-50%) scale(1) rotate(0deg)" },
        { opacity: 0, transform: "translate(calc(-50% + " + dx + "px),calc(-50% + " + dy + "px)) scale(0.2) rotate(" + Math.round(Math.random() * 360) + "deg)" }
      ], { duration: kind === "dot" ? 800 : 1300, easing: "ease-out" }).onfinish = function () { i.remove(); };
    }
    function fly(cx, cy, done) {
      var el = document.createElement("div");
      el.className = "plane-fly"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<div class="plane3d">' + PLANE_INNER + '</div>';
      document.body.appendChild(el);
      var shade = document.createElement("div");
      shade.className = "plane-shade"; shade.setAttribute("aria-hidden", "true");
      document.body.appendChild(shade);
      var body = el.firstChild, vw = window.innerWidth, vh = window.innerHeight, small = vw < 640, dur = small ? 2300 : 2900;
      var P0 = { x: cx, y: cy }, C1 = { x: cx + vw * 0.1, y: cy - vh * 0.55 }, C2 = { x: vw * 0.5, y: vh * 0.02 }, P3 = { x: vw + 150, y: -170 };
      var amp = Math.min(vw, vh) * 0.07;
      function at(p) {
        var t = Math.pow(p, 1.65), u = 1 - t;
        return {
          x: u * u * u * P0.x + 3 * u * u * t * C1.x + 3 * u * t * t * C2.x + t * t * t * P3.x,
          y: u * u * u * P0.y + 3 * u * u * t * C1.y + 3 * u * t * t * C2.y + t * t * t * P3.y + Math.sin(p * Math.PI * 2.4) * amp * (1 - p)
        };
      }
      var t0 = performance.now(), prev = at(0), ang = -45, roll = 0, tx = prev.x, ty = prev.y, lx = prev.x, ly = prev.y, lastT = t0;
      (function frame(now) {
        var p = Math.min((now - t0) / dur, 1), pos = at(p), nx = at(Math.min(p + 0.012, 1.2));
        var target = Math.atan2(nx.y - pos.y, nx.x - pos.x) * 180 / Math.PI;
        var prevAng = ang; ang += (target - ang) * 0.18;
        roll += (Math.max(-45, Math.min(45, (ang - prevAng) * -14)) + Math.sin(p * 22) * 5 - roll) * 0.15;
        var grow = Math.sin(Math.min(p * 1.6, 1) * Math.PI / 2), fade = Math.max(0, (p - 0.55) / 0.45);
        var s = (0.2 + 0.9 * grow) * (small ? 0.72 : 1) * (1 - 0.72 * fade * fade);
        var dist = Math.hypot(pos.x - lx, pos.y - ly), blur = Math.min(1.5, dist / 20);
        el.style.transform = "translate3d(" + pos.x.toFixed(1) + "px," + pos.y.toFixed(1) + "px,0)";
        el.style.filter = "drop-shadow(0 0 1px rgba(0,0,0,.55)) drop-shadow(0 0 1px rgba(0,0,0,.4)) blur(" + blur.toFixed(2) + "px)";
        shade.style.transform = "translate3d(" + (pos.x + 50 * s).toFixed(1) + "px," + (pos.y + 105 * s).toFixed(1) + "px,0) rotate(" + (ang * 0.3).toFixed(1) + "deg) scale(" + s.toFixed(3) + ")";
        shade.style.opacity = (0.6 * (1 - fade)).toFixed(2);
        var bank = 14 + roll * 0.8, pitch = Math.sin(p * 6) * 8 - 9 * Math.max(0, 1 - p * 4);
        body.style.transform = "rotateZ(" + ang.toFixed(1) + "deg) rotateX(" + bank.toFixed(1) + "deg) rotateY(" + pitch.toFixed(1) + "deg) scale(" + s.toFixed(3) + ")";
        if (Math.hypot(pos.x - tx, pos.y - ty) > (small ? 18 : 13)) { bit(pos.x, pos.y, "dot"); tx = pos.x; ty = pos.y; if (Math.random() < 0.3) bit(pos.x, pos.y, "paper"); }
        lx = pos.x; ly = pos.y;
        if (p < 1) requestAnimationFrame(frame); else { el.remove(); shade.remove(); done(); }
      })(t0);
    }
    function launch() {
      return new Promise(function (resolve) {
        if (reduced) {   /* gentle version: no spin, blur or particles */
          var rb = btn.getBoundingClientRect(), g = document.createElement("div");
          g.className = "plane-fly"; g.setAttribute("aria-hidden", "true");
          g.innerHTML = '<div class="plane3d" style="transform:rotateZ(-35deg) rotateX(18deg) scale(.55)">' + PLANE_INNER + '</div>';
          document.body.appendChild(g);
          g.style.filter = "drop-shadow(0 0 1px rgba(0,0,0,.55)) drop-shadow(0 8px 8px rgba(0,0,0,.25))";
          var x0 = rb.left + 40, y0 = rb.top + rb.height / 2;
          btn.classList.add("is-gone");
          g.animate([{ transform: "translate3d(" + x0 + "px," + y0 + "px,0)", opacity: 0 }, { transform: "translate3d(" + (x0 + 40) + "px," + (y0 - 30) + "px,0)", opacity: 1, offset: 0.25 },
            { transform: "translate3d(" + (x0 + 160) + "px," + (y0 - 120) + "px,0)", opacity: 0 }], { duration: 1100, easing: "ease-out" }).onfinish = function () { g.remove(); resolve(); };
          return;
        }
        btn.style.width = btn.offsetWidth + "px";
        void btn.offsetWidth;
        btn.classList.remove("is-loading"); btn.classList.add("is-morph");
        setTimeout(function () {
          var r = btn.querySelector(".sb-plane").getBoundingClientRect();
          btn.classList.add("is-gone");
          fly(r.left + r.width / 2, r.top + r.height / 2, resolve);
        }, 750);
      });
    }

    function showSuccess() {
      form.style.minHeight = form.offsetHeight + "px";
      form.classList.add("is-sent");
      panel.hidden = false;
      panel.focus({ preventScroll: true });
    }
    again.addEventListener("click", function () {
      form.classList.remove("is-sent"); panel.hidden = true; form.style.minHeight = "";
      btn.classList.remove("is-morph", "is-gone", "is-loading"); btn.style.width = "";
      busy = false; setState("idle"); say("");
      form.elements.name.focus();
    });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (busy) return;
      if (form.elements._gotcha && form.elements._gotcha.value) return;   /* spam trap */
      say("");
      if (!validate()) { say("Please check the highlighted fields.", "error"); return; }
      var data = {
        name: form.elements.name.value.trim(), email: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(), message: form.elements.message.value.trim()
      };
      data._replyto = data.email; data._subject = "Portfolio: " + data.subject;

      if (!cfg.endpoint && !demo) {   /* no email service connected: fly the plane, then open the visitor's email app */
        var href = "mailto:venkateshchilveri.99@gmail.com?subject=" + encodeURIComponent(data.subject) +
          "&body=" + encodeURIComponent(data.message + "\n\n\u2014 " + data.name + " (" + data.email + ")");
        busy = true; btn.disabled = true;
        await launch();
        window.location.href = href;   /* straight into the email app */
        setTimeout(function () {
          btn.classList.remove("is-morph", "is-gone", "is-loading"); btn.style.width = "";
          busy = false; setState("idle");
        }, 900);
        return;
      }

      busy = true; setState("loading");
      try { await deliver(data); }
      catch (err) {
        busy = false; setState("retry");
        say(err.name === "AbortError" ? "The request timed out. Please check your connection and try again."
          : (navigator.onLine === false ? "You appear to be offline. Please reconnect and try again." : "Sorry, your message could not be sent. Please try again."), "error");
        btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake");
        return;
      }
      form.reset();                       /* cleared only after confirmed delivery */
      await launch();
      showSuccess();
    });
  })();

  /* ==========================================================================
     UPGRADE — letter motion, fitted hero name, portrait parallax, magnetic UI
     ========================================================================== */
  (function upgrade() {
    var $$ = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };

    /* Split h1/h2 into words and letters (screen readers keep the full text) */
    function split(el) {
      var label = el.textContent.replace(/\s+/g, " ").trim();
      el.setAttribute("aria-label", label);
      var i = 0, nodes = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (!part.trim()) { frag.appendChild(document.createTextNode(" ")); return; }
          var w = document.createElement("span");
          w.className = "vx-word"; w.setAttribute("aria-hidden", "true");
          Array.prototype.forEach.call(part, function (ch) {
            var c = document.createElement("span");
            c.className = "vx-char"; c.style.setProperty("--i", i++); c.textContent = ch;
            w.appendChild(c);
          });
          frag.appendChild(w);
        });
        node.replaceWith(frag);
      });
    }
    var heads = $$("h1, main h2");
    heads.forEach(split);

    /* Make the hero name one horizontal line that fills the page width */
    var hero = document.querySelector(".hero-name");
    function fit() {
      if (!hero) return;
      var par = hero.parentElement, cs = getComputedStyle(par);
      var max = par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      hero.classList.toggle("stack", max < 600);
      hero.style.fontSize = "100px";
      hero.style.display = "inline-block";
      var wid = hero.offsetWidth;
      if (max < 600) wid = Math.max.apply(null, $$(".hero-name .vx-word").map(function (w) { return w.offsetWidth; }));
      hero.style.display = "";
      hero.style.fontSize = Math.max(24, Math.min(240, 98 * max / (wid || max))) + "px";
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); else fit();
    window.addEventListener("resize", fit);

    /* Play the letters: h1 once the loader has lifted, h2 when scrolled into view */
    var start = function () { $$("h1").forEach(function (h) { h.classList.add("vx-on"); }); };
    window.addEventListener("vx-open", function () { setTimeout(start, 150); });
    setTimeout(start, 7000);
    if ("IntersectionObserver" in window) {
      var hio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vx-on"); hio.unobserve(e.target); } });
      }, { threshold: 0.3 });
      $$("main h2").forEach(function (h) { hio.observe(h); });
    } else { $$("main h2").forEach(function (h) { h.classList.add("vx-on"); }); }

    /* Giant outlined name above the footer, moving with scroll */
    var footer = document.querySelector(".footer"), band = null;
    if (footer) {
      var wrap = document.createElement("div");
      wrap.className = "vx-band"; wrap.setAttribute("aria-hidden", "true");
      band = document.createElement("span");
      band.textContent = "Venkatesh Chilveri \u2014 Venkatesh Chilveri \u2014 ";
      wrap.appendChild(band);
      footer.parentNode.insertBefore(wrap, footer);
    }

    var img = document.querySelector(".photo-card img");
    function motion() {
      if (band) {
        var r = band.parentNode.getBoundingClientRect();
        band.style.transform = "translateX(" + (r.top - window.innerHeight) * 0.45 + "px)";
      }
      if (img) {
        var c = img.getBoundingClientRect();
        var off = (c.top + c.height / 2 - window.innerHeight / 2) * -0.06;
        img.style.transform = "scale(1.12) translateY(" + off + "px)";
      }
    }
    if (!reduced) { window.addEventListener("scroll", motion, { passive: true }); motion(); }

    /* Magnetic buttons and social icons (desktop) */
    if (isDesktop && !reduced) {
      $$(".btn, .socials a, #toTop").forEach(function (el) {
        el.addEventListener("mousemove", function (e) {
          var r = el.getBoundingClientRect();
          el.style.translate = (e.clientX - r.left - r.width / 2) * 0.25 + "px " + (e.clientY - r.top - r.height / 2) * 0.35 + "px";
        });
        el.addEventListener("mouseleave", function () { el.style.translate = ""; });
      });
    }
  })();

  /* ==========================================================================
     ROLLER-COASTER TIMELINE — a track with hills and loops; a cart rides it as you scroll
     ========================================================================== */
  (function coaster() {
    var tl = document.querySelector(".timeline");
    if (!tl) return;
    var items = Array.prototype.slice.call(tl.querySelectorAll(".tl-item"));
    var n = items.length;
    if (n < 2) return;
    var NS = "http://www.w3.org/2000/svg";
    var oldFill = tl.querySelector(".line-fill");
    if (oldFill) oldFill.remove();
    tl.classList.add("coaster");

    items.forEach(function (it) {
      it.classList.add("glass");
      var st = it.querySelector(".tl-step");
      var num = st ? (st.textContent.match(/\d+/) || [""])[0] : "";
      if (st) st.innerHTML = "<small>Step</small><b>" + num + "</b>";
    });

    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "coaster-svg");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML =
      '<path class="c-ties"/><path class="c-rail"/><path class="c-ride"/><g class="c-nodes"></g>' +
      '<g class="c-cart"><g class="c-body-wrap"><rect class="c-body" x="-26" y="-12" width="52" height="24" rx="9"/>' +
      '<rect class="c-body" x="-16" y="-22" width="32" height="14" rx="6"/><rect class="c-window" x="-10" y="-18" width="20" height="7" rx="3"/>' +
      '<circle class="c-wheel" cx="-14" cy="13" r="7"/><circle class="c-wheel" cx="14" cy="13" r="7"/></g></g>';
    tl.insertBefore(svg, tl.firstChild);
    var rail = svg.querySelector(".c-rail"), ties = svg.querySelector(".c-ties"), ride = svg.querySelector(".c-ride");
    var nodesG = svg.querySelector(".c-nodes"), cart = svg.querySelector(".c-cart");

    var pts = [], cum = [], nodes = [], segH = 430, padT = 70, cur = 0, target = 0, built = false;
    var smoother = function (t) { return t * t * t * (t * (6 * t - 15) + 10); };

    function build() {
      var W = tl.clientWidth, mobile = W < 720;
      var R = mobile ? 26 : 54, S = 110;
      segH = mobile ? 360 : 500;
      var H = padT * 2 + segH * (n - 1);
      tl.style.height = H + "px";
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      nodes = [];
      for (var i = 0; i < n; i++) {
        var right = i % 2 === 1;
        nodes.push({ x: mobile ? W * (right ? 0.17 : 0.09) : W * (right ? 0.7 : 0.3), y: padT + i * segH, right: right });
      }
      pts = []; cum = [];
      var d = "";
      for (var a = 0; a < n - 1; a++) {
        var A = nodes[a], B = nodes[a + 1], sgn = B.x >= A.x ? 1 : -1;
        var hasLoop = a % 2 === 1 || a === 0;
        for (var k = (a === 0 ? 0 : 1); k <= S; k++) {
          var u = k / S;
          var x = A.x + (B.x - A.x) * smoother(u);
          var y = A.y + segH * u;
          if (hasLoop && u > 0.28 && u < 0.64) {
            var th = Math.PI * 2 * smoother((u - 0.28) / 0.36);
            x += sgn * R * Math.sin(th);
            y += R * (1 - Math.cos(th));
          } else if (hasLoop && u >= 0.64) { /* loop ends flush with the base path */ }
          var prev = pts[pts.length - 1];
          cum.push(prev ? cum[cum.length - 1] + Math.hypot(x - prev.x, y - prev.y) : 0);
          pts.push({ x: x, y: y });
          d += (pts.length === 1 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
        }
      }
      rail.setAttribute("d", d); ties.setAttribute("d", d); ride.setAttribute("d", d);
      ride.style.strokeDasharray = cum[cum.length - 1] + " " + cum[cum.length - 1];

      nodesG.innerHTML = "";
      nodes.forEach(function (nd, i) {
        var g = document.createElementNS(NS, "g");
        g.setAttribute("class", "c-node");
        g.innerHTML = '<circle class="c-halo" cx="' + nd.x + '" cy="' + nd.y + '" r="14"/><circle class="c-dot" cx="' + nd.x + '" cy="' + nd.y + '" r="10"/>';
        nodesG.appendChild(g);
        nd.g = g;
        var it = items[i], w = mobile ? W * 0.66 : Math.min(430, W * 0.4);
        it.style.top = nd.y + "px";
        it.style.width = w + "px";
        var left = mobile ? W * 0.31 : (nd.right ? nd.x - R - 50 - w : nd.x + R + 50);
        it.style.left = Math.max(0, left) + "px";
        it.style.setProperty("--from", (nd.right ? -1 : 1) * 60 + "px");
      });
      built = true;
    }

    function place(s) {
      var f = s / (n - 1) * (pts.length - 1), i0 = Math.floor(f), i1 = Math.min(i0 + 1, pts.length - 1), t = f - i0;
      var p0 = pts[i0], p1 = pts[i1];
      var x = p0.x + (p1.x - p0.x) * t, y = p0.y + (p1.y - p0.y) * t;
      var j0 = Math.max(0, i0 - 1), j1 = Math.min(pts.length - 1, i0 + 2);
      var ang = Math.atan2(pts[j1].y - pts[j0].y, pts[j1].x - pts[j0].x) * 180 / Math.PI;
      cart.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (ang - 90).toFixed(1) + ")");
      var L = cum[i0] + (cum[i1] - cum[i0]) * t, total = cum[cum.length - 1];
      ride.style.strokeDasharray = L + " " + total;
      nodes.forEach(function (nd, i) {
        var near = s >= i - 0.04;
        if (near !== nd.g.classList.contains("on")) nd.g.classList.toggle("on", near);
        var show = s >= i - 0.55;
        if (show !== items[i].classList.contains("seen")) items[i].classList.toggle("seen", show);
      });
    }

    function read() {
      var r = tl.getBoundingClientRect();
      var s = (window.innerHeight * 0.55 - r.top - padT) / segH;
      target = Math.max(0, Math.min(n - 1, s));
    }

    build(); read();
    if (reduced) { cur = n - 1; items.forEach(function (it) { it.classList.add("seen"); }); place(cur); }
    else {
      cur = target; place(cur);
      window.addEventListener("scroll", read, { passive: true });
      (function loop() {
        cur += (target - cur) * 0.1;
        if (Math.abs(target - cur) < 0.0004) cur = target;
        place(cur);
        requestAnimationFrame(loop);
      })();
    }
    var rz;
    window.addEventListener("resize", function () {
      clearTimeout(rz);
      rz = setTimeout(function () { build(); read(); if (reduced) place(n - 1); }, 150);
    });
  })();

  /* ==========================================================================
     POLISH — spotlight cards, marquee skew, skip link
     ========================================================================== */
  (function polish() {
    var main = document.querySelector("main");
    if (main) {
      main.id = main.id || "main";
      var sk = document.createElement("a");
      sk.className = "skip"; sk.href = "#main"; sk.textContent = "Skip to content";
      document.body.insertBefore(sk, document.body.firstChild);
    }
    if (isDesktop && !reduced) {
      document.addEventListener("pointermove", function (e) {
        var g = e.target.closest && e.target.closest(".glass");
        if (!g) return;
        var r = g.getBoundingClientRect();
        g.style.setProperty("--mx", (e.clientX - r.left) + "px");
        g.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    }
    var mq = document.querySelector(".marquee");
    if (mq && !reduced) {
      var last = window.scrollY, skew = 0;
      (function f() {
        var v = window.scrollY - last; last = window.scrollY;
        skew += (Math.max(-9, Math.min(9, v * 0.25)) - skew) * 0.12;
        mq.style.transform = "skewX(" + (-skew).toFixed(2) + "deg)";
        requestAnimationFrame(f);
      })();
    }
  })();
})();
