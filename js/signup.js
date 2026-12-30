/* Free checklist form. ADDRESS is the sign-up program on AWS, ending in /signup.
   While it is empty, the form stays hidden on the guide pages. */
{
  const ADDRESS = 'https://5vn54zrgi4gi6ubhlvc6ku2sba0qmqvz.lambda-url.ap-southeast-2.on.aws/signup';
  document.querySelectorAll('.join').forEach(box => {
    const form = box.querySelector('form'), done = box.querySelector('.done'), err = box.querySelector('.err'), btn = form.querySelector('button'), mail = form.elements.email;
    if (!ADDRESS) { if (box.dataset.main === undefined) box.hidden = true; else { btn.disabled = true; btn.style.cursor = 'default'; err.textContent = 'This opens soon.'; } return; }
    const label = btn.textContent;
    form.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = '';
      if (!mail.value.trim() || !mail.checkValidity()) { err.textContent = 'Enter your email address, like name@company.com.'; mail.focus(); return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      const q = new URLSearchParams(location.search), from = [location.pathname.split('/').pop().replace('.html', '') || 'home', q.get('utm_source')].filter(Boolean).join(' ');
      try {
        const r = await fetch(ADDRESS, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: mail.value.trim(), company: form.elements.company.value, from }) }), d = await r.json();
        if (!d.ok) throw new Error(d.error || '');
        done.querySelector('b').textContent = mail.value.trim(); form.hidden = true; done.hidden = false; done.focus();
      } catch (x) { err.textContent = x.message && !/fetch|JSON|Load|network/i.test(x.message) ? x.message : 'That didn’t work. Check your connection and try again.'; }
      btn.disabled = false; btn.textContent = label;
    });
    done.querySelector('button').addEventListener('click', () => { done.hidden = true; form.hidden = false; mail.focus(); });
  });
  const joined = document.querySelector('.joined');
  if (joined && new URLSearchParams(location.search).has('joined')) joined.hidden = false;
  // Ticks are remembered on this device only.
  const ticks = [...document.querySelectorAll('.checks input')];
  let saved = []; try { saved = JSON.parse(localStorage.getItem('un-checks')) || []; } catch {}
  ticks.forEach((t, i) => { t.checked = saved.includes(i); t.addEventListener('change', () => { try { localStorage.setItem('un-checks', JSON.stringify(ticks.flatMap((x, n) => x.checked ? [n] : []))); } catch {} }); });
  const print = document.getElementById('print'); if (print) print.addEventListener('click', () => window.print());
}
