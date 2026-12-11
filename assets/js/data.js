/* Thread Drop — catalogue (from threaddrop.in product feed) */
window.TD = window.TD || {};
TD.SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
TD.FREE_SHIP = 2999;           // placeholder threshold for the demo
TD.SHIP_FEE = 99;

TD.products = [
  { h: 'main-character-energy', t: 'Main Character Energy', price: 1999, type: 'tee', color: 'Jet Black', tag: 'Bestseller',
    imgs: ['2_1', 'm1', '3_1', 'a4', 'm2', 'q18'], soldOut: [],
    desc: 'Made for those who don’t walk — they arrive. Main Character Energy hits different, with a presence that doesn’t ask to be seen. It demands it.',
    vibe: 'Bold, cinematic, untouchable' },
  { h: 'rise-from-the-ashes', t: 'Rise from the Ashes', price: 2099, type: 'tee', color: 'Jet Black', tag: 'New',
    imgs: ['i2', 'i1', 'i5', 'b2', 'i3', 'i4'], soldOut: [],
    desc: 'You don’t stay down. You rebuild — better. Rise from the Ashes is a tribute to rebirth and real ones who don’t fold.',
    vibe: 'Graphic with texture and heat' },
  { h: 'signal-flow', t: 'Signal Flow', price: 2099, type: 'tee', color: 'Jet Black', tag: 'New',
    imgs: ['l3', 'l', 'q15', 'n6', 'l5', 'q29'], soldOut: [],
    desc: 'Built for clarity in the chaos, Signal Flow cuts through the static with clean lines and bold contrast. For those who don’t just move with the current — they shape it.',
    vibe: 'Drop-shoulder fit that moves with you' },
  { h: 'legacy-of-speed', t: 'Legacy of Speed', price: 1899, type: 'tee', color: 'Jet Black', tag: 'Low stock',
    imgs: ['d3', 'n1', 'q46', 'd5', 'q4'], soldOut: [],
    desc: 'This tee doesn’t cruise — it flies. Inspired by the pace of ambition and the pulse of the pavement, Legacy of Speed is a tribute to those who never slow down.',
    vibe: 'Feels like drive. Wears like power.' },
  { h: 'the-real-rebel', t: 'The Real Rebel', price: 2199, type: 'tee', color: 'Off White', tag: '',
    imgs: ['p1', 'p6', 'p4', 'p5', 'f3', 'q25'], soldOut: [],
    desc: 'The Real Rebel wasn’t made to fit in. It was made to flip the script. Loud. Sharp. Unapologetic. Wear it when you’re not asking for permission.',
    vibe: 'Graphic that owns the room' },
  { h: 'chaos-and-clarity', t: 'Chaos and Clarity', price: 1999, type: 'tee', color: 'Off White', tag: '',
    imgs: ['k1', 'k7', 'q3', 'e4', 'q2', 'k2'], soldOut: [],
    desc: 'Duality in motion. Chaos and Clarity blends edge with intention, made for those who rise through the madness and make it look clean.',
    vibe: 'Real energy. Balanced out.' },
  { h: 'streetwise', t: 'Streetwise', price: 1999, type: 'tee', color: 'Bone', tag: '',
    imgs: ['j1', 'j6', 'q42', 'j5', 'j7', 'q6', 'q31'], soldOut: [],
    desc: 'This one’s for those who learned from the grind — not the textbook. Streetwise is bold without bragging, tough without trying. Streetwear in its purest form.',
    vibe: 'Designed to wear daily and last' },
  { h: 'black-hoodie-logo', t: 'Black Hoodie Logo', price: 2999, type: 'hoodie', color: 'Jet Black', tag: 'Almost gone',
    imgs: ['o1', 'o6', 'o2', 'o5', 'q9', 'q8'], soldOut: ['S', 'M', 'XXL'],
    desc: 'This isn’t just a hoodie — it’s your signal. The all-black base keeps it sharp, while the oversized Thread Drop logo on the back makes sure you’re seen, even when you’re walking away.',
    vibe: 'Premium heavyweight fleece', hoodie: true },
  { h: 'lilac-hoodie-logo', t: 'Lilac Hoodie Logo', price: 2599, type: 'hoodie', color: 'Lilac', tag: 'Almost gone',
    imgs: ['h1', 'h4', 'h2', 'h5', 'h3', 'q11', 'q10'], soldOut: ['S', 'M'],
    desc: 'This lilac hoodie flips expectations. It’s calm in color, loud in message. With an oversized Thread Drop logo stamped on the back, it’s made for those who don’t follow — they lead.',
    vibe: 'Luxe heavyweight cotton-blend fleece', hoodie: true },
];

TD.img = n => `assets/img/${n}.jpg`;
TD.get = h => TD.products.find(p => p.h === h);
TD.money = n => 'Rs. ' + Math.round(n).toLocaleString('en-IN');
TD.url = p => `product.html?p=${p.h}`;
TD.details = p => p.hoodie
  ? ['Premium heavyweight fleece', 'Oversized fit with drop shoulders', 'Thread Drop logo print on the back', 'Ribbed cuffs and hem for structure', p.vibe]
  : ['100% Cotton (French Terry)', 'Weight — 240 GSM', 'Oversized drop-shoulder fit', 'Screen-printed graphic', p.vibe];
TD.care = ['Machine wash cold, inside out', 'Gentle liquid detergent — keeps the print intact', 'Do not bleach', 'Tumble dry low or air dry', 'Iron on low heat, never on the print', 'Do not dry clean'];
