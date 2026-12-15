"use client";

import { useEffect, useRef } from "react";
import styles from "./GlassBlocks.module.css";

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

/* A soft gradient drifts underneath; a fixed grid of square glass blocks
 * sits on top. Each block shows a squeezed view of the gradient around its
 * own centre, so colour steps from block to block; pale areas stay smooth. */
const FRAGMENT = `
precision highp float;
uniform vec2 uSize;   // CSS px
uniform float uScale; // device px per CSS px
uniform float uBlock; // block size, CSS px
uniform float uTime;  // seconds

// Half the width of the blurred join between blocks, in blocks.
const float SOFT = 0.12;

// Soft ellipse, tilted so it falls away to the lower right.
float glow(vec2 p, vec2 centre, vec2 radius, float tilt) {
  vec2 d = p - centre;
  d.y -= d.x * tilt;
  d /= radius;
  return exp(-dot(d, d));
}

vec3 gradient(vec2 p, float t) {
  // Slow ripple, so the shapes bend as well as travel.
  p.y += 0.07 * sin(p.x * 4.0 + t * 0.50) + 0.04 * sin(p.x * 7.0 - t * 0.37);
  p.x += 0.08 * sin(p.y * 5.0 - t * 0.43);

  vec3 c = mix(vec3(0.870, 0.935, 1.0), vec3(0.985, 0.982, 1.0),
               smoothstep(0.0, 0.60, p.x));
  c = mix(c, vec3(0.820, 0.860, 0.980), smoothstep(0.65, 1.0, p.y) * 0.70);

  // Periwinkle haze
  c = mix(c, vec3(0.610, 0.710, 0.910),
    0.90 * glow(p, vec2(0.12 + 0.16 * sin(t * 0.23), 0.42 + 0.12 * cos(t * 0.31)),
                vec2(0.46, 0.20), 0.30));
  // Dusty pink
  c = mix(c, vec3(0.865, 0.765, 0.850),
    0.95 * glow(p, vec2(0.80 + 0.17 * cos(t * 0.21), 0.58 + 0.14 * sin(t * 0.27)),
                vec2(0.34, 0.15), 0.35));
  // Bright blue, then its deeper core. The core is kept light enough for
  // the navy hero text to hold 4.5:1 on top of it.
  vec2 blue = vec2(0.14 + 0.26 * sin(t * 0.19 + 5.2), 0.70 + 0.15 * sin(t * 0.29));
  c = mix(c, vec3(0.430, 0.680, 0.960), 0.95 * glow(p, blue, vec2(0.36, 0.13), 0.10));
  c = mix(c, vec3(0.320, 0.575, 0.915),
    0.90 * glow(p, blue - vec2(0.12, 0.01), vec2(0.22, 0.085), 0.08));
  // White light: a broad sweep above the colour and a thin band below it.
  c = mix(c, vec3(1.0),
    0.95 * glow(p, vec2(0.62 + 0.20 * sin(t * 0.17), 0.14 + 0.08 * cos(t * 0.25)),
                vec2(0.50, 0.17), 0.30));
  c = mix(c, vec3(1.0),
    0.80 * glow(p, vec2(0.30 + 0.25 * cos(t * 0.20), 0.98 + 0.05 * sin(t * 0.33)),
                vec2(0.40, 0.09), 0.05));
  return c;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  vec2 cell = px / uBlock;

  // Depth of colour here: 0 where the gradient is pale, 1 where it is rich.
  // The blocks only appear as colour passes beneath them.
  vec3 plain = gradient(px / uSize, uTime);
  float depth = smoothstep(0.06, 0.42, 1.0 - min(plain.r, plain.g));

  // Step from one block's centre to the next, easing across the join so the
  // edges are blurred rather than cut.
  vec2 join = fract(cell - 0.5);
  vec2 stepped = floor(cell - 0.5) + 0.5 + smoothstep(0.5 - SOFT, 0.5 + SOFT, join);
  vec3 c = mix(plain, gradient(mix(cell, stepped, 0.9) * uBlock / uSize, uTime),
               smoothstep(0.0, 0.15, depth));

  // A soft, barely-there catch of light along the joins, in rich colour only.
  vec2 glint = 1.0 - smoothstep(0.0, SOFT, abs(join - 0.5));
  c += max(glint.x, glint.y) * 0.009 * depth;

  // A little noise, to stop the soft colours banding.
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`;

const FRAME_MS = 1000 / 30;

export interface GlassBlocksProps {
  /** Seconds into the drift to start from, so that two on one page don't
   *  move in step. */
  startAt?: number;
}

/**
 * GlassBlocks — decorative full-window-width background: a gradient moving
 * beneath a grid of glass blocks. Fills its positioned parent's height.
 * Holds still for prefers-reduced-motion and stops while off screen.
 */
export function GlassBlocks({ startAt = 0 }: GlassBlocksProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const gl = canvas?.getContext("webgl", { antialias: false });
    if (!canvas || !parent || !gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // One triangle that covers the whole canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uSize = uniform("uSize");
    const uScale = uniform("uScale");
    const uBlock = uniform("uBlock");
    const uTime = uniform("uTime");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let time = startAt;
    let visible = true;

    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < FRAME_MS - 2) return;
      last = now;
      // Capped, so it resumes where it left off after a pause.
      time += Math.min(elapsed, 100) / 1000;
      draw();
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      // The window's width without its scrollbar (100vw would include it
      // and make the page scroll sideways).
      const width = document.documentElement.clientWidth;
      const height = parent.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.width = `${width}px`;
      canvas.style.left = `${-parent.getBoundingClientRect().left}px`;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, width, height);
      gl.uniform1f(uScale, scale);
      gl.uniform1f(uBlock, width < 672 ? 28 : 40);
      draw();
    };

    resize();
    canvas.classList.add(styles.ready);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(parent);
    resizeObserver.observe(document.documentElement);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    visibility.observe(parent);
    reducedMotion.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      reducedMotion.removeEventListener("change", update);
    };
  }, [startAt]);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
