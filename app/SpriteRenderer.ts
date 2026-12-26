// tslint:disable
/* eslint-disable */
export type Dir8 = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
export type Dir4 = 'n' | 'e' | 's' | 'w';

export interface SpriteContentBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SpriteActionConfig {
  imageUrl: string;
  totalFrames: number;
  frameWidth: number;
  frameHeight: number;
  fps: number;
  loop?: boolean;
  contentBox?: SpriteContentBox;
  anchor?: 'grounded' | 'center';
}

export interface SpriteAnimationState {
  currentAction: string;
  currentFrame: number;
  timer: number;
}

export class SpriteRenderer {
  private configs: Record<string, SpriteActionConfig>;
  private measuredBoxes: Map<
    string,
    {box: SpriteContentBox; anchor: 'grounded' | 'center'}
  > = new Map();

  constructor(configs: Record<string, SpriteActionConfig>) {
    this.configs = configs;
  }

  /**
   * Maps a 2D velocity or waypoint delta vector (vx, vy) in canvas coordinates
   * (+X East, +Y South) to one of the 8 compass directions ('n'..'nw').
   */
  static get8DirFromVector(
    vx: number,
    vy: number,
    fallback: Dir8 = 's',
  ): Dir8 {
    if (Math.hypot(vx, vy) < 0.01) return fallback;
    const octant = Math.round(Math.atan2(vy, vx) / (Math.PI / 4));
    const octantMap: Record<number, Dir8> = {
      0: 'e',
      1: 'se',
      2: 's',
      3: 'sw',
      4: 'w',
      [-4]: 'w',
      [-3]: 'nw',
      [-2]: 'n',
      [-1]: 'ne',
    };
    return octantMap[octant] ?? fallback;
  }

  /**
   * Maps a 2D velocity vector (vx, vy) to a 4-cardinal direction ('n'|'e'|'s'|'w').
   */
  static get4DirFromVector(
    vx: number,
    vy: number,
    fallback: Dir4 = 's',
  ): Dir4 {
    if (Math.hypot(vx, vy) < 0.01) return fallback;
    if (Math.abs(vx) >= Math.abs(vy)) {
      return vx >= 0 ? 'e' : 'w';
    }
    return vy >= 0 ? 's' : 'n';
  }

  /**
   * Returns `preferredAction` if registered, otherwise falls back safely.
   */
  resolveAction(preferredAction: string, fallbackAction = 'idle'): string {
    if (this.configs[preferredAction]) return preferredAction;
    if (this.configs[fallbackAction]) return fallbackAction;
    const firstKey = Object.keys(this.configs)[0];
    return firstKey ?? preferredAction;
  }

  /**
   * Advances the animation state based on delta time.
   */
  getNextState(
    currentState: SpriteAnimationState,
    deltaTime: number,
  ): SpriteAnimationState {
    const actionKey = this.resolveAction(currentState.currentAction);
    const config = this.configs[actionKey];
    if (!config) return currentState;

    const nextState: SpriteAnimationState =
      actionKey === currentState.currentAction
        ? {...currentState}
        : {currentAction: actionKey, currentFrame: 0, timer: 0};
    nextState.timer += deltaTime;
    const frameDuration = 1 / Math.max(1, config.fps);

    if (nextState.timer >= frameDuration) {
      const framesToAdvance = Math.floor(nextState.timer / frameDuration);
      nextState.timer %= frameDuration;
      const rawNext = nextState.currentFrame + framesToAdvance;
      if (config.loop === false && rawNext >= config.totalFrames) {
        nextState.currentFrame = config.totalFrames - 1;
      } else {
        nextState.currentFrame = rawNext % Math.max(1, config.totalFrames);
      }
    }
    return nextState;
  }

  private getEffectiveBounds(
    img: HTMLImageElement,
    config: SpriteActionConfig,
  ): {box: SpriteContentBox; anchor: 'grounded' | 'center'} {
    if (
      config.contentBox &&
      config.contentBox.width > 0 &&
      config.contentBox.height > 0
    ) {
      return {
        box: config.contentBox,
        anchor: config.anchor ?? 'center',
      };
    }
    const cached = this.measuredBoxes.get(config.imageUrl);
    if (cached) {
      return {
        box: cached.box,
        anchor: config.anchor ?? cached.anchor,
      };
    }
    const fallbackBounds = {
      box: {x: 0, y: 0, width: config.frameWidth, height: config.frameHeight},
      anchor: (config.anchor ?? 'center') as 'grounded' | 'center',
    };
    if (typeof document === 'undefined') return fallbackBounds;
    try {
      const probe = document.createElement('canvas');
      const sampleFrames = Math.min(Math.max(1, config.totalFrames), 4);
      const fw = config.frameWidth;
      const fh = config.frameHeight;
      probe.width = fw;
      probe.height = fh;
      const pctx = probe.getContext('2d', {willReadFrequently: true});
      if (!pctx) return fallbackBounds;
      const framesPerRow = Math.max(1, Math.floor(img.naturalWidth / fw));
      let minX = fw;
      let minY = fh;
      let maxX = 0;
      let maxY = 0;
      let found = false;
      const stride = Math.max(1, Math.floor(config.totalFrames / sampleFrames));
      for (let i = 0; i < config.totalFrames; i += stride) {
        const sx = (i % framesPerRow) * fw;
        const sy = Math.floor(i / framesPerRow) * fh;
        pctx.clearRect(0, 0, fw, fh);
        pctx.drawImage(img, sx, sy, fw, fh, 0, 0, fw, fh);
        const data = pctx.getImageData(0, 0, fw, fh).data;
        for (let py = 0; py < fh; py += 2) {
          for (let px = 0; px < fw; px += 2) {
            if (data[(py * fw + px) * 4 + 3] > 16) {
              found = true;
              if (px < minX) minX = px;
              if (py < minY) minY = py;
              if (px + 2 > maxX) maxX = Math.min(fw, px + 2);
              if (py + 2 > maxY) maxY = Math.min(fh, py + 2);
            }
          }
        }
      }
      if (found && maxX > minX && maxY > minY) {
        const bottomPad = fh - maxY;
        const inferredAnchor: 'grounded' | 'center' =
          bottomPad <= 48 && minY >= bottomPad - 8 ? 'grounded' : 'center';
        const measured = {
          box: {x: minX, y: minY, width: maxX - minX, height: maxY - minY},
          anchor: inferredAnchor,
        };
        this.measuredBoxes.set(config.imageUrl, measured);
        return {
          box: measured.box,
          anchor: config.anchor ?? measured.anchor,
        };
      }
    } catch {
      // Cross-origin canvas fallback: render full frame with uniform aspect fit.
    }
    this.measuredBoxes.set(config.imageUrl, fallbackBounds);
    return fallbackBounds;
  }

  private resolveLoadedImage(
    config: SpriteActionConfig,
    loadedImages: Record<string, HTMLImageElement | null>,
  ): {img: HTMLImageElement; effectiveConfig: SpriteActionConfig} | null {
    const isReady = (
      el: HTMLImageElement | null | undefined,
    ): el is HTMLImageElement =>
      Boolean(el && el.complete && el.naturalWidth > 0);

    const lookupSingleImage = (url: string): HTMLImageElement | null => {
      const direct = loadedImages[url];
      if (isReady(direct)) {
        return direct;
      }
      const rawName = url.split('?')[0].split('/').pop() ?? '';
      const stem = rawName.replace(/\.[a-z0-9]+$/i, '');
      if (stem && isReady(loadedImages[stem])) {
        return loadedImages[stem]!;
      }
      if (rawName) {
        for (const candidate of Object.values(loadedImages)) {
          if (!isReady(candidate)) continue;
          const candidateName =
            candidate.src.split('?')[0].split('/').pop() ?? '';
          if (candidateName === rawName) {
            return candidate;
          }
        }
      }
      return null;
    };

    const primaryImg = lookupSingleImage(config.imageUrl);
    if (primaryImg) {
      return {img: primaryImg, effectiveConfig: config};
    }

    for (const fallbackKey of ['idle', 'walk_s', 'walk', 'other']) {
      const siblingCfg = this.configs[fallbackKey];
      if (siblingCfg) {
        const siblingImg = lookupSingleImage(siblingCfg.imageUrl);
        if (siblingImg) {
          return {img: siblingImg, effectiveConfig: siblingCfg};
        }
      }
    }
    for (const siblingCfg of Object.values(this.configs)) {
      const siblingImg = lookupSingleImage(siblingCfg.imageUrl);
      if (siblingImg) {
        return {img: siblingImg, effectiveConfig: siblingCfg};
      }
    }
    return null;
  }

  /**
   * Draws the sprite cropped to its visible contentBox with uniform
   * aspect-locked scaling and optional horizontal flip (`flipX`).
   */
  draw(
    ctx: CanvasRenderingContext2D,
    state: SpriteAnimationState,
    x: number,
    y: number,
    width: number,
    height: number,
    loadedImages: Record<string, HTMLImageElement | null>,
    flipX = false,
  ) {
    const actionKey = this.resolveAction(state.currentAction);
    const config = this.configs[actionKey];
    if (!config) return;

    const resolved = this.resolveLoadedImage(config, loadedImages);
    if (!resolved) {
      return;
    }
    const {img, effectiveConfig} = resolved;

    const totalFrames = Math.max(1, effectiveConfig.totalFrames);
    const frameIdx = state.currentFrame % totalFrames;
    const baseFW = Math.max(1, effectiveConfig.frameWidth);
    const baseFH = Math.max(1, effectiveConfig.frameHeight);

    // Derive actual frame cell size from natural dimensions so horizontal
    // strips stay pixel-exact even if a browser/proxy downscales 8192x512.
    const expectedStripAspect = (baseFW * totalFrames) / baseFH;
    const actualAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const isHorizontalStrip =
      totalFrames > 1 &&
      Math.abs(actualAspect - expectedStripAspect) / expectedStripAspect < 0.15;

    let framesPerRow: number;
    let actualFrameW: number;
    let actualFrameH: number;
    if (isHorizontalStrip) {
      framesPerRow = totalFrames;
      actualFrameW = img.naturalWidth / totalFrames;
      actualFrameH = img.naturalHeight;
    } else {
      framesPerRow = Math.max(1, Math.floor(img.naturalWidth / baseFW));
      const rows = Math.max(1, Math.ceil(totalFrames / framesPerRow));
      actualFrameW = img.naturalWidth / framesPerRow;
      actualFrameH = img.naturalHeight / rows;
    }

    const scaleX = actualFrameW / baseFW;
    const scaleY = actualFrameH / baseFH;
    const cellX = (frameIdx % framesPerRow) * actualFrameW;
    const cellY = Math.floor(frameIdx / framesPerRow) * actualFrameH;

    const {box, anchor} = this.getEffectiveBounds(img, effectiveConfig);
    // Clamp strictly inside this single frame cell to prevent neighbor bleed
    const localX = Math.max(0, Math.min(actualFrameW, box.x * scaleX));
    const localY = Math.max(0, Math.min(actualFrameH, box.y * scaleY));
    const srcW = Math.max(
      1,
      Math.min(actualFrameW - localX, box.width * scaleX),
    );
    const srcH = Math.max(
      1,
      Math.min(actualFrameH - localY, box.height * scaleY),
    );
    const sx = cellX + localX;
    const sy = cellY + localY;

    const logicalW = srcW / Math.max(0.0001, scaleX);
    const logicalH = srcH / Math.max(0.0001, scaleY);
    const scale = Math.min(
      width / Math.max(1, logicalW),
      height / Math.max(1, logicalH),
    );
    const drawW = logicalW * scale;
    const drawH = logicalH * scale;
    const drawX = x + (width - drawW) / 2;
    const drawY =
      anchor === 'grounded' ? y + height - drawH : y + (height - drawH) / 2;

    if (flipX) {
      ctx.save();
      ctx.translate(drawX + drawW / 2, drawY);
      ctx.scale(-1, 1);
      ctx.drawImage(img, sx, sy, srcW, srcH, -drawW / 2, 0, drawW, drawH);
      ctx.restore();
      return;
    }

    ctx.drawImage(img, sx, sy, srcW, srcH, drawX, drawY, drawW, drawH);
  }
}
