/**
 * A picture of a hanging shirt that moves like one. The hanger swings from its hook, the cloth follows late, and folds
 * run down it; the light on the folds moves with them. It draws only while something moves, then stops.
 */
export interface Cloth {
  /** A push: + goes right, - left. 1 is a good shove. */
  push(force: number): void;
  resize(): void;
  end(): void;
}

const VERT = `attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
// The canvas is bigger than the picture by `m` (its scale, its margin), so a swing is never cut off at the edge.
// `at` runs 0..1 from the picture's top left. Each point looks back to where its thread hangs when still.
const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D t; uniform vec2 m; uniform vec4 s; // s: hanger angle, hem angle, how deep the folds are, where they have got to
const vec2 hook = vec2(.5, .036);
void main() {
  vec2 at = v * m.x - m.y;
  float down = smoothstep(.2, 1., at.y), a = mix(s.x, s.y, down * down);
  vec2 d = at - hook;
  vec2 q = hook + vec2(d.x * cos(a) + d.y * sin(a), d.y * cos(a) - d.x * sin(a));
  float w = s.z * smoothstep(.3, 1., q.y);
  float f = q.x * 15. + q.y * 5. - s.w, g = q.x * 6. - q.y * 8. - s.w * .7;
  q.x += w * (.008 * sin(f) + .006 * sin(g));
  q.y += w * .009 * sin(f * .6 + 1.);
  vec4 c = q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. ? vec4(0.) : texture2D(t, q);
  c.rgb *= 1. + w * (.13 * cos(f) + .07 * cos(g));
  gl_FragColor = vec4(min(c.rgb, c.a), c.a);
}`;

export function hang(canvas: HTMLCanvasElement, img: HTMLImageElement, onDraw: () => void): Cloth | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(kind)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = gl.getUniformLocation(prog, 's'), um = gl.getUniformLocation(prog, 'm');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);

  let a = 0, va = 0, b = 0, vb = 0, deep = 0, run = 0, raf = 0, last = 0, size = 0, dead = false;

  const draw = () => { gl.uniform4f(u, a, b, deep, run); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); onDraw(); };
  /** The picture is shrunk to the exact size it is drawn at, so it stays as sharp as the still one. */
  const resize = () => {
    const n = Math.min(img.naturalWidth, Math.round(img.clientWidth * Math.min(devicePixelRatio || 1, 2))), pad = Math.round(n * .08), all = n + 2 * pad;
    if (dead || !n || n === size) return;
    size = n;
    canvas.width = canvas.height = all;
    canvas.style.left = canvas.style.top = `${(-100 * pad) / n}%`;
    canvas.style.width = canvas.style.height = `${(100 * all) / n}%`;
    gl.uniform2f(um, all / n, pad / n);
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d')!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, n, n);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.viewport(0, 0, all, all);
    draw();
  };
  const frame = (now: number) => {
    let dt = Math.min(.05, last ? (now - last) / 1000 : .016);
    last = now;
    for (; dt > 0; dt -= .008) {
      const h = Math.min(dt, .008);
      va += (-26 * a - 1.5 * va) * h; a += va * h;           // the hanger, a slow pendulum
      vb += (-46 * (b - a * 1.25) - 3.4 * vb) * h; b += vb * h; // the hem, pulled after it
      const want = Math.min(1, Math.abs(vb - va) * 2.6 + Math.abs(va) * 1.6);
      deep += (want - deep) * (want > deep ? 6 : 1.1) * h;
      run += (2.2 + 5 * deep) * h;
    }
    const still = Math.abs(a) + Math.abs(b) + Math.abs(va) + Math.abs(vb) < .0012 && deep < .012;
    if (still) a = b = va = vb = deep = 0;
    draw();
    raf = still ? 0 : requestAnimationFrame(frame);
  };
  resize();
  return {
    push(force) { va += force * .3; if (!raf && !dead) { last = 0; raf = requestAnimationFrame(frame); } },
    resize,
    end() { dead = true; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
