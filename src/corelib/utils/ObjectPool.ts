import { PixView } from '@core/pixiwrapper/PixView';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';

export interface IPoolable {
  reset(): void;
  destroyPool(): void;
}

export class ObjectPool<T extends PixView & IPoolable> {
  private available: T[] = [];
  public inUse: T[] = [];
  private factory: () => T;

  constructor(factory: () => T, poolSize: number) {
    this.factory = factory;
    this.prewarm(poolSize);
  }

  private prewarm(poolSize: number): void {
    for (let i = 0; i < poolSize; i++) {
      try {
        this.available.push(this.factory());
      } catch (e) {
        console.error(`pool factory failed at index ${i}:`, e);
      }
    }
  }

  public acquire(container: PixView, index: number = -1): T {
    const obj = this.available.length > 0 ? this.available.pop()! : this.factory();
    index === -1 ? container.addChild(obj) : container.addChildAt(obj, index);
    this.inUse.push(obj);
    return obj;
  }

  public get firstInUse(): T | null {
    return this.inUse[0] ?? null;
  }
  public get lastInUse(): T | null {
    return this.inUse[this.inUse.length - 1] ?? null;
  }

  private cleanUp(obj: T): void {
    obj.removeFromParent();
    AnimationProxy.killTweensOf(obj); // kill any running tweens
    obj.reset();
    obj.removeEventListener("complete", ()=>{});
    this.available.push(obj);
  }

  public release(obj: T): void {
    const idx = this.inUse.indexOf(obj);
    if (idx === -1) return;
    this.inUse.splice(idx, 1);
    this.cleanUp(obj);
  }

  public releaseAll(): void {
    this.inUse.forEach((obj) => this.cleanUp(obj));
    this.inUse = [];
  }

  public releaseFromContainer(container: PixView): void {
    const toRelease = this.inUse.filter((obj) => obj.parent === container);
    toRelease.forEach((obj) => {
      this.inUse.splice(this.inUse.indexOf(obj), 1);
      this.cleanUp(obj);
    });
  }

  public destroy(): void {
    this.releaseAll();
    this.available.forEach((obj) => obj.destroyPool());
    this.available = [];
  }

  public get activeCount(): number {
    return this.inUse.length;
  }
  public get availableCount(): number {
    return this.available.length;
  }
  public getContainerElement(container: PixView): T{
    return this.inUse.find((obj) => obj.parent === container) || null;
  }
}
