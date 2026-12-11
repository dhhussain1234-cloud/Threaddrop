/* ==========================================================
   SHOP — Flip-animated filter / sort / density
   ========================================================== */
(() => {
gsap.registerPlugin(Flip);
const { $, $$ } = TD;
const grid = $('.grid');
const params = new URLSearchParams(location.search);

grid.innerHTML = TD.products.map(TD.card).join('') + `
  <a class="promo" href="shop.html?c=hoodie" data-type="promo" data-cursor="Shop">
    <img src="${TD.img('q9')}" alt="">
    <span class="mono">Hoodie season</span>
    <h3>Almost<br>gone.</h3>
    <span class="btn"><span class="btn__fill"></span><span class="btn__txt">Shop hoodies</span><span class="btn__arrow">↗</span></span>
  </a>
  <p class="grid__empty mono">Nothing here yet. Next drop soon.</p>`;
// promo sits after the 4th card
grid.insertBefore($('.promo', grid), $$('.pc', grid)[4]);

let filter = ['tee', 'hoodie'].includes(params.get('c')) ? params.get('c') : 'all';
let sort = 'featured';
const items = () => $$('.pc, .promo', grid);
const labels = { all: 'All drops', tee: 'Tees', hoodie: 'Hoodies' };

/* ---------- head title ---------- */
const title = $('.ph-title');
const setTitle = (animate) => {
  const n = filter === 'all' ? TD.products.length : TD.products.filter(p => p.type === filter).length;
  title.textContent = labels[filter];
  $('.ph-count').textContent = `(${String(n).padStart(2, '0')})`;
  $('.crumb-cat').textContent = filter === 'all' ? 'Shop all' : labels[filter];
  const chars = TD.splitChars(title);
  if (animate) gsap.from(chars, { yPercent: 100, opacity: 0, rotate: 6, stagger: .03, duration: 1, ease: 'expo.out' });
  return chars;
};
const firstChars = setTitle(false);
gsap.set(firstChars, { yPercent: 110, opacity: 0 });
gsap.set('.ph-count, .phead__sub, .phead__crumb, .phead__strip', { opacity: 0, y: 20 });
TD.entered.then(() => {
  gsap.timeline()
    .to(firstChars, { yPercent: 0, opacity: 1, stagger: .035, duration: 1.2, ease: 'expo.out' })
    .to('.ph-count, .phead__sub, .phead__crumb, .phead__strip', { opacity: 1, y: 0, stagger: .08, duration: 1, ease: 'expo.out' }, '-=.9');
});

/* ---------- chips pill ---------- */
const pill = $('.chips__pill');
const movePill = (btn, instant) => {
  const b = btn.getBoundingClientRect(), p = btn.parentElement.getBoundingClientRect();
  gsap.to(pill, { x: b.left - p.left, width: b.width, duration: instant ? 0 : .7, ease: 'expo.out' });
  $$('.chips button').forEach(x => x.classList.toggle('is-on', x === btn));
};

/* ---------- apply (with Flip) ---------- */
function apply(animate = true) {
  const els = items();
  const state = Flip.getState(els);
  els.forEach(el => {
    const t = el.dataset.type;
    const show = t === 'promo' ? (filter === 'all' && sort === 'featured') : (filter === 'all' || t === filter);
    el.style.display = show ? '' : 'none';
  });
  const cards = $$('.pc', grid);
  const by = {
    featured: (a, b) => a.dataset.i - b.dataset.i,
    low: (a, b) => a.dataset.price - b.dataset.price,
    high: (a, b) => b.dataset.price - a.dataset.price,
    az: (a, b) => $('h3', a).textContent.localeCompare($('h3', b).textContent),
  }[sort];
  cards.sort(by).forEach(c => grid.insertBefore(c, $('.grid__empty', grid)));
  if (sort === 'featured') grid.insertBefore($('.promo', grid), $$('.pc', grid)[4]);
  if (!animate) return;
  Flip.from(state, {
    duration: .9, ease: 'expo.inOut', stagger: .03, absolute: true, nested: true, prune: true,
    onEnter: el => gsap.fromTo(el, { opacity: 0, scale: .85, y: 60 }, { opacity: 1, scale: 1, y: 0, duration: .9, ease: 'expo.out', stagger: .05, delay: .2 }),
    onLeave: el => gsap.to(el, { opacity: 0, scale: .85, duration: .5, ease: 'power3.in' }),
    onComplete: () => ScrollTrigger.refresh(),
  });
}

$$('.chips button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.f === filter) return;
  filter = b.dataset.f; movePill(b);
  history.replaceState(null, '', filter === 'all' ? 'shop.html' : `shop.html?c=${filter}`);
  setTitle(true); apply();
  $$('.nav__links a').forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === (filter === 'all' ? 'shop.html' : `shop.html?c=${filter}`)));
}));

/* sort menu */
const sortEl = $('.sort'), menu = $('.sort__menu');
const menuTl = gsap.timeline({ paused: true }).set(menu, { visibility: 'visible' })
  .to(menu, { clipPath: 'inset(0 0 0% 0 round 14px)', duration: .5, ease: 'expo.out' })
  .from($$('button', menu), { y: -10, opacity: 0, stagger: .04, duration: .4, ease: 'expo.out' }, '-=.35');
const toggleMenu = on => { sortEl.classList.toggle('is-open', on); on ? menuTl.play() : menuTl.reverse(); };
$('.sort__btn').addEventListener('click', e => { e.stopPropagation(); toggleMenu(!sortEl.classList.contains('is-open')); });
document.addEventListener('click', () => sortEl.classList.contains('is-open') && toggleMenu(false));
$$('button', menu).forEach(b => b.addEventListener('click', () => {
  sort = b.dataset.s;
  $$('button', menu).forEach(x => x.classList.toggle('is-on', x === b));
  $('.sort__cur').textContent = b.textContent.replace('Price: ', '');
  apply();
}));

/* density */
$$('.dens button').forEach(b => b.addEventListener('click', () => {
  const state = Flip.getState(items());
  grid.dataset.cols = b.dataset.c; grid.style.setProperty('--cols', b.dataset.c);
  $$('.dens button').forEach(x => x.classList.toggle('is-on', x === b));
  Flip.from(state, { duration: .9, ease: 'expo.inOut', stagger: .015, nested: true, onComplete: () => ScrollTrigger.refresh() });
}));

/* ---------- init ---------- */
movePill($(`.chips button[data-f="${filter}"]`), true);
if (filter !== 'all') { setTitle(false); }
apply(false);
document.fonts && document.fonts.ready.then(() => movePill($('.chips button.is-on'), true));
addEventListener('resize', () => movePill($('.chips button.is-on'), true));

/* entrance: cards rise in batches as you scroll */
gsap.set(items(), { opacity: 0, y: 80 });
TD.entered.then(() => ScrollTrigger.batch(items(), {
  start: 'top 92%', once: true,
  onEnter: b => gsap.to(b, { opacity: 1, y: 0, stagger: .09, duration: 1.1, ease: 'expo.out', overwrite: true }),
}));

})();
