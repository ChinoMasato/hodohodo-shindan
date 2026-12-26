// tslint:disable
/* eslint-disable */
import React, {useEffect, useRef, useState} from 'react';
import {getConfig, THEME} from '../constants';
import {
  SpriteActionConfig,
  SpriteAnimationState,
  SpriteRenderer,
} from '../SpriteRenderer';
import {usePageVisibility} from '../utils/helper';

export const ASSETS_MANIFEST: Record<string, string> = {
  cozy_pastel_bg: 'assets/images/cozy_pastel_bg.webp',
  balance_mascot_idle: 'assets/images/balance_mascot_idle.webp',
  balance_mascot_jump: 'assets/images/balance_mascot_jump.webp',
  balance_mascot_other: 'assets/images/balance_mascot_other.webp',
  balance_scale_idle: 'assets/images/balance_scale_idle.webp',
  balance_scale_other: 'assets/images/balance_scale_other.webp',
  harmony_medal_idle: 'assets/images/harmony_medal_idle.webp',
  harmony_medal_other: 'assets/images/harmony_medal_other.webp',
};

export const BACKGROUND_MUSIC_URL = 'assets/audio/bgm_cozy.mp3';

export const MASCOT_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/balance_mascot_idle.webp',
    totalFrames: 16,
    frameWidth: 256,
    frameHeight: 256,
    fps: 8,
    loop: true,
    // Padded inside 512x512 cell so leaf sprout, hands, and feet never clip
    contentBox: {x: 41, y: 12, width: 171, height: 212},
    anchor: 'center',
  },
  jump: {
    imageUrl: 'assets/images/balance_mascot_jump.webp',
    totalFrames: 16,
    frameWidth: 256,
    frameHeight: 256,
    fps: 16,
    loop: true,
    contentBox: {x: 47, y: 12, width: 163, height: 211},
    anchor: 'center',
  },
  other: {
    imageUrl: 'assets/images/balance_mascot_other.webp',
    totalFrames: 16,
    frameWidth: 256,
    frameHeight: 256,
    fps: 10,
    loop: true,
    contentBox: {x: 38, y: 12, width: 182, height: 208},
    anchor: 'center',
  },
};

export const SCALE_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/balance_scale_idle.webp',
    totalFrames: 16,
    frameWidth: 256,
    frameHeight: 256,
    fps: 8,
    loop: true,
    contentBox: {x: 14, y: 54, width: 228, height: 187},
    anchor: 'grounded',
  },
  other: {
    imageUrl: 'assets/images/balance_scale_other.webp',
    totalFrames: 16,
    frameWidth: 256,
    frameHeight: 256,
    fps: 10,
    loop: true,
    contentBox: {x: 14, y: 54, width: 228, height: 187},
    anchor: 'grounded',
  },
};

export const MEDAL_SPRITE_CONFIG: Record<string, SpriteActionConfig> = {
  idle: {
    imageUrl: 'assets/images/harmony_medal_idle.webp',
    totalFrames: 16,
    frameWidth: 256,
    frameHeight: 256,
    fps: 8,
    loop: true,
    contentBox: {x: 14, y: 26, width: 222, height: 208},
    anchor: 'center',
  },
  other: {
    imageUrl: 'assets/images/harmony_medal_other.webp',
    totalFrames: 16,
    frameWidth: 256,
    frameHeight: 256,
    fps: 10,
    loop: true,
    contentBox: {x: 14, y: 26, width: 222, height: 208},
    anchor: 'center',
  },
};

/**
 * Tracks whether the user prefers reduced motion.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

/**
 * Tracks active pointer input mode (coarse/touch vs mouse/keyboard)
 * strictly for hiding desktop `[1]/[2]/[3]` badges on touch.
 */
export function useActiveTouchMode(): boolean {
  const isCoarse = () =>
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(pointer: coarse)').matches ?? false);

  const [usingTouch, setUsingTouch] = useState<boolean>(isCoarse);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      setUsingTouch(e.pointerType === 'touch' || e.pointerType === 'pen');
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        e.isComposing ||
        el?.isContentEditable ||
        el?.closest?.('input, textarea, select')
      ) {
        return;
      }
      if (e.key === 'Unidentified') return;
      setUsingTouch(false);
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, []);

  return usingTouch;
}

interface AnimatedSpriteProps {
  configs: Record<string, SpriteActionConfig>;
  action: string;
  assets: Record<string, HTMLImageElement | null>;
  width: number;
  height: number;
  paused?: boolean;
  tiltDeg?: number;
  className?: string;
  fallbackEmoji?: string;
  ariaLabel?: string;
}

/**
 * Renders an animated Omni-GIF horizontal spritesheet via `SpriteRenderer`
 * onto a crisp DPR-scaled `<canvas>` preserving exact contentBox proportions.
 */
export const AnimatedSprite: React.FC<AnimatedSpriteProps> = ({
  configs,
  action,
  assets,
  width,
  height,
  paused = false,
  tiltDeg = 0,
  className = '',
  fallbackEmoji = '🌿',
  ariaLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<SpriteRenderer | null>(null);
  const drawFrameRef = useRef<(() => void) | null>(null);
  const animRef = useRef<SpriteAnimationState>({
    currentAction: action,
    currentFrame: 0,
    timer: 0,
  });
  const assetsRef = useRef(assets);
  assetsRef.current = assets;
  const configsRef = useRef(configs);
  configsRef.current = configs;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const tiltRef = useRef(tiltDeg);
  tiltRef.current = tiltDeg;

  const isPageVisible = usePageVisibility();
  const reducedMotion = usePrefersReducedMotion();

  // Initialize renderer once per config identity
  if (!rendererRef.current) {
    rendererRef.current = new SpriteRenderer(configs);
  }

  // Sync requested action cleanly & redraw immediately (also supports reducedMotion)
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const resolved = renderer.resolveAction(action);
    if (animRef.current.currentAction !== resolved) {
      animRef.current = {currentAction: resolved, currentFrame: 0, timer: 0};
      drawFrameRef.current?.();
    }
  }, [action]);

  // Redraw immediately when tilt updates under reducedMotion
  useEffect(() => {
    if (reducedMotion) {
      drawFrameRef.current?.();
    }
  }, [tiltDeg, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (!canvas || !renderer) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(width * dpr));
    const targetH = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const drawFrame = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const currentConfigs = configsRef.current;
      const currentAssets = assetsRef.current;
      const hasSpriteImage = Object.keys(currentConfigs).some((cfgKey) => {
        const cfg: SpriteActionConfig = currentConfigs[cfgKey];
        const direct = currentAssets[cfg.imageUrl];
        if (direct && direct.complete && direct.naturalWidth > 0) return true;
        const rawName = cfg.imageUrl.split('?')[0].split('/').pop() ?? '';
        const stem = rawName.replace(/\.[a-z0-9]+$/i, '');
        if (stem) {
          const byStem = currentAssets[stem];
          if (byStem && byStem.complete && byStem.naturalWidth > 0) return true;
        }
        if (rawName) {
          return Object.keys(currentAssets).some((assetKey) => {
            const candidate = currentAssets[assetKey];
            if (!candidate || !candidate.complete || candidate.naturalWidth <= 0) {
              return false;
            }
            const candidateName =
              candidate.src.split('?')[0].split('/').pop() ?? '';
            return candidateName === rawName;
          });
        }
        return false;
      });
      if (!hasSpriteImage) {
        ctx.font = `${Math.round(Math.min(width, height) * 0.58)}px ${THEME.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fallbackEmoji, width / 2, height / 2);
        return;
      }

      ctx.save();
      let drawX = 0;
      let drawY = 0;
      let drawW = width;
      let drawH = height;
      const deg = tiltRef.current;
      if (deg !== 0) {
        const rad = (Math.abs(deg) * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        // Scale down just enough so tilted edges (e.g. balance scale pans) stay unclipped
        const safeFit = Math.max(
          0.74,
          Math.min(
            1,
            1 / Math.max(1, cos + (height / Math.max(1, width)) * sin),
            1 / Math.max(1, (width / Math.max(1, height)) * sin + cos),
          ),
        );
        drawW = width * safeFit;
        drawH = height * safeFit;
        drawX = (width - drawW) / 2;
        drawY = (height - drawH) / 2;
        ctx.translate(width / 2, height / 2);
        ctx.rotate((deg * Math.PI) / 180);
        ctx.translate(-width / 2, -height / 2);
      }
      renderer.draw(
        ctx,
        animRef.current,
        drawX,
        drawY,
        drawW,
        drawH,
        assetsRef.current,
        false,
      );
      ctx.restore();
    };

    drawFrameRef.current = drawFrame;
    drawFrame();

    if (!isPageVisible || reducedMotion) {
      return () => {
        if (drawFrameRef.current === drawFrame) {
          drawFrameRef.current = null;
        }
      };
    }

    let raf = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      if (!pausedRef.current) {
        animRef.current = renderer.getNextState(animRef.current, dt);
      }
      drawFrame();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (drawFrameRef.current === drawFrame) {
        drawFrameRef.current = null;
      }
    };
  }, [width, height, isPageVisible, reducedMotion, fallbackEmoji, assets]);

  return (
    <div
      style={{width: `${width}px`, height: `${height}px`}}
      className={`relative overflow-hidden shrink-0 select-none pointer-events-none ${className}`}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}>
      <canvas
        ref={canvasRef}
        className="block w-full h-full select-none pointer-events-none"
      />
    </div>
  );
};

interface BackdropCanvasProps {
  bgImg: HTMLImageElement | null | undefined;
  paused?: boolean;
}

interface FloatingMote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  color: string;
}

/**
 * Full-viewport cozy pastel backdrop canvas rendering `cozy_pastel_bg.webp`
 * with aspect-preserving cover scaling and gentle drifting sparkle motes.
 */
export const BackdropCanvas: React.FC<BackdropCanvasProps> = ({
  bgImg,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motesRef = useRef<FloatingMote[]>([]);
  const isPageVisible = usePageVisibility();
  const reducedMotion = usePrefersReducedMotion();
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const motes: FloatingMote[] = [];
    const palette = ['#FFF5D6', '#DDF5EC', '#DFF0FB', '#FFE7DD'];
    for (let i = 0; i < 22; i++) {
      motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 2.5 + Math.random() * 5,
        vy: -0.008 - Math.random() * 0.012,
        vx: (Math.random() - 0.5) * 0.006,
        phase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length],
      });
    }
    motesRef.current = motes;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = (timeSec: number, dt: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(vw * dpr));
      const ch = Math.max(1, Math.round(vh * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      ctx.imageSmoothingEnabled = true;

      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const imgAspect = bgImg.naturalWidth / bgImg.naturalHeight;
        const viewAspect = vw / Math.max(1, vh);
        let drawW = vw;
        let drawH = vh;
        let dx = 0;
        let dy = 0;
        if (viewAspect > imgAspect) {
          drawW = vw;
          drawH = vw / imgAspect;
          dy = (vh - drawH) / 2;
        } else {
          drawH = vh;
          drawW = vh * imgAspect;
          dx = (vw - drawW) / 2;
        }
        ctx.drawImage(bgImg, dx, dy, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, vw, vh);
        grad.addColorStop(0, '#E6F5EE');
        grad.addColorStop(0.5, '#FDF8EB');
        grad.addColorStop(1, '#E5F2FA');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vw, vh);
      }

      if (!reducedMotion && motesRef.current.length > 0) {
        for (const m of motesRef.current) {
          if (!pausedRef.current) {
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            if (m.y < -0.05) {
              m.y = 1.05;
              m.x = Math.random();
            }
            if (m.x < -0.05) m.x = 1.05;
            if (m.x > 1.05) m.x = -0.05;
          }
          const alpha = 0.35 + 0.35 * Math.sin(timeSec * 1.4 + m.phase);
          ctx.save();
          ctx.globalAlpha = Math.max(0.05, alpha);
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(m.x * vw, m.y * vh, Math.max(0, m.r), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    let last = performance.now();
    draw(last / 1000, 0);

    const onResize = () => draw(performance.now() / 1000, 0);
    window.addEventListener('resize', onResize);

    if (!isPageVisible || reducedMotion) {
      return () => window.removeEventListener('resize', onResize);
    }

    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      draw(now / 1000, dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [bgImg, isPageVisible, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none select-none z-0"
      aria-hidden="true"
    />
  );
};

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  color: string;
  shape: 'rect' | 'circle';
  ttl: number;
  maxTtl: number;
}

interface ConfettiCanvasProps {
  active: boolean;
  triggerKey: number;
  paused?: boolean;
}

/**
 * Celebratory pastel confetti burst rendered on a lightweight canvas overlay.
 */
export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({
  active,
  triggerKey,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const reducedMotion = usePrefersReducedMotion();
  const isPageVisible = usePageVisibility();
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const enabled = getConfig('enableConfetti');
    if (!active || !enabled || reducedMotion) {
      particlesRef.current = [];
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const count = Math.max(12, Math.min(120, Math.round(getConfig('confettiCount'))));
    const colors = THEME.confettiColors;
    const created: ConfettiParticle[] = [];
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const maxTtl = 2.6 + Math.random() * 1.4;
      created.push({
        x: fromLeft ? vw * 0.25 + (Math.random() - 0.5) * 140 : vw * 0.75 + (Math.random() - 0.5) * 140,
        y: vh * 0.28 + (Math.random() - 0.5) * 80,
        vx: (fromLeft ? 1 : -1) * (40 + Math.random() * 190) + (Math.random() - 0.5) * 120,
        vy: -220 - Math.random() * 240,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        color: colors[i % colors.length],
        shape: i % 3 === 0 ? 'circle' : 'rect',
        ttl: maxTtl,
        maxTtl,
      });
    }
    particlesRef.current = created;

    const canvas = canvasRef.current;
    if (!canvas || !isPageVisible) return;

    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(w * dpr));
      const ch = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      let alive = 0;
      for (const p of particlesRef.current) {
        if (p.ttl <= 0) continue;
        if (!pausedRef.current) {
          p.ttl -= dt;
          p.vy += 420 * dt;
          p.vx *= Math.pow(0.86, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
        }
        if (p.ttl <= 0 || p.y > h + 40) continue;
        alive++;
        const alpha = Math.max(0, Math.min(1, p.ttl / (p.maxTtl * 0.45)));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0, p.size * 0.5), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        }
        ctx.restore();
      }

      if (alive > 0) {
        raf = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, triggerKey, reducedMotion, isPageVisible]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none select-none z-30"
      aria-hidden="true"
    />
  );
};
