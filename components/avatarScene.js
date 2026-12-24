import * as THREE from 'three';
import { studio } from './studio';
import { rigDragon, coilTrack } from './dragonRig';
import { createFire } from './dragonFire';
import { createAsh } from './dragonAsh';

// Site colours for the dragon, by material name: [dark, light] ends of a ramp over the model's own shading
const TINT = {
  Scales: ['#0b0d12', '#5a6272'],
  Bronze: ['#2b303a', '#b4bbc8'],
  'Blue gem': ['#0b1f66', '#4d7cff'],
  'Green gem': ['#0b1f66', '#4d7cff'],
  'Amber gem': ['#0b1f66', '#4d7cff'],
};

// Head outline by height: [y, half width, front depth, back depth]
const PROFILE = [
  [-1.42, 1.3, 0.4, 0.46], [-1.3, 1.2, 0.4, 0.46], [-1.18, 0.92, 0.36, 0.44], [-1.06, 0.52, 0.3, 0.42],
  [-0.94, 0.36, 0.27, 0.41], [-0.78, 0.325, 0.26, 0.41], [-0.66, 0.33, 0.3, 0.41], [-0.6, 0.33, 0.45, 0.42],
  [-0.54, 0.35, 0.545, 0.43], [-0.44, 0.415, 0.575, 0.46], [-0.3, 0.475, 0.575, 0.52], [-0.1, 0.52, 0.575, 0.61],
  [0.1, 0.545, 0.575, 0.69], [0.3, 0.555, 0.59, 0.735], [0.5, 0.55, 0.59, 0.74], [0.68, 0.505, 0.54, 0.68],
  [0.82, 0.415, 0.44, 0.555], [0.92, 0.295, 0.315, 0.39], [0.975, 0.17, 0.18, 0.225], [1, 0.02, 0.02, 0.03],
];

function profile(y) {
  let i = 0;
  while (i < PROFILE.length - 2 && y > PROFILE[i + 1][0]) i++;
  const p0 = PROFILE[Math.max(0, i - 1)], p1 = PROFILE[i], p2 = PROFILE[i + 1], p3 = PROFILE[Math.min(PROFILE.length - 1, i + 2)];
  const h = p2[0] - p1[0], t = Math.min(1, Math.max(0, (y - p1[0]) / h));
  return [1, 2, 3].map((k) => {
    const m1 = ((p2[k] - p0[k]) / (p2[0] - p0[0] || 1)) * h, m2 = ((p3[k] - p1[k]) / (p3[0] - p1[0] || 1)) * h;
    const t2 = t * t, t3 = t2 * t;
    return Math.max(0.01, (2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[k] + (t3 - t2) * m2);
  });
}

const bump = (d, s) => Math.exp(-(d * d) / (2 * s * s));

function surface(y, a, out) {
  const [w, f, b] = profile(y);
  const s = Math.sin(a), c = Math.cos(a);
  let x = w * s, z = (c > 0 ? f : b) * c;
  if (c > 0 && y > -0.7) {
    const ax = Math.abs(x);
    const ny = Math.min(1, Math.max(0, (0.2 - y) / 0.32)); // 0 at bridge, 1 at tip
    if (y < 0.24) z += (0.03 + 0.15 * ny) * bump(x, 0.04 + 0.035 * ny) * (y > -0.12 ? 1 : bump(y + 0.12, 0.035));
    z -= 0.075 * bump(ax - 0.2, 0.085) * bump(y - 0.1, 0.06);
    z += 0.035 * bump(ax - 0.17, 0.13) * bump(y - 0.23, 0.045);
    z += 0.03 * bump(ax - 0.32, 0.1) * bump(y + 0.06, 0.09);
    z += 0.05 * bump(x, 0.12) * bump(y + 0.29, 0.026) + 0.05 * bump(x, 0.1) * bump(y + 0.375, 0.03);
    z -= 0.03 * bump(x, 0.13) * bump(y + 0.333, 0.014);
    z += 0.045 * bump(x, 0.11) * bump(y + 0.52, 0.05);
  }
  const ear = bump(Math.abs(a) - 1.68, 0.1) * bump(y - 0.03, 0.12);
  x += Math.sign(s) * 0.075 * ear;
  return out.set(x, y, z);
}

function buildHead() {
  const cols = 180, rows = 200, lines = 92, top = 1, bottom = -1.42;
  const p = new THREE.Vector3(), q = new THREE.Vector3(), r = new THREE.Vector3(), n = new THREE.Vector3();
  const normalAt = (y, a) => {
    surface(Math.min(top, y + 0.006), a, q).sub(surface(Math.max(bottom, y - 0.006), a, r));
    n.copy(q);
    surface(y, a + 0.01, q).sub(surface(y, a - 0.01, r));
    return n.clone().cross(q).negate().normalize();
  };
  const ring = (y, count, pos, nor) => {
    for (let i = 0; i <= count; i++) {
      const a = (i / count) * Math.PI * 2 - Math.PI;
      surface(y, a, p);
      const m = normalAt(y, a);
      pos.push(p.x, p.y, p.z);
      nor.push(m.x, m.y, m.z);
    }
  };
  const pos = [], nor = [], index = [];
  for (let j = 0; j <= rows; j++) ring(bottom + ((top - bottom) * j) / rows, cols, pos, nor);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * (cols + 1) + i;
      index.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
    }
  const solid = new THREE.BufferGeometry();
  solid.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  solid.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  solid.setIndex(index);

  const lp = [], ln = [], li = [], seg = 240;
  for (let j = 0; j < lines; j++) {
    ring(bottom + ((top - 0.004 - bottom) * j) / (lines - 1), seg, lp, ln);
    for (let i = 0; i < seg; i++) li.push(j * (seg + 1) + i, j * (seg + 1) + i + 1);
  }
  const wire = new THREE.BufferGeometry();
  wire.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  wire.setAttribute('normal', new THREE.Float32BufferAttribute(ln, 3));
  wire.setIndex(li);
  return { solid, wire };
}

const vertex = `
  varying vec3 vN; varying float vY;
  void main(){ vN = normalize(mat3(modelMatrix) * normal); vY = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const light = `
  vec3 n = normalize(vN);
  float key = max(dot(n, normalize(vec3(-0.65, 0.45, 0.62))), 0.0);
  float rim = pow(max(dot(n, normalize(vec3(0.95, 0.1, -0.12))), 0.0), 1.6);
  float base = smoothstep(-1.42, -0.95, vY);`;

export function createAvatar(canvas, front, { model, reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 20000);
  const rig = new THREE.Group();
  scene.add(rig);

  const scan = { value: 9 };
  // uSlice: 1 draws only what is in front of the page, -1 only what is behind, 0 all. uGone: 0 solid to 1 dissolved
  const fade = { uBase: { value: 0 }, uSize: { value: 1 }, uCut: { value: -1 }, uSlice: { value: 0 }, uGone: { value: 0 } };
  const gems = [];
  const { solid, wire } = buildHead();
  const solidMat = new THREE.ShaderMaterial({
    vertexShader: vertex, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, transparent: true,
    fragmentShader: `varying vec3 vN; varying float vY; void main(){ ${light}
      vec3 c = vec3(0.039,0.039,0.043) + vec3(0.13,0.135,0.155)*key + vec3(0.06,0.12,0.32)*rim;
      gl_FragColor = vec4(c, base); }`,
  });
  const wireMat = new THREE.ShaderMaterial({
    vertexShader: vertex, transparent: true, uniforms: { scan },
    fragmentShader: `varying vec3 vN; varying float vY; uniform float scan; void main(){ ${light}
      vec3 c = mix(vec3(0.15,0.155,0.18), vec3(0.86,0.88,0.93), pow(key, 1.3)) + vec3(0.16,0.34,0.95)*rim;
      c = mix(c, vec3(0.36,0.54,1.0), exp(-pow((vY - scan)/0.035, 2.0)));
      gl_FragColor = vec4(c, base); }`,
  });
  const placeholder = new THREE.Group();
  placeholder.add(new THREE.Mesh(solid, solidMat), new THREE.LineSegments(wire, wireMat));
  placeholder.position.y = 0.21;
  placeholder.scale.setScalar(1 / 2.42); // model height becomes 1 unit
  if (!model) rig.add(placeholder);

  let alive = true, dragon = null;
  if (model) {
    import('three/examples/jsm/loaders/GLTFLoader.js').then(({ GLTFLoader }) => {
      new GLTFLoader().load(model, (gltf) => {
        if (!alive) return;
        const obj = gltf.scene, box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
        const holder = new THREE.Group();
        obj.position.sub(box.getCenter(new THREE.Vector3()));
        dragon = rigDragon(obj);
        if (dragon) holder.add(dragon.object);
        else { holder.add(obj); holder.scale.setScalar(1 / size.y); }
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        scene.environment = studio(renderer);
        const key = new THREE.DirectionalLight(0xf2f5ff, 2.4), rim = new THREE.DirectionalLight(0x4d7cff, 2.5);
        key.position.set(-2, 3, 3);
        rim.position.set(3, 1, -2);
        scene.add(key, rim);
        // Close-up views fade the coils out below "cut" (0 = feet, 1 = top of the model)
        holder.traverse((m) => {
          if (!m.isMesh) return;
          m.material.transparent = true;
          const tint = TINT[m.material.name]?.map((c) => new THREE.Color(c));
          if (tint && m.material.name.endsWith('gem')) { m.material.emissive.set('#4d7cff'); gems.push(m.material); }
          m.material.onBeforeCompile = (sh) => {
            Object.assign(sh.uniforms, fade);
            sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH, vZ; varying vec3 vAt; uniform float uBase, uSize;')
              .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 onPage = modelMatrix * vec4(transformed, 1.0); vH = (onPage.y - uBase) / uSize; vZ = onPage.z; vAt = position;');
            if (tint) {
              sh.uniforms.uDark = { value: tint[0] };
              sh.uniforms.uLight = { value: tint[1] };
              sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDark, uLight;')
                .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(uDark, uLight, smoothstep(0.0, 0.45, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))));');
            }
            sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
              varying float vH, vZ; varying vec3 vAt; uniform float uCut, uSlice, uGone;
              float cell(vec3 p){ return fract(sin(dot(p, vec3(41.3, 289.1, 113.7))) * 43758.5); }
              float cloud(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0, 1);
                return mix(mix(mix(cell(i), cell(i + e.yxx), f.x), mix(cell(i + e.xyx), cell(i + e.yyx), f.x), f.y),
                  mix(mix(cell(i + e.xxy), cell(i + e.yxy), f.x), mix(cell(i + e.xyy), cell(i + 1.0), f.x), f.y), f.z); }`)
              .replace('#include <opaque_fragment>', `#include <opaque_fragment>
                if (uSlice * vZ < -0.5 * abs(uSlice)) discard;
                if (uGone > 0.0) {
                  float left = cloud(vAt * 22.0) * 0.7 + cloud(vAt * 60.0) * 0.3 - uGone * 1.1 + 0.05;
                  if (left < 0.0) discard;
                  gl_FragColor.rgb = mix(vec3(0.35, 0.55, 1.6), gl_FragColor.rgb, smoothstep(0.0, 0.09, left));
                }
                gl_FragColor.a *= smoothstep(uCut, uCut + 0.2, vH);`);
          };
        });
        rig.remove(placeholder);
        rig.add(holder);
        measureCoils();
        queue();
      }, undefined, () => { rig.add(placeholder); queue(); console.warn(`Could not load the avatar model at ${model}`); });
    });
  }

  let W = 0, H = 0, keys = [], raf = 0, intro = 0, last = 0, yaw = null, pitch = 0;
  const pointer = { x: 0, y: 0 }, eye = { x: 0, y: 0 };
  const glance = (d) => Math.max(-1, Math.min(1, d / 320));
  let glow = 0.35;

  const curl = (room) => 1.6 - 0.35 * Math.min(1, Math.max(0, (room - 1.2) / 1.2));

  function measure() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false);
    front.width = canvas.width; front.height = canvas.height;
    painted = null;
    camera.aspect = W / H;
    camera.position.z = H / 2 / Math.tan((camera.fov * Math.PI) / 360); // 1 unit = 1px at z 0
    camera.updateProjectionMatrix();
    const max = document.documentElement.scrollHeight - innerHeight;
    keys = [...document.querySelectorAll('[data-avatar]')].map((el) => {
      const b = el.getBoundingClientRect(), cy = b.top + scrollY + b.height / 2;
      return { x: b.left + b.width / 2, y: cy, size: b.height, yaw: +el.dataset.avatar * (Math.PI / 180), tilt: (+el.dataset.tilt || 0) * (Math.PI / 180), cut: +(el.dataset.cut ?? -0.3), focus: +(el.dataset.focus || 0), at: Math.min(max, Math.max(0, cy - innerHeight / 2)) };
    });
    measureCoils();
  }

  // Words and buttons the dragon coils around where it has no place of its own
  let coils = [];
  // The middle of each space between letters, plus both ends, measured from the middle of the word
  function gaps(el, box) {
    const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode(), range = document.createRange(), mid = box.left + box.width / 2;
    const track = parseFloat(getComputedStyle(el).letterSpacing) || 0, out = [box.left - track / 2 - mid];
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text.data[i]) || /[.,]/.test(text.data[i + 1] || '')) continue; // keep the full stop with its letter
      range.setStart(text, i); range.setEnd(text, i + 1);
      out.push(range.getBoundingClientRect().right - track / 2 - mid);
    }
    return out;
  }
  function measureCoils() {
    if (!dragon) return;
    coils = [...document.querySelectorAll('[data-coil]')].map((el) => {
      const b = el.getBoundingClientRect(), solid = el.matches('.btn'), type = parseFloat(getComputedStyle(el).fontSize);
      const track = solid
        ? coilTrack([-b.width / 2 + b.height * 0.26, b.width / 2 - b.height * 0.26], b.height / 2, b.height * 0.13, dragon.length)
        : coilTrack(gaps(el, b), type * 0.35, type * 0.145, dragon.length);
      return { el, track, width: b.width, reach: track.scale * 0.9 + b.height / 2 };
    });
  }
  const inView = (c) => { const b = c.el.getBoundingClientRect(), y = b.top + b.height / 2; return b.width > 0 && y > 110 && y < innerHeight - 70 ? Math.abs(y - innerHeight / 2) + 1 : 0; };
  let mode = null, gone = 0; // mode: 'slot', one of the coils, or null

  function choose(p, dt) {
    if (mode?.el && !mode.el.isConnected) { mode = null; gone = 1; }
    const slot = p && p.y > -p.size * 0.3 && p.y < H + p.size * 0.25;
    let want = slot ? 'slot' : null;
    if (!slot && dragon) {
      want = coils.includes(mode) && inView(mode) ? mode : null;
      let near = Infinity;
      if (!want) for (const c of coils) { const d = inView(c); if (d && d < near) { near = d; want = c; } }
    }
    if (reduced || (mode === null && want === 'slot' && !gone)) { mode = want; gone = 0; return; }
    if (want === mode) { gone = Math.max(0, gone - dt / 1.1); return; }
    gone = mode === null || (mode === 'slot' && !slot) ? 1 : Math.min(1, gone + dt / 0.5);
    if (gone >= 1) { mode = want; fire.on = false; }
    queue();
  }

  // Fire: aim at a marked word or button near the mouth, breathe, and turn it blue when the flames arrive
  const BLAST = 1.5, flames = createFire(), ash = reduced ? null : createAsh(), fire = { on: false, el: null, wait: 2.2, hit: false }, lit = new Map(), used = [];
  const mouth = new THREE.Vector3(), breath = new THREE.Vector3(), flat = new THREE.Vector3();
  function findMouth() {
    rig.updateWorldMatrix(true, false);
    dragon.object.updateWorldMatrix(true, false);
    dragon.mouth(mouth, breath);
    mouth.applyMatrix4(dragon.object.matrixWorld);
    breath.transformDirection(dragon.object.matrixWorld);
  }
  // The point to look at: right behind the word on screen, a little nearer to the viewer so the face stays visible
  const spot = new THREE.Vector3(), way = new THREE.Vector3(), turned = new THREE.Quaternion();
  function sight(x, y) {
    const px = x - W / 2, py = H / 2 - y, z = mouth.z + 0.4 * Math.hypot(px - mouth.x, py - mouth.y);
    spot.set(px, py, 0).multiplyScalar(1 - z / camera.position.z).setZ(z);
    way.copy(spot).sub(mouth).normalize();
    return way.angleTo(breath); // how far the face still has to turn
  }
  function target(reach) {
    if (mode !== 'slot' && mouth.z < 0) return null; // behind the word: wait until the face is in front
    flat.copy(mouth).project(camera);
    const mx = (flat.x + 1) * W / 2, my = (1 - flat.y) * H / 2;
    if (mx < 0 || mx > W || my < 70 || my > innerHeight) return null;
    let best = null, low = Infinity;
    for (const el of document.querySelectorAll('[data-burn]')) {
      if (el.closest('[inert],[data-keep]')) continue;
      const b = el.getBoundingClientRect(), x = b.left + b.width / 2 - mx, y = b.top + b.height / 2 - my, far = Math.hypot(x, y);
      if (!b.width || b.top < 70 || b.bottom > innerHeight || b.right > W || b.left < 0 || far > reach ) continue;
      const angle = sight(b.left + b.width / 2, b.top + b.height / 2);
      if (angle > 2.1) continue; // the neck cannot turn that far
      // Where the mouth will be once the face has turned: leave clear space, so the flames never cover the eyes
      const snout = rig.scale.x * dragon.object.scale.x * 0.4, room = Math.hypot(x + (breath.x - way.x) * snout, y - (breath.y - way.y) * snout);
      if (room < (mode === 'slot' ? Math.max(75, snout * 0.7) : 36)) continue;
      const score = far * (0.7 + angle) + (used.indexOf(el) + 1) * 1e4;
      if (score < low) { low = score; best = el; }
    }
    return best;
  }
  // Blue for a while, then the blue layer turns to ash and the original colour shows again
  function burn(el) {
    const wind = fire.x < eye.x ? -1 : 1;
    clearTimeout(lit.get(el));
    ash.stop(el);
    el.dataset.lit = '';
    if (el.matches('[data-keep]')) { ash.sparks(el, wind); dragon.ripple(); return; } // stays blue
    lit.set(el, setTimeout(() => {
      ash.start(el, wind);
      delete el.dataset.lit;
      queue();
      lit.set(el, setTimeout(() => { ash.stop(el); lit.delete(el); }, ash.seconds * 1000));
    }, 4200));
  }
  // An enquiry was sent: the dragon turns to the "Sent" word and lights it. It gives up if it has no clear view
  const onSent = (e) => {
    if (reduced || !dragon) return;
    measureCoils();
    dragon.ripple();
    Object.assign(fire, { call: e.detail, called: 0 });
    if (fire.on && fire.firing) flames.stop(); else fire.on = false;
    queue();
  };
  function answer(dt) {
    const el = fire.call, b = el.getBoundingClientRect();
    fire.called += dt;
    if (!el.isConnected || fire.called > 5) { fire.call = null; return; }
    // Let the page settle first, and only fire with the face and the word both on screen
    if (fire.called < 0.7 || gone || intro < 1 || mode !== 'slot' || eye.x < 0 || eye.x > W || eye.y < 40 || eye.y > innerHeight || b.top < 60 || b.bottom > innerHeight) return;
    fire.call = null;
    Object.assign(fire, { on: true, el, hit: false, firing: false, held: 0, waited: 0 });
  }
  function breathe(dt) {
    fire.wait -= dt;
    if (fire.call) { if (!fire.on) answer(dt); fire.wait = Math.max(fire.wait, 0.5); }
    if (!fire.on && fire.wait <= 0 && !gone && intro >= 1) {
      const el = target(Math.max(320, Math.min(760, W * 0.6)));
      if (el) {
        Object.assign(fire, { on: true, el, hit: false, firing: false, held: 0, waited: 0 });
        used.push(el);
        if (used.length > 3) used.shift();
      } else fire.wait = 0.4;
    }
    if (!fire.on) return false;
    const b = fire.el.getBoundingClientRect(), u = flames.u;
    fire.x = b.left + b.width / 2; fire.y = b.top + b.height / 2;
    // Turn to the target, keep the eyes on it for a moment, and only then fire
    const off = sight(fire.x, fire.y);
    dragon.gaze(way.applyQuaternion(rig.getWorldQuaternion(turned).invert()));
    if (!fire.firing) {
      fire.waited += dt;
      fire.held = off < 0.1 ? fire.held + dt : 0;
      if (fire.waited > 3 || b.bottom < 70 || b.top > innerHeight) { fire.on = false; fire.wait = 0.8; return false; } // no clear aim, no fire
      if (fire.held < 0.4) return false;
      fire.firing = true;
      flames.start(BLAST);
    } else if (off > 0.2 || b.bottom < 0 || b.top > innerHeight) flames.stop(); // lost sight of it: hold the fire
    const live = flames.step(dt), unit = Math.max(150, Math.min(420, mode === 'slot' ? rig.scale.x * dragon.object.scale.x : rig.scale.x * 1.6));
    u.uFrom.value.copy(mouth);
    u.uTo.value.copy(spot);
    const far = u.uFrom.value.distanceTo(u.uTo.value);
    u.uVia.value.copy(mouth).addScaledVector(breath, far * 0.45);
    u.uSpread.value.set(Math.min(b.width * 0.5, 190), Math.min(b.height * 0.4, 46));
    u.uUnit.value = unit;
    u.uRatio.value = renderer.getPixelRatio();
    if (!fire.hit && u.uTime.value > 0.5 && u.uEnd.value > 0.3) { fire.hit = true; burn(fire.el); }
    if (!live) { fire.on = false; fire.wait = 3.6 + Math.random() * 2.4; }
    return live;
  }

  // The front canvas sits above the text. It gets a copy of only the area that changed.
  const ink = front.getContext('2d');
  let painted = null;
  function wipe() { if (painted) { ink.clearRect(...painted); painted = null; front.style.visibility = 'hidden'; } }
  function flutter(dt) {
    const box = ash?.busy && ash.draw(ink, renderer.getPixelRatio(), dt);
    if (box) stain(box);
  }
  function stain([x0, y0, x1, y1]) { // remember what to wipe next time
    const r = renderer.getPixelRatio();
    x0 = Math.floor(x0 * r); y0 = Math.floor(y0 * r); x1 = Math.ceil(x1 * r); y1 = Math.ceil(y1 * r);
    if (painted) { x1 = Math.max(x1, painted[0] + painted[2]); y1 = Math.max(y1, painted[1] + painted[3]); x0 = Math.min(x0, painted[0]); y0 = Math.min(y0, painted[1]); }
    painted = [x0, y0, x1 - x0, y1 - y0];
    front.style.visibility = 'visible';
  }
  function lift([x0, y0, x1, y1], shade) {
    const r = renderer.getPixelRatio();
    x0 = Math.max(0, Math.floor(x0 * r)); y0 = Math.max(0, Math.floor(y0 * r));
    x1 = Math.min(canvas.width, Math.ceil(x1 * r)); y1 = Math.min(canvas.height, Math.ceil(y1 * r));
    if (x1 <= x0 || y1 <= y0) return;
    const area = [x0, y0, x1 - x0, y1 - y0];
    // A soft shadow on the letters makes the body sit on them
    ink.shadowColor = shade ? 'rgba(0,0,0,.85)' : 'transparent';
    ink.shadowBlur = shade * r; ink.shadowOffsetX = shade * 0.25 * r; ink.shadowOffsetY = shade * 0.5 * r;
    ink.drawImage(canvas, ...area, ...area);
    stain([x0 / r, y0 / r, x1 / r, y1 / r]);
  }

  function pose() {
    const s = scrollY;
    if (!keys.length) return null;
    let i = 0;
    while (i < keys.length - 1 && s > keys[i + 1].at) i++;
    const a = keys[i], b = keys[i + 1];
    if (!b || s <= a.at) return { ...a, y: a.y - s, yaw: a.yaw + (s - a.at) * 0.0006, o: 1 };
    const span = b.at - a.at, t = (s - a.at) / span;
    if (reduced || span > innerHeight * 3.2) {
      const k = t < 0.5 ? a : b;
      return { ...k, y: k.y - s, yaw: k.yaw + (reduced ? 0 : (s - k.at) * 0.0006), o: 1 };
    }
    const e = t * t * (3 - 2 * t), mix = (m, n) => m + (n - m) * e;
    return { x: mix(a.x, b.x), y: mix(a.y - s, b.y - s), size: mix(a.size, b.size), yaw: mix(a.yaw, b.yaw), tilt: mix(a.tilt, b.tilt), cut: mix(a.cut, b.cut), focus: mix(a.focus, b.focus), o: 1 - 0.84 * Math.pow(Math.sin(Math.PI * t), 0.6) };
  }

  function frame(time) {
    raf = 0;
    let p = pose();
    const dt = Math.min(0.25, (time - last) / 1000 || 0), ease = 1 - Math.exp(-dt * 6);
    last = time;
    choose(p, dt);
    const coil = mode !== 'slot' && mode;
    if (coil) { const b = coil.el.getBoundingClientRect(); p = { x: b.left + b.width / 2, y: b.top + b.height / 2, size: 1, cut: -99, o: 1 }; }
    const visible = coil || (mode === 'slot' && p.y > -p.size && p.y < H + p.size);
    if (visible) {
      const ty = p.yaw + (reduced ? 0 : pointer.x * 0.14), tp = p.tilt + (reduced ? 0 : pointer.y * 0.07);
      yaw = yaw === null || reduced ? ty : yaw + (ty - yaw) * ease;
      pitch = reduced ? tp : pitch + (tp - pitch) * ease;
      rig.position.set(p.x - W / 2, H / 2 - p.y, 0);
      rig.scale.setScalar(coil ? coil.track.scale : p.size);
      if (coil) { rig.rotation.set(0, 0, 0); yaw = null; } else rig.rotation.set(pitch, yaw, 0);
      dragon?.brace(!fire.on ? null : !fire.firing ? 'ready' : flames.on ? 'fire' : null);
      if (!fire.on || (fire.firing && !flames.on)) dragon?.gaze(null);
      if (coil) dragon.coil(reduced ? 0 : dt, coil.track);
      else if (dragon) {
        const room = W / p.size, side = Math.cos(yaw); // less room beside it = a tighter curl
        dragon.update(reduced ? 0 : dt, reduced ? { bend: curl(room), focus: p.focus } : { x: (fire.on ? glance(fire.x - eye.x) : pointer.x) * side, y: fire.on ? glance(fire.y - eye.y) : pointer.y, bend: curl(room), focus: p.focus });
      }
      fade.uBase.value = H / 2 - p.y - p.size / 2;
      fade.uSize.value = p.size;
      fade.uCut.value = p.cut;
      scan.value = reduced ? 9 : 1.1 - ((time * 0.00028) % 1) * 3.4;
      if (rig.children.length) intro = reduced ? 1 : Math.min(1, intro + dt / 0.8);
      canvas.style.opacity = front.style.opacity = p.o * intro;
      fade.uGone.value = gone;
      let burning = false;
      if (dragon) {
        findMouth();
        flat.copy(mouth).project(camera);
        eye.x = (flat.x + 1) * W / 2; eye.y = (1 - flat.y) * H / 2;
        burning = !reduced && breathe(dt);
        glow += ((fire.on ? 0.8 : 0.35) - glow) * ease;
        for (const g of gems) g.emissiveIntensity = glow;
      }
      wipe();
      if (coil) {
        fade.uSlice.value = 1;
        renderer.render(scene, camera);
        const w = coil.width / 2 + coil.reach;
        lift([p.x - w, p.y - coil.reach, p.x + w, p.y + coil.reach], coil.track.scale * 0.07);
      }
      if (burning) {
        const m = flames.u.uUnit.value * 0.35 + 60, v = flames.u.uVia.value, vx = v.x + W / 2, vy = H / 2 - v.y;
        renderer.render(flames.scene, camera);
        lift([Math.min(eye.x, vx, fire.x - 190) - m, Math.min(eye.y, vy, fire.y) - m, Math.max(eye.x, vx, fire.x + 190) + m, Math.max(eye.y, vy, fire.y) + m], 0);
      }
      flutter(dt);
      fade.uSlice.value = coil ? -1 : 0;
      renderer.render(scene, camera);
      canvas.style.visibility = 'visible';
    } else { canvas.style.visibility = 'hidden'; wipe(); front.style.opacity = 1; flutter(dt); fire.on = false; }
    if ((visible || ash?.busy) && !reduced) queue();
  }
  function queue() { if (!raf && alive && !document.hidden) raf = requestAnimationFrame(frame); }
  const onMove = (e) => { if (e.pointerType === 'touch') return; pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; };

  // A tap on the page also calls for fire, but not one meant for a link, button or field
  const onTap = (e) => { if (reduced) return; dragon?.ripple(); if (!e.target.closest?.('a,button,input,textarea,label')) fire.wait = Math.min(fire.wait, 0.1); };
  let lastY = scrollY;
  const onScroll = () => { if (!reduced) dragon?.push(Math.min(0.12, Math.abs(scrollY - lastY) / 900)); lastY = scrollY; queue(); };

  const ro = new ResizeObserver(() => { measure(); queue(); });
  ro.observe(document.body);
  ro.observe(canvas);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('epicdev:sent', onSent);
  addEventListener('pointerdown', onTap, { passive: true });
  addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', queue);
  measure();
  queue();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    removeEventListener('scroll', onScroll);
    removeEventListener('epicdev:sent', onSent);
    removeEventListener('pointerdown', onTap);
    removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', queue);
    for (const [el, timer] of lit) { clearTimeout(timer); delete el.dataset.lit; ash.stop(el); }
    flames.dispose();
    solid.dispose(); wire.dispose(); solidMat.dispose(); wireMat.dispose();
    renderer.dispose();
  };
}
