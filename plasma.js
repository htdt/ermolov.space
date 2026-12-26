"use strict";

const plasma = `#version 300 es
precision highp float;

uniform vec2 grid;
uniform vec2 extent;
uniform float time;
out float field;

// Spatial frequencies, amplitudes and starting phases fitted to pattern.jpg.
// The broadest waves orbit slowly. Smaller waves travel through them.
float plasma(vec2 p, float t) {
    float a = sin(t);
    float b = 1.0 - cos(t);
    float c = sin(2.0 * t);
    float d = 1.0 - cos(2.0 * t);

    // Both displacements vanish at the loop boundary.
    p += 0.095 * b * vec2(sin(2.4*p.y + 2.0*t), sin(1.7*p.x + t));
    p += 0.045 * d * vec2(sin(2.1*p.y - t), cos(2.5*p.x - 2.0*t));

    float f = 1.035336 + 0.025 * c;
    f -= 0.411610 * sin(dot(p, vec2(-1.986796,  1.132859)) + 1.691676 + 0.15*a - 0.20*b);
    f -= 0.372461 * sin(dot(p, vec2(-0.550977, -1.156590)) + 0.305032 - 0.12*a - 0.12*b);
    f -= 0.286388 * sin(dot(p, vec2(-0.178836,  2.606649)) + 1.380315 + 0.32*a + 0.19*d);
    f -= 0.126209 * sin(dot(p, vec2(-2.372848, -2.959838)) + 2.404217 - 0.63*a + 0.73*b);
    f -= 0.112577 * sin(dot(p, vec2(-1.671604,  3.064167)) + 3.115144 + 0.21*a - 0.51*d);
    f -= 0.059782 * sin(dot(p, vec2( 3.566929,  3.861355)) - 2.907833 + t);
    f -= 0.056241 * sin(dot(p, vec2( 1.990428, -5.000944)) - 1.239059 - t);
    f -= 0.047376 * sin(dot(p, vec2( 0.117605,  5.551736)) + 2.990252 + t);
    f -= 0.042042 * sin(dot(p, vec2( 4.869619, -0.461930)) - 1.760192 - 2.0*t);
    f -= 0.026447 * sin(dot(p, vec2(-4.156614, -4.950516)) + 2.625769 - 2.0*t);
    f -= 0.023221 * sin(dot(p, vec2( 9.071035,-10.667684)) - 1.349955 + t);
    f -= 0.016366 * sin(dot(p, vec2( 5.162383, -3.336257)) - 2.203065 + 2.0*t);
    f -= 0.016015 * sin(dot(p, vec2( 8.442675,-10.469798)) + 1.556299 + t);
    f -= 0.011817 * sin(dot(p, vec2(-5.077116, -2.691674)) - 2.072235 + t);
    f -= 0.009355 * sin(dot(p, vec2(-9.905077, 10.599056)) + 1.213461 - t);
    f -= 0.006295 * sin(dot(p, vec2( 4.174641, -8.779509)) - 2.380945 - 2.0*t);
    f -= 0.005658 * sin(dot(p, vec2( 0.167882,  8.487927)) - 2.114141 + 3.0*t);
    f -= 0.004979 * sin(dot(p, vec2(-7.098495,  5.066337)) + 1.572603 + 2.0*t);
    f -= 0.002201 * sin(dot(p, vec2(-6.837915, -9.304888)) + 1.669221 + 3.0*t);
    f -= 0.001961 * sin(dot(p, vec2(-10.697587,-0.845192)) - 1.523543 - 2.0*t);
    f -= 0.001795 * sin(dot(p, vec2(-11.803400, 3.831295)) - 2.296649 - 3.0*t);
    f -= 0.001668 * sin(dot(p, vec2(11.923745,  4.727932)) - 1.648557 + 3.0*t);
    f -= 0.001410 * sin(dot(p, vec2( 5.875486,-12.708291)) + 0.084424 + t);
    f -= 0.001059 * sin(dot(p, vec2(-2.244023,-13.876418)) + 1.341170 - 3.0*t);
    return f;
}

void main() {
    // One instanced triangle strip per row. Interpolate the smooth scalar
    // field across the grid, leaving the color and grain at pixel resolution.
    vec2 node = vec2(gl_VertexID / 2, gl_InstanceID + gl_VertexID % 2);
    vec2 pos = 2.0 * node / grid - 1.0;
    field = plasma(pos * extent, time);
    gl_Position = vec4(pos.x, -pos.y, 0.0, 1.0);
}`;

const color = `#version 300 es
precision highp float;
precision highp int;

in float field;
out vec4 fragColor;

// Evenly spaced samples along the repeating sRGB gradient.
const vec3 stops[24] = vec3[24](
    vec3( 25.90,  39.11,  30.95), vec3( 28.88,  40.38,  25.66),
    vec3( 37.75,  41.86,  24.19), vec3( 51.43,  43.88,  26.64),
    vec3( 70.35,  48.06,  36.61), vec3( 88.17,  55.67,  58.05),
    vec3(103.22,  69.81,  95.56), vec3(114.64,  92.20, 135.97),
    vec3(124.14, 120.53, 162.28), vec3(134.22, 148.92, 176.76),
    vec3(145.52, 169.13, 181.05), vec3(157.03, 181.45, 180.55),
    vec3(167.13, 186.68, 174.78), vec3(174.80, 187.47, 165.97),
    vec3(178.92, 183.83, 153.49), vec3(179.08, 174.10, 141.27),
    vec3(173.96, 156.23, 130.11), vec3(160.67, 129.09, 121.64),
    vec3(136.36,  97.85, 114.09), vec3(100.56,  71.62, 105.63),
    vec3( 65.37,  54.05,  93.94), vec3( 41.29,  44.45,  77.70),
    vec3( 30.27,  39.93,  58.90), vec3( 25.33,  38.99,  42.34)
);

vec3 gradient(float x) {
    // Periodic Catmull-Rom interpolation keeps the slope continuous at each stop.
    float p = fract(x) * 24.0;
    int i = int(p);
    float t = fract(p);
    vec3 a = stops[(i + 23) % 24];
    vec3 b = stops[i];
    vec3 c = stops[(i + 1) % 24];
    vec3 d = stops[(i + 2) % 24];
    return b + 0.5 * t * (c - a + t * (2.0*a - 5.0*b + 4.0*c - d
           + t * (3.0*(b - c) + d - a)));
}

float grain(uvec2 pixel) {
    // Hash a 2x2 neighborhood. Adjacent pixels share some grain, like film.
    uvec4 h = pixel.x + 65537u * pixel.y + uvec4(0u, 1u, 65537u, 65538u);
    h = (h ^ (h >> 16u)) * 0x7feb352du;
    h = (h ^ (h >> 15u)) * 0x846ca68bu;
    h ^= h >> 16u;
    // Two samples per hash give the grain a soft peak with sparse outliers.
    vec4 n = (vec4(h >> 16u) + vec4(h & 65535u)) / 65535.0 - 1.0;
    float g = dot(n, vec4(5.8, 3.8, 3.8, 2.6));
    return g * (0.94 + 0.0024 * g * g);
}

void main() {
    fragColor = vec4((gradient(field) + grain(uvec2(gl_FragCoord.xy))) / 255.0, 1.0);
}`;

function startPlasma(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) {
    return;
  }

  function shader(type, source) {
    const stage = gl.createShader(type);
    gl.shaderSource(stage, source);
    gl.compileShader(stage);
    if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(stage));
    }
    return stage;
  }

  const loopSeconds = 36;
  let time, extent, grid;
  let columns, rows;
  let elapsed = 0;
  let lastFrame;
  let request;
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initialize() {
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, plasma));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, color));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    time = gl.getUniformLocation(program, "time");
    extent = gl.getUniformLocation(program, "extent");
    grid = gl.getUniformLocation(program, "grid");
    resize();
    canvas.style.visibility = "visible";
    setPlaying(playing);
  }

  function draw() {
    gl.uniform1f(time, (elapsed / loopSeconds) * 2 * Math.PI);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (columns + 1) * 2, rows);
  }

  function resize() {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);

    // The original 4:5 frame spans [-1, 1] by [-1.25, 1.25].
    const aspect = canvas.width / canvas.height;
    const halfHeight = Math.max(1.05, 1.25 * (0.8 / aspect) ** 0.3);
    const halfWidth = halfHeight * aspect;
    columns = Math.ceil(halfWidth * 144);
    rows = Math.ceil(halfHeight * 144);
    gl.uniform2f(grid, columns, rows);
    gl.uniform2f(extent, halfWidth, halfHeight);
    draw();
  }

  function animate(now) {
    if (lastFrame !== undefined) {
      elapsed = (elapsed + (now - lastFrame) / 1000) % loopSeconds;
    }
    lastFrame = now;
    draw();
    request = requestAnimationFrame(animate);
  }

  function setPlaying(value) {
    playing = value;
    cancelAnimationFrame(request);
    lastFrame = undefined;
    if (playing && !document.hidden && !gl.isContextLost()) {
      request = requestAnimationFrame(animate);
    }
  }

  function togglePlayback() {
    setPlaying(!playing);
  }

  canvas.addEventListener("click", togglePlayback);
  window.addEventListener("keydown", event => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === "Space") {
      event.preventDefault();
      togglePlayback();
    } else if (event.code === "KeyR") {
      setPlaying(false);
      elapsed = 0;
      draw();
    }
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => setPlaying(playing));
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    canvas.style.visibility = "hidden";
    cancelAnimationFrame(request);
  });
  canvas.addEventListener("webglcontextrestored", initialize);
  initialize();
}

startPlasma(document.querySelector("canvas"));
