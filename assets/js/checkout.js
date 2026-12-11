/* ==========================================================
   CHECKOUT — live totals, discount, validation, success
   (demo: nothing is sent anywhere)
   ========================================================== */
(() => {
const { $, $$ } = TD;
const form = $('.co__form');
let discount = 0, placed = false;

if (!TD.cart.count()) {
  $('.co').innerHTML = `<div class="co__empty"><p class="mono" style="color:var(--blue);margin-bottom:18px">Checkout</p><h2>Your bag<br>is <em class="serif" style="color:var(--blue)">empty</em></h2>
    <a href="shop.html" class="btn btn--blue"><span class="btn__fill"></span><span class="btn__txt">Shop the drop</span><span class="btn__arrow">↗</span></a></div>`;
  TD.entered.then(() => gsap.from('.co__empty > *', { y: 60, opacity: 0, stagger: .1, duration: 1.1, ease: 'expo.out' }));
  return;
}

/* ---------- animated money ---------- */
const tw = new Map();
const setMoney = (el, v, prefix = '') => {
  const o = tw.get(el) || { v: 0 }; tw.set(el, o);
  gsap.to(o, { v, duration: .8, ease: 'expo.out', onUpdate: () => el.textContent = prefix + TD.money(o.v) });
};

const shipExtra = () => form.ship.value === 'exp' ? 199 : 0;
function renderSummary() {
  const n = TD.cart.count();
  $('.sum__n').textContent = `${n} item${n === 1 ? '' : 's'}`;
  $('.sum__items').innerHTML = TD.cart.items.map(i => {
    const p = TD.get(i.h);
    return `<div class="si"><div class="si__img"><img src="${TD.img(p.imgs[0])}" alt=""><b>${i.q}</b></div>
      <p class="si__t">${p.t}<span>Size ${i.s} · ${p.color}</span></p><p>${TD.money(p.price * i.q)}</p></div>`;
  }).join('');
  totals();
}
function totals() {
  const t = TD.totals(discount), ship = t.ship + shipExtra();
  setMoney($('.r-sub'), t.sub);
  $('.disc').style.display = t.disc ? '' : 'none';
  setMoney($('.r-disc'), t.disc, '− ');
  $('.r-ship').textContent = ship ? TD.money(ship) : 'Free';
  $('.ship-std').textContent = t.ship ? TD.money(t.ship) : 'Free';
  const total = t.sub - t.disc + ship;
  setMoney($('.r-tot'), total); setMoney($('.place__amt'), total);
}
renderSummary();
document.addEventListener('td:cart', () => { if (placed) return; TD.cart.count() ? renderSummary() : location.reload(); });
$$('input[name=ship]').forEach(r => r.addEventListener('change', totals));

/* ---------- discount ---------- */
$('.code__apply').addEventListener('click', () => {
  const c = $('#code').value.trim().toUpperCase(), msg = $('.code__msg');
  if (c === 'DROP10') {
    discount = .10; msg.textContent = '✓ DROP10 applied — 10% off'; msg.classList.remove('bad');
    gsap.fromTo('.disc', { backgroundColor: 'rgba(20,45,166,.15)' }, { backgroundColor: 'rgba(20,45,166,0)', duration: 1.4 });
  } else {
    discount = 0; msg.textContent = c ? 'That code isn’t valid' : 'Enter a code'; msg.classList.add('bad');
    gsap.fromTo('.code', { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1.2,.25)' });
  }
  totals();
});

/* ---------- steps progress follows form completion ---------- */
const req = $$('[required]', form);
const progress = () => {
  const done = req.filter(f => f.checkValidity()).length / req.length;
  gsap.to('.steps i:nth-of-type(1) b', { scaleX: Math.min(1, done * 1.0001), duration: .6, ease: 'expo.out' });
  $('.st2').classList.toggle('is-on', done > 0);
};
form.addEventListener('input', e => { e.target.closest('.field')?.classList.remove('is-bad'); progress(); });
form.addEventListener('change', progress);

/* ---------- intro ---------- */
gsap.set('.co h1, .demo, .steps, .fs, .place, .sum', { opacity: 0, y: 50 });
TD.entered.then(() => gsap.to('.co h1, .demo, .steps, .fs, .place, .sum', { opacity: 1, y: 0, stagger: .07, duration: 1.1, ease: 'expo.out' }));

/* ---------- place order ---------- */
form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = req.filter(f => !f.checkValidity());
  bad.forEach(f => f.closest('.field').classList.add('is-bad'));
  if (bad.length) {
    gsap.fromTo(bad.map(f => f.closest('.field')), { x: -10 }, { x: 0, duration: .7, stagger: .03, ease: 'elastic.out(1.2,.25)' });
    TD.scrollTo(bad[0].closest('.field'), { offset: -140 }); bad[0].focus({ preventScroll: true });
    return;
  }
  const btn = $('.place'); btn.disabled = true;
  $('.place__t').textContent = 'Placing order…';
  gsap.to('.steps i:nth-of-type(2) b', { scaleX: 1, duration: 1.4, ease: 'power2.inOut' });
  gsap.to('.place__bar', { scaleX: 1, duration: 1.4, ease: 'power2.inOut', onComplete: success });
});

function success() {
  placed = true;
  const id = 'TD-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  $('.done__id').textContent = `Order ${id}`;
  $('.done__mail').textContent = $('#email').value;
  $('.done__thumbs').innerHTML = TD.cart.items.slice(0, 5).map(i => `<img src="${TD.img(TD.get(i.h).imgs[0])}" alt="">`).join('');
  $('.done__lines').innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 5.7 + 3) % 100}%"></i>`).join('');
  const title = $('.done__title'), chars = TD.splitChars(title);
  const circle = $('.done circle'), check = $('.done path');
  [circle, check].forEach(el => { const L = el.getTotalLength(); gsap.set(el, { strokeDasharray: L, strokeDashoffset: L }); });
  TD.lock(true);
  gsap.timeline({ onComplete: () => TD.cart.clear() })
    .set('.done', { visibility: 'visible' })
    .to('.done', { clipPath: 'circle(150% at 50% 50%)', duration: 1.2, ease: 'expo.inOut' })
    .fromTo('.done__lines i', { yPercent: 0 }, { yPercent: 400, duration: 1.6, stagger: { each: .05, from: 'random' }, ease: 'power2.in' }, .3)
    .to(circle, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' }, .7)
    .to(check, { strokeDashoffset: 0, duration: .5, ease: 'power3.out' }, 1.4)
    .from(chars, { yPercent: 100, opacity: 0, stagger: .025, duration: 1, ease: 'expo.out' }, 1.2)
    .from('.done p, .done__thumbs img, .done .btn', { y: 30, opacity: 0, stagger: .06, duration: .9, ease: 'expo.out' }, 1.5);
}
})();
