import * as THREE from 'three';

// Blue fire from the dragon's mouth. The puffs fly along a curve from the mouth to a target on the page.
// Everything is worked out on the graphics card from the time, so it costs almost nothing between bursts.
const COUNT = 420, LIFE = 0.85;

export function createFire() {
  const seeds = new Float32Array(COUNT * 4).map(() => Math.random());
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
  const u = {
    uTime: { value: 0 }, uEnd: { value: -9 }, uUnit: { value: 1 }, uRatio: { value: 1 },
    uFrom: { value: new THREE.Vector3() }, uVia: { value: new THREE.Vector3() }, uTo: { value: new THREE.Vector3() }, uSpread: { value: new THREE.Vector2() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `
      attribute vec4 seed; uniform float uTime, uEnd, uUnit, uRatio; uniform vec3 uFrom, uVia, uTo; uniform vec2 uSpread;
      varying float vAge; varying vec2 vSeed, vWay;
      void main(){
        float cycle = uTime / ${LIFE} + seed.x, age = fract(cycle), born = uTime - age * ${LIFE};
        vAge = age; vSeed = seed.yz * 40.0 + floor(cycle);
        float t = 1.0 - pow(1.0 - age, 1.5), s = 1.0 - t;
        vec2 off = (fract(seed.yz * 7.13 + floor(cycle) * vec2(0.37, 0.61)) * 2.0 - 1.0);
        vec3 p = s * s * uFrom + 2.0 * s * t * uVia + t * t * uTo;
        vWay = normalize((s * (uVia - uFrom) + t * (uTo - uVia)).xy + off * uSpread * t + vec2(0.001));
        p.xy += off * uSpread * t * t;
        p.xy += uUnit * 0.05 * t * vec2(sin(uTime * 9.0 + seed.w * 30.0), cos(uTime * 8.0 + seed.y * 30.0));
        p.y += uUnit * 0.12 * age * age * age;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        float alive = step(0.0, born) * step(born, uEnd);
        gl_PointSize = alive * uRatio * uUnit * mix(0.12, 0.5, pow(age, 0.7)) * (0.7 + 0.6 * seed.w);
        if (alive < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: `
      varying float vAge; varying vec2 vSeed, vWay; uniform float uTime;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
      void main(){
        // Long tongues along the flight, torn at the edges by moving noise
        vec2 c0 = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y) * 2.0 - 1.0;
        vec2 q = vec2(dot(c0, vWay), dot(c0, vec2(-vWay.y, vWay.x)));
        vec2 n = vec2(q.x * 1.6 - uTime * 5.0, q.y * 4.5) + vSeed;
        q.y *= mix(3.2, 1.7, vAge);
        float heat = 1.0 - length(q) - (noise(n) * 0.65 + noise(n * 2.3) * 0.35) * (0.55 + 0.6 * vAge);
        float a = smoothstep(0.0, 0.45, heat) * (1.0 - smoothstep(0.5, 1.0, vAge)) * mix(0.75, 0.38, vAge);
        if (a < 0.004) discard;
        vec3 c = mix(vec3(0.09, 0.2, 0.62), vec3(0.302, 0.486, 1.0), 1.0 - smoothstep(0.35, 0.95, vAge));
        c = mix(c, vec3(0.9, 0.94, 1.0), smoothstep(0.1, 0.6, heat) * (1.0 - smoothstep(0.05, 0.55, vAge)));
        gl_FragColor = vec4(c * a, a);
      }`,
  });
  const points = new THREE.Points(geometry, material), scene = new THREE.Scene();
  points.frustumCulled = false;
  scene.add(points);
  return {
    scene, u,
    start(seconds) { u.uTime.value = 0; u.uEnd.value = seconds; },
    stop() { u.uEnd.value = Math.min(u.uEnd.value, u.uTime.value); }, // puffs already in the air fade out
    get on() { return u.uTime.value < u.uEnd.value; },
    // false once the last puff has gone
    step(dt) { u.uTime.value += dt; return u.uTime.value < u.uEnd.value + LIFE; },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
