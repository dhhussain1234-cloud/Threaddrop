/* ==========================================================
   PRODUCT — gallery, size picker, add-to-bag choreography
   ========================================================== */
(() => {
const { $, $$ } = TD;
const p = TD.get(new URLSearchParams(location.search).get('p'));
if (!p) return;

/* ---------- fill ---------- */
const typeLabel = p.type === 'hoodie' ? 'Hoodies' : 'Tees';
$('.crumb-cat').textContent = typeLabel; $('.crumb-cat').href = `shop.html?c=${p.type}`;
$('.crumb-name').textContent = p.t;
$('.info__title').textContent = p.t;
$('.price').textContent = TD.money(p.price);
$('.info__desc').textContent = p.desc;
const stock = $('.info__stock');
if (p.soldOut.length) { stock.classList.add('hot'); $('span', stock).textContent = `Only ${TD.SIZES.length - p.soldOut.length} sizes left`; }
else $('span', stock).textContent = p.tag === 'Low stock' ? 'Selling fast' : 'In stock — ships in 24h';
$('.li-details').innerHTML = TD.details(p).map(d => `<li>${d}</li>`).join('');
$('.li-care').innerHTML = TD.care.map(d => `<li>${d}</li>`).join('');

const gal = $('.gal');
gal.innerHTML = p.imgs.map((im, i) => `<figure class="gal__item" data-i="${i}"><img src="${TD.img(im)}" alt="${p.t} — view ${i + 1}" ${i > 1 ? 'loading="lazy"' : ''}><span class="gal__n mono">${String(i + 1).padStart(2, '0')} / ${String(p.imgs.length).padStart(2, '0')}</span></figure>`).join('');

const sizesEl = $('.sizes');
sizesEl.insertAdjacentHTML('beforeend', TD.SIZES.map(s => `<button data-size="${s}" ${p.soldOut.includes(s) ? 'disabled' : ''}>${s}</button>`).join(''));

$('.bigname__track').innerHTML = Array(6).fill(`<span>${p.t}</span>`).join('');
$('.rel__grid').innerHTML = TD.products.filter(x => x !== p)
  .sort((a, b) => (b.type === p.type) - (a.type === p.type)).slice(0, 4).map(TD.card).join('');

$('.sbar img').src = TD.img(p.imgs[0]);
$('.sbar__t b').textContent = p.t;
$('.sbar__t span').textContent = TD.money(p.price);

/* ---------- intro ---------- */
const chars = TD.splitChars($('.info__title'));
gsap.set(chars, { yPercent: 110, opacity: 0 });
gsap.set('.info > *:not(.info__title)', { opacity: 0, y: 30 });
gsap.set('.gal__item', { clipPath: 'inset(100% 0% 0% 0% round 14px)' });
TD.entered.then(() => gsap.timeline()
  .to('.gal__item', { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.3, stagger: .1, ease: 'expo.inOut' })
  .fromTo('.gal__item img', { scale: 1.3 }, { scale: 1, duration: 1.6, stagger: .1, ease: 'expo.out', clearProps: 'transform' }, '<')
  .to(chars, { yPercent: 0, opacity: 1, stagger: .025, duration: 1.1, ease: 'expo.out' }, .3)
  .to('.info > *:not(.info__title)', { opacity: 1, y: 0, stagger: .06, duration: 1, ease: 'expo.out' }, .45));

/* ---------- gallery: hover zoom + lightbox ---------- */
if (TD.fine) $$('.gal__item').forEach(f => {
  const img = $('img', f);
  f.addEventListener('pointerenter', () => f.classList.add('is-zoom'));
  f.addEventListener('pointerleave', () => { f.classList.remove('is-zoom'); img.style.transformOrigin = '50% 50%'; });
  f.addEventListener('pointermove', e => {
    const b = f.getBoundingClientRect();
    img.style.transformOrigin = `${(e.clientX - b.left) / b.width * 100}% ${(e.clientY - b.top) / b.height * 100}%`;
  });
});
const lb = $('.lb'), lbImg = $('img', lb); let lbI = 0, lbOpen = false;
const lbShow = (i, dir = 0) => {
  lbI = (i + p.imgs.length) % p.imgs.length;
  gsap.to(lbImg, { x: dir * -80, opacity: 0, duration: dir ? .25 : 0, ease: 'power2.in', onComplete: () => {
    lbImg.src = TD.img(p.imgs[lbI]);
    $('.lb__n').textContent = `${String(lbI + 1).padStart(2, '0')} / ${String(p.imgs.length).padStart(2, '0')}`;
    gsap.fromTo(lbImg, { x: dir * 80, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: 'expo.out' });
  }});
};
gal.addEventListener('click', e => {
  const f = e.target.closest('.gal__item'); if (!f) return;
  TD.lock(true); lbOpen = true; lbShow(+f.dataset.i);
  gsap.fromTo(lb, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 });
  gsap.fromTo(lbImg, { scale: .9 }, { scale: 1, duration: .8, ease: 'expo.out' });
});
const lbClose = () => { lbOpen = false; gsap.to(lb, { autoAlpha: 0, duration: .4 }); TD.lock(false); };
$('.lb__x').addEventListener('click', lbClose);
$('.lb__nav--p').addEventListener('click', () => lbShow(lbI - 1, -1));
$('.lb__nav--n').addEventListener('click', () => lbShow(lbI + 1, 1));
addEventListener('keydown', e => {
  if (!lbOpen) return;
  if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') lbShow(lbI - 1, -1); if (e.key === 'ArrowRight') lbShow(lbI + 1, 1);
});

/* ---------- size picker with sliding pill ---------- */
let size = null, qty = 1;
const pill = $('.sizes__pill');
const pick = btn => {
  size = btn.dataset.size;
  $$('.sizes button').forEach(b => b.classList.toggle('is-on', b === btn));
  const b = btn.getBoundingClientRect(), s = sizesEl.getBoundingClientRect();
  const first = pill.style.opacity !== '1';
  gsap.to(pill, { x: b.left - s.left, width: b.width, opacity: 1, duration: first ? 0 : .6, ease: 'expo.out' });
  if (first) gsap.fromTo(pill, { scale: .6 }, { scale: 1, duration: .6, ease: 'back.out(2)' });
  $('.size-cur').textContent = size;
  sizesEl.classList.remove('is-err'); gsap.to('.size__msg', { height: 0, duration: .3 });
};
$$('.sizes button').forEach(b => b.addEventListener('click', () => pick(b)));
addEventListener('resize', () => { const on = $('.sizes button.is-on'); if (on) { const b = on.getBoundingClientRect(), s = sizesEl.getBoundingClientRect(); gsap.set(pill, { x: b.left - s.left, width: b.width }); } });
const needSize = () => {
  sizesEl.classList.add('is-err');
  gsap.fromTo(sizesEl, { x: -10 }, { x: 0, duration: .6, ease: 'elastic.out(1.2,.25)' });
  gsap.to('.size__msg', { height: 'auto', duration: .4, ease: 'expo.out' });
  if (innerWidth < 900 || $('.sizes').getBoundingClientRect().top < 0) TD.scrollTo($('.opt__head'), { offset: -120 });
};

/* ---------- qty ---------- */
$$('[data-pq]').forEach(b => b.addEventListener('click', () => {
  const d = +b.dataset.pq, n = Math.max(1, Math.min(9, qty + d)); if (n === qty) return;
  qty = n; const sp = $('.pq');
  gsap.timeline().to(sp, { yPercent: d > 0 ? -100 : 100, opacity: 0, duration: .15, ease: 'power2.in' })
    .add(() => sp.textContent = qty).fromTo(sp, { yPercent: d > 0 ? 100 : -100 }, { yPercent: 0, opacity: 1, duration: .35, ease: 'expo.out' });
}));

/* ---------- add to bag: label roll + progress + fly ---------- */
const addBtn = $('.btn-add'), label = $('.btn-add__t span');
const roll = txt => gsap.timeline().to(label, { yPercent: -100, duration: .25, ease: 'power2.in' })
  .add(() => label.textContent = txt).fromTo(label, { yPercent: 100 }, { yPercent: 0, duration: .4, ease: 'expo.out' });
let busy = false;
const add = ({ go = false } = {}) => {
  if (!size) return needSize();
  if (busy) return; busy = true;
  roll('Adding…');
  gsap.fromTo('.btn-add__bar', { scaleX: 0 }, { scaleX: 1, duration: .7, ease: 'power2.inOut', onComplete: () => {
    TD.addToCart({ h: p.h, size, qty, from: $('.gal__item'), open: !go });
    roll('Added ✓');
    gsap.to('.btn-add__bar', { scaleX: 0, transformOrigin: '100% 50%', duration: .6, delay: .5, ease: 'power3.inOut', onComplete: () => gsap.set('.btn-add__bar', { transformOrigin: '0% 50%' }) });
    setTimeout(() => { roll('Add to bag'); busy = false; if (go) TD.go('checkout.html'); }, go ? 1100 : 1800);
  }});
};
addBtn.addEventListener('click', () => add());
$('.btn-buy').addEventListener('click', () => add({ go: true }));
$('.sbar__add').addEventListener('click', () => size ? add() : needSize());

/* sticky buy bar appears once the main button scrolls away */
ScrollTrigger.create({ trigger: '.buy', start: 'bottom top', endTrigger: '.rel', end: 'top 60%',
  onToggle: s => $('.sbar').classList.toggle('is-on', s.isActive) });

/* ---------- accordions ---------- */
$$('.acc__item').forEach(it => {
  const body = $('.acc__body', it);
  if (it.classList.contains('is-open')) gsap.set(body, { height: 'auto' });
  $('.acc__btn', it).addEventListener('click', () => {
    const open = !it.classList.contains('is-open');
    it.classList.toggle('is-open', open);
    gsap.to(body, { height: open ? 'auto' : 0, duration: .6, ease: 'expo.inOut', onComplete: () => ScrollTrigger.refresh() });
    if (open) gsap.from($$('li, p', body), { y: 14, opacity: 0, stagger: .04, duration: .6, ease: 'expo.out', delay: .1 });
  });
});

/* ---------- size guide modal ---------- */
const modal = $('.modal');
const mTl = gsap.timeline({ paused: true }).set(modal, { visibility: 'visible' })
  .to('.modal__veil', { opacity: 1, duration: .4 })
  .to('.modal__box', { opacity: 1, y: 0, scale: 1, duration: .7, ease: 'expo.out' }, '<')
  .from('.modal tr', { x: -20, opacity: 0, stagger: .05, duration: .5, ease: 'expo.out' }, '-=.5');
mTl.eventCallback('onReverseComplete', () => gsap.set(modal, { visibility: 'hidden' }));
$('.open-guide').addEventListener('click', () => { TD.lock(true); mTl.timeScale(1).play(); });
$$('.modal__x, .modal__veil').forEach(x => x.addEventListener('click', () => { TD.lock(false); mTl.timeScale(1.8).reverse(); }));

/* ---------- below the fold ---------- */
const bn = $('.bigname__track');
gsap.to(bn, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.bigname', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.from('.rel__head h2', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.rel', start: 'top 80%' } });
gsap.from('.rel__grid .pc', { y: 100, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.rel__grid', start: 'top 85%' } });
})();
