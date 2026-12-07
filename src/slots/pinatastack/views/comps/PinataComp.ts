import { SlotEvents } from "@core/events/SlotEvents";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { PixText } from "@core/pixiwrapper/PixText";
import { PixView } from "@core/pixiwrapper/PixView";
import { Ticker } from "pixi.js";

const spineArr = ["idle", "idle_active", "colect", "kick"];
// skin0 = no multiplier / faded idle only. skin1 = active idle, collect, kick.
const skinArr = ["0", "1"];

interface IPos {
  x: number;
  y: number;
}

const desktopPos: IPos = { x: 730, y: 1140 };
const portPos: IPos = { x: 728, y: 1307 };
const landPos: IPos = { x: 730, y: 1170 };

export class PinataComp {
  private pinataContainer: PixView;
  private pinataBgAnim: any;
  private pinataFgAnim: any;
  private isTurbo: boolean = false;
  private isDoubleTurbo: boolean = false;
  // Stays attached to the spine 'main' bone — never tweened
  private mulText: any;

  // Separate text clone that does the fly-to-panel tween
  private mulTweenText: any;

  private mulVal: any = 0;
  private count: number = 0;

  // Tracks which skin (0 = inactive/faded, 1 = active) is currently applied
  private currentSkin: number = 0;

  // Ticker / RAF handle for bone-tracking
  private _boneTrackHandle: number = -1;
  private _boneTickerFn: (() => void) | null = null;

  constructor(pinataContainer: PixView) {
    this.pinataContainer = pinataContainer;
    this.pinataBgAnim = this.pinataContainer.getChildByName("Pinata");
    this.pinataFgAnim = this.pinataContainer.getChildByName("StarPinata");
    this.mulText = this.pinataContainer.getChildByName("mulText");

    // Create the dedicated tween clone — invisible until needed
    this.mulTweenText = this.pinataContainer.getChildByName("mulTweenText");

    EventHandler.addEventListener(SlotEvents.SHOW_MAINGAME_BG, this.showBGAnim.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_FREEGAME_BG, this.showFGAnim.bind(this));
    EventHandler.addEventListener("PLAY_MUL_TO_TEXT_ANIM", this.playMulHitAnim.bind(this));
    EventHandler.addEventListener("SPIN_RESPONSE_STATE", this._resetMulState.bind(this));
    EventHandler.addEventListener("START_SPINNING", this._resetMulState.bind(this));
    EventHandler.addEventListener("PLAY_PINATA_ACTIVE_ANIM", this.spineAnimToggle.bind(this, 5));
    this.showBGAnim();
  }
  // ─── Bone tracking ───────────────────────────────────────────────────────────

  /**
   * Reads the world position of the 'main' bone from whichever spine is
   * currently visible and applies it to mulText every frame.
   */

  private _startBoneTracking(): void {
    // if (this._boneTickerFn) return;
    const fn = () => {
      const activeSpine: any = appModel.getIsFreeSpinsSession() ? this.pinataFgAnim : this.pinataBgAnim;

      if (!activeSpine) return;
      const boneName = appModel.getIsFreeSpinsSession() ? "mult_bone_6" : "mult_bone_4";
      const bone = activeSpine.spineAnim?.skeleton?.findBone(boneName);
      if (!bone) return;
      const offset = this._mulTextLocalOffset();

      // ── Same transform as StarCollectionAnimComp.startBoneTracking ──
      const x = bone.worldX * activeSpine.scale.x + offset.x;
      const y = bone.worldY * activeSpine.scale.y + offset.y;

      const cos = Math.cos(activeSpine.rotation);
      const sin = Math.sin(activeSpine.rotation);

      const rotatedX = x * cos - y * sin;
      const rotatedY = x * sin + y * cos;

      this.mulText.x = activeSpine.x + rotatedX;
      this.mulText.y = activeSpine.y + rotatedY;
    };

    this._boneTickerFn = fn;
    Ticker.shared.add(fn);
  }

  private _stopBoneTracking(): void {
    if (!this._boneTickerFn) return;
    Ticker.shared.remove(this._boneTickerFn);
    this._boneTickerFn = null;
  }
  public destroy(): void {
    this._stopBoneTracking();
  }
  /**
   * The designer-supplied local offset of mulText relative to the 'main' bone.
   * Mirrors the original deviceBasedPositions logic so the text sits in the
   * correct spot on the pinata body.
   */
  private _mulTextLocalOffset(): IPos {
    const isDevice = DeviceProxy.config.isDevice;
    const isPortrait = DeviceProxy.config.isPortrait;
    const isFreeSpin = appModel.getIsFreeSpinsSession();

    if (isDevice && isPortrait) {
      return { x: isFreeSpin ? 0 : 20, y: isFreeSpin ? 0 : 0 };
    } else if (isDevice && !isPortrait) {
      return { x: isFreeSpin ? 0 : 20, y: isFreeSpin ? 0 : 0 };
    } else {
      return { x: isFreeSpin ? 0 : 20, y: isFreeSpin ? 0 : 0 };
    }
  }
  protected showUnfinishedMultiplierText(): void {
    const unfinishedFeatureData = appModel.getUnfinishedFeatureData();
    if (unfinishedFeatureData?.winMultiplier && appModel.getIsUnfinishedGame()) {
      this.mulVal = unfinishedFeatureData.winMultiplier;
      this.mulText.text = "x" + this.mulVal;
      this.mulText.alpha = 0.5;
      // Resuming with a pending multiplier — treat as active skin
      this._setSkin(1);
    } else {
      this.mulVal = 0;
      this.mulText.text = "";
      this.mulText.alpha = 1;
      this._setSkin(0);
    }
  }

  // ─── Show / hide helpers ─────────────────────────────────────────────────────

  protected showBGAnim(): void {
    this._setSkin(0);
    this.pinataBgAnim.playAnimation({ state: "idle", loop: true });
    this.pinataBgAnim.visible = true;

    this.pinataFgAnim.stopAnimation();
    this.pinataFgAnim.visible = false;

    this._startBoneTracking();
    this.mulVal = 0;
    this.mulText.text = "";
    this.mulText.alpha = 1;
  }

  protected showFGAnim(): void {
    this.pinataFgAnim.playAnimation({ state: "idle", loop: true });
    this.pinataFgAnim.visible = true;

    this.pinataBgAnim.stopAnimation();
    this.pinataBgAnim.visible = false;

    this._startBoneTracking();
    this.showUnfinishedMultiplierText();
  }

  // ─── Skin helper ──────────────────────────────────────────────────────────────

  /**
   * Applies skin0/skin1 to whichever spine is currently visible.
   * skin0: no multiplier on screen — idle only, faded text.
   * skin1: multiplier active — idle_active / collect / kick allowed.
   */
  private _setSkin(value: number): void {
    this.currentSkin = value;
    this.pinataBgAnim.visible && this.pinataBgAnim.setSkin(skinArr[value]);
    this.pinataFgAnim.visible && this.pinataFgAnim.setSkin(skinArr[value]);
  }

  // ─── Spine animation toggle ───────────────────────────────────────────────────

  private spineAnimToggle(value: number): void {
    this.pinataBgAnim.removeEventListeners("complete", () => {});
    this.pinataFgAnim.removeEventListeners("complete", () => {});

    switch (value) {
      case 1:
        // Plain idle is only ever skin0
        this._setSkin(0);
        this.pinataBgAnim.visible && this.pinataBgAnim.playAnimation({ state: spineArr[0], loop: true });
        this.pinataFgAnim.visible && this.pinataFgAnim.playAnimation({ state: spineArr[0], loop: true });
        break;
      case 2:
        // idle_active requires skin1
        this._setSkin(1);
        this.pinataBgAnim.visible && this.pinataBgAnim.playAnimation({ state: spineArr[0], loop: true });
        this.pinataFgAnim.visible && this.pinataFgAnim.playAnimation({ state: spineArr[0], loop: true });
        break;
      case 3:
        // collect requires skin1
        this._setSkin(1);
        this.pinataBgAnim.visible && this.pinataBgAnim.playAnimation({ state: spineArr[2], loop: false });
        this.pinataFgAnim.visible && this.pinataFgAnim.playAnimation({ state: spineArr[2], loop: false });
        this.pinataBgAnim.visible && this.pinataBgAnim.addEventListener("complete", this.spineAnimToggle.bind(this, 2));
        this.pinataFgAnim.visible && this.pinataFgAnim.addEventListener("complete", this.spineAnimToggle.bind(this, 2));
        break;
      case 4:
        // kick requires skin1
        this._setSkin(1);
        this.pinataBgAnim.visible && this.pinataBgAnim.playAnimation({ state: spineArr[3], loop: false });
        this.pinataFgAnim.visible && this.pinataFgAnim.playAnimation({ state: spineArr[3], loop: false });
        const randomNo = Math.floor(Math.random() * 3);
        EventHandler.dispatchEvent("PLAY_PINATA_HITTING_SOUND", randomNo);
        break;
      case 5:
        // Plain idle is only ever skin0
        this._setSkin(1);
        this.pinataBgAnim.visible && this.pinataBgAnim.playAnimation({ state: spineArr[1], loop: false });
        this.pinataFgAnim.visible && this.pinataFgAnim.playAnimation({ state: spineArr[1], loop: false });
        if (this.mulVal <= 0) {
          this.pinataBgAnim.visible &&
            this.pinataBgAnim.addEventListener("complete", this.spineAnimToggle.bind(this, 1));
          this.pinataFgAnim.visible &&
            this.pinataFgAnim.addEventListener("complete", this.spineAnimToggle.bind(this, 1));
        } else {
          this.pinataBgAnim.visible &&
            this.pinataBgAnim.addEventListener("complete", this.spineAnimToggle.bind(this, 2));
          this.pinataFgAnim.visible &&
            this.pinataFgAnim.addEventListener("complete", this.spineAnimToggle.bind(this, 2));
        }
        break;
      default:
        break;
    }
  }

  // ─── Public animation API ─────────────────────────────────────────────────────

  public playActiveAnim(): void {
    this.spineAnimToggle(2);
  }

  /**
   * Call this once the multiplier has landed on screen. Plays skin1's idle
   * (idle_active) and holds there until either another collect/kick happens
   * or the round resolves with no win, at which point it fades back to skin0.
   */
  public playIdleActiveAnim(): void {
    this.pinataBgAnim.removeEventListeners("complete", () => {});
    this.pinataFgAnim.removeEventListeners("complete", () => {});
    this._setSkin(1);
    this.pinataBgAnim.visible && this.pinataBgAnim.playAnimation({ state: spineArr[1], loop: true });
    this.pinataFgAnim.visible && this.pinataFgAnim.playAnimation({ state: spineArr[1], loop: true });
  }

  public playMulCollectAnim(value: any): void {
    this.mulText.alpha = 1;
    this.spineAnimToggle(3);

    const val = value.text.split("x");
    this.mulVal += Number(val[1]);

    // Keep the bone-tracked label up to date
    this.mulText.text = "x" + this.mulVal;

    this.count++;
    if (this.count == 1) {
      EventHandler.dispatchEvent("PLAY_MULTIPLIER_APPEAR_SOUND");
    }
    EventHandler.dispatchEvent("PLAY_MULTIPLIER_REACH_SOUND");
  }
  public setTurboState(isTurbo: boolean, isDoubleTurbo: boolean): void {
    this.isTurbo = isTurbo;
    this.isDoubleTurbo = isDoubleTurbo;
  }
  public playMulHitAnim(): void {
    if (this.mulText.text === "" || this.mulText.alpha < 1) {
      EventHandler.dispatchEvent("SHOW_TOTAL_WIN");
      return;
    }

    const targetPos: IPos = DeviceProxy.config.isDevice
      ? DeviceProxy.config.isPortrait
        ? portPos
        : landPos
      : desktopPos;

    this.spineAnimToggle(4);
    EventHandler.dispatchEvent("SHOW_ACCUMULATED_WIN");
    EventHandler.dispatchEvent("PLAY_MULTIPLIER_DROP_SOUND");

    // ── Set up the tween clone ──────────────────────────────────────────────
    // Snapshot the current world position of the bone-tracked mulText
    const startX = this.mulText.x;
    const startY = this.mulText.y;

    this.mulTweenText.text = this.mulText.text; // accumulated value e.g. "x15"
    this.mulTweenText.scale.set(1);
    this.mulTweenText.alpha = 1;
    this.mulTweenText.x = startX;
    this.mulTweenText.y = startY;
    this.mulTweenText.visible = true;

    // Hide the bone-tracked label while the clone is flying
    this.mulText.alpha = 0; // ensure visible for the first frame of the tween

    const duration = this.isDoubleTurbo ? 0.25 : this.isTurbo ? 0.5 : 1;
    setTimeout(() => {
      EventHandler.dispatchEvent("PLAY_MULTIPLIER_DROP_REACH_SOUND");
    }, 100 * duration);
    AnimationProxy.animateTween(this.mulTweenText, {
      keyframes: [
        {
          x: targetPos.x,
          y: targetPos.y,
          duration,
          ease: "power.in",
        },
        {
          scaleX: 5,
          scaleY: 5,
          duration: duration * 0.25,
          alpha: 0,
          ease: "back.out",
        },
      ],
      onComplete: () => {
        // Hide clone and reset it
        this.mulTweenText.visible = false;
        this.mulTweenText.text = "";
        this.mulTweenText.scale.set(1);
        this.mulTweenText.alpha = 1;

        // Restore bone-tracked label (now blank after reset)
        this.mulText.alpha = 0.5;
        this.spineAnimToggle(1);
        this._resetMulState(true);

        EventHandler.dispatchEvent("SHOW_TOTAL_WIN");
      },
    });
  }

  // ─── Internal reset ───────────────────────────────────────────────────────────

  private _resetMulState(flag = false): void {
    this.count = 0;
    if (appModel.getIsFreeSpinsSession()) {
      return;
    }
    this.mulVal = 0;
    if (flag) {
      return;
    }
    this.mulText.text = "";
    this.mulText.alpha = 1;
    // No-win / full reset path — fade back to skin0 idle
    // this.spineAnimToggle(1);
    // Position snaps back to bone on next tick automatically — no manual set needed
  }

  // ─── Orientation / reposition ─────────────────────────────────────────────────

  public reposition(): void {
    // Kill any in-flight tween on the clone and clean up
    if (this.mulTweenText) {
      AnimationProxy.killTweensOf(this.mulTweenText);
      this.mulTweenText.visible = false;
      this.mulTweenText.text = "";
      this.mulTweenText.scale.set(1);
      this.mulTweenText.alpha = 1;
    }

    // Restore the bone-tracked label if it was hidden mid-tween
    if (this.mulText) {
      AnimationProxy.killTweensOf(this.mulText);
      this.mulText.visible = true;
      this.mulText.alpha = 1;
      this.mulText.scale.set(1);
      // No manual x/y needed — bone tracking will correct it next frame
    }
  }

  public getMultTextPos(): IPos {
    return { x: this.mulText.x, y: this.mulText.y };
  }
}
