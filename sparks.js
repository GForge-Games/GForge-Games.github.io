// ===== Iskry z kuźni w nagłówku strony głównej =====
// Na starcie krótki wybuch iskier (gdy napis "stygnie"), potem pojedyncze iskry co jakiś czas.
// Osoby z wyłączonymi animacjami w systemie nie widzą iskier.
(function () {
  var canvas = document.getElementById('sparks');
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ctx = canvas.getContext('2d');
  var hero = canvas.parentElement;
  var sparks = [];
  var w = 0, h = 0, dpr = 1;
  var visible = true;
  var start = performance.now();
  var nextTrickle = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Źródło iskier: okolice kowadła w prawym dolnym rogu
  function origin() {
    var anvil = document.querySelector('.hero-anvil');
    if (anvil) {
      var a = anvil.getBoundingClientRect(), r = hero.getBoundingClientRect();
      return { x: a.left - r.left + a.width * 0.5, y: a.top - r.top + a.height * 0.35 };
    }
    return { x: w * 0.78, y: h * 0.8 };
  }

  function spawn(strong) {
    var o = origin();
    var angle = -Math.PI / 2 + (Math.random() - 0.5) * (strong ? 1.6 : 1.0);
    var speed = (strong ? 220 : 110) + Math.random() * (strong ? 320 : 120);
    sparks.push({
      x: o.x + (Math.random() - 0.5) * 60,
      y: o.y + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      max: 1.2 + Math.random() * (strong ? 1.4 : 2.2),
      size: 0.8 + Math.random() * 1.6
    });
  }

  // kolor iskry: biały żar → żółty → pomarańczowy → czerwony
  function color(t, alpha) {
    var r = 255, g = Math.round(245 - 190 * t), b = Math.round(220 - 210 * Math.min(1, t * 2));
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var age = (now - start) / 1000;

    if (visible) {
      if (age < 1.6) { for (var i = 0; i < 3; i++) if (Math.random() < 0.6) spawn(true); }
      else if (now > nextTrickle) { spawn(false); nextTrickle = now + 500 + Math.random() * 1100; }
    }

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (var j = sparks.length - 1; j >= 0; j--) {
      var s = sparks[j];
      s.life += dt;
      var t = s.life / s.max;
      if (t >= 1) { sparks.splice(j, 1); continue; }
      s.vy += 120 * dt;                 // grawitacja
      s.vx *= 0.99; s.vy *= 0.99;       // opór powietrza
      s.vx += (Math.random() - 0.5) * 30 * dt;
      var px = s.x, py = s.y;
      s.x += s.vx * dt; s.y += s.vy * dt;
      var alpha = (1 - t) * 0.9;
      ctx.strokeStyle = color(t, alpha);
      ctx.lineWidth = s.size;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px - s.vx * 0.02, py - s.vy * 0.02); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }

  // nie liczymy iskier, gdy nagłówek jest poza ekranem
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
  }
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
