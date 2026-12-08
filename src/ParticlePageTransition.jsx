import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLocation, useMatch, useNavigate } from "react-router-dom";

const ParticleTransitionContext = createContext({
  navigateWithParticles: () => {},
  transitionKey: 0,
  isEntering: false,
});

export function useParticleTransition() {
  return useContext(ParticleTransitionContext);
}

const VERTEX_SHADER_SRC = `
  precision mediump float;
  attribute vec2 a_pos;
  attribute vec2 a_vel;
  attribute vec3 a_color;
  attribute vec4 a_meta; // x: size, y: delay, z: swirlPhase, w: spin

  uniform vec2 u_res;
  uniform float u_dpr;
  uniform float u_progress;

  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    float delay = a_meta.y;
    float t = clamp((u_progress - delay) / max(0.001, 1.0 - delay), 0.0, 1.0);
    float ease = 1.0 - pow(1.0 - t, 2.3);
    float accel = t * t;

    // Fly outward & rightward with gentle curl turbulence
    float swirl = sin(t * 7.5 + a_meta.z) * a_meta.w * 24.0 * t;
    vec2 pos = a_pos;
    pos.x += a_vel.x * ease + accel * (u_res.x * 0.34);
    pos.y += a_vel.y * ease + swirl + accel * 28.0;

    vec2 clip = (pos / u_res) * 2.0 - 1.0;
    gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);

    float shrink = mix(1.0, 0.25, t);
    gl_PointSize = max(1.5, a_meta.x * u_dpr * shrink);

    v_color = a_color;
    v_alpha = smoothstep(1.0, 0.22, t) * 0.94;
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float dist = length(d);
    if (dist > 0.5) discard;
    float edge = smoothstep(0.5, 0.18, dist);
    gl_FragColor = vec4(v_color, v_alpha * edge);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createWebGLRenderer(canvas) {
  const gl =
    canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      premultipliedAlpha: true,
    }) ||
    canvas.getContext("experimental-webgl", {
      alpha: true,
      antialias: false,
      depth: false,
    });

  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.deleteShader(vs);
  gl.deleteShader(fs);

  const buffer = gl.createBuffer();
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  return {
    gl,
    program,
    buffer,
    attribs: {
      pos: gl.getAttribLocation(program, "a_pos"),
      vel: gl.getAttribLocation(program, "a_vel"),
      color: gl.getAttribLocation(program, "a_color"),
      meta: gl.getAttribLocation(program, "a_meta"),
    },
    uniforms: {
      res: gl.getUniformLocation(program, "u_res"),
      dpr: gl.getUniformLocation(program, "u_dpr"),
      progress: gl.getUniformLocation(program, "u_progress"),
    },
  };
}

function parseRgbString(str) {
  if (!str) return null;
  const match = str.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i
  );
  if (!match) return null;
  const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
  if (alpha < 0.08) return null;
  return [
    parseInt(match[1], 10) / 255,
    parseInt(match[2], 10) / 255,
    parseInt(match[3], 10) / 255,
  ];
}

function getThemePalette() {
  const isDark =
    document.documentElement.getAttribute("data-theme") === "dark";
  if (isDark) {
    return [
      [0.13, 0.77, 0.37],
      [0.29, 0.87, 0.5],
      [0.09, 0.64, 0.29],
      [0.14, 0.24, 0.19],
      [0.82, 0.92, 0.86],
      [0.96, 0.62, 0.04],
    ];
  }
  return [
    [0.08, 0.5, 0.24],
    [0.13, 0.77, 0.37],
    [0.53, 0.74, 0.27],
    [0.94, 0.97, 0.95],
    [0.07, 0.21, 0.13],
    [0.92, 0.58, 0.06],
  ];
}

function sampleOutgoingPageRegions(vw, vh) {
  const mainEl = document.querySelector("main");
  const palette = getThemePalette();
  if (!mainEl) {
    return [
      {
        left: vw * 0.06,
        top: 84,
        width: vw * 0.88,
        height: Math.max(220, vh * 0.68),
        color: palette[0],
        weight: 1,
      },
    ];
  }

  const nodes = mainEl.querySelectorAll(
    ".food-card, .food-image, .announcement-pill, h1, h2, .section-subtitle, .gallery-tile, .info-card, .contact-form, .login-card, .btn-primary, .btn-add"
  );

  const regions = [];
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const r = el.getBoundingClientRect();
    if (
      r.width < 16 ||
      r.height < 12 ||
      r.bottom <= 56 ||
      r.top >= vh ||
      r.right <= 0 ||
      r.left >= vw
    ) {
      continue;
    }

    const left = Math.max(0, r.left);
    const top = Math.max(56, r.top);
    const width = Math.min(vw, r.right) - left;
    const height = Math.min(vh, r.bottom) - top;
    if (width < 12 || height < 10) continue;

    const style = window.getComputedStyle(el);
    const bg = parseRgbString(style.backgroundColor);
    const fg = parseRgbString(style.color);
    const color =
      bg || fg || palette[i % palette.length];

    regions.push({
      left,
      top,
      width,
      height,
      color,
      weight: Math.max(1, Math.min(6, (width * height) / 14000)),
    });
  }

  if (regions.length === 0) {
    regions.push({
      left: vw * 0.08,
      top: 84,
      width: vw * 0.84,
      height: Math.max(220, vh * 0.65),
      color: palette[0],
      weight: 2,
    });
  }

  return regions;
}

function buildParticleBuffers(regions, vw, vh) {
  const cores = navigator.hardwareConcurrency || 4;
  const isMobile = vw <= 768;
  const targetCount = isMobile
    ? cores <= 4
      ? 650
      : 950
    : cores <= 4
    ? 1200
    : 1900;

  const palette = getThemePalette();
  const totalWeight = regions.reduce((sum, reg) => sum + reg.weight, 0);

  // 11 floats per vertex: pos(2), vel(2), color(3), meta(4)
  const vertexData = new Float32Array(targetCount * 11);
  const fallbackList = new Array(targetCount);

  let idx = 0;
  for (let r = 0; r < regions.length && idx < targetCount; r++) {
    const reg = regions[r];
    const share =
      r === regions.length - 1
        ? targetCount - idx
        : Math.max(8, Math.round((reg.weight / totalWeight) * targetCount));

    for (let j = 0; j < share && idx < targetCount; j++) {
      const px = reg.left + Math.random() * reg.width;
      const py = reg.top + Math.random() * reg.height;

      // Cascade disintegration from left to right as the incoming page slides in from left
      const horizontalBias = Math.max(0, Math.min(1, px / Math.max(1, vw)));
      const delay = horizontalBias * 0.24 + Math.random() * 0.1;

      const vx = 140 + Math.random() * (vw * 0.48);
      const vy = (Math.random() - 0.52) * (vh * 0.42);

      const useAccent = Math.random() < 0.34;
      const baseColor = useAccent
        ? palette[(idx + r) % palette.length]
        : reg.color;

      const jitter = (Math.random() - 0.5) * 0.08;
      const cr = Math.max(0, Math.min(1, baseColor[0] + jitter));
      const cg = Math.max(0, Math.min(1, baseColor[1] + jitter));
      const cb = Math.max(0, Math.min(1, baseColor[2] + jitter));

      const size = (isMobile ? 4.2 : 5.2) + Math.random() * (isMobile ? 5.2 : 6.8);
      const swirlPhase = Math.random() * Math.PI * 2;
      const spin = (Math.random() - 0.5) * 2.4;

      const offset = idx * 11;
      vertexData[offset] = px;
      vertexData[offset + 1] = py;
      vertexData[offset + 2] = vx;
      vertexData[offset + 3] = vy;
      vertexData[offset + 4] = cr;
      vertexData[offset + 5] = cg;
      vertexData[offset + 6] = cb;
      vertexData[offset + 7] = size;
      vertexData[offset + 8] = delay;
      vertexData[offset + 9] = swirlPhase;
      vertexData[offset + 10] = spin;

      fallbackList[idx] = {
        px,
        py,
        vx,
        vy,
        color: `rgb(${Math.round(cr * 255)},${Math.round(cg * 255)},${Math.round(
          cb * 255
        )})`,
        size,
        delay,
        swirlPhase,
        spin,
      };

      idx++;
    }
  }

  return { vertexData, count: idx, fallbackList };
}

export function ParticleTransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [transitionKey, setTransitionKey] = useState(0);
  const [isEntering, setIsEntering] = useState(false);
  const [canvasActive, setCanvasActive] = useState(false);

  const canvasRef = useRef(null);
  const webglRef = useRef(null);
  const ctx2dRef = useRef(null);
  const viewportRef = useRef({ width: 0, height: 0, dpr: 1 });
  const rafRef = useRef(null);
  const enterTimerRef = useRef(null);
  const isProgrammaticNavRef = useRef(false);
  const prevPathRef = useRef(location.pathname);

  const syncCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const vp = viewportRef.current;

    if (vp.width !== width || vp.height !== height || vp.dpr !== dpr) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      vp.width = width;
      vp.height = height;
      vp.dpr = dpr;
    }

    if (!webglRef.current && !ctx2dRef.current) {
      const renderer = createWebGLRenderer(canvas);
      if (renderer) {
        webglRef.current = renderer;
      } else {
        ctx2dRef.current = canvas.getContext("2d", { alpha: true });
      }
    }

    if (webglRef.current) {
      webglRef.current.gl.viewport(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const stopTransition = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    clearTimeout(enterTimerRef.current);

    if (webglRef.current) {
      const { gl } = webglRef.current;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    } else if (ctx2dRef.current) {
      const { width, height, dpr } = viewportRef.current;
      ctx2dRef.current.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2dRef.current.clearRect(0, 0, width, height);
    }

    setCanvasActive(false);
  }, []);

  const launchParticleDissolve = useCallback(
    (regions, durationMs = 640) => {
      syncCanvas();
      const { width, height, dpr } = viewportRef.current;
      if (!width || !height) return;

      const { vertexData, count, fallbackList } = buildParticleBuffers(
        regions,
        width,
        height
      );

      setCanvasActive(true);
      const startTime = performance.now();

      if (webglRef.current) {
        const { gl, program, buffer, attribs, uniforms } = webglRef.current;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertexData, gl.STREAM_DRAW);

        const stride = 11 * 4;
        gl.enableVertexAttribArray(attribs.pos);
        gl.vertexAttribPointer(attribs.pos, 2, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(attribs.vel);
        gl.vertexAttribPointer(attribs.vel, 2, gl.FLOAT, false, stride, 8);
        gl.enableVertexAttribArray(attribs.color);
        gl.vertexAttribPointer(attribs.color, 3, gl.FLOAT, false, stride, 16);
        gl.enableVertexAttribArray(attribs.meta);
        gl.vertexAttribPointer(attribs.meta, 4, gl.FLOAT, false, stride, 28);

        gl.uniform2f(uniforms.res, width, height);
        gl.uniform1f(uniforms.dpr, dpr);

        const renderWebGL = (now) => {
          const progress = Math.min(1, (now - startTime) / durationMs);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform1f(uniforms.progress, progress);
          gl.drawArrays(gl.POINTS, 0, count);

          if (progress < 1) {
            rafRef.current = requestAnimationFrame(renderWebGL);
          } else {
            stopTransition();
          }
        };

        rafRef.current = requestAnimationFrame(renderWebGL);
        return;
      }

      // Automatic HTML5 Canvas 2D fallback if WebGL is unavailable
      const ctx = ctx2dRef.current;
      if (!ctx) return;

      const render2D = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < count; i++) {
          const p = fallbackList[i];
          const t = Math.max(
            0,
            Math.min(1, (progress - p.delay) / Math.max(0.001, 1 - p.delay))
          );
          if (t >= 1) continue;

          const ease = 1 - Math.pow(1 - t, 2.3);
          const accel = t * t;
          const swirl = Math.sin(t * 7.5 + p.swirlPhase) * p.spin * 24 * t;
          const x = p.px + p.vx * ease + accel * (width * 0.34);
          const y = p.py + p.vy * ease + swirl + accel * 28;
          const radius = Math.max(0.8, p.size * 0.5 * (1 - t * 0.72));

          ctx.globalAlpha = Math.max(0, (1 - t) * 0.92);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(render2D);
        } else {
          stopTransition();
        }
      };

      rafRef.current = requestAnimationFrame(render2D);
    },
    [stopTransition, syncCanvas]
  );

  const navigateWithParticles = useCallback(
    (to) => {
      if (to === location.pathname) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        navigate(to);
        return;
      }

      stopTransition();
      syncCanvas();

      const { width, height } = viewportRef.current;
      // Snapshot outgoing DOM regions before route swaps
      const outgoingRegions = sampleOutgoingPageRegions(width, height);

      // Immediately launch GPU particle dissolve + slide incoming page from the left
      isProgrammaticNavRef.current = true;
      launchParticleDissolve(outgoingRegions, 640);

      setIsEntering(true);
      setTransitionKey((prev) => prev + 1);
      navigate(to);

      enterTimerRef.current = setTimeout(() => {
        setIsEntering(false);
      }, 560);
    },
    [
      launchParticleDissolve,
      location.pathname,
      navigate,
      stopTransition,
      syncCanvas,
    ]
  );

  useEffect(() => {
    syncCanvas();
    const handleResize = () => syncCanvas();
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [syncCanvas]);

  // Handle browser Back/Forward cleanly with the same slide-in from left
  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    if (isProgrammaticNavRef.current) {
      isProgrammaticNavRef.current = false;
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setIsEntering(true);
    setTransitionKey((prev) => prev + 1);
    clearTimeout(enterTimerRef.current);
    enterTimerRef.current = setTimeout(() => {
      setIsEntering(false);
    }, 560);
  }, [location.pathname]);

  useEffect(() => {
    return () => {
      stopTransition();
      clearTimeout(enterTimerRef.current);
    };
  }, [stopTransition]);

  return (
    <ParticleTransitionContext.Provider
      value={{ navigateWithParticles, transitionKey, isEntering }}
    >
      {children}
      <canvas
        ref={canvasRef}
        className={`particle-transition-canvas${canvasActive ? " is-active" : ""}`}
        aria-hidden="true"
      />
    </ParticleTransitionContext.Provider>
  );
}

export function ParticleLink({ to, onClick, children, ...rest }) {
  const { navigateWithParticles } = useParticleTransition();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    navigateWithParticles(to);
  };

  return (
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function ParticleNavLink({
  to,
  end = false,
  className,
  onClick,
  children,
  ...rest
}) {
  const match = useMatch({ path: to, end });
  const isActive = Boolean(match);
  const resolvedClass =
    typeof className === "function" ? className({ isActive }) : className;

  return (
    <ParticleLink
      to={to}
      className={resolvedClass}
      aria-current={isActive ? "page" : undefined}
      onClick={onClick}
      {...rest}
    >
      {children}
    </ParticleLink>
  );
}