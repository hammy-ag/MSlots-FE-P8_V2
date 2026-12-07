import * as PIXI from "pixi.js";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { PixView } from "@core/pixiwrapper/PixView";
import { UIUtil } from "@core/utils/UIUtilService";
import { SlotEvents } from "@core/events/SlotEvents";

interface ISpineData {
  name: string;
  type: string;
  spineName: string;
  defaultSkin: string;
  defaultState: string;
  scale: { x: number; y: number };
  x: number;
  y: number;
  loop: boolean;
}

const starPositions: { x: number; y: number; scale: number }[] = [
  { x: 1520, y: 932, scale: 0.8 },
  { x: 1520, y: 763, scale: 0.8 },
  { x: 1520, y: 595, scale: 0.8 },
  { x: 1520, y: 430, scale: 0.8 },
  { x: 1520, y: 260, scale: 0.8 },
];
const starPositionsPor: { x: number; y: number; scale: number }[] = [
  { x: 125, y: 1150, scale: 1 },
  { x: 340, y: 1150, scale: 1 },
  { x: 558, y: 1150, scale: 1 },
  { x: 776, y: 1150, scale: 1 },
  { x: 995, y: 1150, scale: 1 },
];
const starPositionsLand: { x: number; y: number; scale: number }[] = [
  { x: 1497, y: 970, scale: 0.85 },
  { x: 1497, y: 805, scale: 0.85 },
  { x: 1497, y: 640, scale: 0.85 },
  { x: 1497, y: 475, scale: 0.85 },
  { x: 1497, y: 315, scale: 0.85 },
];

// ── Desktop angle/scale lookup ───────────────────────────────────
const deskShootAnimAngle: { angle: number; scaleX: number; scaleY: number }[][][] = [
  // ── reel 0 ──────────────────────────────────────────
  [
    // row 0
    [
      { angle: -15, scaleX: -0.975, scaleY: 0.975 },
      { angle: -20, scaleX: -0.95, scaleY: 0.95 },
      { angle: -28, scaleX: -0.925, scaleY: 0.925 },
      { angle: -34, scaleX: -0.9, scaleY: 0.9 },
      { angle: -42, scaleX: -0.9, scaleY: 0.9 },
    ],
    // row 1
    [
      { angle: -25.5, scaleX: -0.93, scaleY: 0.93 },
      { angle: -32.2, scaleX: -0.91, scaleY: 0.91 },
      { angle: -39.1, scaleX: -0.91, scaleY: 0.91 },
      { angle: -45.9, scaleX: -0.92, scaleY: 0.92 },
      { angle: -52.5, scaleX: -0.94, scaleY: 0.94 },
    ],
    // row 2
    [
      { angle: -36.2, scaleX: -0.91, scaleY: 0.91 },
      { angle: -43, scaleX: -0.92, scaleY: 0.92 },
      { angle: -49.7, scaleX: -0.93, scaleY: 0.93 },
      { angle: -56.1, scaleX: -0.95, scaleY: 0.95 },
      { angle: -62, scaleX: -0.99, scaleY: 0.99 },
    ],
  ],
  // ── reel 1 ──────────────────────────────────────────
  [
    // row 0
    [
      { angle: -10.6, scaleX: -0.83, scaleY: 0.83 },
      { angle: -18, scaleX: -0.8, scaleY: 0.8 },
      { angle: -26.1, scaleX: -0.77, scaleY: 0.77 },
      { angle: -34.6, scaleX: -0.76, scaleY: 0.76 },
      { angle: -43.3, scaleX: -0.77, scaleY: 0.77 },
    ],
    // row 1
    [
      { angle: -22.6, scaleX: -0.78, scaleY: 0.78 },
      { angle: -31, scaleX: -0.77, scaleY: 0.77 },
      { angle: -39.6, scaleX: -0.76, scaleY: 0.76 },
      { angle: -48.2, scaleX: -0.77, scaleY: 0.77 },
      { angle: -56.3, scaleX: -0.8, scaleY: 0.8 },
    ],
    // row 2
    [
      { angle: -35.9, scaleX: -0.76, scaleY: 0.76 },
      { angle: -44.6, scaleX: -0.77, scaleY: 0.77 },
      { angle: -52.9, scaleX: -0.79, scaleY: 0.79 },
      { angle: -60.6, scaleX: -0.82, scaleY: 0.82 },
      { angle: -67.5, scaleX: -0.85, scaleY: 0.85 },
    ],
  ],
  // ── reel 2 (fly2 desktop) ───────────────────────────
  [
    // row 0
    [
      { angle: -4.4, scaleX: -0.85, scaleY: 0.85 },
      { angle: -13.3, scaleX: -0.8, scaleY: 0.8 },
      { angle: -23.6, scaleX: -0.75, scaleY: 0.75 },
      { angle: -35.1, scaleX: -0.76, scaleY: 0.76 },
      { angle: -46.8, scaleX: -0.76, scaleY: 0.76 },
    ],
    // row 1
    [
      { angle: -19.1, scaleX: -0.75, scaleY: 0.75 },
      { angle: -30.1, scaleX: -0.7, scaleY: 0.7 },
      { angle: -41.8, scaleX: -0.7, scaleY: 0.7 },
      { angle: -53.3, scaleX: -0.7, scaleY: 0.7 },
      { angle: -63.6, scaleX: -0.75, scaleY: 0.75 },
    ],
    // row 2
    [
      { angle: -39.9, scaleX: -0.72, scaleY: 0.72 },
      { angle: -49.5, scaleX: -0.74, scaleY: 0.74 },
      { angle: -60, scaleX: -0.75, scaleY: 0.75 },
      { angle: -70, scaleX: -0.85, scaleY: 0.85 },
      { angle: -78, scaleX: -0.9, scaleY: 0.9 },
    ],
  ],
  // ── reel 3 (fly3 desktop) ───────────────────────────
  [
    // row 0
    [
      { angle: 3, scaleX: -1, scaleY: 1 },
      { angle: -5, scaleX: -0.85, scaleY: 0.85 },
      { angle: -23, scaleX: -0.75, scaleY: 0.75 },
      { angle: -40, scaleX: -0.75, scaleY: 0.75 },
      { angle: -56.5, scaleX: -0.77, scaleY: 0.77 },
    ],
    // row 1
    [
      { angle: -18, scaleX: -0.85, scaleY: 0.85 },
      { angle: -34, scaleX: -0.8, scaleY: 0.8 },
      { angle: -52, scaleX: -0.75, scaleY: 0.75 },
      { angle: -70, scaleX: -0.8, scaleY: 0.8 },
      { angle: -80, scaleX: -0.85, scaleY: 0.85 },
    ],
    // row 2
    [
      { angle: -40, scaleX: -0.75, scaleY: 0.75 },
      { angle: -60, scaleX: -0.75, scaleY: 0.75 },
      { angle: -75, scaleX: -0.8, scaleY: 0.8 },
      { angle: -85, scaleX: -0.85, scaleY: 0.85 },
      { angle: -95, scaleX: -1.05, scaleY: 1.05 },
    ],
  ],
  // ── reel 4 (fly3 desktop) ───────────────────────────
  [
    // row 0
    [
      { angle: 21, scaleX: -0.85, scaleY: 0.85 },
      { angle: 11, scaleX: -0.7, scaleY: 0.7 },
      { angle: -3.5, scaleX: -0.5, scaleY: 0.5 },
      { angle: -38, scaleX: -0.4, scaleY: 0.4 },
      { angle: -75, scaleX: -0.42, scaleY: 0.42 },
    ],
    // row 1
    [
      { angle: 5, scaleX: -0.55, scaleY: 0.55 },
      { angle: -15, scaleX: -0.45, scaleY: 0.45 },
      { angle: -49, scaleX: -0.35, scaleY: 0.35 },
      { angle: -85, scaleX: -0.45, scaleY: 0.45 },
      { angle: -105, scaleX: -0.6, scaleY: 0.6 },
    ],
    // row 2
    [
      { angle: -32.1, scaleX: -0.35, scaleY: 0.35 },
      { angle: -80, scaleX: -0.4, scaleY: 0.4 },
      { angle: -101, scaleX: -0.5, scaleY: 0.5 },
      { angle: -112, scaleX: -0.75, scaleY: 0.75 },
      { angle: -118, scaleX: -0.9, scaleY: 0.9 },
    ],
  ],
];

// ── Portrait angle/scale lookup ──────────────────────────────────
const portShootAnimAngle: { angle: number; scaleX: number; scaleY: number }[][][] = [
  [
    // reel 0
    [
      { angle: 53, scaleX: -0.7, scaleY: 0.7 },
      { angle: 37, scaleX: -0.7, scaleY: 0.7 },
      { angle: 21.5, scaleX: -0.75, scaleY: 0.75 },
      { angle: 12, scaleX: -0.85, scaleY: 0.85 },
      { angle: 3, scaleX: -0.95, scaleY: 0.95 },
    ],
    [
      { angle: 49, scaleX: -0.72, scaleY: 0.72 },
      { angle: 27.5, scaleX: -0.72, scaleY: 0.72 },
      { angle: 7, scaleX: -0.85, scaleY: 0.85 },
      { angle: -4, scaleX: -1, scaleY: 1 },
      { angle: -14.5, scaleX: -1.2, scaleY: 1.2 },
    ],
    [
      { angle: 52.5, scaleX: -0.4, scaleY: 0.4 },
      { angle: 6, scaleX: -0.45, scaleY: 0.45 },
      { angle: -14, scaleX: -0.65, scaleY: 0.65 },
      { angle: -24, scaleX: -0.9, scaleY: 0.9 },
      { angle: -29, scaleX: -1.1, scaleY: 1.1 },
    ],
  ],
  [
    // reel 1
    [
      { angle: 72.5, scaleX: -0.85, scaleY: 0.85 },
      { angle: 56, scaleX: -0.75, scaleY: 0.75 },
      { angle: 40, scaleX: -0.7, scaleY: 0.7 },
      { angle: 25, scaleX: -0.75, scaleY: 0.75 },
      { angle: 13, scaleX: -0.85, scaleY: 0.85 },
    ],
    [
      { angle: 77, scaleX: -0.82, scaleY: 0.82 },
      { angle: 56, scaleX: -0.72, scaleY: 0.72 },
      { angle: 31, scaleX: -0.75, scaleY: 0.75 },
      { angle: 8.5, scaleX: -0.8, scaleY: 0.8 },
      { angle: -3.5, scaleX: -1, scaleY: 1 },
    ],
    [
      { angle: 96.5, scaleX: -0.55, scaleY: 0.55 },
      { angle: 67.5, scaleX: -0.4, scaleY: 0.4 },
      { angle: 17.5, scaleX: -0.4, scaleY: 0.4 },
      { angle: 10.5, scaleX: -0.5, scaleY: 0.5 },
      { angle: -24, scaleX: -0.8, scaleY: 0.8 },
    ],
  ],
  [
    // reel 2
    [
      { angle: 87, scaleX: -0.85, scaleY: 0.85 },
      { angle: 75, scaleX: -0.75, scaleY: 0.75 },
      { angle: 62, scaleX: -0.7, scaleY: 0.7 },
      { angle: 44.5, scaleX: -0.7, scaleY: 0.7 },
      { angle: 30, scaleX: -0.75, scaleY: 0.75 },
    ],
    [
      { angle: 95, scaleX: -1, scaleY: 1 },
      { angle: 82.5, scaleX: -0.87, scaleY: 0.87 },
      { angle: 63.5, scaleX: -0.75, scaleY: 0.75 },
      { angle: 40, scaleX: -0.7, scaleY: 0.7 },
      { angle: 15.5, scaleX: -0.75, scaleY: 0.75 },
    ],
    [
      { angle: -5, scaleX: -0.5, scaleY: 0.5 },
      { angle: 101.5, scaleX: -0.65, scaleY: 0.65 },
      { angle: 76, scaleX: -0.45, scaleY: 0.45 },
      { angle: 29, scaleX: -0.35, scaleY: 0.35 },
      { angle: 15.5, scaleX: -0.75, scaleY: 0.75 },
    ],
  ],
  [
    // reel 3
    [
      { angle: 98, scaleX: -1, scaleY: 1 },
      { angle: 90, scaleX: -0.9, scaleY: 0.9 },
      { angle: 79, scaleX: -0.8, scaleY: 0.8 },
      { angle: 65, scaleX: -0.72, scaleY: 0.72 },
      { angle: 49, scaleX: -0.7, scaleY: 0.7 },
    ],
    [
      { angle: 98, scaleX: -0.1, scaleY: 0.1 },
      { angle: 97, scaleX: -1.05, scaleY: 1.05 },
      { angle: 84, scaleX: -0.85, scaleY: 0.85 },
      { angle: 66, scaleX: -0.75, scaleY: 0.75 },
      { angle: 41.5, scaleX: -0.7, scaleY: 0.7 },
    ],
    [
      { angle: 119, scaleX: -1.15, scaleY: 1.15 },
      { angle: 111, scaleX: -1, scaleY: 1 },
      { angle: 105, scaleX: -0.75, scaleY: 0.75 },
      { angle: 85, scaleX: -0.5, scaleY: 0.5 },
      { angle: 39.5, scaleX: -0.4, scaleY: 0.4 },
    ],
  ],
  [
    // reel 4
    [
      { angle: 106, scaleX: -1.2, scaleY: 1.2 },
      { angle: 100, scaleX: -1.05, scaleY: 1.05 },
      { angle: 93, scaleX: -0.9, scaleY: 0.9 },
      { angle: 82, scaleX: -0.77, scaleY: 0.77 },
      { angle: 68, scaleX: -0.73, scaleY: 0.73 },
    ],
    [
      { angle: 110.5, scaleX: -1.6, scaleY: 1.6 },
      { angle: 100, scaleX: -1.05, scaleY: 1.05 },
      { angle: 93, scaleX: -0.9, scaleY: 0.9 },
      { angle: 82, scaleX: -0.77, scaleY: 0.77 },
      { angle: 68, scaleX: -0.73, scaleY: 0.73 },
    ],
    [
      { angle: 122.5, scaleX: -1.5, scaleY: 1.5 },
      { angle: 120, scaleX: -1.3, scaleY: 1.3 },
      { angle: 115.5, scaleX: -1, scaleY: 1 },
      { angle: 110, scaleX: -0.75, scaleY: 0.75 },
      { angle: 97.5, scaleX: -0.55, scaleY: 0.55 },
    ],
  ],
];

// ── Landscape — same as desktop ──────────────────────────────────
const landShootAnimAngle: { angle: number; scaleX: number; scaleY: number }[][][] = deskShootAnimAngle;

// ─── Returns correct angle array for current orientation ─────────
function getShootAnimAngle(): { angle: number; scaleX: number; scaleY: number }[][][] {
  if (DeviceProxy.config.isDevice) {
    return DeviceProxy.config.isPortrait ? portShootAnimAngle : landShootAnimAngle;
  }
  return deskShootAnimAngle;
}

// ─── Returns correct fly state for current orientation and reel/row ─
function getFlyState(reel: number, row: number): string {
  if (DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait) {
    return row === 0 ? "fly2" : "fly3";
  }
  return reel <= 1 ? "fly" : reel === 2 ? "fly2" : "fly3";
}

// ─── Returns star spine scale for current orientation ────────────
function getStarSpineScale(): number {
  if (DeviceProxy.config.isDevice && !DeviceProxy.config.isPortrait) {
    return 0.8;
  }
  return 1;
}

const ORBIT_STAR_COUNT = 15;
const ORBIT_STAR_TEXTURE = "stars_small";
const ORBIT_STAR_SCALE = 1;

interface IOrbitEntry {
  sprite: PIXI.Sprite;
  reel: number;
  row: number;
}

export class StarCollectionAnimComp {
  // ─── Spine arrays ─────────────────────────────────────────────
  private starShootSpineArr: PixSpine[] = [];
  private starSpineArr: PixSpine[] = [];
  private tickerFns: (() => void)[] = new Array(5).fill(null);

  // ─── Config ───────────────────────────────────────────────────
  private spineData: ISpineData;
  private starSpineData: ISpineData;
  private starCollectContainer: PixView;
  private _symbolsArray: PixView[][] = [];

  // ─── State ────────────────────────────────────────────────────
  private starCount: number = 0;
  private clearTimeOut: any;
  private shootTimeouts: any[] = [];
  private totalBatchCount: number = 0;
  private totalSymbolPos: number = 0;
  private completedStarCount: number = 0;
  private symbolPos: number[][] = [];
  private respinCount: number = 0;
  private isAnimActive: boolean = false;
  private isFullyComplete: boolean = false;
  private isTurbo: boolean = false;
  private isDoubleTurbo: boolean = false;

  // ─── Guard: prevents showStartSymbolPos from firing twice ─────
  private isShowingBatch: boolean = false;

  // ─── Tracks positions currently mid-flight ────────────────────
  private inFlightPositions: number[][] = [];

  // ─── Prevents resize setTimeout from double-firing ────────────
  private resizePending: boolean = false;

  // ─── Incremented on every resize/reset so stale shoot-complete
  //     callbacks can detect they belong to a cancelled generation ─
  private animGeneration: number = 0;

  // ─── UI refs ──────────────────────────────────────────────────
  private respinCountText: any;
  private bigStar: any;

  // ─── Orbit star sprites ───────────────────────────────────────
  private orbitStarSprites: PIXI.Sprite[] = [];
  private activeOrbitSprites: IOrbitEntry[] = [];

  // ─── Bone tracking ────────────────────────────────────────────
  private tipBone: any;
  private isTrackingBone: boolean = false;

  // ─── Tracking state ───────────────────────────────────────────
  private trackingReel: number = -1;
  private trackingRow: number = -1;
  private trackingSlot: number = -1;

  // ─────────────────────────────────────────────────────────────
  constructor(starCollectContainer: PixView, spineData: ISpineData, starSpineData: ISpineData) {
    this.spineData = spineData;
    this.starSpineData = starSpineData;
    this.starCollectContainer = starCollectContainer;
    this.respinCountText = starCollectContainer.getChildByName("respinCountText");
    this.bigStar = starCollectContainer.getChildByName("bigStar");

    for (let i = 0; i < 5; i++) {
      const obj = this.getStarPositions();
      const shootSpine = new PixSpine(spineData);
      shootSpine.x = obj[i].x;
      shootSpine.y = obj[i].y;
      shootSpine.visible = false;
      shootSpine.stopAnimation();
      // this.playToAdjustShootSpine(shootSpine, i);

      // ── Do NOT addChild here; added on demand in playStarShootAnim ──

      const starSpine = new PixSpine(starSpineData);
      starSpine.x = obj[i].x;
      starSpine.y = obj[i].y;
      starSpine.scale.set(obj[i].scale, obj[i].scale);
      starSpine.visible = false;
      starSpine.stopAnimation();
      const starScale = getStarSpineScale();
      starSpine.scale.set(starScale);
      // ── Do NOT addChild here; added on demand below bigStar ──

      this.starShootSpineArr.push(shootSpine);
      this.starSpineArr.push(starSpine);
    }

    this.initOrbitStars();
    EventHandler.addEventListener("SPIN_RESPONSE_STATE", this.onSpinStart.bind(this));
    EventHandler.addEventListener("START_SPINNING", this.onSpinStart.bind(this));
    EventHandler.addEventListener(SlotEvents.FREESPINS_UPDATE_COUNT, this.onSpinStart.bind(this));
  }
  public setTurboState(isTurbo: boolean, isDoubleTurbo: boolean): void {
    this.isTurbo = isTurbo;
    this.isDoubleTurbo = isDoubleTurbo;
  }
  private playToAdjustShootSpine(shootSpine: PixSpine, index: number): void {
    shootSpine.playAnimation({
      state: "fly",
      loop: true,
      Skin: "default",
    });
    shootSpine.scale.x = deskShootAnimAngle[0][0][index].scaleX;
    shootSpine.scale.y = deskShootAnimAngle[0][0][index].scaleY;
    shootSpine.angle = deskShootAnimAngle[0][0][index].angle;
    this.starCollectContainer.addChild(shootSpine);
  }
  // ─── Helper: addChild below bigStar so bigStar always stays on top ──
  /**
   * Inserts `child` into starCollectContainer at the index just below bigStar.
   * If bigStar is not in the container (shouldn't happen), falls back to addChild.
   */
  private addChildBelowBigStar(child: any): void {
    const bigStarIndex = this.starCollectContainer.getChildIndex(this.bigStar);
    if (bigStarIndex > 0) {
      this.starCollectContainer.addChildAt(child, bigStarIndex);
    } else if (bigStarIndex === 0) {
      // bigStar is at index 0 — insert at 0, bigStar shifts up
      this.starCollectContainer.addChildAt(child, 0);
    } else {
      // bigStar not found in container — safe fallback
      this.starCollectContainer.addChild(child);
    }
  }

  // ─── Helper: returns the correct timeScale for the current turbo mode ──
  /**
   * double turbo → 2x, turbo → 1.5x, normal → 1x.
   * Read fresh every time a spine starts so a mid-session toggle is
   * picked up on the very next shoot/land — already-flying spines keep
   * their baked-in timeScale until they complete and are reused.
   */
  private getTurboTimeScale(): number {
    if (this.isDoubleTurbo) return 10;
    if (this.isTurbo) return 4;
    return 1;
  }

  // ─── Helper: apply turbo timeScale to a spine's AnimationState ───────
  /**
   * Called immediately after playAnimation + update(0) so the speed
   * multiplier is committed before the first rendered frame.
   */
  private applyTurboTimeScale(spine: PixSpine): void {
    spine.spineAnim.state.timeScale = this.getTurboTimeScale();
  }

  // ─── Helper: prepare a starSpine so it shows NO stale frame ──────────
  /**
   * Resets spine to setup pose, applies skin, starts the animation,
   * force-ticks one frame so the first frame is fully committed,
   * applies turbo timeScale, then marks it visible.
   * This prevents any flash of the previous state.
   */
  private prepareAndShowStarAnim(starSpine: PixSpine): void {
    // 1. Hide first — nothing renders while we set up
    starSpine.visible = false;

    // 2. Hard-reset the skeleton to setup pose (clears any lingering frame)
    starSpine.spineAnim.skeleton.setSkinByName("default");
    starSpine.spineAnim.skeleton.setToSetupPose();

    // 3. Start the animation
    starSpine.playAnimation({
      state: this.starSpineData.defaultState,
      loop: false,
      Skin: "default",
    });

    // 4. Tick one frame so PixiSpine commits the first keyframe to the mesh
    starSpine.spineAnim.update(0);

    // 5. Apply turbo speed — 2x for double turbo, 1.5x for turbo, 1x normal
    this.applyTurboTimeScale(starSpine);

    // 6. Now safe to show
    starSpine.visible = true;
  }

  // ─── Helper: prepare a shootSpine before adding it back to stage ──────
  /**
   * Same logic as prepareAndShowStarAnim but for the shoot spine.
   * Called before playAnimation so no stale frame is ever rendered.
   */
  private resetShootSpine(spine: PixSpine, flyState: string): void {
    spine.visible = false;
    spine.spineAnim.skeleton.setSkinByName("default");
    spine.spineAnim.skeleton.setToSetupPose();
    spine.playAnimation({ state: flyState, loop: false, Skin: "default" });
    spine.spineAnim.update(0);
    // Apply turbo speed — 2x for double turbo, 1.5x for turbo, 1x normal
    this.applyTurboTimeScale(spine);
    spine.visible = true;
  }

  // ─── Get correct star positions for current orientation ───────
  private getStarPositions(): { x: number; y: number; scale: number }[] {
    if (DeviceProxy.config.isDevice) {
      return DeviceProxy.config.isPortrait ? starPositionsPor : starPositionsLand;
    }
    return starPositions;
  }

  // ─── Init orbit stars ─────────────────────────────────────────
  private initOrbitStars(): void {
    for (let i = 0; i < ORBIT_STAR_COUNT; i++) {
      const sprite = UIUtil.getSprite(ORBIT_STAR_TEXTURE);
      sprite.anchor.set(0.5);
      sprite.scale.set(ORBIT_STAR_SCALE);
      sprite.visible = false;
      this.starCollectContainer.addChild(sprite);
      this.orbitStarSprites.push(sprite);
    }
  }

  // ─── Debug helper ─────────────────────────────────────────────
  public debugSymbolPositions(symbolsArray: PixView[][]): void {
    for (let reel = 0; reel < 5; reel++) {
      for (let row = 0; row < 3; row++) {
        const symbolView = symbolsArray[reel][row + 2];
        const symbolGlobal = symbolView.toGlobal({ x: 0, y: 0 });
        const symbolLocal = this.starCollectContainer.toLocal(symbolGlobal);
      }
    }
    const pos = this.getStarPositions();
  }

  // ─── Spawn orbit stars at symbol positions ────────────────────
  public spawnOrbitStars(positions: number[][], symbolsArray: PixView[][]): void {
    this.hideAllOrbitStars();
    this.activeOrbitSprites = [];

    for (let i = 0; i < positions.length; i++) {
      const sprite = this.orbitStarSprites[i];
      const reel = positions[i][0];
      const row = positions[i][1];

      const symbolView = symbolsArray[reel][row + 2];
      const symbolGlobal = symbolView.toGlobal({ x: 0, y: 0 });
      const symbolLocal = this.starCollectContainer.toLocal(symbolGlobal);
      sprite.x = symbolLocal.x;
      sprite.y = symbolLocal.y;

      sprite.scale.set(0);
      sprite.alpha = 0;
      sprite.visible = true;

      // ── Use 0.01 minimum so GSAP never receives a zero-duration tween ──
      const duration = this.isDoubleTurbo ? 0.01 : this.isTurbo ? 0.1 : 0.2;
      AnimationProxy.animateTween(sprite, {
        keyframes: [
          { scaleX: 1.2, scaleY: 1.2, alpha: 1, duration: duration, ease: "back.out" },
          { scaleX: ORBIT_STAR_SCALE, scaleY: ORBIT_STAR_SCALE, alpha: 1, duration: duration * 0.5, ease: "back.out" },
        ],
      });

      this.activeOrbitSprites.push({ sprite, reel, row });
    }
  }

  // ─── Hide all orbit stars ─────────────────────────────────────
  private hideAllOrbitStars(): void {
    for (const sprite of this.orbitStarSprites) {
      sprite.visible = false;
    }
    this.activeOrbitSprites = [];
    this.trackingReel = -1;
    this.trackingRow = -1;
    this.trackingSlot = -1;
  }

  // ─── Start bone tracking per slot ────────────────────────────
  private startBoneTracking(spine: PixSpine, reel: number, row: number, slot: number): void {
    if (this.tickerFns[slot]) {
      PIXI.Ticker.shared.remove(this.tickerFns[slot]);
      this.tickerFns[slot] = null;
    }

    const entry = this.activeOrbitSprites.find((e) => e.reel === reel && e.row === row);
    if (!entry) return;

    const bone = this.tipBone;

    // ── Re-insert the orbit sprite directly above the shoot spine so it
    //    always layers on top of the fly animation. The shoot spine was
    //    just added via addChildBelowBigStar, so we place the sprite at
    //    shootSpineIndex + 1 (one slot above it, still below bigStar). ────
    const shootSpineIndex = this.starCollectContainer.getChildIndex(spine);
    if (shootSpineIndex !== -1) {
      this.starCollectContainer.addChildAt(entry.sprite, shootSpineIndex + 1);
    }

    let firstTick = true;

    const fn = () => {
      if (!bone) return;

      const x = bone.worldX * spine.scale.x;
      const y = bone.worldY * spine.scale.y;

      const cos = Math.cos(spine.rotation);
      const sin = Math.sin(spine.rotation);

      const rotatedX = x * cos - y * sin;
      const rotatedY = x * sin + y * cos;

      // Always update position (even on first tick, before we show it)
      entry.sprite.x = spine.x + rotatedX;
      entry.sprite.y = spine.y + rotatedY;

      // Reveal on the first tick now that position is committed
      if (firstTick) {
        firstTick = false;
        entry.sprite.visible = true;
      }
    };

    this.tickerFns[slot] = fn;
    PIXI.Ticker.shared.add(fn);
  }

  // ─── Stop bone tracking ───────────────────────────────────────
  private stopBoneTracking(slot?: number): void {
    if (slot !== undefined) {
      if (this.tickerFns[slot]) {
        PIXI.Ticker.shared.remove(this.tickerFns[slot]);
        this.tickerFns[slot] = null;
      }
    } else {
      for (let i = 0; i < this.tickerFns.length; i++) {
        if (this.tickerFns[i]) {
          PIXI.Ticker.shared.remove(this.tickerFns[i]);
          this.tickerFns[i] = null;
        }
      }
      this.isTrackingBone = false;
    }
  }

  private sortPositions(positions: number[][]): number[][] {
    const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
    return [...positions].sort((a, b) => {
      if (isPortrait) {
        if (b[1] !== a[1]) return b[1] - a[1];
        return a[0] - b[0];
      } else {
        if (b[1] !== a[1]) return b[1] - a[1];
        return b[0] - a[0];
      }
    });
  }

  // ─── Orientation change handler ───────────────────────────────
  public resizeViewComponents(symbolsArray: PixView[][]): void {
    this._symbolsArray = symbolsArray;

    const starScale = getStarSpineScale();
    for (let i = 0; i < 5; i++) {
      this.starSpineArr[i].scale.set(starScale);
    }

    if (!this.isAnimActive || this.isFullyComplete) {
      const obj = this.getStarPositions();
      for (let i = 0; i < 5; i++) {
        this.starShootSpineArr[i].x = obj[i].x;
        this.starShootSpineArr[i].y = obj[i].y;
        this.starSpineArr[i].x = obj[i].x;
        this.starSpineArr[i].y = obj[i].y;
        this.starSpineArr[i].scale.set(obj[i].scale, obj[i].scale);
      }
      return;
    }

    this.shootTimeouts.forEach((t) => clearTimeout(t));
    this.shootTimeouts = [];
    this.stopBoneTracking();
    this.tickerFns = new Array(5).fill(null);
    this.isShowingBatch = false;

    // ── Bump generation so any in-flight shoot-complete callbacks
    //    that fire after this point know they are stale ─────────────
    this.animGeneration++;

    for (let i = 0; i < 5; i++) {
      this.starShootSpineArr[i].visible = false;
      this.starShootSpineArr[i].stopAnimation();
      this.starShootSpineArr[i].removeEventListeners();
      this.starCollectContainer.removeChild(this.starShootSpineArr[i]);
    }

    this.hideAllOrbitStars();

    const pos = this.getStarPositions();
    for (let i = 0; i < 5; i++) {
      this.starShootSpineArr[i].x = pos[i].x;
      this.starShootSpineArr[i].y = pos[i].y;
      this.starSpineArr[i].x = pos[i].x;
      this.starSpineArr[i].y = pos[i].y;
    }

    // Restore in-flight positions back into symbolPos
    if (this.inFlightPositions.length > 0) {
      this.symbolPos = [...this.inFlightPositions, ...this.symbolPos];
      this.inFlightPositions = [];
    }

    if (this.symbolPos.length > 0) {
      this.symbolPos = this.sortPositions(this.symbolPos);
    }

    // Re-render already-landed stars at new positions, inserted below bigStar
    for (let i = 0; i < this.starCount; i++) {
      const starAnim = this.starSpineArr[i];
      // Remove first in case it is still in the display list from before resize
      if (this.starCollectContainer.children.includes(starAnim)) {
        this.starCollectContainer.removeChild(starAnim);
      }
      this.addChildBelowBigStar(starAnim);
      this.prepareAndShowStarAnim(starAnim);
      starAnim.addEventListener("complete", () => {
        starAnim.removeEventListeners();
      });
    }

    if (this.symbolPos.length > 0) {
      this.spawnOrbitStars(this.symbolPos, symbolsArray);
      this.resizePending = true;
      setTimeout(() => {
        if (this.resizePending) {
          this.resizePending = false;
          this.isShowingBatch = false;
          this.showStartSymbolPos();
        }
      }, 300);
    } else if (this.starCount === 0) {
      // Nothing landed and nothing pending — truly done
      this.isAnimActive = false;
      EventHandler.dispatchEvent("STAR_COLLECTION_COMPLETE");
    }
    // else: stars already landed (starCount > 0) but no more positions to
    // shoot — the final STAR_COLLECTION_COMPLETE will come from
    // onShootAnimComplete once the last in-flight star lands, or from
    // resetStarAnim if a full set of 5 was just completed. Do NOT dispatch here.
  }

  // ─── Spin start ───────────────────────────────────────────────
  private onSpinStart(): void {
    this.totalSymbolPos = 0;
    this.completedStarCount = 0;
    this.isFullyComplete = false;
    this.respinCount = 0;
    this.respinCountText.text = "";
    this.tipBone = null;
    this.isAnimActive = false;
    this.isShowingBatch = false;
    this.resizePending = false;
    this.inFlightPositions = [];
    this.stopBoneTracking();
    this.hideAllOrbitStars();
    this.resetStarAnim(false);
    this.totalBatchCount = 0;
    this.starCount = 0;
    this.symbolPos = [];
  }

  // ─── Update respin count text ─────────────────────────────────
  public updateRespinCount(): void {
    if (this.respinCount > 0) {
      this.respinCount--;
      this.respinCountText.text = this.respinCount + "";
    } else if (this.respinCount == 0) {
      this.respinCountText.text = "0";
    } else {
      this.respinCountText.text = "";
    }
  }

  // ─── Reset ────────────────────────────────────────────────────
  public resetStarAnim(flag: boolean): void {
    clearTimeout(this.clearTimeOut);
    this.shootTimeouts.forEach((t) => clearTimeout(t));
    this.shootTimeouts = [];
    this.starCount = 0;
    this.tipBone = null;
    this.isShowingBatch = false;
    this.resizePending = false;
    this.inFlightPositions = [];
    this.animGeneration++; // invalidate any in-flight shoot-complete callbacks
    this.stopBoneTracking();
    this.tickerFns = new Array(5).fill(null);

    for (let i = 0; i < 5; i++) {
      this.starShootSpineArr[i].visible = false;
      this.starShootSpineArr[i].stopAnimation();
      this.starShootSpineArr[i].removeEventListeners();
      this.starSpineArr[i].visible = false;
      this.starSpineArr[i].stopAnimation();
      this.starSpineArr[i].removeEventListeners();
      this.starCollectContainer.removeChild(this.starShootSpineArr[i]);
      this.starCollectContainer.removeChild(this.starSpineArr[i]);
    }

    if (flag) {
      this.respinCount++;
      this.respinCountText.text = this.respinCount + "";
      this.respinCountText.scale.set(0);
      this.playScaleAnimation(this.respinCountText, () => {
      });
      this.bigStar.playAnimation({ state: "star_hit", loop: false });
      EventHandler.dispatchEvent("PLAY_STAR_SHOOT_COMPLETE_SOUND");
      if (this.symbolPos.length > 0) {
        this.showStartSymbolPos();
      } else {
        this.isFullyComplete = true; // ← mark truly done before dispatching
        EventHandler.dispatchEvent("STAR_COLLECTION_COMPLETE");
      }
    } else {
      this.isAnimActive = false;
    }
  }

  // ─── Scale tween helper ───────────────────────────────────────
  private playScaleAnimation(element: PixSpine, onComplete?: () => void): void {
    // ── Use 0.01 minimum so GSAP never receives a zero-duration tween ──
    const duration = this.isDoubleTurbo ? 0.01 : this.isTurbo ? 0.1 : 0.2;
    AnimationProxy.animateTween(element, {
      keyframes: [
        { scaleX: 1.1, scaleY: 1.1, duration: duration, ease: "back.out" },
        { scaleX: 1, scaleY: 1, duration: duration * 0.5, ease: "back.out" },
      ],
      onComplete,
    });
  }

  public storeSymbolPos(positions: number[][], symbolsArray: PixView[][]): void {
    const sorted = this.sortPositions(positions);
    this.symbolPos = sorted;
    this._symbolsArray = symbolsArray;
    this.isAnimActive = true;
    this.spawnOrbitStars(sorted, symbolsArray);
    this.completedStarCount = 0;
    this.totalSymbolPos = positions.length;
  }

  // ─── Show batch ───────────────────────────────────────────────
  public showStartSymbolPos(): void {
    if (this.isShowingBatch) return;
    this.isShowingBatch = true;

    this.shootTimeouts.forEach((t) => clearTimeout(t));
    this.shootTimeouts = [];

    const batchSize = Math.min(this.symbolPos.length, 5 - this.starCount);
    this.totalBatchCount = this.starCount + batchSize;
    const delay = this.isDoubleTurbo ? 0 : this.isTurbo ? 25 : 50;

    for (let i = this.starCount; i < this.totalBatchCount; i++) {
      const pos = this.symbolPos.shift();
      this.inFlightPositions.push(pos);
      const slotIndex = i;
      const t = setTimeout(
        () => {
          this.playStarShootAnim(pos[0], pos[1], slotIndex);
          EventHandler.dispatchEvent("PLAY_STAR_SHOOT_SOUND", slotIndex);
        },
        delay * (i - this.starCount),
      );
      this.shootTimeouts.push(t);
    }

    // ── Guard release: fixed 100ms buffer after the last shot fires.
    //    This is independent of turbo speed so it reliably outlasts any
    //    race between the spine complete event and the guard timeout.
    //    onShootAnimComplete also force-clears isShowingBatch at terminal
    //    paths (full set / batch done) so turbo-speed completions never
    //    get stuck waiting for this guard to expire. ──────────────────────
    const lastShotDelay = delay * (batchSize - 1);
    const GUARD_BUFFER = this.isDoubleTurbo ? 0 : this.isTurbo ? 75 : 100;
    const guardRelease = setTimeout(() => {
      this.isShowingBatch = false;
    }, lastShotDelay + GUARD_BUFFER);
    this.shootTimeouts.push(guardRelease);
  }

  // ─── Play shoot anim ──────────────────────────────────────────
  private playStarShootAnim(reel: number, row: number, slotIndex: number): void {
    const spine = this.starShootSpineArr[slotIndex];
    const animAngle = getShootAnimAngle();
    const flyState = getFlyState(reel, row);

    // Apply transform before adding to stage so first render is correct
    spine.scale.x = animAngle[reel][row][slotIndex].scaleX;
    spine.scale.y = animAngle[reel][row][slotIndex].scaleY;
    spine.angle = animAngle[reel][row][slotIndex].angle;

    // Reset to frame 0 of the correct animation before making visible —
    // this is what prevents the stale-frame flash on the shoot spine.
    // applyTurboTimeScale is called inside resetShootSpine.
    this.resetShootSpine(spine, flyState);

    // Insert below bigStar to respect layering
    this.addChildBelowBigStar(spine);

    this.tipBone = spine.spineAnim.skeleton.findBone("path3");
    if (!this.tipBone) {
      console.warn(`StarCollectionAnimComp: bone "path3" not found in shoot spine.`);
    } else {
      this.startBoneTracking(spine, reel, row, slotIndex);
    }

    spine.addEventListener(
      "complete",
      this.onShootAnimComplete.bind(this, spine, reel, row, slotIndex, this.animGeneration),
    );
  }

  // ─── Shoot complete ───────────────────────────────────────────
  private onShootAnimComplete(
    spine: PixSpine,
    arrivedReel: number,
    arrivedRow: number,
    slot: number,
    generation: number,
  ): void {
    // ── Stale callback: this shoot spine was killed by a resize or reset
    //    before it landed. Bail out — do not touch state or dispatch events. ──
    if (generation !== this.animGeneration) return;

    this.stopBoneTracking(slot);

    const idx = this.inFlightPositions.findIndex((p) => p[0] === arrivedReel && p[1] === arrivedRow);
    if (idx !== -1) this.inFlightPositions.splice(idx, 1);

    const arrived = this.activeOrbitSprites.find((e) => e.reel === arrivedReel && e.row === arrivedRow);
    if (arrived) arrived.sprite.visible = false;

    spine.visible = false;
    spine.stopAnimation();
    spine.removeEventListeners();
    this.starCollectContainer.removeChild(spine);

    // ── starAnim: always hidden first, reset to frame 0, then inserted
    //    below bigStar so bigStar always renders on top ──────────────────
    const starAnim = this.starSpineArr[this.starCount];

    // Remove from display list if it somehow lingered from a previous cycle
    if (this.starCollectContainer.children.includes(starAnim)) {
      this.starCollectContainer.removeChild(starAnim);
    }

    // Insert below bigStar
    this.addChildBelowBigStar(starAnim);

    // Increment before addEventListener so the closure captures the right index
    this.starCount++;
    this.completedStarCount++;

    // Prepare, apply turbo timeScale, and show without any stale-frame flash
    this.prepareAndShowStarAnim(starAnim);

    starAnim.addEventListener("complete", () => {
      starAnim.removeEventListeners();
    });


    if (this.starCount >= 5) {
      const delay = this.isDoubleTurbo ? 30 : this.isTurbo ? 300 : 500;
      this.isShowingBatch = false;
      this.clearTimeOut = setTimeout(() => {
        this.resetStarAnim(true);
      }, delay);
    } else if (this.completedStarCount === this.totalSymbolPos) {
      this.isShowingBatch = false;
      this.isAnimActive = false;
      this.isFullyComplete = true; // ← mark truly done
      EventHandler.dispatchEvent("STAR_COLLECTION_COMPLETE");
    }
  }
}
