import * as THREE from 'three';

// Bends the dragon along its spine (added to the model by scripts/rig-dragon.mjs).
// The head steers and the rest follows it: one smooth curve that starts at the back of the skull,
// small in the neck and wider down the body, travelling to the tail.
const SKULL = 0.22; // the spine inside the skull, which never bends
const UP = new THREE.Vector3(0, 1, 0);
const SIDE = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2); // the head's right-hand axis, for nodding
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const FACE = new THREE.Vector3(Math.SQRT1_2, 0, Math.SQRT1_2); // where the sculpted head looks
const BODY = 0.11; // body radius, in model units

// A closed track that winds around a word or button and returns behind it.
// gaps: where the body may cross in front (the spaces between letters). half: half the height to clear.
// body: the wanted body radius. All in pixels, centred on the word.
export function coilTrack(gaps, half, body, length) {
  let curve, total = 0, scale = 1;
  for (; ; body *= 0.94) {
    const ry = half + body * 1.05, rz = Math.max(body * 2, ry * 0.6), lean = body * 0.7, pts = [], cross = [];
    for (const x of gaps) if (!cross.length || x - cross.at(-1) > body * 4.5) cross.push(x);
    cross.forEach((x, k) => {
      if (k) pts.push(new THREE.Vector3((x + cross[k - 1]) / 2, 0, -rz));
      pts.push(new THREE.Vector3(x - lean, ry, 0), new THREE.Vector3(x, 0, rz), new THREE.Vector3(x + lean, -ry, 0));
    });
    const a = cross[0], b = cross.at(-1), wide = b - a;
    pts.push(new THREE.Vector3(b + body * 2.6, -ry * 0.1, -rz * 1.2), new THREE.Vector3(b - wide * 0.3, ry * 0.3, -rz * 1.7),
      new THREE.Vector3(a + wide * 0.3, -ry * 0.3, -rz * 1.7), new THREE.Vector3(a - body * 2.6, ry * 0.1, -rz * 1.2));
    curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
    curve.arcLengthDivisions = 600;
    total = curve.getLength();
    scale = body / BODY;
    if (total > length * scale * 1.2 || body < 2) break;
  }
  const points = curve.getSpacedPoints(480).slice(0, 480).map((p) => p.divideScalar(scale));
  return { points, total: total / scale, scale };
}

export function rigDragon(source) {
  let spine;
  const parts = [];
  source.traverse((o) => { spine ??= o.userData.spine; if (o.isMesh) parts.push(o); });
  if (!spine) return null;

  const count = spine.rest.length / 9, step = spine.length / (count - 1);
  const at = (i, k) => new THREE.Vector3().fromArray(spine.rest, i * 9 + k * 3);
  const basis = (m, back, dir, pos) => {
    side.crossVectors(dir, back);
    return m.makeBasis(back, side, dir).setPosition(pos);
  };
  const side = new THREE.Vector3();
  const rest = [], inverses = [], bones = [];
  for (let i = 0; i < count; i++) {
    const pos = at(i, 0), dir = at(i, 1).normalize(), back = at(i, 2);
    back.addScaledVector(dir, -back.dot(dir)).normalize();
    rest.push({ dir, back });
    inverses.push(basis(new THREE.Matrix4(), back, dir, pos).invert());
    const bone = new THREE.Bone();
    bone.matrixAutoUpdate = bone.matrixWorldAutoUpdate = false;
    bones.push(bone);
  }
  const skeleton = new THREE.Skeleton(bones, inverses), object = new THREE.Group();
  for (const part of parts) {
    const along = part.geometry.attributes._spine, n = along.count;
    const index = new Uint8Array(n * 4), weight = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const s = along.getX(i) * (count - 1), b = Math.min(count - 2, Math.floor(s));
      index[i * 4] = b; index[i * 4 + 1] = b + 1;
      weight[i * 4] = 1 - (s - b); weight[i * 4 + 1] = s - b;
    }
    part.geometry.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4));
    part.geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
    const mesh = new THREE.SkinnedMesh(part.geometry, part.material);
    mesh.bindMode = THREE.DetachedBindMode; // bones are posed in the dragon's own space
    mesh.frustumCulled = false;
    mesh.bind(skeleton, new THREE.Matrix4());
    object.add(mesh);
  }

  const points = Array.from({ length: count }, () => new THREE.Vector3());
  const dirs = points.map(() => new THREE.Vector3()), backs = points.map(() => new THREE.Vector3());
  const turn = new Float32Array(count); // the head's turn, passed down the body with a delay
  const ripples = [], look = new THREE.Quaternion(), nod = new THREE.Quaternion();
  const fly = new THREE.Vector3(), box = new THREE.Box3(), offset = new THREE.Vector3(), aim = new THREE.Vector3();
  // The middle of the open mouth, carried by the head
  const mouthRest = new THREE.Vector3(), toHead = new THREE.Matrix4();
  const teeth = parts.find((p) => p.material.name === 'Teeth');
  if (teeth) { teeth.geometry.computeBoundingBox(); teeth.geometry.boundingBox.getCenter(mouthRest); }
  const across = new THREE.Vector3(), axes = new THREE.Matrix4(), faceIn = new THREE.Quaternion();
  faceIn.setFromRotationMatrix(axes.makeBasis(side.crossVectors(UP, FACE).clone(), UP, FACE)).invert();
  let travel = 0;
  // Fire pushes the dragon the opposite way (Newton's third law), as one smooth motion: it draws back a little
  // to load, the thrust builds and drives it further back, then it glides home. The springs never overshoot,
  // so nothing snaps or shakes. Every push is passed down the body to the tail, weaker and later.
  const recoil = new Float32Array(count);
  let stance = null, thrust = 0, kick = 0, speed = 0, rear = 0, rearing = 0, calm = 0;
  function push(dt) {
    const goal = stance === 'ready' ? 0.09 : stance === 'fire' ? 0.36 : 0;
    const tilt = stance === 'ready' ? 0.3 : stance === 'fire' ? 0.16 : 0;
    const pace = stance ? 6 : 3.2; // slower on the way home
    for (let left = dt; left > 0; left -= 0.012) {
      const h = Math.min(left, 0.012);
      thrust += (goal - thrust) * Math.min(1, h * 9);
      speed += ((thrust - kick) * pace * pace - speed * 2 * pace) * h;
      kick += speed * h;
      rearing += ((tilt - rear) * 25 - rearing * 10) * h;
      rear += rearing * h;
      recoil[0] = kick;
      for (let i = count - 1; i > 0; i--) recoil[i] += (recoil[i - 1] * 0.975 - recoil[i]) * Math.min(1, h * 60);
    }
    calm += ((stance ? 1 : 0) - calm) * (1 - Math.exp(-dt * 3));
  }
  // The gaze: the head turns until the face points straight at the target and stays on it, whatever the body does
  const stare = new THREE.Quaternion(), want = new THREE.Quaternion();
  let watching = false, lock = 0, locking = 0;
  function watch(dt) {
    for (let left = dt; left > 0; left -= 0.012) {
      const h = Math.min(left, 0.012), pace = watching ? 5.5 : 3;
      locking += (((watching ? 1 : 0) - lock) * pace * pace - locking * 2 * pace) * h;
      lock += locking * h;
    }
    if (watching) stare.slerp(want, lock < 0.01 ? 1 : 1 - Math.exp(-dt * (12 + 48 * lock)));
  }
  let phase = 0.6, energy = 0, placed = false, lookX = 0, lookY = 0;

  return {
    object,
    ripple() { if (ripples.length < 4) ripples.push(0); energy = Math.min(1.5, energy + 0.8); },
    push(amount) { energy = Math.min(1.5, energy + amount); },
    length: spine.length,
    // 'ready' to draw back and load, 'fire' while the flames push, null to recover
    brace(next) { if (next !== stance) { stance = next; } },
    // Look along this direction (dragon's own space), or null to look around freely again
    gaze(dir) {
      watching = !!dir;
      if (!dir) return;
      across.crossVectors(UP, dir).normalize();
      want.setFromRotationMatrix(axes.makeBasis(across, side.crossVectors(dir, across), dir)).multiply(faceIn);
    },
    // Mouth position and direction, in the dragon's own space
    mouth(at, toward) {
      toHead.multiplyMatrices(bones[0].matrixWorld, inverses[0]);
      at.copy(mouthRest).applyMatrix4(toHead);
      toward.copy(FACE).transformDirection(toHead);
    },
    // Slides along a closed track, belly to the word and spikes outward
    coil(dt, track) {
      energy *= Math.exp(-dt * 1.4);
      push(dt);
      watch(dt);
      travel = (travel + dt * (0.55 + energy * 0.7) * (1 - calm * 0.8)) % track.total;
      const head = travel - kick * 1.1; // pushed back along its own path
      ripples.length = 0;
      placed = false; // the flying pose starts fresh afterwards
      object.scale.setScalar(1);
      const list = track.points, n = list.length;
      const on = (d, out) => {
        const f = (((d / track.total) % 1) + 1) % 1 * n, k = Math.floor(f);
        return out.copy(list[k % n]).lerp(list[(k + 1) % n], f - k);
      };
      const heading = (d, out) => on(d + 0.05, out).sub(on(d - 0.05, across)).normalize();
      const outward = (p, dir, out) => out.set(0, p.y, p.z).addScaledVector(dir, -(p.y * dir.y + p.z * dir.z)).normalize();
      const neck = Math.ceil(SKULL / step), root = Math.min(count - 1, neck + Math.ceil(0.75 / step));
      on(head, points[neck]);
      heading(head, fly);
      outward(points[neck], fly, aim);
      side.crossVectors(aim, fly);
      look.setFromRotationMatrix(axes.makeBasis(side, aim, fly)).multiply(faceIn);
      look.slerp(stare, lock);
      for (let i = neck + 1; i < count; i++) {
        const d = travel - recoil[i] * 1.1 - (i - neck) * step;
        on(d, points[i]);
        heading(d, dirs[i]).negate();
        outward(points[i], dirs[i], backs[i]);
      }
      // To aim, the neck lifts off the word and bends in one curve towards the target
      const lifted = smooth(0, 0.3, lock);
      if (lifted > 0) {
        fly.copy(rest[neck].dir).applyQuaternion(look);
        aim.copy(rest[neck].back).applyQuaternion(look);
        for (let i = root - 1; i > neck; i--) {
          const w = lock * smooth(root, neck, i);
          dirs[i].lerp(fly, w).normalize();
          backs[i].lerp(aim, w).addScaledVector(dirs[i], -backs[i].dot(dirs[i])).normalize();
        }
        across.copy(points[root]);
        for (let i = root - 1; i >= neck; i--) {
          across.addScaledVector(i > neck ? dirs[i] : fly, -step / 2).addScaledVector(dirs[i + 1], -step / 2);
          points[i].lerp(across, lifted);
        }
      }
      for (let i = neck; i >= 0; i--) {
        dirs[i].copy(rest[i].dir).applyQuaternion(look);
        backs[i].copy(rest[i].back).applyQuaternion(look);
        if (i < neck) points[i].copy(points[i + 1]).addScaledVector(dirs[i], -step / 2).addScaledVector(dirs[i + 1], -step / 2);
      }
      for (let i = 0; i < count; i++) basis(bones[i].matrixWorld, backs[i], dirs[i], points[i]);
    },
    // bend: how tightly the body curls. focus: 0 centres the whole body, 1 centres the head.
    update(dt, { x = 0, y = 0, bend = 1, focus = 0 }) {
      const ease = 1 - Math.exp(-dt * 3.5);
      lookX += (x - lookX) * ease;
      lookY += (y - lookY) * ease;
      energy *= Math.exp(-dt * 1.4);
      phase += dt * (1.25 + energy * 2.6) * (1 - calm * 0.65); // steadier while it takes aim
      for (let r = ripples.length - 1; r >= 0; r--) if ((ripples[r] += dt * 3.2) > spine.length + 1) ripples.splice(r, 1);

      push(dt);
      watch(dt);
      turn[0] = lookX;
      const pass = 1 - Math.exp(-dt * 26);
      for (let i = count - 1; i > 0; i--) turn[i] += (turn[i - 1] - turn[i]) * pass;

      // Climbs and dives lead; the slower sideways sweep keeps the loops from looking like a corkscrew
      const size = bend * (1 - 0.6 * focus);
      const climb = (u) => size * (0.88 * Math.cos(2.4 * u - phase) + 0.12 * Math.sin(1.3 * u - phase * 0.55));
      // The body trails away into the distance, more so on narrow screens
      const trail = -(0.75 + (bend - 1.25) * 1.3) * (1 - focus);
      const sweep = (u) => size * 0.8 * Math.sin(1.7 * u - phase * 0.7 + 0.4);
      look.setFromAxisAngle(UP, lookX * 0.6 + sweep(0) * 0.16)
        .multiply(nod.setFromAxisAngle(SIDE, lookY * 0.35 + climb(0) * 0.2)).slerp(stare, lock);

      const pos = points[0].set(0, 0, 0);
      let yaw0 = 0, pitch0 = 0;
      box.makeEmpty();
      for (let i = 0; i < count; i++) {
        const u = i * step;
        if (u <= SKULL) {
          dirs[i].copy(rest[i].dir).applyQuaternion(look);
          yaw0 = Math.atan2(dirs[i].z, -dirs[i].x);
          if (yaw0 > 1.6) yaw0 -= Math.PI * 2; // turned right round to the left
          pitch0 = Math.asin(dirs[i].y);
        } else {
          const w = smooth(SKULL - 0.1, 1.35, u), grow = 0.45 + 0.55 * smooth(0.2, 1.9, u);
          let wave = 0;
          for (const r of ripples) wave += Math.exp(-(((u - r) / 0.45) ** 2)) * 0.6 * (1 - 0.75 * focus);
          // The neck drops away below the head, then levels out. It arches more to load the fire
          const drop = -(0.55 + 0.35 * focus + rear * 1.2) * Math.exp(-(((u - 0.8) / 0.42) ** 2)) - 0.35 * focus;
          const yaw = yaw0 * (1 - w) + w * (trail + grow * sweep(u) + turn[i] * 0.45);
          const pitch = pitch0 * (1 - w) + w * (grow * climb(u) + wave) + drop * smooth(SKULL, 0.7, u);
          dirs[i].set(-Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch));
        }
        if (i) points[i].copy(points[i - 1]).addScaledVector(dirs[i - 1], step / 2).addScaledVector(dirs[i], step / 2);
        box.expandByPoint(points[i]);
        if (u <= SKULL) box.expandByPoint(aim.copy(pos).addScaledVector(dirs[i], -0.4).setY(pos.y)); // the snout

        // Carry the back along the curve without twisting, easing it upright so the spikes stay on top
        const back = u <= SKULL ? backs[i].copy(rest[i].back).applyQuaternion(look)
          : backs[i].copy(backs[i - 1]).addScaledVector(UP, smooth(SKULL, 1, u) * step * 2.2);
        back.addScaledVector(dirs[i], -back.dot(dirs[i])).normalize();
      }

      // The whole body needs a wider view than the head alone
      object.scale.setScalar((0.76 - 0.3 * Math.max(0, bend - 1.25)) * (1 - focus) + focus);
      box.getCenter(aim).negate();
      aim.lerp(fly.set(0.08, 0.27, 0.1).sub(pos), focus);
      if (!placed || !dt) { offset.copy(aim); placed = true; } else offset.lerp(aim, 1 - Math.exp(-dt * 1.8));
      fly.copy(FACE).applyQuaternion(look); // the way the fire goes; the push is the other way
      for (let i = 0; i < count; i++) basis(bones[i].matrixWorld, backs[i], dirs[i], aim.copy(points[i]).add(offset).addScaledVector(fly, -recoil[i]));
    },
  };
}
