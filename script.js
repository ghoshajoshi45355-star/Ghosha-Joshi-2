/* ==========================================================================
   Dr. Ghosha Joshi - Academic Portfolio
   script.js  |  Vanilla JavaScript, no dependencies
   --------------------------------------------------------------------------
   MODULES
   1. Config (easy edits)        7. Counters & skill bars
   2. Utilities                  8. Gallery lightbox
   3. Loader                     9. Testimonials carousel
   4. Theme toggle              10. Contact form
   5. Navigation + scroll       11. Map loader
   6. Hero (typing + particles) 12. Ripple, misc, boot
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. CONFIG: edit these values ---------- */
  var CONFIG = {
    roles: [                      // rotating lines in the hero
      'Assistant Professor, Physiotherapy',
      'Sports Physiotherapist',
      'Sports Psychologist',
      'Educator & Clinician'
    ],
    typeSpeed: 70,                // ms per character
    eraseSpeed: 35,
    holdTime: 1700,               // ms a finished line stays visible
    carouselInterval: 6500,       // ms between testimonial slides
    storageKey: 'gj-theme'
  };

  /* ---------- 2. UTILITIES ---------- */
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function safeStorage(action, key, val) {          // localStorage can throw (private mode)
    try { return action === 'get' ? localStorage.getItem(key) : localStorage.setItem(key, val); } catch (e) { return null; }
  }

  /* ---------- 3. LOADER ---------- */
  function initLoader() {
    var loader = $('#loader');
    document.body.classList.add('is-loading');
    function hide() {
      if (!loader) return;
      loader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 900);
      document.dispatchEvent(new Event('portfolio:ready'));
    }
    // Show for at least 600ms so it never flashes, hide on load (or after 3s at most)
    var start = Date.now(), done = false;
    function finish() { if (done) return; done = true; setTimeout(hide, Math.max(0, 600 - (Date.now() - start))); }
    if (document.readyState === 'complete') finish(); else window.addEventListener('load', finish);
    setTimeout(finish, 3000);
  }

  /* ---------- 4. THEME TOGGLE ---------- */
  function initTheme() {
    var root = document.documentElement, btn = $('#themeToggle'), meta = $('meta[name="theme-color"]');
    function apply(theme) {
      root.setAttribute('data-theme', theme);
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#07101F' : '#EAF0F7');
      if (btn) {
        btn.setAttribute('aria-pressed', String(theme === 'light'));
        btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        btn.innerHTML = '<i class="fa-solid ' + (theme === 'dark' ? 'fa-moon' : 'fa-sun') + '" aria-hidden="true"></i>';
      }
    }
    apply(root.getAttribute('data-theme') || 'dark');
    if (btn) btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next); safeStorage('set', CONFIG.storageKey, next);
    });
  }

  /* ---------- 5. NAVIGATION + SCROLL ---------- */
  function initNav() {
    var nav = $('#nav'), links = $$('#navLinks a'), burger = $('#navBurger'), menu = $('#navLinks');
    var bar = $('#scrollProgress'), toTop = $('#toTop');

    // Sticky style, scroll progress, back-to-top (one rAF-throttled handler)
    var ticking = false;
    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      nav.classList.toggle('is-stuck', y > 24);
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (toTop) toTop.classList.toggle('is-visible', y > 700);
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

    // Mobile menu
    function setMenu(open) {
      menu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      burger.innerHTML = '<i class="fa-solid ' + (open ? 'fa-xmark' : 'fa-bars') + '" aria-hidden="true"></i>';
    }
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {   // click outside closes the menu (composedPath: the icon inside the burger is re-rendered)
      var path = e.composedPath ? e.composedPath() : [e.target];
      if (path.indexOf(menu) === -1 && path.indexOf(burger) === -1) setMenu(false);
    });

    // Active link highlighting: each <section data-nav="group"> maps to a nav link with the same data-nav
    var sections = $$('main section[data-nav]');
    function setActive(group) {
      links.forEach(function (a) {
        var on = a.getAttribute('data-nav') === group;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.getAttribute('data-nav')); });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- 6. HERO: TYPING + PARTICLE NETWORK ---------- */
  function initTyping() {
    var el = $('#typed'); if (!el) return;
    if (reduceMotion) { el.textContent = CONFIG.roles[0]; return; }
    var i = 0, j = 0, erasing = false;
    (function tick() {
      var word = CONFIG.roles[i];
      el.textContent = word.slice(0, j);
      if (!erasing && j < word.length) { j++; return setTimeout(tick, CONFIG.typeSpeed); }
      if (!erasing) { erasing = true; return setTimeout(tick, CONFIG.holdTime); }
      if (j > 0) { j--; return setTimeout(tick, CONFIG.eraseSpeed); }
      erasing = false; i = (i + 1) % CONFIG.roles.length; setTimeout(tick, 350);
    })();
  }

  function initParticles() {
    var c = $('#heroCanvas'); if (!c || reduceMotion) return;
    var ctx = c.getContext('2d'), pts = [], w, h, raf, visible = true, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, (w * h) / 18000));
      pts = []; for (var k = 0; k < n; k++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
    }
    function color() { return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#3DDCC9'; }
    function frame() {
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      var col = color(); ctx.fillStyle = col; ctx.strokeStyle = col;
      for (var a = 0; a < pts.length; a++) {
        var p = pts[a]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill();
        for (var b = a + 1; b < pts.length; b++) {
          var q = pts[b], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 14400) { ctx.globalAlpha = (1 - d / 14400) * .35; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      raf = requestAnimationFrame(frame);
    }
    size(); frame();
    window.addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 200); });
    // Pause when the hero is off-screen (saves battery / CPU)
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) { cancelAnimationFrame(raf); frame(); } }).observe(c);
    }
  }

  /* ---------- scroll-triggered reveal ---------- */
  function initReveal() {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) { items.forEach(function (n) { n.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- 7. COUNTERS & SKILL BARS ---------- */
  function initCounters() {
    var nodes = $$('[data-count], [data-since]');
    function target(n) {
      if (n.hasAttribute('data-since')) {              // years since a date, always current
        var p = n.getAttribute('data-since').split('-');
        var now = new Date(), yrs = now.getFullYear() - +p[0] - ((now.getMonth() + 1) < +p[1] ? 1 : 0);
        return Math.max(0, yrs);
      }
      return +n.getAttribute('data-count') || 0;
    }
    function run(n) {
      var to = target(n), suffix = n.getAttribute('data-suffix') || '';
      if (reduceMotion || to === 0) { n.textContent = to + (to ? suffix : ''); return; }
      var t0 = null, dur = 1600;
      (function step(t) {
        if (!t0) t0 = t; var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
        n.textContent = Math.round(to * e) + (k === 1 ? suffix : '');
        if (k < 1) requestAnimationFrame(step);
      })(performance.now());
    }
    var bars = $$('.skill__track span');
    function fillBar(b) {
      var lvl = +b.getAttribute('data-level') || 0;
      b.style.width = lvl + '%';
      var pct = b.closest('.skill').querySelector('[data-pct]'); if (pct) pct.textContent = lvl + '%';
    }
    if (!('IntersectionObserver' in window)) { nodes.forEach(run); bars.forEach(fillBar); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        if (e.target.matches('.skill__track span')) fillBar(e.target); else run(e.target);
      });
    }, { threshold: .4 });
    nodes.concat(bars).forEach(function (n) { io.observe(n); });
  }

  /* ---------- 8. GALLERY LIGHTBOX ---------- */
  function initLightbox() {
    var items = $$('.gallery__item'), box = $('#lightbox'), img = $('#lbImg'), idx = 0, opener = null;
    if (!items.length || !box) return;
    function show(i) {
      idx = (i + items.length) % items.length;
      var src = items[idx].getAttribute('data-full'), alt = $('img', items[idx]).alt;
      img.src = src; img.alt = alt;
    }
    function open(i) { opener = document.activeElement; show(i); box.hidden = false; document.body.style.overflow = 'hidden'; $('#lbClose').focus(); }
    function close() { box.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus(); }
    items.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { show(idx - 1); });
    $('#lbNext').addEventListener('click', function () { show(idx + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'Tab') {                           // keep focus inside the dialog
        var f = $$('button', box), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- 9. TESTIMONIALS CAROUSEL ---------- */
  function initCarousel() {
    var root = $('#carousel'); if (!root) return;
    var track = $('.carousel__track', root), slides = $$('.carousel__slide', root), dots = $('#carDots'), i = 0, timer;
    slides.forEach(function (s, n) {
      s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', (n + 1) + ' of ' + slides.length);
      var d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Go to testimonial ' + (n + 1));
      d.addEventListener('click', function () { go(n); restart(); }); dots.appendChild(d);
    });
    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      $$('button', dots).forEach(function (d, k) { d.setAttribute('aria-current', String(k === i)); });
      slides.forEach(function (s, k) { s.setAttribute('aria-hidden', String(k !== i)); });
    }
    function restart() { clearInterval(timer); if (!reduceMotion) timer = setInterval(function () { go(i + 1); }, CONFIG.carouselInterval); }
    $('#carPrev').addEventListener('click', function () { go(i - 1); restart(); });
    $('#carNext').addEventListener('click', function () { go(i + 1); restart(); });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', restart);
    root.addEventListener('focusin', function () { clearInterval(timer); });
    var x0 = null;                                       // touch swipe
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); restart(); } x0 = null; });
    go(0); restart();
  }

  /* ---------- 10. CONTACT FORM ---------- */
  function initForm() {
    var form = $('#contactForm'); if (!form) return;
    var status = $('#formStatus');
    function check(field) {
      var input = $('input, textarea', field), err = $('.field__err', field); if (!err) return true;
      var msg = '';
      if (input.required && !input.value.trim()) msg = 'This field is required.';
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) msg = 'Please enter a valid email address.';
      field.classList.toggle('has-error', !!msg); err.textContent = msg; input.setAttribute('aria-invalid', String(!!msg));
      return !msg;
    }
    $$('.field', form).forEach(function (f) { $('input, textarea', f).addEventListener('blur', function () { check(f); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = $$('.field', form).map(check).every(Boolean);
      if (!ok) { status.textContent = 'Please fix the highlighted fields.'; var bad = $('.has-error input, .has-error textarea', form); if (bad) bad.focus(); return; }
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      var endpoint = form.getAttribute('data-endpoint');
      if (endpoint) {                                   // Formspree-style endpoint (optional)
        status.textContent = 'Sending...';
        fetch(endpoint, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error(); status.textContent = 'Thank you! Your message has been sent.'; form.reset(); })
          .catch(function () { status.textContent = 'Sorry, something went wrong. Please email me directly.'; });
      } else {                                          // default: open the visitor's email app
        var to = form.getAttribute('data-email');
        var body = 'Name: ' + data.name + '\nEmail: ' + data.email + '\n\n' + data.message;
        window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(data.subject || 'Message from portfolio website') + '&body=' + encodeURIComponent(body);
        status.textContent = 'Opening your email app...';
      }
    });
  }

  /* ---------- 11. MAP LOADER (click-to-load, privacy friendly) ---------- */
  function initMap() {
    var btn = $('#loadMap'); if (!btn) return;
    btn.addEventListener('click', function () {
      var q = encodeURIComponent(btn.getAttribute('data-query'));
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + q + '&output=embed'; f.loading = 'lazy'; f.title = 'Map showing Gandhinagar, Gujarat';
      f.referrerPolicy = 'no-referrer-when-downgrade'; f.setAttribute('allowfullscreen', '');
      var wrap = $('#map'); wrap.innerHTML = ''; wrap.appendChild(f);
    });
  }

  /* ---------- 12. RIPPLE, MISC, BOOT ---------- */
  function initRipple() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('.ripple'); if (!t || reduceMotion) return;
      var r = t.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
      s.className = 'ripple-wave'; s.style.width = s.style.height = d + 'px';
      s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
      t.appendChild(s); setTimeout(function () { s.remove(); }, 700);
    });
  }
  function initMisc() {
    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    // Social links still set to "#" do nothing (they are placeholders)
    $$('.social__link[data-placeholder="true"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
    // Native lazy-loading fallback for very old browsers
    if (!('loading' in HTMLImageElement.prototype) && 'IntersectionObserver' in window) {
      $$('img[loading="lazy"]').forEach(function (im) { im.setAttribute('src', im.getAttribute('src')); });
    }
  }

  function boot() {
    initLoader(); initTheme(); initNav(); initTyping(); initParticles();
    initReveal(); initCounters(); initLightbox(); initCarousel(); initForm(); initMap(); initRipple(); initMisc();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
