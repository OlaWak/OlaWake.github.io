{
  const root = document.documentElement, $ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('js');

  const menu = document.getElementById('menu'), links = document.getElementById('links');
  const show = on => { links.classList.toggle('on', on); menu.setAttribute('aria-expanded', on); };
  menu.addEventListener('click', () => show(!links.classList.contains('on')));
  links.addEventListener('click', () => show(false));

  // Opening picture: a warm light follows the cursor over the evening campus.
  // Without a cursor it settles on the clock tower.
  const hero = document.querySelector('.hero'), campus = document.querySelector('.campus');
  let goal = null, at = null, running = false;
  const home = () => ({ x: campus.offsetWidth * (innerWidth > 800 ? .69 : .56), y: campus.offsetHeight * (innerWidth > 800 ? .4 : .45), r: Math.max(210, innerWidth * .2) });
  const paint = () => { campus.style.setProperty('--x', at.x + 'px'); campus.style.setProperty('--y', at.y + 'px'); campus.style.setProperty('--r', at.r + 'px'); };
  const glide = () => {
    let far = 0;
    for (const k of ['x', 'y', 'r']) { const d = goal[k] - at[k]; at[k] += d * .09; far = Math.max(far, Math.abs(d)); }
    paint();
    if (far > .5) requestAnimationFrame(glide); else running = false;
  };
  const go = g => { goal = g; if (calm.matches) { at = { ...g }; paint(); } else if (!running) { running = true; requestAnimationFrame(glide); } };
  const place = () => { const h = home(); at = { ...h, r: calm.matches ? h.r : 0 }; paint(); go(h); };
  place(); addEventListener('resize', place);
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const b = campus.getBoundingClientRect(), k = b.width / campus.offsetWidth;
    go({ x: (e.clientX - b.left) / k, y: (e.clientY - b.top) / k, r: Math.max(260, innerWidth * .24) });
  });
  hero.addEventListener('pointerleave', () => go(home()));

  const nav = document.querySelector('.nav'), bar = document.getElementById('bar');
  const work = $('.work > li'), frames = $('.screen img'), line = document.querySelector('.path'), jobs = $('.path > li');
  const tabs = $('#links a').map(a => [a, document.querySelector(a.getAttribute('href'))]);
  let current = -1;
  const scrolled = () => {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('solid', y > 40);
    bar.style.transform = `scaleX(${y / Math.max(1, document.body.scrollHeight - vh)})`;
    if (!calm.matches && y < vh * 1.2) { campus.style.setProperty('--drop', y * .28 + 'px'); campus.style.setProperty('--zoom', 1.04 + y / vh * .1); }
    // The screen on the left shows the project being read
    let best = 0, near = 1e9;
    work.forEach((li, i) => { const b = li.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh / 2); if (d < near) { near = d; best = i; } });
    if (best !== current) {
      current = best;
      work.forEach((li, i) => li.classList.toggle('on', i === best));
      frames.forEach((f, i) => { f.classList.toggle('on', i === best); f.classList.toggle('gone', i < best); });
    }
    // The experience line fills in as you read down it
    const b = line.getBoundingClientRect(), tip = calm.matches ? 1e9 : vh * .62 - b.top;
    line.style.setProperty('--done', Math.min(1, Math.max(0, tip / b.height)));
    jobs.forEach(li => li.classList.toggle('on', tip > li.offsetTop + 8));
    let here = null; for (const t of tabs) if (t[1].getBoundingClientRect().top < vh * .45) here = t[0];
    tabs.forEach(t => t[0].classList.toggle('here', t[0] === here));
  };
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scrolled(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); scrolled();

  // Shop numbers count up once
  const shop = document.querySelector('.gold');
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect(); if (calm.matches) return;
    $('[data-n]', shop).forEach(el => {
      const full = el.textContent, end = parseInt(full.replace(/\D/g, ''), 10), t0 = performance.now();
      const run = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1500)); el.textContent = k < 1 ? Math.round(end * (1 - (1 - k) ** 4)).toLocaleString('en-US') : full; if (k < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    });
  }, { threshold: .3 });
  seen.observe(shop);

  const copy = document.getElementById('copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('owaked@uwo.ca'); copy.textContent = 'Email copied'; }
    catch { copy.textContent = 'Select the address to copy it'; }
    setTimeout(() => copy.textContent = 'Copy email', 2500);
  });
}
