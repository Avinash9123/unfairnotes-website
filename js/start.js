/* The opening scene: a small ball lands and outweighs a big one, then settles into the logo.
   Everything is readable without this file. With reduced motion it stays still. */
(() => {
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  const stage = $('.stage'), svg = stage && $('.scene', stage);
  if (svg && !calm) {
    const beam = $('.beam', svg), big = $('.bigball', svg), small = $('.small', svg), loose = $('.loose', svg);
    const home = $('.start.home'), copy = $('.copy', stage), word = $('.go-word', stage), ten = $('.ten', stage);
    const P = { x: 400, y: 318 }, HALF = 19, R = 76, r = 35, COL = ['#fd6038', '#34bb71', '#67c2fc', '#204be9', '#7ee4df', '#baa0fa', '#fd912d', '#fd7cb6'];
    const REST = 24 * RAD;
    let a = -13 * RAD, w = 0, aim = a, hit = false, sy = -520, sv = 0, bh = 0, bv = 0, sh = 0, shv = 0, lean = 0, n = 0, raf = 0, last = 0, wait = .35, grow = 0;
    const balls = [];
    // d: along the beam toward its left end. h: height above the beam's top edge.
    const at = (d, h) => ({ x: P.x - d * Math.cos(a) - (HALF + h) * Math.sin(a), y: P.y + d * Math.sin(a) - (HALF + h) * Math.cos(a) });
    const put = (c, p) => { c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); };

    const drop = (x, y, vx = 0, vy = 0) => {
      if (balls.length > 45) balls.shift().el.remove();
      const el = document.createElementNS(NS, 'circle'), rad = 13 + Math.random() * 13;
      el.setAttribute('r', rad); el.setAttribute('fill', COL[n++ % 8]); loose.append(el);
      balls.push({ el, x, y, vx, vy, r: rad }); wake();
    };
    const land = () => {
      hit = true; aim = REST; w = 7.5; bv = 760; shv = 260;
      root.classList.add('hit');
      const s = at(300, 0);
      for (let i = 0; i < 18; i++) drop(s.x, s.y - 20, (Math.random() - .35) * 900, -500 - Math.random() * 800);
      const t0 = performance.now(), count = t => { const k = clamp((t - t0) / 900); ten.textContent = Math.round(10 * (1 - (1 - k) ** 3)) + '+'; if (k < 1) requestAnimationFrame(count); };
      requestAnimationFrame(count);
    };
    const step = dt => {
      if (!hit) {
        if (wait > 0) wait -= dt;
        else { sv += 2600 * dt; sy += sv * dt; const t = at(300, r); if (sy >= t.y) { sy = t.y; land(); } }
      } else {
        w += ((aim + lean - a) * 90 - w * 5) * dt; a = clamp(a + w * dt, -.5, .75);
        bv -= 2200 * dt; bh += bv * dt; if (bh < 0) { bh = 0; bv = bv < -90 ? -bv * .45 : 0; if (bv) w -= bv * .0016; }
        shv -= 2200 * dt; sh += shv * dt; if (sh < 0) { sh = 0; shv = shv < -90 ? -shv * .4 : 0; }
      }
      const B = at(-42, R + bh);
      for (let i = balls.length; i--;) {
        const b = balls[i]; b.vy += 2000 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        const dx = b.x - P.x, dy = b.y - P.y, d = -dx * Math.cos(a) + dy * Math.sin(a), h = -dx * Math.sin(a) - dy * Math.cos(a) - HALF - b.r;
        const nx = -Math.sin(a), ny = -Math.cos(a), vn = b.vx * nx + b.vy * ny;
        if (d > -140 && d < 345 && h < 0 && h > -46 && vn < 0) {
          b.x -= h * nx; b.y -= h * ny; b.vx -= 1.62 * vn * nx; b.vy -= 1.62 * vn * ny;
          if (hit) w = clamp(w - vn * d * b.r * .0000007, -9, 9);
        }
        const ex = b.x - B.x, ey = b.y - B.y, L = Math.hypot(ex, ey) || 1;
        if (L < R + b.r) { const q = (b.vx * ex + b.vy * ey) / L; b.x = B.x + ex / L * (R + b.r); b.y = B.y + ey / L * (R + b.r); if (q < 0) { b.vx -= 1.7 * q * ex / L; b.vy -= 1.7 * q * ey / L; } }
        if (b.y > 1500) { b.el.remove(); balls.splice(i, 1); }
      }
    };
    const draw = () => {
      beam.setAttribute('transform', `translate(${P.x} ${P.y}) rotate(${(-a / RAD).toFixed(2)})`);
      put(big, at(-42, R + bh));
      const s = at(300, r + sh); if (!hit) s.y = sy;
      put(small, s); small.setAttribute('r', (r + grow).toFixed(1));
      balls.forEach(b => put(b.el, b));
    };
    const frame = t => {
      let dt = Math.min(.034, (t - (last || t)) / 1000); last = t;
      for (let i = 0; i < 4; i++) step(dt / 4);
      draw();
      const still = hit && !balls.length && Math.abs(w) < .004 && Math.abs(aim + lean - a) < .002 && !bh && !sh;
      if (still) { raf = 0; last = 0; } else raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    // The pointer leans on the beam. A click or tap drops a ball there.
    const local = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { lean = -(e.clientX / innerWidth - .5) * .22; wake(); } });
    stage.addEventListener('pointerleave', () => { lean = 0; wake(); });
    stage.addEventListener('click', e => { if (e.target.closest('a') || !hit || grow > 30) return; const p = local(e); for (let i = 0; i < 3; i++) drop(p.x + (i - 1) * 24, p.y - i * 30, (Math.random() - .5) * 160); });

    // Scrolling grows the small ball until it becomes the yellow page below.
    if (home) {
      const scroll = () => {
        const room = home.offsetHeight - stage.offsetHeight; if (room < 40) return;
        const k = clamp((71 - home.getBoundingClientRect().top) / room), g = clamp(k / .8);
        const reach = Math.hypot(stage.offsetWidth, stage.offsetHeight) / svg.getScreenCTM().a;
        grow = g * g * reach * 1.15;
        copy.style.visibility = g > .85 ? 'hidden' : '';
        const o = clamp((k - .5) / .25); word.style.opacity = o; word.style.transform = `scale(${1.5 - o * .5}) rotate(${(1 - o) * -10}deg)`;
        draw();
      };
      addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); scroll();
      if (scrollY > 80) { hit = true; a = aim = REST; root.classList.add('hit'); }
    }
    draw(); wake();
  }

  // About: numbers count up when they come into view
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, end = +el.dataset.to, dp = (el.dataset.to.split('.')[1] || '').length, t0 = performance.now();
      const run = t => { const k = clamp((t - t0) / 1300); el.textContent = (end * (1 - (1 - k) ** 4)).toFixed(dp); if (k < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }), { threshold: .6 });
    $$('[data-to]').forEach(e => io.observe(e));
  }

  // About: the ball rolls down the line as you scroll
  const path = $('.path'), roller = $('.roller');
  if (path && !calm) {
    const roll = () => {
      const b = path.getBoundingClientRect(), y = clamp(innerHeight * .55 - b.top, 0, b.height - 44);
      roller.style.transform = `translateY(${y}px) rotate(${y * 2.6}deg)`;
      $$('li:not(.roller)', path).forEach(l => l.classList.toggle('on', l.offsetTop <= y + 60));
    };
    addEventListener('scroll', roll, { passive: true }); addEventListener('resize', roll); roll();
  }

  // About: move the pivot. The big ball weighs 9, the small one weighs 1.
  const range = $('#pivot');
  if (range) {
    const g = $('.see', document), tri = $('.tri'), say = $('#pivot-say');
    let ang = -10, to = -10, id = 0;
    const paint = () => { const x = 60 + 4.8 * range.value; tri.setAttribute('transform', `translate(${x} 262)`); g.setAttribute('transform', `translate(${x} 250) rotate(${ang.toFixed(2)}) translate(${-x} -250)`); };
    const tick = () => { ang += (to - ang) * (calm ? 1 : .14); paint(); id = Math.abs(to - ang) > .05 ? requestAnimationFrame(tick) : 0; };
    const set = () => {
      const p = +range.value, m = p - 9 * (100 - p);
      to = Math.abs(m) < 1 ? 0 : m > 0 ? -9 : 9;
      say.textContent = m > 1 ? 'The small ball wins. Nothing got bigger. The pivot moved.' : Math.abs(m) <= 1 ? 'Balanced: one against nine.' : 'The big ball wins. Move the pivot closer to it.';
      if (!id) id = requestAnimationFrame(tick);
    };
    range.addEventListener('input', set); ang = 9; set(); paint();
  }
})();
