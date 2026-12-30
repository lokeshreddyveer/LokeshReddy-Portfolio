// The sky: one full-screen fragment shader with drifting cloud, a sun or moon, and stars at night.
// Drawn small and scaled up (everything in it is soft) at about thirty frames a second.

const vertex = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

const fragment = `
precision mediump float;
uniform vec2 size;
uniform float time, shift, night, dusk;
uniform vec3 top, middle, low;

float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0, weight = 0.5;
  for (int i = 0; i < 4; i++) { sum += weight * noise(p); p = p * 2.03 + 17.1; weight *= 0.5; }
  return sum;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float down = 1.0 - uv.y;
  float wide = size.x / size.y;
  vec3 color = mix(top, middle, smoothstep(0.0, 0.48, down));
  color = mix(color, low, smoothstep(0.45, 0.85, down));

  vec2 sun = vec2(0.56 * wide, 0.84 - 0.2 * dusk);
  color = mix(color, color * vec3(1.06, 0.82, 0.74), dusk * (1.0 - night) * smoothstep(0.1, 0.8, down) * 0.8);
  float far = distance(vec2(uv.x * wide, uv.y), sun);
  vec3 warm = mix(mix(vec3(1.0, 0.91, 0.66), vec3(1.0, 0.68, 0.45), dusk), vec3(0.78, 0.84, 1.0), night);
  color += warm * (exp(-far * 6.5) * 0.24 + exp(-far * 2.4) * 0.06 * (1.0 - night));
  color = mix(color, warm, (1.0 - smoothstep(0.052, 0.058, far)) * mix(0.92, 0.85, night));
  // slow shafts of light around the daytime sun
  float angle = atan(uv.y - sun.y, uv.x * wide - sun.x);
  color += warm * smoothstep(0.45, 1.0, noise(vec2(angle * 7.0, time * 0.12))) * exp(-far * 3.4) * 0.06 * (1.0 - night);

  vec2 cell = vec2(uv.x * wide, uv.y) * 70.0;
  float star = step(0.985, hash(floor(cell))) * (1.0 - smoothstep(0.04, 0.16, length(fract(cell) - 0.5)));
  star *= 0.55 + 0.45 * sin(time * 2.0 + hash(floor(cell) + 3.0) * 6.28);
  color += star * night * smoothstep(0.38, 0.75, uv.y);

  vec2 at = vec2(uv.x * wide * 1.5 + shift * 0.00035 + time * 0.012, uv.y * 3.6);
  float body = fbm(at + 0.35 * fbm(at * 1.7 - time * 0.01));
  float cloud = smoothstep(0.48, 0.74, body) * smoothstep(0.3, 0.62, uv.y);
  vec3 lit = mix(vec3(1.0), low, 0.25);
  vec3 shade = mix(middle, vec3(1.0), 0.35);
  vec3 puff = mix(shade, lit, smoothstep(0.5, 0.8, fbm(at + vec2(0.0, -0.22))));
  color = mix(color, mix(puff, top + 0.13, night), cloud * mix(0.82, 0.45, night));

  color += (hash(gl_FragCoord.xy + time) - 0.5) / 180.0;
  gl_FragColor = vec4(color, 1.0);
}`;

export type Mood = { sky: string; night?: boolean };

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const blend = (a: number[], b: number[], by: number) => a.map((v, i) => v + (b[i] - v) * by);

/** The same three bands the stylesheet uses when there is no WebGL. */
function bands({ sky, night }: Mood) {
  const base = rgb(sky);
  return night
    ? [...rgb("#060b26"), ...base, ...blend(base, rgb("#ff8fa8"), 0.3), 1]
    : [...blend(base, rgb("#1d3b8f"), 0.3), ...base, ...blend(base, rgb("#ffffff"), 0.45), 0];
}

export function startSky(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const place = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
  const [size, time, shift, night, top, middle, low, dusk] = ["size", "time", "shift", "night", "top", "middle", "low", "dusk"].map((name) => gl.getUniformLocation(program, name));

  let goal: number[] | null = null;
  let now: number[] | null = null;
  let moved = 0;
  let late = 0;
  let lateness = 0;
  let frame = 0;
  let last = 0;

  const resize = new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * 0.6));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * 0.6));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
  });
  resize.observe(canvas);

  const draw = (stamp: number) => {
    frame = requestAnimationFrame(draw);
    if (!now || !goal || stamp - last < 32) return;
    const ease = 1 - Math.exp(-Math.min(0.1, (stamp - last) / 1000) * 2.6);
    last = stamp;
    now = blend(now, goal, ease);
    gl.uniform1f(time, (stamp / 1000) % 1000);
    gl.uniform1f(shift, moved);
    lateness += (late - lateness) * ease;
    gl.uniform1f(dusk, lateness);
    gl.uniform3fv(top, now.slice(0, 3));
    gl.uniform3fv(middle, now.slice(3, 6));
    gl.uniform3fv(low, now.slice(6, 9));
    gl.uniform1f(night, now[9]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  frame = requestAnimationFrame(draw);

  return {
    mood(next: Mood) {
      goal = bands(next);
      now ??= goal;
    },
    dusk(amount: number) {
      late = amount;
    },
    travelled(distance: number) {
      moved = distance;
    },
    stop() {
      cancelAnimationFrame(frame);
      resize.disconnect();
    },
  };
}
