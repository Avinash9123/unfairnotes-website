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
  const paint = () => $$('[data-price]').forEach(e => { e.textContent = cfg.prices[region.value][e.dataset.price]; });
  region.value = guess(); paint();
  region.addEventListener('change', () => { try { localStorage.setItem('un-region', region.value); } catch {} paint(); });

  // Phone menu
  const menu = $('#menu'), nav = $('#nav');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));

  // Buying
  const box = $('#order');
  $$('[data-buy]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.buy, link = cfg.links[id][region.value];
    if (link) { location.href = link; return; }
    $('#o-name').textContent = b.dataset.name;
    $('#o-region').textContent = cfg.prices[region.value].label;
    $('#o-price').textContent = cfg.prices[region.value][id === 'full-set' ? 'full' : 'pack'];
    box.style.setProperty('--edge', b.dataset.edge || 'var(--coral)');
    box.showModal();
  }));
  $('#o-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });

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
