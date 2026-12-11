/* ==========================================================
   THREAD DROP — core: chrome, smooth scroll, cart, transitions
   ========================================================== */
(() => {
gsap.registerPlugin(ScrollTrigger);
TD.touch = matchMedia('(hover: none), (pointer: coarse)').matches;
/* phones: the address bar showing/hiding fires resize -> pinned sections re-measure and jump. Ignore it. */
ScrollTrigger.config({ ignoreMobileResize: true });
if (TD.touch) document.documentElement.classList.add('is-touch');
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
TD.$ = $; TD.$$ = $$;
TD.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
TD.fine   = matchMedia('(hover: hover) and (pointer: fine)').matches;
const page = document.body.dataset.page || '';
const params = new URLSearchParams(location.search);

/* ---------------------------------------------------------
   CHROME (injected once per page)
--------------------------------------------------------- */
TD.MARK = '<svg class="mk" viewBox="320 290 1293 1358" fill="currentColor" aria-hidden="true"><path d="M546 306 761 412 972 320 1173 417 1392 311V511H546Z"/><path d="M340 558H1593V741H1058V1262H875V1093H340V910H875V741H340Z"/><path d="M1098 910H1593V1093H1098Z"/><path d="M340 1000C340 1355 620 1628 966 1628 1312 1628 1593 1355 1593 1000V1093H1401C1345 1355 1140 1444 966 1444 792 1444 585 1355 532 1093H340Z"/></svg>';
const navLink = (href, label, key) => `<a href="${href}" class="mono ${key ? 'is-active' : ''}">${label}</a>`;
const cat = params.get('c');
document.body.insertAdjacentHTML('afterbegin', `
<div class="pt" aria-hidden="true">${'<div class="pt__col"></div>'.repeat(5)}<div class="pt__mark">${TD.MARK}<span>${document.body.dataset.title || 'Thread Drop'}</span></div></div>
<div class="grain" aria-hidden="true"></div>

<div class="progress" aria-hidden="true"><i></i></div>
<header class="nav">
  <a href="index.html" class="nav__logo" aria-label="Thread Drop — home">${TD.MARK}<span class="logo-word"></span></a>
  <nav class="nav__links">
    ${navLink('index.html', 'Home', page === 'home')}
    ${navLink('shop.html', 'Shop all', page === 'shop' && !cat)}
    ${navLink('shop.html?c=tee', 'Tees', page === 'shop' && cat === 'tee')}
    ${navLink('shop.html?c=hoodie', 'Hoodies', page === 'shop' && cat === 'hoodie')}
    ${navLink('index.html#lookbook', 'Lookbook')}
  </nav>
  <div class="nav__right">
    <button class="nav__bag" data-open-cart data-magnetic aria-label="Open bag">
      <span class="bag" aria-hidden="true">
        <svg class="bag__back" viewBox="0 0 32 32"><path d="M11 13.5V9.5a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M7.2 11h17.6l.6 3H6.6z" fill="#0c1d7c"/></svg>
        <span class="bag__slot"></span>
        <svg class="bag__front" viewBox="0 0 32 32"><path d="M6.6 13.2h18.8l1.3 13.9a2.2 2.2 0 0 1-2.2 2.4H7.5a2.2 2.2 0 0 1-2.2-2.4z" fill="currentColor"/><path d="M11 13.2v2.2M21 13.2v2.2" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>
      </span>
      <span class="nav__count">0</span>
    </button>
    <button class="nav__menu" aria-label="Menu"><span></span></button>
  </div>
</header>
<div class="mmenu" aria-hidden="true">
  <div class="mmenu__top">
    <a href="index.html" class="mmenu__brand" aria-label="Thread Drop — home">${TD.MARK}<span class="logo-word"></span></a>
    <button class="mmenu__close" aria-label="Close menu"><span></span><span></span></button>
  </div>
  <nav class="mmenu__links">
    ${[['index.html', 'Home', page === 'home'], ['shop.html', 'Shop all', page === 'shop' && !cat], ['shop.html?c=tee', 'Tees', page === 'shop' && cat === 'tee'],
       ['shop.html?c=hoodie', 'Hoodies', page === 'shop' && cat === 'hoodie'], ['index.html#lookbook', 'Lookbook', false]].map(([h, l, on], i) =>
      `<a href="${h}" class="mmenu__link ${on ? 'is-active' : ''}"><i class="mono">0${i + 1}</i><span>${l}</span><b>↗</b></a>`).join('')}
  </nav>
  <div class="mmenu__feat">
    <p class="mono">New this drop</p>
    <div class="mmenu__cards">
      ${['rise-from-the-ashes', 'black-hoodie-logo'].map(h => TD.get(h)).filter(Boolean).map(p =>
        `<a href="${TD.url(p)}" class="mmenu__card"><img src="${TD.img(p.imgs[0])}" alt="" loading="lazy"><span><b>${p.t}</b><em class="mono">${TD.money(p.price)}</em></span></a>`).join('')}
    </div>
  </div>
  <div class="mmenu__foot">
    <button class="mmenu__bag" data-open-cart><span>Your bag</span><span class="mono"><span class="cart__n">0</span> items →</span></button>
    <p class="mono">Limited run · Zero restock · Shipping pan India</p>
  </div>
</div>
<aside class="cart" aria-label="Shopping bag">
  <div class="cart__veil" data-close-cart></div>
  <div class="cart__panel">
    <div class="cart__head"><h3>Your bag<sup class="cart__n">0</sup></h3><button class="cart__x" data-close-cart aria-label="Close bag">✕</button></div>
    <div class="cart__ship"><p class="cart__shipmsg"></p><div class="cart__meter"><i></i></div></div>
    <div class="cart__items"></div>
    <div class="cart__empty"><h4>Bag's<br>empty.</h4><p>The drop won't wait. Neither should you.</p>
      <a href="shop.html" class="btn btn--blue"><span class="btn__fill"></span><span class="btn__txt">Shop the drop</span><span class="btn__arrow">↗</span></a></div>
    <div class="cart__foot">
      <div class="cart__row"><span>Subtotal</span><span class="cart__sub">Rs. 0</span></div>
      <div class="cart__row"><span>Shipping</span><span class="cart__shipv">—</span></div>
      <div class="cart__row cart__row--total"><span>TOTAL</span><span class="cart__tot">Rs. 0</span></div>
      <a href="checkout.html" class="btn btn--blue btn--full"><span class="btn__fill"></span><span class="btn__txt">Checkout</span><span class="btn__arrow">→</span></a>
      <p class="cart__note mono">UPI · Cash on delivery at checkout</p>
    </div>
  </div>
</aside>
<div class="toast" role="status" aria-live="polite"><img alt=""><div><b></b><span class="mono"></span></div></div>`);

const footHost = $('[data-footer]');
if (footHost) footHost.outerHTML = `
<footer class="foot">
  <div class="foot__top">
    <form class="foot__news" onsubmit="event.preventDefault();this.classList.add('is-done')">
      <h4>Move first.<br><span class="serif">Get the drop alert.</span></h4>
      <div class="foot__field"><input type="email" required placeholder="you@email.com" aria-label="Email"><button class="mono">Join →</button></div>
      <p class="foot__ok mono">You're on the list.</p>
    </form>
    <div class="foot__col mono"><p>Shop</p><a href="shop.html">All drops</a><a href="shop.html?c=tee">T-shirts</a><a href="shop.html?c=hoodie">Hoodies</a></div>
    <div class="foot__col mono"><p>Help</p><a href="https://threaddrop.in/policies/refund-policy">Exchange / Return</a><a href="https://threaddrop.in/policies/shipping-policy">Shipping</a><a href="https://threaddrop.in/pages/faq">FAQ</a></div>
    <div class="foot__col mono"><p>Follow</p><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a><a href="https://threaddrop.in/" target="_blank" rel="noopener">threaddrop.in</a></div>
  </div>
  <div class="foot__brand">${TD.MARK}<span class="logo-word" role="img" aria-label="Thread Drop"></span></div>
  <div class="foot__bar mono"><span>© 2026 Thread Drop — premium unisex streetwear</span><span>Shipping pan India</span></div>
  <div class="foot__mega" aria-hidden="true">${[...'THREADDROP'].map(c => `<span>${c}</span>`).join('')}</div>
</footer>`;

/* ---------------------------------------------------------
   TEXT SPLIT
--------------------------------------------------------- */
TD.splitChars = el => {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) return f.appendChild(document.createTextNode(' '));
        const word = document.createElement('span'); word.className = 'word';
        [...w].forEach(ch => { const s = document.createElement('span'); s.className = 'char'; s.textContent = ch; word.appendChild(s); });
        f.appendChild(word);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
  });
  walk(el); return $$('.char', el);
};

/* ---------------------------------------------------------
   SMOOTH SCROLL
--------------------------------------------------------- */
TD.lenis = null;
if (!TD.reduce) {
  TD.lenis = new Lenis({ lerp: .085, smoothWheel: true });
  TD.lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => TD.lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
TD.lock   = on => { document.body.classList.toggle('is-locked', on); TD.lenis && (on ? TD.lenis.stop() : TD.lenis.start()); };
TD.scrollTo = (t, o = {}) => TD.lenis ? TD.lenis.scrollTo(t, { duration: 1.5, ...o }) : (typeof t === 'number' ? scrollTo(0, t) : t.scrollIntoView({ behavior: 'smooth' }));

/* ---------------------------------------------------------
   CART STORE
--------------------------------------------------------- */
const KEY = 'td_cart_v1';
const cart = {
  items: (() => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } })().filter(i => TD.get(i.h)),
  save() { localStorage.setItem(KEY, JSON.stringify(this.items)); render(); },
  count() { return this.items.reduce((a, i) => a + i.q, 0); },
  subtotal() { return this.items.reduce((a, i) => a + TD.get(i.h).price * i.q, 0); },
  add(h, s, q = 1) { const f = this.items.find(i => i.h === h && i.s === s); f ? f.q = Math.min(9, f.q + q) : this.items.unshift({ h, s, q }); this.lastAdded = h + s; this.save(); },
  set(h, s, q) { const f = this.items.find(i => i.h === h && i.s === s); if (!f) return; if (q <= 0) this.items = this.items.filter(i => i !== f); else f.q = Math.min(9, q); this.save(); },
  clear() { this.items = []; this.save(); },
};
TD.cart = cart;
TD.totals = (discount = 0) => {
  const sub = cart.subtotal(), disc = Math.round(sub * discount);
  const ship = sub === 0 || sub - disc >= TD.FREE_SHIP ? 0 : TD.SHIP_FEE;
  return { sub, disc, ship, total: sub - disc + ship };
};

const elCart = $('.cart'), elItems = $('.cart__items');
function render() {
  const n = cart.count();
  $$('.nav__count, .cart__n').forEach(e => e.textContent = n);
  $$('.nav__bag').forEach(b => { b.classList.toggle('has-items', n > 0); b.setAttribute('aria-label', `Open bag, ${n} item${n === 1 ? '' : 's'}`); });
  elCart.classList.toggle('is-empty', n === 0);
  const t = TD.totals();
  $('.cart__sub').textContent = TD.money(t.sub);
  $('.cart__shipv').textContent = t.ship ? TD.money(t.ship) : 'Free';
  $('.cart__tot').textContent = TD.money(t.total);
  const left = TD.FREE_SHIP - t.sub;
  $('.cart__shipmsg').innerHTML = left > 0 ? `You're <b>${TD.money(left)}</b> away from free shipping` : `<b>Free shipping unlocked.</b> Nice.`;
  gsap.to('.cart__meter i', { scaleX: Math.min(1, t.sub / TD.FREE_SHIP), duration: 1, ease: 'expo.out' });
  elItems.innerHTML = cart.items.map(i => {
    const p = TD.get(i.h);
    return `<div class="ci" data-h="${i.h}" data-s="${i.s}">
      <a href="${TD.url(p)}" class="ci__img"><img src="${TD.img(p.imgs[0])}" alt="${p.t}"></a>
      <div><a href="${TD.url(p)}" class="ci__t">${p.t}</a><p class="ci__meta mono">Size ${i.s} · ${p.color}</p>
        <div class="qty"><button data-q="-1" aria-label="Less">−</button><div class="qty__n"><span>${i.q}</span></div><button data-q="1" aria-label="More">+</button></div></div>
      <div><p class="ci__price">${TD.money(p.price * i.q)}</p><button class="ci__rm mono" data-rm>Remove</button></div>
    </div>`;
  }).join('');
  if (cart.lastAdded) {
    const el = $$('.ci', elItems).find(e => e.dataset.h + e.dataset.s === cart.lastAdded);
    el && gsap.fromTo(el, { backgroundColor: 'rgba(20,45,166,.14)' }, { backgroundColor: 'rgba(20,45,166,0)', duration: 1.6, delay: .3 });
    cart.lastAdded = null;
  }
  document.dispatchEvent(new CustomEvent('td:cart'));
}
elItems.addEventListener('click', e => {
  const row = e.target.closest('.ci'); if (!row) return;
  const { h, s } = row.dataset, item = cart.items.find(i => i.h === h && i.s === s);
  const qb = e.target.closest('[data-q]');
  if (qb) {
    const d = +qb.dataset.q, nq = item.q + d;
    if (nq <= 0) return removeRow(row, h, s);
    const span = $('.qty__n span', row);
    gsap.to(span, { yPercent: d > 0 ? -100 : 100, opacity: 0, duration: .18, ease: 'power2.in', onComplete: () => {
      cart.set(h, s, nq);
    }});
  }
  if (e.target.closest('[data-rm]')) removeRow(row, h, s);
});
function removeRow(row, h, s) {
  gsap.timeline({ onComplete: () => cart.set(h, s, 0) })
    .to(row, { x: 60, opacity: 0, duration: .35, ease: 'power2.in' })
    .to(row, { height: 0, paddingTop: 0, paddingBottom: 0, duration: .35, ease: 'power3.inOut' });
}

/* drawer open / close */
const drawerTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
  .set(elCart, { visibility: 'visible' })
  .to('.cart__veil', { opacity: 1, duration: .5 }, 0)
  .to('.cart__panel', { x: 0, duration: .9 }, 0)
  .fromTo('.cart__head, .cart__ship, .cart__foot, .cart__empty', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, duration: .8 }, .15);
TD.openCart = () => {
  TD.lock(true); drawerTl.timeScale(1).play();
  gsap.fromTo($$('.ci', elItems), { x: 50, opacity: 0 }, { x: 0, opacity: 1, stagger: .06, duration: .8, ease: 'expo.out', delay: .2 });
};
TD.closeCart = () => { drawerTl.timeScale(1.6).reverse(); TD.lock(false); };
drawerTl.eventCallback('onReverseComplete', () => gsap.set(elCart, { visibility: 'hidden' }));
document.addEventListener('click', e => {
  if (e.target.closest('[data-open-cart]')) { e.preventDefault(); TD.openCart(); }
  if (e.target.closest('[data-close-cart]')) TD.closeCart();
});
addEventListener('keydown', e => e.key === 'Escape' && drawerTl.progress() > 0 && TD.closeCart());

/* ---------------------------------------------------------
   FLY TO CART + TOAST
--------------------------------------------------------- */
const toast = $('.toast'); let toastT;
TD.toast = (p, size) => {
  $('img', toast).src = TD.img(p.imgs[0]);
  $('b', toast).textContent = p.t;
  $('span', toast).textContent = `Size ${size} — added to bag`;
  clearTimeout(toastT);
  gsap.to(toast, { y: 0, duration: .8, ease: 'expo.out', overwrite: true });
  toastT = setTimeout(() => gsap.to(toast, { y: 140, duration: .6, ease: 'expo.in' }), 2600);
};
gsap.set(toast, { xPercent: -50, y: 140 });

TD.addToCart = ({ h, size, from, open = false, qty = 1 }) => {
  const p = TD.get(h);
  const btn = $('.nav__bag'), bag = $('.bag', btn), slot = $('.bag__slot', btn), badge = $('.nav__count', btn);
  $('.nav').classList.remove('is-hidden');
  gsap.killTweensOf(bag);

  /* badge: pop the new number + a floating "+n" notification */
  const notify = () => {
    cart.add(h, size, qty);
    gsap.fromTo(badge, { scale: 0.2 }, { scale: 1, duration: .9, ease: 'elastic.out(1.1,.4)', clearProps: 'transform' });
    const plus = document.createElement('span');
    plus.className = 'bag__plus'; plus.textContent = '+' + qty;
    btn.appendChild(plus);
    gsap.timeline({ onComplete: () => plus.remove() })
      .fromTo(plus, { y: 6, scale: .4, opacity: 0 }, { y: -26, scale: 1, opacity: 1, duration: .55, ease: 'back.out(2.4)' })
      .to(plus, { y: -44, opacity: 0, duration: .5, ease: 'power2.in' }, '+=.45');
    const ring = document.createElement('i');
    ring.className = 'bag__ring'; btn.appendChild(ring);
    gsap.fromTo(ring, { scale: .6, opacity: .9 }, { scale: 1.9, opacity: 0, duration: .9, ease: 'expo.out', onComplete: () => ring.remove() });
    open ? TD.openCart() : TD.toast(p, size);
  };

  /* bag: grows to receive, swallows, squashes, settles */
  const swallow = (fromRect) => {
    const s = slot.getBoundingClientRect(), w = s.width * .62;
    const mini = document.createElement('img');
    mini.className = 'bag__item'; mini.src = TD.img(p.imgs[0]); mini.alt = '';
    slot.appendChild(mini);
    const startX = fromRect ? fromRect.left + fromRect.width / 2 - s.left - w / 2 : (s.width - w) / 2;
    const startY = fromRect ? fromRect.top + fromRect.height / 2 - s.top - w * 1.2 / 2 : -w * 1.4;
    gsap.set(mini, { width: w, height: w * 1.2, x: startX, y: startY, rotate: -12 });
    gsap.timeline({ onComplete: () => mini.remove() })
      .to(mini, { x: (s.width - w) / 2, y: s.height * .46, rotate: 4, scale: .7, transformOrigin: '50% 0%', duration: .38, ease: 'power2.in' })
      .set(mini, { opacity: 0 })
      .to(bag, { scaleX: 1.42, scaleY: 1.18, duration: .14, ease: 'power2.out' }, '-=.08')
      .add(notify)
      .to(bag, { scale: 1, duration: .9, ease: 'elastic.out(1.1,.35)' })
      .fromTo(bag, { rotate: -10 }, { rotate: 0, duration: .9, ease: 'elastic.out(1,.3)' }, '<');
  };

  if (!from || TD.reduce) {
    if (TD.reduce) return notify();
    gsap.to(bag, { scale: 1.35, duration: .3, ease: 'back.out(2)', onComplete: () => swallow() });
    return;
  }

  /* the product card lifts off, arcs over and shrinks above the bag's mouth */
  const a = from.getBoundingClientRect(), bs = slot.getBoundingClientRect();
  const ghost = document.createElement('div');
  ghost.className = 'fly';
  ghost.innerHTML = `<img src="${TD.img(p.imgs[0])}" alt="">`;
  Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.appendChild(ghost);
  const endW = bs.width * .62, sc = endW / a.width;
  const tx = bs.left + bs.width / 2 - (a.left + a.width / 2);
  const ty = bs.top - endW * 1.1 - (a.top + a.height / 2);
  gsap.timeline({ onComplete: () => { const r = ghost.getBoundingClientRect(); ghost.remove(); swallow(r); } })
    .to(ghost, { scale: 1.05, rotate: -4, duration: .22, ease: 'power2.out' })
    .to(ghost, { x: tx, duration: .85, ease: 'power3.inOut' }, '>-0.05')
    .to(ghost, { y: ty, duration: .85, ease: 'back.in(1.2)' }, '<')
    .to(ghost, { scale: sc, rotate: -12, borderRadius: 6, duration: .85, ease: 'power3.in' }, '<')
    .to(bag, { scale: 1.35, duration: .35, ease: 'back.out(2.2)' }, '-=.4');
};
/* quick-add (size buttons on any product card) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const card = b.closest('.pc');
  TD.addToCart({ h: b.dataset.add, size: b.dataset.size, from: card && $('.pc__media', card) });
});

/* product card markup (shared by home + shop + product) */
TD.card = (p, i) => `
  <a class="pc" href="${TD.url(p)}" data-cursor="View" data-type="${p.type}" data-price="${p.price}" data-i="${i}">
    <div class="pc__media">
      ${p.tag ? `<span class="pc__tag mono ${p.soldOut.length ? 'hot' : ''}">${p.tag}</span>` : ''}
      <img class="a" src="${TD.img(p.imgs[0])}" alt="${p.t}" loading="lazy">
      <img class="b" src="${TD.img(p.imgs[1])}" alt="" loading="lazy">
      <div class="pc__quick"><p class="mono"><span>Quick add</span><span>${p.color}</span></p>
        <div class="pc__sizes">${TD.SIZES.map(s => `<button data-add="${p.h}" data-size="${s}" ${p.soldOut.includes(s) ? 'disabled' : ''}>${s}</button>`).join('')}</div></div>
    </div>
    <div class="pc__info"><h3>${p.t}</h3><span class="mono">${TD.money(p.price)}</span></div>
    <p class="pc__sub mono">${p.type === 'hoodie' ? 'Hoodie' : 'Oversized tee'} · ${p.color}</p>
  </a>`;

/* ---------------------------------------------------------
   PAGE TRANSITIONS
--------------------------------------------------------- */
const pt = $('.pt'), cols = $$('.pt__col', pt), mark = $('.pt__mark span', pt);
TD.firstVisit = page === 'home' && !sessionStorage.getItem('td_seen');
let enterResolve; TD.entered = new Promise(r => enterResolve = r);
/* the overlay must never get stuck: every step has a timer fallback that does not depend on animation frames */
let enterTl, goTl, goTimer, enterTimer;
const clearPt = () => {
  enterTl && enterTl.kill(); goTl && goTl.kill(); clearTimeout(goTimer); clearTimeout(enterTimer);
  gsap.set(cols, { scaleY: 0 }); gsap.set(mark, { yPercent: 0 }); pt.classList.add('is-off');
};
function enter() {
  if (TD.firstVisit) { pt.classList.add('is-off'); return; }       // home loader takes over
  enterTl = gsap.timeline({ onComplete: () => { pt.classList.add('is-off'); } })
    .set(cols, { scaleY: 1, transformOrigin: '50% 0%' })
    .fromTo(mark, { yPercent: 0 }, { yPercent: -120, duration: .45, ease: 'expo.in' }, .05)
    .to(cols, { scaleY: 0, duration: .8, stagger: .05, ease: 'expo.inOut' }, .2)
    .add(() => enterResolve(), .6);
  enterTimer = setTimeout(() => { enterResolve(); if (!pt.classList.contains('is-off')) clearPt(); }, 1800);
}
TD.markEntered = () => enterResolve();
const destName = href => {
  const u = new URL(href, location.href), f = u.pathname.split('/').pop() || 'index.html';
  if (f === 'product.html') { const p = TD.get(u.searchParams.get('p')); return p ? p.t : 'Thread Drop'; }
  if (f === 'shop.html') return { tee: 'Tees', hoodie: 'Hoodies' }[u.searchParams.get('c')] || 'The Drop';
  if (f === 'checkout.html') return 'Checkout';
  return 'Thread Drop';
};
TD.go = href => {
  if (goTimer) return;                                  // one navigation at a time
  mark.textContent = destName(href);
  enterTl && enterTl.kill(); clearTimeout(enterTimer);
  pt.classList.remove('is-off');
  let left = false;
  const leave = () => { if (left) return; left = true; location.href = href; };
  goTimer = setTimeout(leave, 1000);                    // navigate even if animation frames stall
  goTl = gsap.timeline({ onComplete: leave })
    .set(cols, { scaleY: 0, transformOrigin: '50% 100%' })
    .set(mark, { yPercent: 120 })
    .to(cols, { scaleY: 1, duration: .7, stagger: .05, ease: 'expo.inOut' })
    .to(mark, { yPercent: 0, duration: .5, ease: 'expo.out' }, '-=.3');
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.search === location.search && url.hash) {     // same-page anchor
    const t = $(url.hash); if (t) { e.preventDefault(); TD.closeCart && drawerTl.progress() && TD.closeCart(); TD.scrollTo(t); }
    return;
  }
  e.preventDefault();
  TD.go(url.href);
});
addEventListener('pageshow', e => { if (e.persisted) { clearPt(); goTimer = null; enterResolve(); } });   // back/forward cache
addEventListener('pagehide', () => { goTl && goTl.kill(); });

/* ---------------------------------------------------------
   MOBILE MENU
--------------------------------------------------------- */
const mmenu = $('.mmenu');
const mTl = gsap.timeline({ paused: true, onReverseComplete: () => gsap.set(mmenu, { visibility: 'hidden' }) })
  .set(mmenu, { visibility: 'visible' })
  .to(mmenu, { clipPath: 'inset(0 0 0% 0)', duration: .75, ease: 'expo.inOut' })
  .from('.mmenu__top > *', { y: -20, opacity: 0, stagger: .06, duration: .6, ease: 'expo.out' }, '-=.3')
  .from('.mmenu__link', { '--line': 0, duration: .8, stagger: .05, ease: 'expo.inOut' }, '<')
  .from('.mmenu__link span', { yPercent: 110, duration: .8, stagger: .05, ease: 'expo.out' }, '<+.05')
  .from('.mmenu__link i, .mmenu__link b', { opacity: 0, x: -10, duration: .5, stagger: .03 }, '<+.2')
  .from('.mmenu__card', { y: 40, opacity: 0, stagger: .08, duration: .8, ease: 'expo.out' }, '<')
  .from('.mmenu__feat > .mono, .mmenu__foot > *', { y: 20, opacity: 0, stagger: .06, duration: .6, ease: 'expo.out' }, '<+.1');
const openMenu = () => { TD.lock(true); mmenu.setAttribute('aria-hidden', 'false'); mTl.timeScale(1).play(); };
const closeMenu = () => { TD.lock(false); mmenu.setAttribute('aria-hidden', 'true'); mTl.timeScale(1.6).reverse(); };
$('.nav__menu').addEventListener('click', openMenu);
$('.mmenu__close').addEventListener('click', closeMenu);
mmenu.addEventListener('click', e => {
  if (e.target.closest('[data-open-cart]')) { closeMenu(); return; }          // bag button: menu folds away, drawer opens
  const a = e.target.closest('a[href*="#"]');                                   // same-page anchors (Lookbook on home)
  if (a && new URL(a.href, location.href).pathname === location.pathname) closeMenu();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && mTl.progress() > 0 && !mTl.reversed()) closeMenu(); });

/* ---------------------------------------------------------
   MAGNETIC BUTTONS
--------------------------------------------------------- */
if (TD.fine) {
  const magnet = el => {
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - b.left - b.width / 2) * .3, y: (e.clientY - b.top - b.height / 2) * .3, duration: .6, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.35)' }));
  };
  TD.magnet = magnet;
  $$('[data-magnetic]').forEach(magnet);
} else TD.magnet = () => {};

/* ---------------------------------------------------------
   GLOBAL SCROLL FX
--------------------------------------------------------- */
gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
let lastY = 0;
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
  const y = s.scroll();
  $('.nav').classList.toggle('is-hidden', y > lastY + 2 && y > 240);
  if (y < lastY - 2) $('.nav').classList.remove('is-hidden');
  lastY = y;
}});

/* footer mega-word: fit + rise */
const mega = $('.foot__mega');
if (mega) {
  const fit = () => {
    mega.style.fontSize = '100px'; mega.style.justifyContent = 'flex-start';
    const w = [...mega.children].reduce((a, s) => a + s.getBoundingClientRect().width, 0);
    mega.style.fontSize = (100 * mega.clientWidth / w * .995) + 'px'; mega.style.justifyContent = '';
  };
  fit(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fit(); ScrollTrigger.refresh(); });
  addEventListener('resize', fit);
  gsap.from('.foot__mega span', { yPercent: 100, stagger: .04, ease: 'power3.out',
    scrollTrigger: { trigger: '.foot__mega', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
}

render();
enter();
addEventListener('load', () => ScrollTrigger.refresh());
})();
