/* ==========================================================
   HOME — loader, poster hero, scroll choreography
   ========================================================== */
(() => {
const { $, $$ } = TD;
const products = TD.products;

/* ---------- product rail markup ---------- */
const track = $('.rail__track');
track.innerHTML = products.map((p, i) => TD.card(p, i)
  .replace('<div class="pc__media">', `<span class="rail__idx">${String(i + 1).padStart(2, '0')}</span><div class="pc__media">`)).join('') + `
  <a class="rail__end" href="shop.html" data-cursor="Shop">
    <span class="mono">Shop all →</span><h3>Every<br>piece.<br>Once.</h3>
  </a>`;

/* ---------- text prep ---------- */
$$('.split').forEach(TD.splitChars);

/* ---------------------------------------------------------
   HERO — wordmark fit, portrait, silver doodles
--------------------------------------------------------- */
const hero = $('.hero');
const words = $$('.hero__words');
const figs = $$('.hero__fig');            // [left, centre, right]
const ui = $('.hero__ui');

/* size the wordmark so THREAD spans the viewport (same size front + back) */
const fitWords = () => {
  const w1 = $('.hw1', words[0]);
  words.forEach(w => w.style.fontSize = '100px');
  const target = innerWidth * (innerWidth < 700 ? .96 : .94);
  const fs = 100 * target / w1.getBoundingClientRect().width;
  words.forEach(w => w.style.fontSize = fs + 'px');
};
fitWords();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(fitWords);
addEventListener('resize', fitWords);

const backChars  = $$('.hw', words[0]).flatMap(TD.splitChars);
const frontChars = $$('.hw', words[1]).flatMap(TD.splitChars);

/* horizontal placement: woman centred, men either side (offsets live in CSS --off) */
const placeFigs = () => figs.forEach(f => gsap.set(f, { xPercent: parseFloat(getComputedStyle(f).getPropertyValue('--off')) || -50 }));
placeFigs(); addEventListener('resize', placeFigs);

const models = $$('.hero__model');
gsap.set(backChars,  { yPercent: 105 });
gsap.set(frontChars, { yPercent: 105, opacity: 0 });
gsap.set(models, { y: 160, opacity: 0, filter: 'blur(14px)' });
gsap.set(['.hero__top', '.hero__side', '.hero__tag', '.hero__bottom'], { autoAlpha: 0, y: 24 });

const heroIntro = () => gsap.timeline({ defaults: { ease: 'expo.out' } })
  .to(backChars, { yPercent: 0, duration: 1.4, stagger: .045 })
  .to(models[1], { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.8, clearProps: 'filter' }, .25)
  .to([models[0], models[2]], { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.8, stagger: .12, clearProps: 'filter' }, .45)
  .to(frontChars, { yPercent: 0, opacity: 1, duration: 1.4, stagger: .045 }, .7)
  .to(['.hero__top', '.hero__side', '.hero__tag', '.hero__bottom'], { autoAlpha: 1, y: 0, duration: 1.1, stagger: .08 }, 1);

/* scroll: wordmark splits apart, men drift outward, centre rises */
gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
  .to(words.map(w => $('.hw1', w)), { xPercent: -22, ease: 'none' }, 0)
  .to(words.map(w => $('.hw2', w)), { xPercent: 22, ease: 'none' }, 0)
  .to(figs[1], { yPercent: -6, scale: 1.06, transformOrigin: '50% 100%', ease: 'none' }, 0)
  .to(figs[0], { x: () => -innerWidth * .08, yPercent: 4, ease: 'none' }, 0)
  .to(figs[2], { x: () => innerWidth * .08, yPercent: 2, ease: 'none' }, 0)
  .to(ui, { opacity: 0, ease: 'none', duration: .5 }, 0);

/* ---------------------------------------------------------
   LOADER (first visit per session) → HERO INTRO
--------------------------------------------------------- */
if (TD.firstVisit) {
  TD.lock(true);
  gsap.set('.nav', { yPercent: -200 });
  const imgReady = src => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = src; });
  const ready = Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : 0, ...$$('.hero__model').map(m => imgReady(m.currentSrc || m.src)), ...products.slice(0, 4).map(p => imgReady(TD.img(p.imgs[0])))]),
    new Promise(r => setTimeout(r, 3500)),
  ]);
  const counter = { v: 0 }, countEl = $('.loader__count');
  const loadIn = gsap.timeline()
    .fromTo(['.loader__mk', '.loader__word span'], { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: .12, ease: 'expo.out' })
    .to(counter, { v: 100, duration: TD.reduce ? .3 : 1.7, ease: 'power2.inOut', onUpdate: () => {
      countEl.textContent = String(Math.round(counter.v)).padStart(3, '0');
      gsap.set('.loader__bar i', { scaleX: counter.v / 100 });
      gsap.set('.mk--fill', { clipPath: `inset(${100 - counter.v}% 0 0 0)` }); } }, 0);
  Promise.all([ready, new Promise(r => loadIn.eventCallback('onComplete', r))]).then(() => {
    sessionStorage.setItem('td_seen', '1');
    fitWords();
    gsap.timeline({ onComplete: () => { $('.loader').remove(); TD.lock(false); ScrollTrigger.refresh(); TD.markEntered(); } })
      .to('.loader__mk', { scale: 1.12, duration: .35, ease: 'power2.out' })
      .to(['.loader__mk', '.loader__word span'], { yPercent: -115, duration: .7, stagger: .06, ease: 'expo.in' })
      .to(['.loader__meta', '.loader__bar'], { autoAlpha: 0, duration: .4 }, '<')
      .to('.loader__panel--top', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, '-=.15')
      .to('.loader__panel--bot', { yPercent: 100, duration: 1.2, ease: 'expo.inOut' }, '<')
      .add(heroIntro(), '-=.75')
      .to('.nav', { yPercent: 0, duration: 1, ease: 'expo.out' }, '-=2');
  });
} else {
  const l = $('.loader'); l && l.remove();
  TD.entered.then(heroIntro);
}

/* ---------------------------------------------------------
   REVEAL
--------------------------------------------------------- */
const revealTl = gsap.timeline({ scrollTrigger: { trigger: '.reveal', start: 'top top', end: 'bottom bottom', scrub: TD.touch ? true : 1 } });
if (TD.touch) {
  /* phones: clip-path is repainted on the main thread and lags behind iOS momentum scrolling (= vibration).
     Scale the whole frame instead — a pure GPU transform that stays locked to the finger. */
  gsap.set('.reveal__frame img', { scale: 1 });
  revealTl.fromTo('.reveal__frame', { scale: .62 }, { scale: 1.06, ease: 'power2.inOut', duration: 1, force3D: true });
} else {
  revealTl.fromTo('.reveal__frame', { clipPath: 'inset(22% 34% 22% 34% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
    .fromTo('.reveal__frame img', { scale: 1.35 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0);
}
revealTl
  .to('.reveal__shade', { opacity: 1, duration: .5 }, .55)
  .to('.reveal__kicker', { opacity: 1, duration: .3 }, .7)
  .to('.reveal__title span', { opacity: 1, y: 0, stagger: .08, duration: .4, ease: 'power3.out' }, .7)
  .to({}, { duration: .4 });

/* ---------------------------------------------------------
   MARQUEE — velocity reactive
--------------------------------------------------------- */
const marquees = $$('.marquee__track').map((el, i) =>
  gsap.fromTo(el, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 28, ease: 'none', repeat: -1 }));
const skew = gsap.quickTo('.marquee__track', 'skewX', { duration: .5, ease: 'power3' });
let skewT;
ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: s => {
  const v = s.getVelocity(), boost = gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 400);
  marquees.forEach(m => { m.timeScale(boost * s.direction); gsap.to(m, { timeScale: s.direction, duration: 1.2, overwrite: true, delay: .05 }); });
  skew(gsap.utils.clamp(-14, 14, v / -120)); clearTimeout(skewT); skewT = setTimeout(() => skew(0), 120);
}});

/* ---------------------------------------------------------
   WORN BY — calm, confident reveals (trust > tricks)
--------------------------------------------------------- */
gsap.from('.worn__aside > *', { y: 30, opacity: 0, stagger: .1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.worn__head', start: 'top 80%' } });
$$('.tcard').forEach((c, i) => gsap.from(c, { y: TD.touch ? 40 : 90, opacity: 0, duration: TD.touch ? .8 : 1.3, delay: TD.touch ? 0 : i * .1, ease: 'expo.out', clearProps: 'transform,opacity',
  scrollTrigger: { trigger: c, start: 'top 92%', once: true } }));
if (!TD.touch) $$('.tcard__img').forEach(f => gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut',
  scrollTrigger: { trigger: '.worn__cards', start: 'top 85%' }, delay: .1 + [...f.parentNode.parentNode.children].indexOf(f.parentNode) * .1 }));
gsap.from('.trust li', { y: 30, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.trust', start: 'top 92%' } });

/* ---------------------------------------------------------
   RAIL — pinned horizontal scroll
--------------------------------------------------------- */
{
  const dist = () => track.scrollWidth - innerWidth;
  const cur = $('.rail__cur');
  const railSkew = gsap.quickTo(track, 'skewX', { duration: .6, ease: 'power3' }); let rT;
  const hTween = gsap.to(track, { x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.rail', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: s => {
        gsap.set('.rail__bar i', { scaleX: s.progress });
        cur.textContent = String(Math.min(products.length, Math.floor(s.progress * products.length) + 1)).padStart(2, '0');
        railSkew(gsap.utils.clamp(-6, 6, s.getVelocity() / -350)); clearTimeout(rT); rT = setTimeout(() => railSkew(0), 140);
      } } });
  $$('.pc', track).forEach(c => {
    gsap.fromTo(c, { y: 120, rotate: 4 }, { y: 0, rotate: 0, ease: 'power2.out',
      scrollTrigger: { trigger: c, containerAnimation: hTween, start: 'left right', end: 'left 60%', scrub: true } });
  });
}

/* ---------------------------------------------------------
   SPOTLIGHT
--------------------------------------------------------- */
const spotImgs = $$('.spot__img'), spotNames = $$('.spot__name'), spotSide = $$('.spot__side figure');
let spotIdx = -1;
const setSpot = i => {
  if (i === spotIdx) return; spotIdx = i;
  spotNames.forEach((n, k) => n.classList.toggle('is-on', k === i));
  spotSide.forEach((n, k) => n.classList.toggle('is-on', k === i));
  gsap.to('.spot__numtrack', { yPercent: -100 / 3 * i, duration: .9, ease: 'expo.out' });
};
setSpot(0);
const spotTl = gsap.timeline({ scrollTrigger: { trigger: '.spot', start: 'top top', end: 'bottom bottom', scrub: 1,
  onUpdate: s => setSpot(s.progress < .36 ? 0 : s.progress < .74 ? 1 : 2) } });
spotTl.to($('img', spotImgs[0]), { scale: 1, duration: .8 }, 0);
[1, 2].forEach((k, j) => {
  const at = .7 + j * 1.15;
  spotTl.fromTo(spotImgs[k], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'power3.inOut' }, at)
        .fromTo($('img', spotImgs[k]), { scale: 1.35 }, { scale: 1, duration: 1, ease: 'power3.out' }, at)
        .to($('img', spotImgs[k - 1]), { yPercent: -12, scale: 1.1, duration: .8, ease: 'power3.inOut' }, at);
});
spotTl.to({}, { duration: .5 });

/* ---------------------------------------------------------
   TITLES / LOOKBOOK
--------------------------------------------------------- */
$$('.look__title, .worn__title').forEach(t => gsap.from($$('.char', t), { yPercent: 110, rotate: 8, opacity: 0, stagger: .02, duration: 1.1, ease: 'expo.out',
  scrollTrigger: { trigger: t, start: 'top 82%' } }));
$$('.lk').forEach(el => {
  const sp = parseFloat(el.dataset.speed) || 0;
  gsap.fromTo(el, { y: () => sp * 260 }, { y: () => sp * -260, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 12px)', duration: 1.4, ease: 'expo.out',
    scrollTrigger: { trigger: el, start: 'top 90%' } });
  gsap.fromTo($('img', el), { scale: 1.35, yPercent: -6 }, { scale: 1.05, yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
});
gsap.from('.look__quote', { x: 160, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '.look__quote', start: 'top 95%', end: 'top 55%', scrub: true } });

/* ---------------------------------------------------------
   DUALITY
--------------------------------------------------------- */
const du = $('.duality'), split = { v: 100, t: 50 };
let duActive = false;
ScrollTrigger.create({ trigger: du, start: 'top 60%', once: true, onEnter: () =>
  gsap.to(split, { v: 50, duration: 1.8, ease: 'expo.inOut', onComplete: () => duActive = true }) });
du.addEventListener('pointermove', e => {
  if (e.target.closest('.duality__info')) return;
  const b = du.getBoundingClientRect(); split.t = gsap.utils.clamp(4, 96, (e.clientX - b.left) / b.width * 100);
});
du.addEventListener('pointerleave', () => split.t = 50);
gsap.ticker.add(() => { if (duActive) split.v += (split.t - split.v) * .08; du.style.setProperty('--x', split.v.toFixed(2) + '%'); });
gsap.fromTo('.duality__side img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: du, start: 'top bottom', end: 'bottom top', scrub: true } });

/* ---------------------------------------------------------
   CTA + COUNTDOWN
--------------------------------------------------------- */
gsap.fromTo('.cta__fill', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
  scrollTrigger: { trigger: '.cta__big', start: 'top 85%', end: 'bottom 45%', scrub: true } });
gsap.from('.cta__timer > div', { y: 60, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.cta__timer', start: 'top 85%' } });
const nextDrop = () => { const n = new Date(), d = new Date(n); d.setUTCHours(14, 30, 0, 0);
  d.setUTCDate(d.getUTCDate() + ((5 - d.getUTCDay() + 7) % 7)); if (d <= n) d.setUTCDate(d.getUTCDate() + 7); return d; };
let dropAt = nextDrop();
const tEls = { d: $('[data-t=d]'), h: $('[data-t=h]'), m: $('[data-t=m]'), s: $('[data-t=s]') };
const tick = () => {
  let ms = dropAt - new Date(); if (ms <= 0) { dropAt = nextDrop(); ms = dropAt - new Date(); }
  const s = Math.floor(ms / 1000), p = v => String(v).padStart(2, '0');
  tEls.d.textContent = p(Math.floor(s / 86400)); tEls.h.textContent = p(Math.floor(s / 3600) % 24);
  tEls.m.textContent = p(Math.floor(s / 60) % 60); tEls.s.textContent = p(s % 60);
};
tick(); setInterval(tick, 1000);
})();
