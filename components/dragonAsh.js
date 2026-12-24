// The end of a burn: the blue layer dries, crumbles from the top and blows away as ash,
// leaving the original colour underneath. The crumbling is a CSS mask, the flakes are drawn on the front canvas.
const FRAMES = 16, TW = 256, TH = 160, CRUMBLE = 2.4; // seconds, also in app/globals.css

// One tile of ragged grains per step, each step with more of them gone
function buildMask() {
  const grid = (n) => { const v = Float32Array.from({ length: n * n }, Math.random); return (x, y) => {
    const fx = x * n, fy = y * n, i = Math.floor(fx), j = Math.floor(fy), s = fx - i, t = fy - j, at = (a, b) => v[(b % n) * n + (a % n)];
    return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
  }; };
  const big = grid(11), small = grid(52), c = document.createElement('canvas'), last = new Float32Array(TW * TH);
  c.width = TW; c.height = TH * FRAMES;
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) last[y * TW + x] = big(x / TW, y / TH) * 0.4 + small(x / TW, y / TH) * 0.28 + (y / TH) * 0.32;
  const order = last.slice().sort(), ctx = c.getContext('2d'), image = ctx.createImageData(TW, TH * FRAMES);
  for (let f = 0; f < FRAMES; f++) {
    const cut = f === 0 ? -1 : f === FRAMES - 1 ? 2 : order[Math.floor((f / (FRAMES - 1)) * (order.length - 1))];
    for (let i = 0; i < last.length; i++) image.data[(f * last.length + i) * 4 + 3] = last[i] > cut ? 255 : 0;
  }
  ctx.putImageData(image, 0, 0);
  c.toBlob((blob) => blob && document.documentElement.style.setProperty('--ash', `url(${URL.createObjectURL(blob)})`));
}

// Where the letters are inside the element, so flakes leave from the ink and not from the gaps
function inkSpots(el, box, filled, want) {
  const spots = [];
  if (!filled) {
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), style = getComputedStyle(el);
    const w = c.width = Math.max(1, Math.round(box.width)), h = c.height = Math.max(1, Math.round(box.height));
    let text = el.textContent.trim();
    if (style.textTransform === 'uppercase') text = text.toUpperCase();
    g.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ('letterSpacing' in g) g.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    g.textBaseline = 'middle';
    const pad = parseFloat(style.paddingLeft) || 0, room = w - pad * 2;
    g.setTransform(room / Math.max(1, g.measureText(text).width), 0, 0, 1, pad, h * 0.53);
    g.fillText(text, 0, 0);
    const data = g.getImageData(0, 0, w, h).data;
    for (let tries = want * 30; tries && spots.length < want; tries--) {
      const x = Math.floor(Math.random() * w), y = Math.floor(Math.random() * h);
      if (data[(y * w + x) * 4 + 3] > 120) spots.push([x, y]);
    }
  }
  while (filled && spots.length < want) spots.push([Math.random() * box.width, Math.random() * box.height]);
  return spots;
}

export function createAsh() {
  buildMask();
  const flakes = [];
  function shed(el, box, filled, wind, seconds) {
    const size = Math.max(1.3, Math.min(3.4, box.height / 34));
    for (const [x, y] of inkSpots(el, box, filled, Math.round(Math.min(240, 70 + (box.width * box.height) / 170)))) {
      flakes.push({
        el, x, y, dx: 0, dy: 0, vx: wind * (6 + Math.random() * 14), vy: -4 - Math.random() * 10, wind,
        wait: seconds * Math.min(0.95, (y / box.height) * 0.4 + Math.random() * 0.55), age: 0, life: 1.2 + Math.random() * 1.3,
        size: size * (0.6 + Math.random() * 0.9), turn: Math.random() * 6.3, spin: (Math.random() - 0.5) * 9, sway: Math.random() * 6.3,
      });
    }
  }
  return {
    seconds: CRUMBLE,
    // wind: 1 blows right, -1 left (away from the dragon)
    start(el, wind) {
      const box = el.getBoundingClientRect(), button = el.matches('.btn'), filled = button && !el.matches('.ghost');
      const lines = [...el.getClientRects()].length, tall = Math.ceil(box.height);
      if (lines === 1) { // the crumbling layer is a pseudo-element, one line only
        el.dataset.ash = el.textContent.trim();
        el.style.setProperty('--ash-h', `${tall}px`);
      }
      shed(el, box, filled, wind, CRUMBLE);
    },
    // Sparks only: the text stays as it is
    sparks(el, wind) { shed(el, el.getBoundingClientRect(), false, wind, 1.6); },
    stop(el) { delete el.dataset.ash; el.style.removeProperty('--ash-h'); },
    get busy() { return flakes.length > 0; },
    // Light flakes in air: they soon move with the wind, rise a little, flutter, then thin out
    draw(ink, ratio, dt) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const boxes = new Map();
      ink.shadowColor = 'transparent';
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        if ((f.wait -= dt) > 0) continue;
        if ((f.age += dt) > f.life) { flakes[i] = flakes[flakes.length - 1]; flakes.pop(); continue; }
        const drag = 1 - Math.exp(-dt * 1.6);
        f.vx += (f.wind * 62 + Math.sin(f.age * 5 + f.sway) * 26 - f.vx) * drag;
        f.vy += (-34 + Math.cos(f.age * 4 + f.sway * 2) * 24 - f.vy) * drag;
        f.dx += f.vx * dt; f.dy += f.vy * dt; f.turn += f.spin * dt;
        if (!boxes.has(f.el)) boxes.set(f.el, f.el.getBoundingClientRect());
        const b = boxes.get(f.el), x = b.left + f.x + f.dx, y = b.top + f.y + f.dy, t = f.age / f.life, s = f.size * (1 - t * 0.55);
        ink.globalAlpha = Math.min(1, (1 - t) * 1.6);
        ink.fillStyle = t < 0.25 ? '#6C8FF5' : t < 0.6 ? '#7186C4' : '#5C678A';
        ink.setTransform(ratio * Math.cos(f.turn), ratio * Math.sin(f.turn), -ratio * Math.sin(f.turn), ratio * Math.cos(f.turn), x * ratio, y * ratio);
        ink.fillRect(-s, -s * 0.5 * Math.abs(Math.cos(f.turn * 1.7)) - 0.3, s * 2, s * Math.abs(Math.cos(f.turn * 1.7)) + 0.6); // tumbling
        x0 = Math.min(x0, x - 8); y0 = Math.min(y0, y - 8); x1 = Math.max(x1, x + 8); y1 = Math.max(y1, y + 8);
      }
      ink.setTransform(1, 0, 0, 1, 0, 0);
      ink.globalAlpha = 1;
      return x1 > x0 ? [x0, y0, x1, y1] : null;
    },
  };
}
