import * as PIXI from 'pixi.js';

/**
 * Pixi v8 port of the old LibParticleComp (MSlots Old / @pixi/particle-emitter).
 *
 * Accepts the same flat legacy particle config JSON the old games' ParticleConfig.js
 * files use (alpha/scale/color/speed start-end, acceleration, startRotation,
 * rotationSpeed, lifetime, frequency, emitterLifetime, maxParticles, spawnType
 * point/rect, blendMode, segmented ease) plus a texture or array of textures,
 * so old configs can be copied over unchanged.
 *
 * Self-contained: drives itself with requestAnimationFrame (no PIXI.Ticker),
 * and the loop stops itself once destroyParticle() nulls the emitter.
 *
 * API contract is identical to LibParticleComp:
 *   playAnimation() / stopAnimation() / stopEmitter() / updatePosition() / destroyParticle()
 */

type ParticleArt = PIXI.Texture | string | (PIXI.Texture | string)[];

interface EaseSegment {
  s: number;
  cp: number;
  e: number;
}

interface PixParticle {
  sprite: PIXI.Sprite;
  age: number;
  maxLife: number;
  oneOverLife: number;
  speedMult: number;
  scaleMult: number;
  direction: number;
  rotSpeed: number;
  vx: number;
  vy: number;
}

export class PixEmitter {
  public ownerPos = { x: 0, y: 0 };

  private parent: PIXI.Container;
  private config: any;
  private textures: PIXI.Texture[];
  private ease: ((t: number) => number) | null;

  private active: PixParticle[] = [];
  private pool: PixParticle[] = [];

  private _emit = false;
  private spawnTimer = 0;
  private emitterLife = -1;
  private prevX = 0;
  private prevY = 0;
  private prevPosValid = false;

  // config-derived, resolved once
  private accelMode: boolean;
  private colorStart: { r: number; g: number; b: number } | null = null;
  private colorEnd: { r: number; g: number; b: number } | null = null;
  private staticTint: number | null = null;
  private blendMode: any;

  constructor(parent: PIXI.Container, config: any, art: ParticleArt) {
    this.parent = parent;
    this.config = config;
    this.textures = (Array.isArray(art) ? art : [art]).map((t) =>
      typeof t === 'string' ? PIXI.Texture.from(t) : t,
    );
    this.ease = Array.isArray(config.ease) ? PixEmitter.generateEase(config.ease) : null;
    this.accelMode = !!(config.acceleration && (config.acceleration.x || config.acceleration.y));
    this.blendMode = config.blendMode === 'add' || config.blendMode === 'screen' || config.blendMode === 'multiply'
      ? config.blendMode
      : 'normal';
    if (config.color && config.color.start) {
      this.colorStart = PixEmitter.hexToRGB(config.color.start);
      this.colorEnd = PixEmitter.hexToRGB(config.color.end != undefined ? config.color.end : config.color.start);
      if (config.color.start === config.color.end || config.color.end == undefined) {
        this.staticTint = (this.colorStart.r << 16) | (this.colorStart.g << 8) | this.colorStart.b;
      }
    }
    this.emitterLife = config.emitterLifetime != undefined ? config.emitterLifetime : -1;
  }

  // Matches the original library: setting emit also resets the emitter lifetime,
  // which is what makes replaying a finite effect (emitterLifetime > 0) work.
  public get emit(): boolean {
    return this._emit;
  }
  public set emit(value: boolean) {
    this._emit = !!value;
    this.emitterLife = this.config.emitterLifetime != undefined ? this.config.emitterLifetime : -1;
  }

  public updateOwnerPos(x: number, y: number): void {
    this.ownerPos.x = x;
    this.ownerPos.y = y;
  }

  public update(delta: number): void {
    if (delta < 0) {
      return;
    }
    // 1) age, recycle, and update live particles
    for (let i = this.active.length - 1; i >= 0; i--) {
      const p = this.active[i];
      p.age += delta;
      if (p.age >= p.maxLife) {
        this.recycle(i);
        continue;
      }
      this.updateParticle(p, delta);
    }

    // 2) emitter lifetime countdown (only while emitting)
    if (this._emit && this.emitterLife > 0) {
      this.emitterLife -= delta;
      if (this.emitterLife <= 0) {
        this._emit = false;
      }
    }

    // 3) spawn new particles
    const curX = this.ownerPos.x + (this.config.pos ? this.config.pos.x : 0);
    const curY = this.ownerPos.y + (this.config.pos ? this.config.pos.y : 0);
    if (this._emit) {
      const frequency = this.config.frequency > 0 ? this.config.frequency : 1;
      const wave = this.config.particlesPerWave != undefined ? this.config.particlesPerWave : 1;
      const spawnChance = this.config.spawnChance != undefined ? this.config.spawnChance : 1;
      const maxParticles = this.config.maxParticles != undefined ? this.config.maxParticles : 1000;

      this.spawnTimer -= delta;
      while (this.spawnTimer <= 0) {
        // interpolate spawn origin across the frame for even trails
        let ex = curX;
        let ey = curY;
        if (this.prevPosValid && delta > 0) {
          const lerp = 1 + this.spawnTimer / delta;
          ex = this.prevX + (curX - this.prevX) * lerp;
          ey = this.prevY + (curY - this.prevY) * lerp;
        }
        for (let w = 0; w < wave; w++) {
          if (this.active.length >= maxParticles) {
            break;
          }
          if (spawnChance < 1 && Math.random() >= spawnChance) {
            continue;
          }
          this.spawn(ex, ey, -this.spawnTimer);
        }
        this.spawnTimer += frequency;
      }
    } else {
      this.spawnTimer = 0;
    }
    this.prevX = curX;
    this.prevY = curY;
    this.prevPosValid = true;
  }

  public cleanup(): void {
    for (let i = this.active.length - 1; i >= 0; i--) {
      this.recycle(i);
    }
  }

  public destroy(): void {
    this._emit = false;
    this.cleanup();
    for (const p of this.pool) {
      p.sprite.destroy();
    }
    this.pool.length = 0;
    this.active.length = 0;
    this.textures.length = 0;
    this.parent = null;
    this.config = null;
  }

  // ---------------------------------------------------------------- internals

  private spawn(ex: number, ey: number, preAge: number): void {
    const cfg = this.config;
    const p = this.pool.pop() || this.createParticle();

    const life = cfg.lifetime || { min: 1, max: 1 };
    p.maxLife = PixEmitter.rand(life.min, life.max);
    if (p.maxLife <= 0) {
      this.pool.push(p);
      return;
    }
    p.oneOverLife = 1 / p.maxLife;
    p.age = preAge > 0 && preAge < p.maxLife ? preAge : 0;

    const sprite = p.sprite;
    sprite.texture = this.textures[(Math.random() * this.textures.length) | 0];
    sprite.visible = true;

    // spawn position (point or rect)
    let px = ex;
    let py = ey;
    if (cfg.spawnType === 'rect' && cfg.spawnRect) {
      px += cfg.spawnRect.x + Math.random() * cfg.spawnRect.w;
      py += cfg.spawnRect.y + Math.random() * cfg.spawnRect.h;
    }
    sprite.position.set(px, py);

    // direction / rotation — direction always comes from startRotation;
    // noRotation only stops the sprite from visually rotating (library parity)
    const sr = cfg.startRotation;
    p.direction = sr ? PixEmitter.rand(sr.min || 0, sr.max || 0) * PixEmitter.DEG_TO_RAD : 0;
    sprite.rotation = cfg.noRotation ? 0 : p.direction;
    const rs = cfg.rotationSpeed;
    p.rotSpeed = rs ? PixEmitter.rand(rs.min || 0, rs.max || 0) * PixEmitter.DEG_TO_RAD : 0;

    // speed
    const speed = cfg.speed || { start: 0, end: 0 };
    const minSpeedMult = speed.minimumSpeedMultiplier != undefined ? speed.minimumSpeedMultiplier : 1;
    p.speedMult = PixEmitter.rand(minSpeedMult, 1);
    if (this.accelMode) {
      const startSpeed = (speed.start || 0) * p.speedMult;
      p.vx = Math.cos(p.direction) * startSpeed;
      p.vy = Math.sin(p.direction) * startSpeed;
    } else {
      p.vx = 0;
      p.vy = 0;
    }

    // scale
    const scale = cfg.scale;
    const minScaleMult = scale && scale.minimumScaleMultiplier != undefined ? scale.minimumScaleMultiplier : 1;
    p.scaleMult = PixEmitter.rand(minScaleMult, 1);

    if (cfg.addAtBack) {
      this.parent.addChildAt(sprite, 0);
    } else {
      this.parent.addChild(sprite);
    }
    this.active.push(p);

    // apply interpolated props at current age (and pre-step movement if pre-aged)
    this.updateParticle(p, p.age);
  }

  private updateParticle(p: PixParticle, delta: number): void {
    const cfg = this.config;
    const rawPercent = p.age * p.oneOverLife;
    const t = this.ease ? this.ease(rawPercent) : rawPercent;
    const sprite = p.sprite;

    // movement
    if (this.accelMode) {
      const oldVx = p.vx;
      const oldVy = p.vy;
      p.vx += cfg.acceleration.x * delta;
      p.vy += cfg.acceleration.y * delta;
      if (cfg.maxSpeed > 0) {
        const len = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (len > cfg.maxSpeed) {
          const s = cfg.maxSpeed / len;
          p.vx *= s;
          p.vy *= s;
        }
      }
      sprite.x += ((oldVx + p.vx) / 2) * delta;
      sprite.y += ((oldVy + p.vy) / 2) * delta;
      if (!cfg.noRotation) {
        sprite.rotation = Math.atan2(p.vy, p.vx);
      }
    } else if (cfg.speed) {
      const speed = PixEmitter.lerp(cfg.speed.start || 0, cfg.speed.end || 0, t) * p.speedMult;
      sprite.x += Math.cos(p.direction) * speed * delta;
      sprite.y += Math.sin(p.direction) * speed * delta;
    }

    // spin (composes with accel heading exactly like the original behavior list)
    if (p.rotSpeed && !this.accelMode) {
      sprite.rotation += p.rotSpeed * delta;
    }

    // tweened display props
    if (cfg.alpha) {
      sprite.alpha = PixEmitter.lerp(cfg.alpha.start, cfg.alpha.end, t);
    }
    if (cfg.scale) {
      const s = PixEmitter.lerp(cfg.scale.start, cfg.scale.end, t) * p.scaleMult;
      sprite.scale.set(s, s);
    }
    if (this.colorStart) {
      if (this.staticTint != null) {
        sprite.tint = this.staticTint;
      } else {
        const r = (this.colorStart.r + (this.colorEnd.r - this.colorStart.r) * t) | 0;
        const g = (this.colorStart.g + (this.colorEnd.g - this.colorStart.g) * t) | 0;
        const b = (this.colorStart.b + (this.colorEnd.b - this.colorStart.b) * t) | 0;
        sprite.tint = (r << 16) | (g << 8) | b;
      }
    }
  }

  private recycle(index: number): void {
    const p = this.active[index];
    const last = this.active.length - 1;
    this.active[index] = this.active[last];
    this.active.length = last;
    p.sprite.visible = false;
    if (p.sprite.parent) {
      p.sprite.parent.removeChild(p.sprite);
    }
    this.pool.push(p);
  }

  private createParticle(): PixParticle {
    const sprite = new PIXI.Sprite(this.textures[0]);
    sprite.anchor.set(0.5, 0.5);
    sprite.blendMode = this.blendMode;
    sprite.eventMode = 'none';
    return {
      sprite,
      age: 0,
      maxLife: 1,
      oneOverLife: 1,
      speedMult: 1,
      scaleMult: 1,
      direction: 0,
      rotSpeed: 0,
      vx: 0,
      vy: 0,
    };
  }

  // ------------------------------------------------------------------ helpers

  private static DEG_TO_RAD = Math.PI / 180;

  private static rand(min: number, max: number): number {
    return min === max ? max : min + Math.random() * (max - min);
  }

  private static lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  // piecewise quadratic ease, identical math to the original library's generateEase
  private static generateEase(segments: EaseSegment[]): (t: number) => number {
    const qty = segments.length;
    const oneOverQty = 1 / qty;
    return (time: number): number => {
      const i = (qty * time) | 0;
      const t = (time - i * oneOverQty) * qty;
      const s = segments[i] || segments[qty - 1];
      return s.s + t * (2 * (1 - t) * (s.cp - s.s) + t * (s.e - s.s));
    };
  }

  private static hexToRGB(color: string): { r: number; g: number; b: number } {
    let hex = color.charAt(0) === '#' ? color.substring(1) : color;
    if (hex.indexOf('0x') === 0) {
      hex = hex.substring(2);
    }
    return {
      r: parseInt(hex.substring(0, 2), 16) || 0,
      g: parseInt(hex.substring(2, 4), 16) || 0,
      b: parseInt(hex.substring(4, 6), 16) || 0,
    };
  }
}

export class PixParticleComp extends PIXI.Container {
  public container: PIXI.Container;
  public emitter: PixEmitter | null;

  private elapsed: number;

  constructor(particle: any, art: ParticleArt) {
    super();
    this.container = new PIXI.Container();
    this.addChild(this.container);

    this.emitter = new PixEmitter(this.container, particle, art);
    this.elapsed = Date.now();
    this.emitter.emit = false;
    this.updateFrame();
  }

  public updatePosition(obj: { x: number; y: number }): void {
    this.emitter?.updateOwnerPos(obj.x, obj.y);
  }

  public playAnimation(): void {
    if (this.emitter) {
      this.emitter.emit = true;
    }
  }

  public stopAnimation(): void {
    if (this.emitter) {
      this.emitter.emit = false;
    }
  }

  public stopEmitter(): void {
    this.stopAnimation();
  }

  private updateFrame = (): void => {
    if (this.emitter) {
      requestAnimationFrame(this.updateFrame);
      const now = Date.now();
      // emitter expects elapsed seconds since the last update
      this.emitter.update((now - this.elapsed) * 0.001);
      this.elapsed = now;
    }
  };

  public destroyParticle(): void {
    if (this.emitter) {
      this.emitter.emit = false;
      this.emitter.destroy();
      this.emitter = null;
    }
  }

  // Safety net: a plain destroy() (e.g. from a parent's destroyView with children)
  // must also stop the rAF loop and release the sprite pool, or the loop leaks.
  public destroy(options?: any): void {
    this.destroyParticle();
    super.destroy(options);
  }
}
