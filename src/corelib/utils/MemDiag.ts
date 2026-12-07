// Lightweight memory diagnostic. Logs JS heap, GPU texture count/bytes,
// stage child count, and ticker handler count to the console on demand.
// Wire MemDiag.snapshot('label') wherever you want a sample (e.g. SPIN_CLICKED).

import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';

interface Snapshot {
  label: string;
  t: number;
  jsHeapMB: number | null;
  textureCount: number;
  textureMB: number;
  stageChildren: number;
  tickerHandlers: number;
  stageListenerCount: number;
  howlerSounds: number;
  howlerBytesMB: number;
  gsapTweens: number;
  domNodes: number;
}

class MemDiagClass {
  private snapshots: Snapshot[] = [];
  private spinCount = 0;
  private wired = false;

  public init(): void {
    if (this.wired) return;
    this.wired = true;
    EventHandler.addEventListener(SlotEvents.START_SPIN, () => {
      this.spinCount++;
      this.snapshot(`spin-${this.spinCount}-start`);
    });
    EventHandler.addEventListener('IDLE_STATE_ENTRY', () => {
      this.snapshot(`spin-${this.spinCount}-idle`);
    });
    (globalThis as any).MemDiag = this;
    console.log('[MemDiag] wired. Run MemDiag.report() in console for table.');
  }

  public snapshot(label: string): Snapshot {
    const app = (globalThis as any).__PIXI_APP__;
    const perf: any = performance;
    const jsHeapMB = perf.memory ? perf.memory.usedJSHeapSize / 1048576 : null;

    let textureCount = 0;
    let textureBytes = 0;
    let tickerHandlers = 0;
    let stageChildren = 0;
    let stageListenerCount = 0;
    let howlerSounds = 0;
    let howlerBytes = 0;
    let gsapTweens = 0;
    let domNodes = 0;

    if (app?.renderer?.texture?.managedTextures) {
      const list = app.renderer.texture.managedTextures;
      for (let i = 0; i < list.length; i++) {
        const ts = list[i];
        if (!ts) continue;
        textureCount++;
        const w = ts.pixelWidth ?? ts.width ?? 0;
        const h = ts.pixelHeight ?? ts.height ?? 0;
        textureBytes += w * h * 4;
      }
    }
    if (app?.ticker?._head) {
      let n = app.ticker._head.next;
      while (n) {
        tickerHandlers++;
        n = n.next;
      }
    }
    if (app?.stage) {
      stageChildren = app.stage.children?.length ?? 0;
      const ev = (app.stage as any)._events;
      if (ev) {
        for (const k in ev) {
          const v = ev[k];
          stageListenerCount += Array.isArray(v) ? v.length : 1;
        }
      }
    }

    // Howler decoded audio buffers — main suspect for over-time growth.
    const Howler = (globalThis as any).Howler;
    if (Howler?._howls) {
      const howls = Howler._howls;
      howlerSounds = howls.length;
      for (let i = 0; i < howls.length; i++) {
        const h = howls[i];
        const ab = h?._sounds?.[0]?._node?.bufferSource?.buffer;
        if (ab) {
          howlerBytes += ab.length * ab.numberOfChannels * 4;
        } else if (h?._duration) {
          // estimate when AudioBuffer isn't reachable: duration * 44100 * 2ch * 4 bytes
          howlerBytes += h._duration * 44100 * 2 * 4;
        }
      }
    }

    // GSAP tween count — if growing, tweens aren't being killed.
    const gsap = (globalThis as any).gsap;
    if (gsap?.globalTimeline?.getChildren) {
      gsapTweens = gsap.globalTimeline.getChildren(true, true, true).length;
    }

    // DOM nodes — popups, side panel may detach without GC.
    domNodes = document.getElementsByTagName('*').length;

    const snap: Snapshot = {
      label,
      t: Math.round(performance.now()),
      jsHeapMB: jsHeapMB != null ? +jsHeapMB.toFixed(1) : null,
      textureCount,
      textureMB: +(textureBytes / 1048576).toFixed(1),
      stageChildren,
      tickerHandlers,
      stageListenerCount,
      howlerSounds,
      howlerBytesMB: +(howlerBytes / 1048576).toFixed(1),
      gsapTweens,
      domNodes,
    };
    this.snapshots.push(snap);
    console.log('[MemDiag]', snap);
    return snap;
  }

  public report(): void {
    console.table(this.snapshots);
  }

  public reset(): void {
    this.snapshots = [];
    this.spinCount = 0;
  }
}

export const MemDiag = new MemDiagClass();
