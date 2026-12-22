// Gives the dragon a flexible spine. Run once per new model from the dragon builder:
//   node scripts/rig-dragon.mjs public/models/dragon.glb
// Every vertex gets _SPINE (0 = head, 1 = tail tip), stored in the padding after POSITION, so the
// geometry does not grow. The resting centre line goes in the mesh extras for components/dragonRig.js.
import fs from 'node:fs';

const BONES = 64, SIDES = 53; // the skin is a tube of rings with 53 points each
const file = process.argv[2], src = fs.readFileSync(file);
const jsonLength = src.readUInt32LE(12), json = JSON.parse(src.subarray(20, 20 + jsonLength));
const bin = Buffer.from(src.subarray(28 + jsonLength));
const mesh = json.meshes[0], prims = mesh.primitives;
if (mesh.extras?.spine) throw new Error('This model already has a spine.');

const start = (a) => (json.bufferViews[a.bufferView].byteOffset || 0) + (a.byteOffset || 0);
function positions(p) {
  const a = json.accessors[p.attributes.POSITION], o = start(a), out = new Float32Array(a.count * 3);
  if (json.bufferViews[a.bufferView].byteStride !== 8 || a.componentType !== 5122) throw new Error('Unexpected vertex layout.');
  for (let i = 0; i < a.count; i++) for (let c = 0; c < 3; c++) out[i * 3 + c] = bin.readInt16LE(o + i * 8 + c * 2) / 32767;
  return out;
}
function indices(p) {
  const a = json.accessors[p.indices], o = start(a), size = a.componentType === 5125 ? 4 : 2;
  return Array.from({ length: a.count }, (_, i) => (size === 4 ? bin.readUInt32LE(o + i * 4) : bin.readUInt16LE(o + i * 2)));
}

// Centre, radius and arc length of every ring
const skin = positions(prims[0]), rings = skin.length / 3 / SIDES;
const centre = [], radius = [], arc = [0];
for (let k = 0; k < rings; k++) {
  const c = [0, 0, 0];
  for (let i = 0; i < SIDES - 1; i++) for (let a = 0; a < 3; a++) c[a] += skin[(k * SIDES + i) * 3 + a] / (SIDES - 1);
  centre.push(c);
  radius.push(Math.hypot(...c.map((x, a) => x - skin[k * SIDES * 3 + a])) + 0.004);
  if (k) arc.push(arc[k - 1] + Math.hypot(...c.map((x, a) => x - centre[k - 1][a])));
}
const total = arc[rings - 1];

function nearestRing(P, i, from = 0, to = rings) {
  let best = Infinity, ring = 0;
  for (let k = Math.max(0, from); k < Math.min(rings, to); k++) {
    const c = centre[k], d = Math.hypot(P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]) / radius[k];
    if (d < best) { best = d; ring = k; }
  }
  return [ring, best];
}
// Separate pieces: vertices that share a place or a triangle
function pieces(P, I) {
  const ids = new Map(), n = P.length / 3, id = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = `${P[i * 3]},${P[i * 3 + 1]},${P[i * 3 + 2]}`; if (!ids.has(k)) ids.set(k, ids.size); id[i] = ids.get(k); }
  const parent = Int32Array.from({ length: ids.size }, (_, i) => i);
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  for (let i = 0; i < I.length; i += 3) { parent[find(id[I[i]])] = find(id[I[i + 1]]); parent[find(id[I[i + 1]])] = find(id[I[i + 2]]); }
  const out = new Map();
  for (let i = 0; i < n; i++) { const r = find(id[i]); if (!out.has(r)) out.set(r, []); out.get(r).push(i); }
  return [...out.values()];
}

prims.forEach((p, pi) => {
  const P = positions(p), n = P.length / 3, spine = new Float32Array(n), name = json.materials[p.material].name;
  if (pi === 0) for (let i = 0; i < n; i++) spine[i] = arc[Math.floor(i / SIDES)] / total;
  else if (pi !== 2 && name !== 'Teeth') { // piece 2 is the head: it and the teeth stay at 0
    for (const piece of pieces(P, indices(p))) {
      if (piece.length > 1000) { // a vine: bends with the body
        // Walk along it from its closest point, so it cannot jump to a neighbouring coil
        let seed = 0, best = Infinity;
        for (let v = 0; v < piece.length; v += 10) { const d = Math.abs(nearestRing(P, piece[v])[1] - 1); if (d < best) { best = d; seed = v; } }
        for (const way of [1, -1]) {
          let ring = nearestRing(P, piece[seed])[0];
          for (let v = seed; v >= 0 && v < piece.length; v += way) { ring = nearestRing(P, piece[v], ring - 12, ring + 13)[0]; spine[piece[v]] = arc[ring] / total; }
        }
        const s = piece.map((i) => spine[i]), reach = piece.map((i) => nearestRing(P, i, Math.max(0, arc.findIndex((x) => x / total >= spine[i] - 1e-6) - 2), arc.findIndex((x) => x / total >= spine[i] - 1e-6) + 3)[1]);
        console.log(`vine from ${Math.min(...s).toFixed(2)} to ${Math.max(...s).toFixed(2)}, furthest ${Math.max(...reach).toFixed(2)} radii`);
      } else { // a spike or gem: stays rigid where it is attached
        let best = [0, Infinity];
        for (const i of piece) { const r = nearestRing(P, i); if (r[1] < best[1]) best = r; }
        const onHead = best[1] > 1.6 || (name.includes('gem') && best[0] < 40);
        for (const i of piece) spine[i] = onHead ? 0 : arc[best[0]] / total;
      }
    }
  }
  const a = json.accessors[p.attributes.POSITION], o = start(a);
  for (let i = 0; i < n; i++) bin.writeUInt16LE(Math.round(spine[i] * 65535), o + i * 8 + 6);
  p.attributes._SPINE = json.accessors.push({ bufferView: a.bufferView, byteOffset: (a.byteOffset || 0) + 6, componentType: 5123, normalized: true, count: n, type: 'SCALAR' }) - 1;
});

// Resting line: centre, direction towards the tail, and the direction of the back (the first point of each ring)
const rest = [];
for (let b = 0; b < BONES; b++) {
  const want = (b / (BONES - 1)) * total;
  let k = arc.findIndex((x) => x >= want - 1e-9);
  if (k < 0) k = rings - 1;
  const p = centre[Math.max(0, k - 2)], q = centre[Math.min(rings - 1, k + 2)], t = q.map((x, a) => x - p[a]), l = Math.hypot(...t);
  const back = centre[k].map((x, a) => skin[Math.min(k, rings - 3) * SIDES * 3 + a] - centre[Math.min(k, rings - 3)][a]);
  rest.push(...centre[k], ...t.map((x) => x / l), ...back);
}
mesh.extras = { ...mesh.extras, spine: { length: +total.toFixed(4), rest: rest.map((x) => +x.toFixed(5)) } };

let text = Buffer.from(JSON.stringify(json));
text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
const head = Buffer.alloc(20), chunk = Buffer.alloc(8);
head.write('glTF'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + bin.length, 8); head.writeUInt32LE(text.length, 12); head.write('JSON', 16);
chunk.writeUInt32LE(bin.length); chunk.write('BIN\0', 4, 'latin1');
fs.writeFileSync(file, Buffer.concat([head, text, chunk, bin]));
console.log(`${BONES} spine points, length ${total.toFixed(2)}`);
