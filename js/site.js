{
  const cfg = window.UNFAIR, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const region = $('#region');

  // Region: the visitor's own choice wins, then a guess from the device's time zone.
  const guess = () => {
    let saved; try { saved = localStorage.getItem('un-region'); } catch {}
    if (cfg.prices[saved]) return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return /Kolkata|Calcutta/.test(tz) ? 'IN' : /Dubai/.test(tz) ? 'AE' : 'US';
  };
  const N = 30, COUPON = Object.keys(cfg.coupons)[0], P = () => cfg.prices[region.value];
  const money = n => P().sign + Math.round(n).toLocaleString(P().locale);
  const paint = () => {
    $$('[data-price]').forEach(e => { const k = e.dataset.price; e.textContent = money(k === 'sum' ? P().pack * N : P()[k]); });
    drawCart();
  };
  region.addEventListener('change', () => { try { localStorage.setItem('un-region', region.value); } catch {} paint(); });

  // Phone menu
  const menu = $('#menu'), nav = $('#nav');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));

  // Cart: a list of ids in this browser. "full-set" stands alone.
  const load = () => { try { const v = JSON.parse(localStorage.getItem('un-cart')); return Array.isArray(v) ? v.filter(i => i === 'full-set' || cfg.items[i]) : []; } catch { return []; } };
  const read = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  let cart = load(), code = read('un-code');
  const save = () => { write('un-cart', JSON.stringify(cart)); write('un-code', code); drawCart(); };
  const root = document.querySelector('.cartlink') ? document.querySelector('.cartlink').getAttribute('href').replace('cart.html', '') : '';
  function totals() {
    const set = cart[0] === 'full-set', c = cfg.coupons[code], sub = set ? P().full : cart.length * P().pack;
    const ok = !!c && !set && cart.length >= c.min;
    return { set, sub, c, ok, total: sub - (ok ? Math.round(sub * c.off / 100) : 0) };
  }
  function drawCart() {
    const n = $('#cart-n'), t = totals();
    if (n) { n.textContent = cart.length || ''; n.parentNode.setAttribute('aria-label', `Cart, ${cart.length} ${cart.length === 1 ? 'item' : 'items'}`); }
    $$('[data-add]').forEach(b => {
      b.dataset.label ||= b.textContent;
      const id = b.dataset.add, own = cart.includes(id), covered = t.set && id !== 'full-set';
      b.classList.toggle('in', own || covered); b.textContent = own ? 'In cart: view' : covered ? 'In your set: view' : b.dataset.label;
    });
    if (!$('#cart')) return;
    $('#cart').hidden = !cart.length; $('#cart-empty').hidden = !!cart.length;
    $('#c-lines').replaceChildren(...cart.map(id => {
      const [name, img] = id === 'full-set' ? ['The Full Set: all 30 packs', 'img/morning-numbers.jpg'] : cfg.items[id];
      const li = document.createElement('li'), i = new Image(60, 80), a = document.createElement('a'), pr = document.createElement('span'), x = document.createElement('button');
      i.src = img; i.alt = ''; a.href = id + '.html'; a.textContent = name; pr.textContent = money(id === 'full-set' ? P().full : P().pack); pr.className = 'price';
      x.type = 'button'; x.textContent = 'Remove'; x.setAttribute('aria-label', 'Remove ' + name); x.onclick = () => { cart = cart.filter(k => k !== id); save(); };
      li.append(i, a, pr, x); return li;
    }));
    // One nudge at a time: the set when it saves money or nearly does, else the coupon.
    const h = $('#c-hint'), rule = cfg.coupons[COUPON], need = rule.min - cart.length; h.replaceChildren();
    if (!t.set && cart.length) {
      if (P().full - t.total <= P().pack * 2) {
        const gap = P().full - t.total, b = document.createElement('button');
        h.append(gap > 0 ? `For ${money(gap)} more you can have all 30 packs. ` : gap < 0 ? `All 30 packs cost ${money(-gap)} less than this cart. ` : 'All 30 packs cost the same as this cart. ');
        b.type = 'button'; b.className = 'btn line sm'; b.textContent = 'Switch to the set'; b.onclick = () => { cart = ['full-set']; save(); }; h.append(b);
      } else if (need > 0) h.append(`Add ${need} more ${need === 1 ? 'pack' : 'packs'} and the code ${COUPON} takes ${rule.off}% off.`);
      else if (!t.ok) h.append(`You have ${cart.length} packs. Enter ${COUPON} for ${rule.off}% off.`);
    }
    $('#c-count').textContent = t.set ? 'The Full Set' : `${cart.length} ${cart.length === 1 ? 'pack' : 'packs'}`;
    $('#c-sub').textContent = money(t.sub); $('#c-total').textContent = money(t.total);
    $$('.off').forEach(e => { e.hidden = !t.ok; }); $('#c-off').textContent = '\u2212' + money(t.sub - t.total);
    $('#c-msg').textContent = !code ? '' : !t.c ? 'That code isn’t valid.' : t.set ? `${code} is for single packs. The Full Set is already priced lower.` : t.ok ? `${code} applied: ${t.c.off}% off.` : `${code} needs ${t.c.min} packs or more. You have ${cart.length}.`;
    if (document.activeElement !== $('#c-code')) $('#c-code').value = code;
  }
  $$('[data-add]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.add;
    if (b.classList.contains('in')) { location.href = root + 'cart.html'; return; }
    cart = id === 'full-set' ? ['full-set'] : [...cart, id]; save();
  }));
  addEventListener('storage', e => { if (e.key === 'un-cart') { cart = load(); drawCart(); } });
  if ($('#c-form')) {
    const hold = () => !cfg.checkout ? 'Checkout opens soon. You can fill your cart now, and it stays saved on this device.'
      : cfg.payIn.includes(region.value) ? '' : 'We can only take payments from India right now. If you pay with an Indian bank or UPI, choose India at the top of the page. Otherwise write to hello@unfairnotes.online.';
    const tell = () => { $('#c-err').textContent = hold(); };
    region.addEventListener('change', tell); setTimeout(tell);
    const apply = () => { code = $('#c-code').value.trim().toUpperCase(); save(); $('#c-code').value = code; };
    $('#c-apply').addEventListener('click', apply);
    $('#c-code').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
    $('#c-form').addEventListener('submit', async e => {
      e.preventDefault(); const mail = $('#c-email'), err = $('#c-err'), pay = $('#c-pay'); err.textContent = '';
      if (!mail.value.trim() || !mail.checkValidity()) { err.textContent = 'Enter the email address where we should send your files.'; mail.focus(); return; }
      if (hold()) { tell(); return; }
      pay.disabled = true; pay.textContent = 'Opening payment…';
      try {
        const t = totals(), r = await fetch(cfg.checkout, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart, code: t.ok ? code : '', region: region.value, email: mail.value.trim(), shown: t.total }) }), d = await r.json();
        if (!d.url) throw new Error(d.error || ''); location.href = d.url;
      } catch (x) { err.textContent = x.message && !/fetch|JSON|Load/i.test(x.message) ? x.message : 'Payment didn’t open. Please try again, or write to hello@unfairnotes.online.'; pay.disabled = false; pay.textContent = 'Check out'; }
    });
  }
  if ($('#paid')) { cart = []; code = ''; save(); }
  addEventListener('pageshow', e => { if (e.persisted) { cart = load(); drawCart(); if ($('#c-pay')) { $('#c-pay').disabled = false; $('#c-pay').textContent = 'Check out'; } } });

  region.value = guess(); paint();

  // Home page: choose a situation, read its note. All eight notes are already in the page.
  const picks = $$('[data-pick]');
  const show = id => {
    picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === id));
    $$('[data-note]').forEach(n => { n.hidden = n.dataset.note !== id; });
  };
  picks.forEach(b => b.addEventListener('click', () => {
    show(b.dataset.pick);
    if (matchMedia('(max-width:860px)').matches) $('.out').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }));
  if (picks.length) show(picks[0].dataset.pick);
}
{
  const $$ = s => [...document.querySelectorAll(s)];
  // Shop filter
  const chips = $$('[data-filter]');
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => x.setAttribute('aria-pressed', x === c));
    $$('[data-tags]').forEach(li => { li.hidden = c.dataset.filter !== 'all' && !li.dataset.tags.split(' ').includes(c.dataset.filter); });
  }));
  // Only one note plays at a time, and changing note stops the audio
  const tracks = $$('audio');
  tracks.forEach(a => a.addEventListener('play', () => tracks.forEach(b => { if (b !== a) b.pause(); })));
  $$('[data-pick]').forEach(b => b.addEventListener('click', () => tracks.forEach(a => a.pause())));
  // Ad limit calculator
  const f = document.getElementById('calc');
  if (f) {
    const n = i => Math.max(0, parseFloat(document.getElementById(i).value) || 0), fmt = x => Math.round(x).toLocaleString('en');
    const run = () => {
      const left = n('c-price') - n('c-cost') - n('c-fees'), click = n('c-click'), out = document.getElementById('c-out'), say = document.getElementById('c-say');
      out.textContent = left > 0 ? fmt(left) : '0';
      document.getElementById('c-roas').textContent = left > 0 ? `Break-even ROAS: ${(n('c-price') / left).toFixed(1)}` : 'Break-even ROAS: not possible yet';
      if (left <= 0) say.textContent = 'You lose money before any ads. Fix the price or the cost first.';
      else if (!click) say.textContent = 'Add your cost per click to see how many buyers you need.';
      else { const need = click / left * 100; say.textContent = need > 100 ? 'One click costs more than a sale leaves you, so these ads can’t work yet.' : `To break even, about ${need < 10 ? (Math.ceil(need * 10) / 10) : Math.ceil(need)} of every 100 clicks must buy.`; }
    };
    f.addEventListener('input', run); f.addEventListener('submit', e => e.preventDefault()); run();
  }
}
