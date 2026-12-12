// The home hero: a black hole that becomes a quasar. One fragment shader, no library.
//
// How it works: each pixel fires a light ray at the black hole and follows it in small
// steps while gravity bends it (the -1.5·h²·p/r⁵ term is the exact bending for a
// non-rotating black hole in units where its radius is 1). Along the way the ray can
// cross the thin disk, pass through the jets, fall in, or escape to the stars.
// `u_form` (0 → 1) is the story: black hole alone → disk lights from the outside in → jets.

export const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

export function fragmentShader(steps: number): string {
  return `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_form;
uniform vec2 u_offset;
uniform float u_zoom;

const int STEPS = ${steps};
const float R_IN = 2.6;
const float R_OUT = 9.5;
const float JET_LEN = 34.0;
const float PI = 3.14159265;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Value noise that repeats every "period" units along x, so it wraps around the disk
// without a seam.
float pnoise(vec2 p, float period) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, period);
  float x1 = mod(i.x + 1.0, period);
  return mix(
    mix(hash(vec2(x0, i.y)), hash(vec2(x1, i.y)), f.x),
    mix(hash(vec2(x0, i.y + 1.0)), hash(vec2(x1, i.y + 1.0)), f.x),
    f.y
  );
}

// Violet at the cool rim, orbital blue, then white-hot. Orange is reserved for launch
// and live states on this site, so the disk never uses it.
vec3 heat(float x) {
  vec3 cold = vec3(0.16, 0.07, 0.42);
  vec3 violet = vec3(0.40, 0.24, 0.92);
  vec3 blue = vec3(0.36, 0.52, 1.00);
  vec3 white = vec3(1.00, 0.96, 0.90);
  vec3 c = mix(cold, violet, smoothstep(0.0, 0.25, x));
  c = mix(c, blue, smoothstep(0.2, 0.55, x));
  return mix(c, white, smoothstep(0.5, 1.0, x));
}

vec4 disk(vec3 p, vec3 dir, float accretion) {
  float r = length(p.xz);
  if (r < R_IN || r > R_OUT) return vec4(0.0);
  float phi = atan(p.z, p.x) / (2.0 * PI);

  // Two layers turning at different speeds stand in for the inner disk orbiting faster.
  float inner = pnoise(vec2(phi * 12.0 + u_time * 0.050 * 12.0, r * 2.6), 12.0);
  float outer = pnoise(vec2(phi * 28.0 + u_time * 0.022 * 28.0, r * 1.3 + 4.0), 28.0);
  float rings = pnoise(vec2(phi * 3.0 + u_time * 0.035 * 3.0, r * 7.0), 3.0);
  float streaks = 0.22 + 0.85 * inner * outer + 0.30 * inner + 0.45 * rings * rings;

  float edge = smoothstep(R_IN, R_IN + 0.5, r) * (1.0 - smoothstep(R_OUT * 0.62, R_OUT, r));
  float temperature = pow(R_IN / r, 1.35);

  // The side turning toward the viewer is brighter and bluer (relativistic beaming).
  vec3 orbit = normalize(vec3(-p.z, 0.0, p.x));
  float beta = 0.58 * sqrt(R_IN / r);
  float boost = pow(1.0 / (1.0 - beta * dot(orbit, -dir)), 2.6) * 0.42;

  // Formation: matter arrives from outside, so the lit region grows inward.
  float front = mix(R_OUT + 2.0, R_IN - 1.5, accretion);
  float lit = smoothstep(front - 0.4, front + 2.4, r);
  float power = mix(0.085, 1.0, lit * accretion);

  float brightness = temperature * streaks * boost * edge * power;
  vec3 colour = heat(clamp(temperature * boost * 1.25 * (0.35 + 0.65 * power), 0.0, 1.0));
  return vec4(colour * brightness * 2.5, clamp(edge * (0.25 + 0.75 * power) * 0.92, 0.0, 1.0));
}

float jet(vec3 p, float reach, float strength) {
  float ay = abs(p.y);
  if (strength <= 0.0 || ay > reach) return 0.0;
  float rho2 = dot(p.xz, p.xz);
  float width = 0.11 + 0.030 * ay;
  float core = exp(-rho2 / (width * width));
  float sheath = 0.045 * exp(-rho2 / (width * width * 10.0));
  float along = smoothstep(0.7, 2.2, ay) * (1.0 - smoothstep(reach * 0.6, reach, ay));
  float knots = 0.62 + 0.38 * sin(ay * 1.45 - u_time * 2.4 + 2.2 * sin(ay * 0.37));
  return (core * knots + sheath) * along * strength / (1.0 + 0.012 * ay * ay);
}

vec3 stars(vec3 d) {
  vec2 uv = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0))) * 46.0;
  vec2 cell = floor(uv);
  vec2 local = fract(uv) - 0.5;
  float seed = hash(cell);
  vec2 jitter = vec2(hash(cell + 7.1), hash(cell + 13.7)) - 0.5;
  float star = smoothstep(0.085, 0.0, length(local - jitter * 0.7));
  float brightness = step(0.90, seed) * pow(hash(cell + 2.3), 5.0);
  vec3 tint = mix(vec3(0.75, 0.80, 1.0), vec3(1.0, 0.93, 0.82), hash(cell + 5.9));
  return tint * star * brightness * 1.6;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y - u_offset;

  // Lean the whole system so the jets run on a diagonal.
  float roll = -0.27;
  uv = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * uv;

  float accretion = smoothstep(0.10, 0.62, u_form);
  float ignition = smoothstep(0.56, 0.72, u_form);
  float reach = JET_LEN * (1.0 - pow(1.0 - smoothstep(0.56, 1.0, u_form), 3.0));

  // Camera: a little above the disk plane, looking at the black hole.
  float range = mix(19.0, 15.5, smoothstep(0.0, 1.0, u_form));
  vec3 eye = vec3(0.0, range * 0.17, -range);
  vec3 forward = normalize(-eye);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
  vec3 up = cross(forward, right);
  vec3 dir = normalize(forward + (uv.x * right + uv.y * up) * u_zoom);

  vec3 p = eye;
  vec3 h = cross(p, dir);
  float h2 = dot(h, h);

  vec3 light = vec3(0.0);
  float through = 1.0;
  bool swallowed = false;
  // Each pixel samples the jets at a slightly different depth, which hides the steps.
  float dither = hash(gl_FragCoord.xy + fract(u_time) * 61.0);

  for (int i = 0; i < STEPS; i++) {
    float r2 = dot(p, p);
    if (r2 < 1.0) { swallowed = true; break; }
    float r = sqrt(r2);
    float dt = 0.055 * r + 0.03;

    dir += -1.5 * h2 * p / (r2 * r2 * r) * dt;
    vec3 next = p + dir * dt;

    if (p.y * next.y < 0.0) {
      vec3 hit = mix(p, next, p.y / (p.y - next.y));
      vec4 d = disk(hit, normalize(dir), accretion);
      light += through * d.rgb;
      through *= 1.0 - d.a;
    }

    light += through * vec3(0.62, 0.74, 1.0) * jet(mix(p, next, dither), reach, ignition) * dt * 3.2;

    p = next;
    if (through < 0.02) break;
    // Past the disk, and moving away from the jet axis: nothing left to hit.
    if (dot(p, dir) > 0.0 && r > R_OUT + 1.5 && dot(p.xz, dir.xz) > 0.0 &&
        length(p.xz) > 1.5 + 0.12 * abs(p.y)) break;
    if (r > JET_LEN + 6.0) break;
  }

  if (!swallowed) light += through * stars(normalize(dir));

  // The quasar is the one thing on the site allowed to glow: it is the light source.
  float d = length(uv);
  float flash = exp(-pow((u_form - 0.63) / 0.06, 2.0));
  if (!swallowed) light += vec3(0.42, 0.50, 1.0) * exp(-d * 9.0) * (0.06 * accretion + 0.16 * ignition + 0.5 * flash);

  vec3 colour = 1.0 - exp(-light * 1.25);
  // Page canvas (#05040f) so the picture has no visible edge.
  colour = vec3(0.020, 0.016, 0.059) + colour * 0.98;
  gl_FragColor = vec4(colour, 1.0);
}
`;
}
