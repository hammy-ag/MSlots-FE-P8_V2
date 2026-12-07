import { CONSTANTS } from "@core/utils/CONSTANTS";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { gsap } from "gsap";
import { BigWinsComp } from "@brand/views/comps/BigWinsComp";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";

const STATES: string[] = [CONSTANTS.BIG_WIN, CONSTANTS.MEGA_WIN, CONSTANTS.GIGANTIC_WIN, CONSTANTS.UNBELIEVABLE_WIN];

const WIN_DURATIONS: Record<string, { targetLevel: number; totalDuration: number }> = {
  [CONSTANTS.BIG_WIN]: { targetLevel: 1, totalDuration: 4000 },
  [CONSTANTS.MEGA_WIN]: { targetLevel: 2, totalDuration: 6000 },
  [CONSTANTS.GIGANTIC_WIN]: { targetLevel: 3, totalDuration: 8000 },
  [CONSTANTS.UNBELIEVABLE_WIN]: { targetLevel: 4, totalDuration: 10000 },
};

const TEXT_ANIM_NAME = "bigWinAnim";

export class BigWinsCompPinata extends BigWinsComp {
  private skipTimer: any = null;
  private textAnim: any;

  constructor(config) {
    super(config);
    this.textAnim = this.elementsList[TEXT_ANIM_NAME];
    this.skipRect.visible = true;
    this.disableSkip();
  }

  protected enableSkip(): void {
    if (appModel.doubleTurboMode) return;
    this.skipRect.eventMode = "static";
    this.skipRect.cursor = "pointer";
  }

  private disableSkip(): void {
    this.skipRect.eventMode = "none";
    this.skipRect.cursor = "default";
  }

  public async showSpinWin(): Promise<void> {
    const winType = appModel.getWinType();

    if (winType === CONSTANTS.BELOW_TOTALBET_WIN || winType === CONSTANTS.STANDARD_WIN) {
      return;
    }

    const winConfig = WIN_DURATIONS[winType];
    if (!winConfig) return;
    this.isShowFinalValue = false;
    this.winState = true;
    this.currentLevel = 0;
    this.currentState = CONSTANTS.BIG_WIN;
    this.targetLevel = winConfig.targetLevel;
    this.totalDuration = winConfig.totalDuration;
    this.isSkipping = false;

    this.skipRect.visible = true;
    this.bigWinAnimsArray.forEach((anim) => (anim.visible = true));

    EventHandler.dispatchEvent("PLAY_ROLL_UP_WIN_SOUND");
    EventHandler.dispatchEvent("STOP_PLAY_BGM");
    EventHandler.dispatchEvent("PLAY_BIGWIN_SOUND", this.targetLevel - 1);
    this.intervalDelay = appModel.doubleTurboMode
      ? (this.totalDuration - 2000) / (this.targetLevel * 4)
      : appModel.turboMode
        ? (this.totalDuration - 2000) / (this.targetLevel * 2)
        : (this.totalDuration - 2000) / this.targetLevel;

    this.winTicker.countUpValue(appModel.getTotalCascadeWin(), this.intervalDelay * this.targetLevel, true);

    this.playNextWinAnimation();

    if (this.currentLevel < this.targetLevel - 1) {
      this.timeoutId = setTimeout(this.playEndAnimation.bind(this), this.intervalDelay);
    }

    this.visible = true;
    this.skipTimer = setTimeout(() => this.enableSkip(), 0);
  }

  private killTextTweens(): void {
    this.textAnim.alpha = 1;
    gsap.killTweensOf(this.textAnim);
    gsap.killTweensOf(this.textAnim.scale);
    const scale = this.getTextAnimScale()
    this.textAnim.scale.set(scale * 0.9);
    this.textAnim.rotation = 0;
  }

  private playEntryTween(): void {
    const targetScale = this.getTextAnimScale();

    this.killTextTweens();

    this.textAnim.scale.set(0);
    this.textAnim.alpha = 0;
    this.textAnim.rotation = 0;

    gsap.to(this.textAnim.scale, {
      x: targetScale,
      y: targetScale,
      duration: 0.4,
      ease: "power1.out",
      onComplete: () => this.playOscillation(targetScale),
    });

    gsap.to(this.textAnim, {
      alpha: 1,
      duration: 0.4,
      ease: "power1.out",
    });
  }

  private playOscillation(targetScale: number): void {
    const ROTATION_RADIANS = 10 * (Math.PI / 180);

    gsap.to(this.textAnim, {
      rotation: ROTATION_RADIANS,
      duration: 0.1,
      yoyo: true,
      repeat: 4,
      ease: "power1.inOut",
      onComplete: () => {
        this.textAnim.rotation = 0;
        this.playZoomSettle(targetScale);
      },
    });
  }

  private playZoomSettle(targetScale: number): void {
    gsap.to(this.textAnim.scale, {
      x: targetScale * 0.9,
      y: targetScale * 0.9,
      duration: 0.1,
      ease: "power1.out",
    });
  }

  private getTextAnimScale(): number {
    const elementConfig = this.configData.Elements?.find((el) => el.name === TEXT_ANIM_NAME);
    return elementConfig?.scale ?? 1;
  }

  protected playNextWinAnimation(): void {
    const currentAnim = this.configData.data.animations[this.currentState];
    EventHandler.dispatchEvent("PLAY_BIGWIN_INTRO_SOUND", this.currentLevel - 1);

    this.bigWinAnimsArray.forEach((anim) => {
      anim?.setSkin(currentAnim.skin);
      anim?.playAnimation({
        state: currentAnim.start,
        loop: false,
        nextState: currentAnim.idle,
        nextLoop: true,
        defaultMix: 0,
      });
    });

    this.playEntryTween();
  }

  protected onAnimComplete(data: any): void {
    if (this.isSkipping) return;
    const currentAnim = this.configData.data.animations[this.currentState];
    if (data.animation.name === currentAnim.start) {
      this.enableSkip();
      return;
    }

    if (data.animation.name === currentAnim.end) {
      this.checkForNextAnim();
    }
  }

  protected onSkipClicked(): void {
    if (this.isShowFinalValue) return;
    if (!this.winState) return;

    clearTimeout(this.timeoutId);
    clearTimeout(this.winTimerId);
    clearTimeout(this.skipTimer);
    this.disableSkip();
    this.killTextTweens();

    if (this.currentLevel < this.targetLevel - 1) {
      this.enableSkipVal = false;
      const duration = appModel.doubleTurboMode ? 50 : appModel.turboMode ? 125 : 250;
      setTimeout(() => {
        // EventHandler.dispatchEvent("PLAY_BIGWIN_INTRO_SOUND", this.currentLevel - 1);
        this.currentLevel++;
        this.currentState = this.currentLevel < STATES.length ? STATES[this.currentLevel] : STATES[STATES.length - 1];
        this.playNextWinAnimation();
        this.enableSkip();

        if (this.currentLevel < this.targetLevel - 1) {
          this.timeoutId = setTimeout(this.playEndAnimation.bind(this), this.intervalDelay);
        }
      }, duration);
    } else {
      this.isSkipping = true;
      this.winTicker.skipToFinalValue();
      EventHandler.dispatchEvent(SlotEvents.SKIP_REELTICKER_WIN);
      // EventHandler.dispatchEvent("PLAY_ROLL_UP_TERM_SOUND");
      const duration = appModel.doubleTurboMode ? 100 : appModel.turboMode ? 250 : 500;
      const valueText = this.winTicker.getValueText();
      AnimationProxy.killTweensOf(valueText);
      this.playFinalTween(() => {
        EventHandler.dispatchEvent("PLAY_BIGWIN_INTRO_SOUND", this.currentLevel - 1);
        this.winTimerId = setTimeout(() => this.notifyWinDone(), duration);
      });
    }
  }

  private playFinalTween(onComplete: () => void): void {
    if (this.isShowFinalValue) return;
    this.isShowFinalValue = true;
    EventHandler.dispatchEvent("PLAY_BIGWIN_INTRO_SOUND", this.currentLevel);
    EventHandler.dispatchEvent("STOP_BIGWIN_SOUND");
    EventHandler.dispatchEvent("PLAY_ROLL_UP_TERM_SOUND");
    EventHandler.dispatchEvent("PLAY_BIGWIN_TERM_SOUND", this.targetLevel);
    const valueText = this.winTicker.getValueText();
    AnimationProxy.animateTween(valueText, {
      scaleX: valueText.scale.x * 1.3,
      scaleY: valueText.scale.x * 1.3,
      duration: appModel.doubleTurboMode ? 0.1 : 0.25,
      ease: "power1.out",
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        valueText.scale.set(1);
        onComplete();
      },
    });
  }

  protected onCountUpCompleted(): void {
    clearTimeout(this.timeoutId);
    clearTimeout(this.skipTimer);
    const duration = appModel.doubleTurboMode ? 100 : appModel.turboMode ? 250 : 500;
    this.playFinalTween(() => {
      const valueText = this.winTicker.getValueText();
      AnimationProxy.killTweensOf(valueText);

      this.timeoutId = setTimeout(this.notifyWinDone.bind(this), duration);
    });
  }

  protected notifyWinDone(): void {
    this.winState = false;
    this.enableSkipVal = false;
    this.isSkipping = false;
    this.disableSkip();
    this.skipRect.visible = false;
    clearTimeout(this.timeoutId);
    clearTimeout(this.winTimerId);
    clearTimeout(this.skipTimer);
    this.killTextTweens();
    this.clearSpinWin();
    if (appModel.getIsFreeSpinsSession()) {
      EventHandler.dispatchEvent("STOP_MAINGAME_BG_MUSIC");
      EventHandler.dispatchEvent("START_FREEGAME_BG_MUSIC");
    } else {
      EventHandler.dispatchEvent("STOP_FREESPIN_BG_MUSIC");
      EventHandler.dispatchEvent("START_MAINGAME_BG_MUSIC");
    }
    EventHandler.dispatchEvent("SHOW_WIN_AFTER_BIG_WIN");
  }

  protected resizeView() {
    super.resizeView();
  }
}
