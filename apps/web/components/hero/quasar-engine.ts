import { fragmentShader, VERTEX_SHADER } from "./quasar-shader";

// Loaded only after the launcher decides the visitor should get motion, so none of this
// is in first-load JavaScript.

const FORMATION_SECONDS = 7;
const PHONE_WIDTH = 768;
// A frame slower than this, on average, means the device is struggling.
const SLOW_FRAME_MS = 45;

export type QuasarOptions = {
  /** Draw one frame at this point of the formation (0 to 1) and stop: used to produce
   *  the static images and to inspect a single moment. */
  readonly still?: number;
  readonly onFirstFrame: () => void;
  /** WebGL is missing or the device is too slow: the caller shows the static image. */
  readonly onGiveUp: () => void;
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

export function startQuasar(
  canvas: HTMLCanvasElement,
  options: QuasarOptions,
): () => void {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  });
  const phone = canvas.clientWidth < PHONE_WIDTH;
  const vertex = gl && compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment =
    gl && compile(gl, gl.FRAGMENT_SHADER, fragmentShader(phone ? 72 : 110));
  const program = gl?.createProgram();
  if (!gl || !vertex || !fragment || !program) {
    options.onGiveUp();
    return () => {};
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uRes = uniform("u_res");
  const uTime = uniform("u_time");
  const uForm = uniform("u_form");
  const uOffset = uniform("u_offset");
  const uZoom = uniform("u_zoom");

  // The picture is soft, so it is drawn smaller than the screen and scaled up.
  let widthCap = options.still !== undefined ? 1920 : phone ? 520 : 1280;

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const width = Math.round(
      Math.min(clientWidth * window.devicePixelRatio, widthCap),
    );
    const height = Math.round((width * clientHeight) / clientWidth);
    canvas.width = width;
    canvas.height = height;
    gl!.viewport(0, 0, width, height);
    const aspect = width / height;
    const portrait = aspect < 1;
    gl!.uniform2f(uRes, width, height);
    // Centre-right on wide screens; upper right on a phone, above the wordmark.
    gl!.uniform2f(uOffset, (portrait ? 0.12 : 0.235) * aspect, portrait ? 0.2 : 0.05);
    gl!.uniform1f(uZoom, portrait ? 2.5 : 1.72);
  }

  function draw(seconds: number, form: number) {
    gl!.uniform1f(uTime, seconds);
    gl!.uniform1f(uForm, form);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  resize();

  if (options.still !== undefined) {
    draw(12, options.still);
    options.onFirstFrame();
    return () => {};
  }

  let frame = 0;
  let raf = 0;
  let visible = true;
  let started = 0;
  let previous = 0;
  let pausedAt = 0;
  let slowTotal = 0;
  let downgraded = false;
  let stopped = false;

  function tick(now: number) {
    raf = 0;
    if (stopped) return;
    if (!started) started = now;
    // Time spent hidden must not count as slow frames, nor skip the formation.
    if (pausedAt) {
      started += now - pausedAt;
      previous = now;
      pausedAt = 0;
    }
    const seconds = (now - started) / 1000;
    const form = Math.min(1, seconds / FORMATION_SECONDS);

    // Once the quasar has formed it only turns slowly: every other frame is enough.
    if (form < 1 || frame % 2 === 0) draw(seconds, form);
    if (frame === 0) options.onFirstFrame();

    // Judge speed on frames 5 to 34, after start-up noise.
    if (frame >= 5 && frame < 35) slowTotal += now - previous;
    if (frame === 35 && slowTotal / 30 > SLOW_FRAME_MS) {
      if (downgraded) {
        stop();
        options.onGiveUp();
        return;
      }
      downgraded = true;
      widthCap *= 0.6;
      resize();
      frame = 4;
      slowTotal = 0;
    }
    previous = now;
    frame += 1;
    schedule();
  }

  function schedule() {
    if (!raf && visible && !document.hidden && !stopped) {
      raf = requestAnimationFrame(tick);
    }
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
    pausedAt = performance.now();
    frame = Math.min(frame, 4);
    slowTotal = 0;
  }

  const onVisibility = () => (document.hidden ? pause() : schedule());
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else pause();
  });
  const sizeObserver = new ResizeObserver(resize);

  function stop() {
    stopped = true;
    cancelAnimationFrame(raf);
    viewObserver.disconnect();
    sizeObserver.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    gl!.getExtension("WEBGL_lose_context")?.loseContext();
  }

  viewObserver.observe(canvas);
  sizeObserver.observe(canvas);
  document.addEventListener("visibilitychange", onVisibility);
  schedule();
  return stop;
}
