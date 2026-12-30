// The picture as a printed page: ink round everything, flat paint in steps, shade as printed dots. Works on the finished
// picture and its depth, one player's part of the screen at a time.
import * as THREE from 'three';
const frag = /* glsl */`
uniform sampler2D tC, tD; uniform vec4 rect; uniform vec2 px; uniform float unit, rush, time; varying vec2 vUv;
float D(vec2 o) { ivec2 a = ivec2(floor(rect.xy / px + .5)), b = ivec2(floor(rect.zw / px + .5)), p = ivec2(floor((rect.xy + vUv * rect.zw) / px)) + ivec2(sign(o) * floor(abs(o) + .5)); return texelFetch(tD, clamp(p, a + 1, a + b - 2), 0).x; }
vec3 C(vec2 o) { return linearToOutputTexel(vec4(texture2D(tC, clamp(rect.xy + vUv * rect.zw + o * px, rect.xy + px, rect.xy + rect.zw - px)).rgb, 1.)).rgb; }
float dots(float cover, float size) { vec2 p = mat2(.7071, .7071, -.7071, .7071) * gl_FragCoord.xy / size, q = fract(p) - .5; float r = sqrt(cover / 3.1416), aa = .75 / size; return cover < .01 ? 0. : 1. - smoothstep(r - aa, r + aa, length(q)); }
void main() {
  float w = 1.15 * unit, d = D(vec2(0.)), l = D(vec2(-w, 0.)), r = D(vec2(w, 0.)), u = D(vec2(0., w)), n = D(vec2(0., -w));
  // depth runs straight across anything flat, so only edges bend it
  float close = 1. - min(d, min(min(l, r), min(u, n))), bend = (abs(l + r - 2. * d) + abs(u + n - 2. * d)) / max(close, 1e-7), z = .2 / max(1. - d, 1e-7), zc = .2 / max(close, 1e-7);
  bool sky = d > .99999; float ink = smoothstep(.06, .2, bend) * (1. - smoothstep(110., 420., zc) * .85); ink = max(ink, (1. - smoothstep(6., 22., z)) * smoothstep(.012, .04, bend) * .9);
  // a second, wider stroke round whatever is near: figures stand out like cut from the page
  float wide = 2.3 * unit, near = 1. - smoothstep(7., 17., zc); if (near > 0.) { float a = D(vec2(-wide, 0.)), b = D(vec2(wide, 0.)), e = D(vec2(0., wide)), f = D(vec2(0., -wide)); ink = max(ink, smoothstep(.1, .24, (abs(a + b - 2. * d) + abs(e + f - 2. * d)) / max(1. - min(d, min(min(a, b), min(e, f))), 1e-7)) * near); }
  vec3 c = C(vec2(0.)), cl = C(vec2(-w, 0.)), cu = C(vec2(0., w)); if (!sky) ink = max(ink, smoothstep(.42, .8, length(c - cl) + length(c - cu)) * (1. - smoothstep(14., 60., z)) * .8);
  float v = max(c.r, max(c.g, c.b)); vec3 hue = v > .01 ? c / v : vec3(1.); hue = clamp(mix(vec3(dot(hue, vec3(.333))), hue, 1.34), 0., 1.);
  float q = floor(v * 6. + .5) / 6.; q = mix(q, v, sky ? 1. : .3); vec3 o = hue * q; float shade = sky ? 0. : smoothstep(.68, .28, v) * .42; o = mix(o, o * vec3(.56, .44, .74), dots(shade, 5.2 * unit));
  // the blue of the sky is printed in big dots that shrink towards the horizon
  if (sky && c.b > c.r + .04) o = mix(o, o * vec3(.72, .86, .97), dots(smoothstep(.06, .62, c.b - c.r) * .5, 11. * unit));
  o = mix(o, vec3(.10, .07, .13), ink);
  // lines of speed from the edge of the picture
  if (rush > .01) { vec2 e = (vUv - .5) * 2.; float a = atan(e.y, e.x) * 26., k = floor(a), h = fract(sin(k * 12.9 + floor(time * 14.) * 4.1) * 43758.5), on = step(.6, h) * smoothstep(.5, .15, abs(fract(a) - .5) * (1.6 - .5 * length(e))); o = mix(o, vec3(1.), on * smoothstep(.95 + h * .3, 1.45, length(e)) * rush); }
  gl_FragColor = vec4(o, 1.);
}`;
export class Manga {
  constructor() {
    this.scene = new THREE.Scene(); this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.size = new THREE.Vector2();
    this.u = Object.fromEntries(Object.entries({ tC: null, tD: null, rect: new THREE.Vector4(0, 0, 1, 1), px: new THREE.Vector2(), unit: 1, rush: 0, time: 0 }).map(([k, value]) => [k, { value }]));
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, depthTest: false, depthWrite: false })); q.frustumCulled = false; this.scene.add(q);
  }
  room(renderer) {
    const s = renderer.getDrawingBufferSize(this.size); if (this.target?.width === s.x && this.target.height === s.y) return this.target; this.target?.depthTexture?.dispose(); this.target?.dispose();
    this.target = new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(s.x, s.y, THREE.UnsignedIntType) }); return this.target;
  }
  // rect: x, y from the bottom left, width, height in CSS pixels
  draw(renderer, scene, camera, rect, ratio, rush, time) {
    const T = this.room(renderer), [x, y, w, h] = rect.map((v) => Math.floor(v * ratio)), u = this.u; T.viewport.set(x, y, w, h); T.scissor.set(x, y, w, h); T.scissorTest = true; renderer.setRenderTarget(T); renderer.render(scene, camera); renderer.setRenderTarget(null);
    renderer.setViewport(...rect); renderer.setScissor(...rect); renderer.setScissorTest(true); u.tC.value = T.texture; u.tD.value = T.depthTexture; u.rect.value.set(x / T.width, y / T.height, w / T.width, h / T.height); u.px.value.set(1 / T.width, 1 / T.height); u.unit.value = Math.max(.8, h / 760 * .5 + ratio * .5); u.rush.value = rush; u.time.value = time; renderer.render(this.scene, this.camera);
  }
}
