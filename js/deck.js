(function () {
  const stage = document.getElementById('stage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const progress = document.getElementById('progress');
  const countEl = document.getElementById('count');
  const sectEl = document.getElementById('sect');
  const menu = document.getElementById('menu');
  let cur = 0;

  let flow = false;
  function fit() {
    flow = window.innerWidth < 900 || window.innerHeight > window.innerWidth * 1.05;
    document.body.classList.toggle('flow', flow);
    if (flow) { stage.style.transform = ''; return; }
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${s})`;
  }
  window.addEventListener('resize', fit);
  fit();

  slides.forEach((s) => {
    Array.from(s.querySelectorAll('.r')).forEach((el, i) => el.style.setProperty('--i', el.dataset.i || i));
  });

  // 目录
  menu.innerHTML = '<h4>CONTENTS · PRESS M</h4>' + slides.map((s, i) =>
    `<a href="#${s.id}"><span>${i + 1}</span>${s.dataset.title || s.id}</a>`).join('');
  const links = Array.from(menu.querySelectorAll('a'));
  links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i); menu.classList.remove('open'); if (flow) slides[i].scrollIntoView({ behavior: 'smooth' }); }));

  function go(i, fromHash) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    cur = i;
    slides.forEach((s, k) => {
      s.classList.toggle('active', k === i);
      s.classList.toggle('prev', k < i);
    });
    progress.style.width = ((i + 1) / slides.length * 100) + '%';
    countEl.textContent = `${i + 1} / ${slides.length}`;
    sectEl.textContent = slides[i].dataset.title || '';
    links.forEach((a, k) => a.classList.toggle('on', k === i));
    if (!fromHash && !flow) history.replaceState(null, '', '#' + slides[i].id);
  }

  function handleKey(key, e) {
    if (flow && key !== 'm' && key !== 'M' && key !== 'Escape') return;
    if (e && e.target.closest && e.target.closest('input,textarea,select')) return;
    if (e && (key === ' ' || key === 'Enter') && e.target.closest && e.target.closest('a,button')) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(key)) { go(cur + 1); e && e.preventDefault(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(key)) { go(cur - 1); e && e.preventDefault(); }
    else if (key === 'Home') go(0);
    else if (key === 'End') go(slides.length - 1);
    else if (key === 'm' || key === 'M') menu.classList.toggle('open');
    else if (key === 'f' || key === 'F') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      else document.exitFullscreen && document.exitFullscreen();
    } else if (key === 'Escape') { menu.classList.remove('open'); }
  }
  window.addEventListener('keydown', (e) => handleKey(e.key, e));

  document.getElementById('prevBtn').onclick = () => go(cur - 1);
  document.getElementById('nextBtn').onclick = () => go(cur + 1);
  document.getElementById('menuBtn').onclick = () => menu.classList.toggle('open');
  document.getElementById('fsBtn').onclick = () => handleKey('f');

  let touchX = null;
  window.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (touchX == null || flow) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const idx = slides.findIndex((s) => s.id === id);
    const num = parseInt(id, 10);
    go(idx >= 0 ? idx : (!isNaN(num) ? num - 1 : 0), true);
    if (flow && idx >= 0) slides[idx].scrollIntoView();
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  // 时钟（UTC+8）、年份、复制邮箱
  const clock = document.querySelector('[data-clock]');
  function tickClock() {
    if (!clock) return;
    const d = new Date(Date.now() + 8 * 3600e3);
    const p = (n) => String(n).padStart(2, '0');
    clock.textContent = `UTC+08:00 ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
  }
  tickClock(); setInterval(tickClock, 1000);
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const label = btn.querySelector('[data-copy-label]') || btn;
    try { await navigator.clipboard.writeText(btn.dataset.copy); label.textContent = 'Copied ✓'; }
    catch (_) { label.textContent = btn.dataset.copy; }
    setTimeout(() => { label.textContent = 'Copy email address'; }, 2000);
  }));

  // 背景：数据粒子网络（尊重减少动效设置）
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bg = document.getElementById('bg');
  const ctx = bg.getContext('2d');
  let W, H, pts;
  function initBg() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    bg.width = W * dpr; bg.height = H * dpr; bg.style.width = W + 'px'; bg.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / 22000);
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.6, h: Math.random(),
    }));
  }
  window.addEventListener('resize', initBg);
  initBg();
  function tick(t) {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.2, H * 0.1, 0, W * 0.2, H * 0.1, W * 0.7);
    g.addColorStop(0, 'rgba(34,211,238,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(W * 0.9, H * 0.9, 0, W * 0.9, H * 0.9, W * 0.6);
    g2.addColorStop(0, 'rgba(167,139,250,.08)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    for (const p of pts) {
      if (still) break;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 15000) {
          ctx.strokeStyle = `rgba(120,160,255,${0.12 * (1 - d2 / 15000)})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      const tw = 0.5 + 0.5 * Math.sin(t / 900 + p.h * 20);
      ctx.fillStyle = p.h < 0.5 ? `rgba(34,211,238,${0.35 + 0.5 * tw})` : `rgba(167,139,250,${0.35 + 0.5 * tw})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!still) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
