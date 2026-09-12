/* ==========================================================================
   Fu Hongyuan — Actuarial Science & Data Analytics / Personal Site
   Vanilla JavaScript: scroll animation, parallax, navigation, interaction
   ========================================================================== */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function prefersReduced() {
    return reduceMotion.matches;
  }

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  /* ----------------------------------------------------------------------
     1. Smooth scrolling (with fixed-header offset)
     ---------------------------------------------------------------------- */
  function initSmoothScroll() {
    var header = $("[data-header]");

    document.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;

      var hash = link.getAttribute("href");
      if (!hash || hash === "#" || hash.length < 2) return;

      var target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();

      var offset = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset + 1;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReduced() ? "auto" : "smooth"
      });

      if (history.replaceState) {
        history.replaceState(null, "", hash);
      }
    });
  }

  /* ----------------------------------------------------------------------
     2. Header state / scroll progress
     ---------------------------------------------------------------------- */
  var headerState = {
    el: null,
    bar: null
  };

  function updateHeaderState() {
    var scrollY = window.pageYOffset || docEl.scrollTop;

    if (headerState.el) {
      headerState.el.classList.toggle("is-scrolled", scrollY > 24);
    }

    if (headerState.bar) {
      var max = docEl.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      headerState.bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
  }

  function initHeader() {
    headerState.el = $("[data-header]");
    headerState.bar = $("[data-scroll-progress]");
  }

  /* ----------------------------------------------------------------------
     3. Mobile navigation
     ---------------------------------------------------------------------- */
  function initMobileNav() {
    var toggle = $("[data-nav-toggle]");
    var nav = $("[data-nav]");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("is-locked", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* ----------------------------------------------------------------------
     4. Reveal animation (IntersectionObserver)
     ---------------------------------------------------------------------- */
  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || prefersReduced()) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.14,
      rootMargin: "0px 0px -8% 0px"
    });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ----------------------------------------------------------------------
     5. Number counters
     ---------------------------------------------------------------------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1400;
    var start = null;

    if (prefersReduced()) {
      el.textContent = target + suffix;
      return;
    }

    function frame(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initCounters() {
    var counters = $$("[data-count]");
    if (!counters.length) return;

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCount);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ----------------------------------------------------------------------
     6. Parallax
     ---------------------------------------------------------------------- */
  var parallaxItems = [];
  var viewportH = window.innerHeight;

  function initParallax() {
    parallaxItems = $$("[data-parallax]");

    window.addEventListener("resize", function () {
      viewportH = window.innerHeight;
    });
  }

  function updateParallax() {
    if (prefersReduced() || !parallaxItems.length) return;

    for (var i = 0; i < parallaxItems.length; i++) {
      var el = parallaxItems[i];
      // Measure the parent element (unaffected by transform) to avoid feedback jitter
      var box = (el.parentElement || el).getBoundingClientRect();

      if (box.bottom < -240 || box.top > viewportH + 240) continue;

      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
      var scale = parseFloat(el.getAttribute("data-parallax-scale")) || 1;
      var center = (box.top + box.height / 2 - viewportH / 2) / viewportH;
      var shift = -center * speed * 100;

      el.style.transform =
        "translate3d(0," + shift.toFixed(2) + "px,0) scale(" + scale + ")";
    }
  }

  /* ----------------------------------------------------------------------
     7. Main loop (rAF throttled)
     ---------------------------------------------------------------------- */
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      updateHeaderState();
      updateParallax();
      updatePreviewPosition();
      ticking = false;
    });
  }

  /* ----------------------------------------------------------------------
     8. Hero rotating phrases
     ---------------------------------------------------------------------- */
  function initRotor() {
    var rotor = $("[data-rotor]");
    if (!rotor) return;

    var items = $$(".rotor__item", rotor);
    if (items.length < 2 || prefersReduced()) return;

    var index = 0;

    setInterval(function () {
      items[index].classList.remove("is-active");
      items[index].classList.add("is-out");

      var prev = index;
      index = (index + 1) % items.length;

      var next = items[index];
      next.classList.remove("is-out");
      // Force reflow so the transition plays in full
      void next.offsetWidth;
      next.classList.add("is-active");

      setTimeout(function () {
        items[prev].classList.remove("is-out");
      }, 720);
    }, 3200);
  }

  /* ----------------------------------------------------------------------
     9. Research rows: cursor-following preview
     ---------------------------------------------------------------------- */
  var previewState = {
    box: null,
    img: null,
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    visible: false,
    running: false
  };

  function initPreview() {
    var box = $("[data-preview-box]");
    var list = $("[data-research]");
    if (!box || !list) return;

    previewState.box = box;
    previewState.img = $("[data-preview-img]", box);

    if (window.matchMedia("(hover: none)").matches) return;

    window.addEventListener("pointermove", function (event) {
      previewState.tx = event.clientX;
      previewState.ty = event.clientY;
    }, { passive: true });

    $$(".research__row", list).forEach(function (row) {
      row.addEventListener("pointerenter", function () {
        var src = row.getAttribute("data-preview");
        if (src && previewState.img && previewState.img.getAttribute("src") !== src) {
          previewState.img.setAttribute("src", src);
        }

        if (!previewState.visible) {
          previewState.x = previewState.tx;
          previewState.y = previewState.ty;
          previewState.visible = true;
          box.classList.add("is-visible");
        }

        row.classList.add("is-hover");
        startPreviewLoop();
      });

      row.addEventListener("pointerleave", function () {
        row.classList.remove("is-hover");
      });
    });

    list.addEventListener("pointerleave", function () {
      previewState.visible = false;
      box.classList.remove("is-visible");
      $$(".research__row", list).forEach(function (row) {
        row.classList.remove("is-hover");
      });
    });
  }

  function updatePreviewPosition() {
    if (!previewState.box || !previewState.visible) return;

    var w = previewState.box.offsetWidth || 340;
    var h = previewState.box.offsetHeight || 212;
    var pad = 18;

    var left = previewState.x + 26;
    var top = previewState.y - h / 2;

    if (left + w + pad > window.innerWidth) left = previewState.x - w - 26;
    left = Math.max(pad, Math.min(left, window.innerWidth - w - pad));
    top = Math.max(pad, Math.min(top, window.innerHeight - h - pad));

    previewState.box.style.transform =
      "translate3d(" + Math.round(left) + "px," + Math.round(top) + "px,0)";
  }

  function startPreviewLoop() {
    if (previewState.running) return;
    previewState.running = true;

    (function loop() {
      previewState.x += (previewState.tx - previewState.x) * 0.14;
      previewState.y += (previewState.ty - previewState.y) * 0.14;
      updatePreviewPosition();

      if (previewState.visible) {
        requestAnimationFrame(loop);
      } else {
        previewState.running = false;
      }
    })();
  }

  /* ----------------------------------------------------------------------
     10. Navigation highlight (active section)
     ---------------------------------------------------------------------- */
  function initActiveSection() {
    var links = $$(".nav__link");
    var sections = links
      .map(function (link) {
        var id = link.getAttribute("href");
        return id && id.charAt(0) === "#" ? document.getElementById(id.slice(1)) : null;
      })
      .filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      });
    }, {
      rootMargin: "-45% 0px -45% 0px",
      threshold: 0
    });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ----------------------------------------------------------------------
     11. Copy email
     ---------------------------------------------------------------------- */
  function initCopy() {
    var btn = $("[data-copy]");
    if (!btn) return;

    var label = $("[data-copy-label]", btn);
    var text = btn.getAttribute("data-copy");
    var timer = null;

    function done(ok) {
      if (!label) return;
      label.textContent = ok ? "Copied ✓" : "Copy manually";
      btn.classList.toggle("is-done", ok);
      clearTimeout(timer);
      timer = setTimeout(function () {
        label.textContent = "Copy email address";
        btn.classList.remove("is-done");
      }, 2200);
    }

    btn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { done(true); },
          function () { fallback(); }
        );
        return;
      }
      fallback();
    });

    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }
  }

  /* ----------------------------------------------------------------------
     12. Contact form (builds a mailto link, no backend)
     ---------------------------------------------------------------------- */
  function initContactForm() {
    var form = $("[data-contact-form]");
    if (!form) return;

    var hint = $("[data-form-hint]", form);
    var TO = "26210680319@m.fudan.edu.cn";

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var topic = form.elements.topic.value;
      var message = form.elements.message.value.trim();

      if (!hint) return;
      hint.classList.remove("is-error", "is-ok");

      if (!name || !email || !message) {
        hint.textContent = "Please fill in your name, email and message.";
        hint.classList.add("is-error");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        hint.textContent = "That email address doesn't look right.";
        hint.classList.add("is-error");
        return;
      }

      var subject = "[" + topic + "] Message from " + name;
      var body =
        "Hi,\n\n" +
        message + "\n\n———\n" +
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Subject: " + topic + "\n";

      var url = "mailto:" + TO +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      hint.textContent = "Email client opened — if nothing happens, write to " + TO;
      hint.classList.add("is-ok");
      window.location.href = url;
    });
  }

  /* ----------------------------------------------------------------------
     13. Dynamic info: year / UTC+8 clock
     ---------------------------------------------------------------------- */
  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function initClock() {
    var el = $("[data-clock]");
    var yearEls = $$("[data-year]");

    yearEls.forEach(function (node) {
      node.textContent = new Date().getFullYear();
    });

    if (!el) return;

    function tick() {
      var now = new Date();
      var utc8 = new Date(now.getTime() + (now.getTimezoneOffset() + 480) * 60000);
      el.textContent =
        "UTC+08:00 — " + pad(utc8.getHours()) + ":" + pad(utc8.getMinutes()) +
        ":" + pad(utc8.getSeconds());
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ----------------------------------------------------------------------
     14. Card pointer sheen (light hover feedback)
     ---------------------------------------------------------------------- */
  function initPointerSheen() {
    if (window.matchMedia("(hover: none)").matches) return;

    $$(".project__media").forEach(function (media) {
      media.addEventListener("pointermove", function (event) {
        var rect = media.getBoundingClientRect();
        var x = ((event.clientX - rect.left) / rect.width) * 100;
        var y = ((event.clientY - rect.top) / rect.height) * 100;
        media.style.background =
          "radial-gradient(600px circle at " + x.toFixed(1) + "% " + y.toFixed(1) +
          "%, rgba(255,255,255,0.10), transparent 45%)";
      });

      media.addEventListener("pointerleave", function () {
        media.style.background = "";
      });
    });
  }

  /* ----------------------------------------------------------------------
     15. Boot
     ---------------------------------------------------------------------- */
  function init() {
    initHeader();
    initSmoothScroll();
    initMobileNav();
    initReveal();
    initCounters();
    initParallax();
    initRotor();
    initPreview();
    initActiveSection();
    initCopy();
    initContactForm();
    initClock();
    initPointerSheen();

    updateHeaderState();
    updateParallax();
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // Re-measure parallax once images have loaded
    window.addEventListener("load", onScroll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
