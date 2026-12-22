import * as THREE from 'three';
import { studio } from './studio';
import { rigDragon } from './dragonRig';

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

export function createAvatar(canvas, { model, reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 20000);
  const rig = new THREE.Group();
  scene.add(rig);

  const scan = { value: 9 };
  const fade = { uBase: { value: 0 }, uSize: { value: 1 }, uCut: { value: -1 } };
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
          if (tint && m.material.name.endsWith('gem')) m.material.emissive.set('#4d7cff').multiplyScalar(0.35);
          m.material.onBeforeCompile = (sh) => {
            Object.assign(sh.uniforms, fade);
            sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float uBase, uSize;')
              .replace('#include <project_vertex>', '#include <project_vertex>\nvH = ((modelMatrix * vec4(transformed, 1.0)).y - uBase) / uSize;');
            if (tint) {
              sh.uniforms.uDark = { value: tint[0] };
              sh.uniforms.uLight = { value: tint[1] };
              sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDark, uLight;')
                .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(uDark, uLight, smoothstep(0.0, 0.45, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))));');
            }
            sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float uCut;')
              .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a *= smoothstep(uCut, uCut + 0.2, vH);');
          };
        });
        rig.remove(placeholder);
        rig.add(holder);
        queue();
      }, undefined, () => { rig.add(placeholder); queue(); console.warn(`Could not load the avatar model at ${model}`); });
    });
  }

  let W = 0, H = 0, keys = [], raf = 0, intro = 0, last = 0, yaw = null, pitch = 0;
  const pointer = { x: 0, y: 0 };

  const curl = (room) => 1.6 - 0.35 * Math.min(1, Math.max(0, (room - 1.2) / 1.2));

  function measure() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = H / 2 / Math.tan((camera.fov * Math.PI) / 360); // 1 unit = 1px at z 0
    camera.updateProjectionMatrix();
    const max = document.documentElement.scrollHeight - innerHeight;
    keys = [...document.querySelectorAll('[data-avatar]')].map((el) => {
      const b = el.getBoundingClientRect(), cy = b.top + scrollY + b.height / 2;
      return { x: b.left + b.width / 2, y: cy, size: b.height, yaw: +el.dataset.avatar * (Math.PI / 180), tilt: (+el.dataset.tilt || 0) * (Math.PI / 180), cut: +(el.dataset.cut ?? -0.3), focus: +(el.dataset.focus || 0), at: Math.min(max, Math.max(0, cy - innerHeight / 2)) };
    });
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
    const p = pose();
    const dt = Math.min(0.25, (time - last) / 1000 || 0), ease = 1 - Math.exp(-dt * 6);
    last = time;
    const visible = p && p.y > -p.size && p.y < H + p.size;
    if (visible) {
      const ty = p.yaw + (reduced ? 0 : pointer.x * 0.14), tp = p.tilt + (reduced ? 0 : pointer.y * 0.07);
      yaw = yaw === null || reduced ? ty : yaw + (ty - yaw) * ease;
      pitch = reduced ? tp : pitch + (tp - pitch) * ease;
      rig.position.set(p.x - W / 2, H / 2 - p.y, 0);
      rig.scale.setScalar(p.size);
      rig.rotation.set(pitch, yaw, 0);
      if (dragon) {
        const room = W / p.size, turned = Math.cos(yaw); // less room beside it = a tighter curl
        dragon.update(reduced ? 0 : dt, reduced ? { bend: curl(room), focus: p.focus } : { x: pointer.x * turned, y: pointer.y, bend: curl(room), focus: p.focus });
      }
      fade.uBase.value = H / 2 - p.y - p.size / 2;
      fade.uSize.value = p.size;
      fade.uCut.value = p.cut;
      scan.value = reduced ? 9 : 1.1 - ((time * 0.00028) % 1) * 3.4;
      if (rig.children.length) intro = reduced ? 1 : Math.min(1, intro + dt / 0.8);
      canvas.style.opacity = p.o * intro;
      renderer.render(scene, camera);
      canvas.style.visibility = 'visible';
    } else canvas.style.visibility = 'hidden';
    if (visible && !reduced) queue();
  }
  function queue() { if (!raf && alive && !document.hidden) raf = requestAnimationFrame(frame); }
  const onMove = (e) => { if (e.pointerType === 'touch') return; pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; };

  const onTap = () => { if (!reduced) dragon?.ripple(); };
  let lastY = scrollY;
  const onScroll = () => { if (!reduced) dragon?.push(Math.min(0.12, Math.abs(scrollY - lastY) / 900)); lastY = scrollY; queue(); };

  const ro = new ResizeObserver(() => { measure(); queue(); });
  ro.observe(document.body);
  ro.observe(canvas);
  addEventListener('scroll', onScroll, { passive: true });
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
    removeEventListener('pointerdown', onTap);
    removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', queue);
    solid.dispose(); wire.dispose(); solidMat.dispose(); wireMat.dispose();
    renderer.dispose();
  };
}
