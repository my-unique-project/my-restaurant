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
  stagePhase: "idle",
});

export function useParticleTransition() {
  return useContext(ParticleTransitionContext);
}

const PARTICLE_COLORS = [
  "#14532d",
  "#15803d",
  "#16a34a",
  "#22c55e",
  "#4ade80",
  "#86efac",
  "#d97706",
  "#f59e0b",
  "#fbbf24",
];

// Pre-bake offscreen sprites once for ultra-fast drawImage blitting (60-120fps)
let cachedSprites = null;

function getSpriteBank() {
  if (cachedSprites) return cachedSprites;

  const size = 28;
  const half = size / 2;

  cachedSprites = PARTICLE_COLORS.map((color) => {
    // Dot sprite
    const dotCanvas = document.createElement("canvas");
    dotCanvas.width = size;
    dotCanvas.height = size;
    const dCtx = dotCanvas.getContext("2d");
    dCtx.fillStyle = color;
    dCtx.beginPath();
    dCtx.arc(half, half, 9, 0, Math.PI * 2);
    dCtx.fill();

    // Organic leaf sprite
    const leafCanvas = document.createElement("canvas");
    leafCanvas.width = size;
    leafCanvas.height = size;
    const lCtx = leafCanvas.getContext("2d");
    lCtx.fillStyle = color;
    lCtx.beginPath();
    lCtx.moveTo(half, 3);
    lCtx.quadraticCurveTo(size - 4, half - 1, half, size - 3);
    lCtx.quadraticCurveTo(4, half - 1, half, 3);
    lCtx.closePath();
    lCtx.fill();

    return { dot: dotCanvas, leaf: leafCanvas };
  });

  return cachedSprites;
}

function getOptimalParticleCount(vw, vh) {
  const areaCount = Math.round((vw * vh) / 4800);
  const clamped = Math.max(85, Math.min(240, areaCount));
  const cores = navigator.hardwareConcurrency || 4;
  return cores <= 4 ? Math.round(clamped * 0.72) : clamped;
}

function collectVisibleRects(vw, vh) {
  const mainEl = document.querySelector("main");
  if (!mainEl) return [];

  const nodes = mainEl.querySelectorAll(
    "h1, h2, h3, p, .announcement-pill, .food-card, .gallery-tile, .info-card, .contact-form, .login-card, .btn-primary"
  );

  const rects = [];
  for (let i = 0; i < nodes.length; i++) {
    const r = nodes[i].getBoundingClientRect();
    if (
      r.width > 14 &&
      r.height > 10 &&
      r.bottom > 56 &&
      r.top < vh &&
      r.right > 0 &&
      r.left < vw
    ) {
      const left = Math.max(0, r.left);
      const top = Math.max(56, r.top);
      rects.push({
        left,
        top,
        width: Math.min(vw, r.right) - left,
        height: Math.min(vh, r.bottom) - top,
      });
    }
  }

  if (rects.length === 0) {
    rects.push({
      left: vw * 0.08,
      top: 84,
      width: vw * 0.84,
      height: Math.max(200, vh * 0.65),
    });
  }

  return rects;
}

export function ParticleTransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [stagePhase, setStagePhase] = useState("idle");

  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const viewportRef = useRef({ width: 0, height: 0, dpr: 1 });
  const rafRef = useRef(null);
  const switchTimerRef = useRef(null);
  const finishTimerRef = useRef(null);
  const particlesRef = useRef([]);
  const phaseRef = useRef("idle");
  const isProgrammaticNavRef = useRef(false);
  const prevPathRef = useRef(location.pathname);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    // Cap DPR at 1.5 for moving particles: visually crisp while halving mobile GPU fill-rate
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
      ctxRef.current = canvas.getContext("2d", { alpha: true });
    }

    return ctxRef.current;
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    clearTimeout(switchTimerRef.current);
    clearTimeout(finishTimerRef.current);

    const ctx = ctxRef.current;
    const { width, height, dpr } = viewportRef.current;
    if (ctx && width && height) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
    }

    particlesRef.current = [];
    phaseRef.current = "idle";
    setStagePhase("idle");
  }, []);

  const createParticlesFromRects = useCallback((rects, mode) => {
    const { width: vw, height: vh } = viewportRef.current;
    const count = getOptimalParticleCount(vw, vh);
    const minDim = Math.min(vw, vh);
    const speedScale = Math.max(0.75, Math.min(1.45, minDim / 520));
    const sizeScale = Math.max(0.82, Math.min(1.22, minDim / 640));
    const cx = vw * 0.5;
    const cy = vh * 0.46;
    const sprites = getSpriteBank();
    const list = new Array(count);

    for (let i = 0; i < count; i++) {
      const rect = rects[i % rects.length];
      const rx = rect.left + Math.random() * Math.max(8, rect.width);
      const ry = rect.top + Math.random() * Math.max(8, rect.height);
      const angle = Math.atan2(ry - cy, rx - cx) + (Math.random() - 0.5) * 1.3;
      const speed = (2.8 + Math.random() * 5.6) * speedScale;
      const isLeaf = i % 2 === 0;
      const spritePair = sprites[i % sprites.length];

      if (mode === "disperse") {
        list[i] = {
          x: rx,
          y: ry,
          sx: rx,
          sy: ry,
          tx: rx,
          ty: ry,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3.2 * speedScale,
          vy: Math.sin(angle) * speed - (1 + Math.random() * 2.8) * speedScale,
          swirl: (Math.random() - 0.5) * 0.095,
          size: (8 + Math.random() * 7) * sizeScale,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.14,
          sprite: isLeaf ? spritePair.leaf : spritePair.dot,
          isLeaf,
          alpha: 0.92,
          delay: Math.random() * 0.14,
        };
      } else {
        const scatterAngle = Math.random() * Math.PI * 2;
        const scatterDist = (70 + Math.random() * minDim * 0.36);
        const startX = rx + Math.cos(scatterAngle) * scatterDist;
        const startY = ry + Math.sin(scatterAngle) * scatterDist;
        list[i] = {
          x: startX,
          y: startY,
          sx: startX,
          sy: startY,
          tx: rx,
          ty: ry,
          vx: 0,
          vy: 0,
          swirl: (Math.random() - 0.5) * minDim * 0.06,
          size: (7.5 + Math.random() * 6.5) * sizeScale,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.12,
          sprite: isLeaf ? spritePair.leaf : spritePair.dot,
          isLeaf,
          alpha: 0.88,
          delay: Math.random() * 0.12,
        };
      }
    }

    return list;
  }, []);

  const assignReassemblyTargets = useCallback(() => {
    const { width: vw, height: vh } = viewportRef.current;
    const minDim = Math.min(vw, vh);
    const rects = collectVisibleRects(vw, vh);
    const particles = particlesRef.current;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const rect = rects[i % rects.length];
      p.sx = p.x;
      p.sy = p.y;
      p.tx = rect.left + Math.random() * Math.max(8, rect.width);
      p.ty = rect.top + Math.random() * Math.max(8, rect.height);
      p.swirl = (Math.random() - 0.5) * minDim * 0.065;
    }
  }, []);

  const runParticleLoop = useCallback(
    (startTime, disperseMs, reassembleMs) => {
      const ctx = syncCanvasSize();
      if (!ctx) {
        stopAnimation();
        return;
      }

      let lastTime = startTime;

      const tick = (now) => {
        const currentCtx = ctxRef.current;
        if (!currentCtx) return;

        const { width, height, dpr } = viewportRef.current;
        const dt = Math.min((now - lastTime) / 16.6667, 2.2);
        lastTime = now;

        currentCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        currentCtx.clearRect(0, 0, width, height);

        const elapsed = now - startTime;
        const particles = particlesRef.current;
        const phase = phaseRef.current;

        if (phase === "dispersing") {
          const progress = Math.min(1, elapsed / disperseMs);
          const drag = Math.pow(0.985, dt);

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const theta = p.swirl * dt;
            const cos = Math.cos(theta);
            const sin = Math.sin(theta);
            const nvx = p.vx * cos - p.vy * sin;
            const nvy = p.vx * sin + p.vy * cos;
            p.vx = nvx * drag;
            p.vy = nvy * drag;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.vrot * dt;

            const half = p.size * 0.5;
            currentCtx.globalAlpha = 0.92 - progress * 0.1;

            if (p.isLeaf) {
              const rc = Math.cos(p.rot);
              const rs = Math.sin(p.rot);
              currentCtx.setTransform(
                rc * dpr,
                rs * dpr,
                -rs * dpr,
                rc * dpr,
                p.x * dpr,
                p.y * dpr
              );
              currentCtx.drawImage(p.sprite, -half, -half, p.size, p.size);
            } else {
              currentCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
              currentCtx.drawImage(p.sprite, p.x - half, p.y - half, p.size, p.size);
            }
          }

          currentCtx.globalAlpha = 1;
          rafRef.current = requestAnimationFrame(tick);
        } else if (phase === "reassembling") {
          const rElapsed = Math.max(0, elapsed - disperseMs);
          const rawT = Math.min(1, rElapsed / reassembleMs);

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const denom = 1 - p.delay * 0.5;
            const localT = Math.max(0, Math.min(1, (rawT - p.delay * 0.5) / denom));
            const inv = 1 - localT;
            const ease = 1 - inv * inv * inv;
            const arc = Math.sin(localT * Math.PI) * p.swirl;

            p.x = p.sx + (p.tx - p.sx) * ease + arc;
            p.y = p.sy + (p.ty - p.sy) * ease - Math.abs(arc) * 0.32;
            p.rot += p.vrot * (1 - ease * 0.7) * dt;

            const alpha = localT < 0.74 ? 0.9 : Math.max(0, (1 - localT) / 0.26);
            if (alpha <= 0.01) continue;

            const half = p.size * 0.5;
            currentCtx.globalAlpha = alpha;

            if (p.isLeaf) {
              const rc = Math.cos(p.rot);
              const rs = Math.sin(p.rot);
              currentCtx.setTransform(
                rc * dpr,
                rs * dpr,
                -rs * dpr,
                rc * dpr,
                p.x * dpr,
                p.y * dpr
              );
              currentCtx.drawImage(p.sprite, -half, -half, p.size, p.size);
            } else {
              currentCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
              currentCtx.drawImage(p.sprite, p.x - half, p.y - half, p.size, p.size);
            }
          }

          currentCtx.globalAlpha = 1;

          if (rawT < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            stopAnimation();
          }
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [stopAnimation, syncCanvasSize]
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

      stopAnimation();
      syncCanvasSize();

      const disperseMs = 230;
      const reassembleMs = 390;
      const { width, height } = viewportRef.current;

      const sourceRects = collectVisibleRects(width, height);
      particlesRef.current = createParticlesFromRects(sourceRects, "disperse");
      phaseRef.current = "dispersing";
      setStagePhase("dispersing");

      const startTime = performance.now();
      runParticleLoop(startTime, disperseMs, reassembleMs);

      isProgrammaticNavRef.current = true;

      switchTimerRef.current = setTimeout(() => {
        navigate(to);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            assignReassemblyTargets();
            phaseRef.current = "reassembling";
            setStagePhase("reassembling");
          });
        });
      }, disperseMs);

      finishTimerRef.current = setTimeout(() => {
        stopAnimation();
      }, disperseMs + reassembleMs + 140);
    },
    [
      assignReassemblyTargets,
      createParticlesFromRects,
      location.pathname,
      navigate,
      runParticleLoop,
      stopAnimation,
      syncCanvasSize,
    ]
  );

  // Keep canvas sized cleanly on orientation change or window resize
  useEffect(() => {
    syncCanvasSize();
    const handleResize = () => syncCanvasSize();
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [syncCanvasSize]);

  // Smooth re-assembly on browser Back/Forward or direct navigate()
  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    if (isProgrammaticNavRef.current) {
      isProgrammaticNavRef.current = false;
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    stopAnimation();
    syncCanvasSize();
    requestAnimationFrame(() => {
      const { width, height } = viewportRef.current;
      const targetRects = collectVisibleRects(width, height);
      particlesRef.current = createParticlesFromRects(targetRects, "reassemble");
      phaseRef.current = "reassembling";
      setStagePhase("reassembling");
      runParticleLoop(performance.now(), 0, 360);
    });
  }, [
    createParticlesFromRects,
    location.pathname,
    runParticleLoop,
    stopAnimation,
    syncCanvasSize,
  ]);

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  return (
    <ParticleTransitionContext.Provider
      value={{ navigateWithParticles, stagePhase }}
    >
      {children}
      <canvas
        ref={canvasRef}
        className={`particle-transition-canvas${
          stagePhase !== "idle" ? " is-active" : ""
        }`}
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