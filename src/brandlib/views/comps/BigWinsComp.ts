import { CONSTANTS } from "@core/utils/CONSTANTS";
import { ResponsesiveView } from "@core/pixiwrapper/ResponsesiveView";
import { WinTicker } from "@core/views/comps/WinTicker";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { appModel } from "@core/models/services/AppModelService";
import { StateManager } from "@core/states/StateManagerService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { UIUtil } from "@core/utils/UIUtilService";

const STATES: string[] = [CONSTANTS.BIG_WIN, CONSTANTS.MEGA_WIN, CONSTANTS.GIGANTIC_WIN, CONSTANTS.UNBELIEVABLE_WIN];
export class BigWinsComp extends ResponsesiveView {
  protected enableSkipVal: boolean;
  protected winTicker: WinTicker;
  protected bigWinAnim: PixSpine;
  protected winTimerId: any;
  protected currentLevel: number;
  protected targetLevel: number;
  protected totalDuration: number;
  protected currentState: string;
  protected timeoutId: any;
  protected intervalDelay: number;
  protected skipRect: PixGraphics;
  protected winState: boolean = false;
  protected isSkipping: boolean = false;
  protected bigWinAnimsArray: any[] = [];
  protected isShowFinalValue: boolean = true;

  constructor(config) {
    super(config);
    this.winTicker = this.elementsList["winTicker"];
    this.winTicker.reset();
    this.winTicker.on("COUNTUP_COMPLETED", this.onCountUpCompleted.bind(this));
    this.addBigWinAnimToArray();
    this.skipRect = this.elementsList["skipRect"];
    UIUtil.addInteraction(this.skipRect, this.onSkipClicked.bind(this));
    UIUtil.setClickable(this.skipRect, true);
    this.skipRect.visible = false;
    this.visible = false;

    EventHandler.addEventListener(SlotEvents.PLAY_BIG_WIN, this.showSpinWin.bind(this));
    EventHandler.addEventListener(SlotEvents.CLEAR_WINS, this.clearSpinWin.bind(this));
    EventHandler.addEventListener(SlotEvents.ON_SPACE_BUTTON_PRESS, this.skipBigWin.bind(this));
  }
  skipBigWin() {
    if(this.enableSkipVal){
      console.log("SKIPPP BIG WIn")
      this.onSkipClicked();
    }
  }
  protected enableSkip(){}
  protected addBigWinAnimToArray() {
    if (this.configData.data.bigWinElements) {
      this.configData.data.bigWinElements.forEach((elementName: string, index: number) => {
        const anim = this.elementsList[elementName] as PixSpine;
        if (anim) {
          anim.stopAnimation();
          anim.visible = false;
          // attaching complete event for first elem only so that complete funtion not trigger for all array element
          if (index === 0) anim.addEventListener("complete", this.onAnimComplete.bind(this));
          this.bigWinAnimsArray.push(anim);
        }
      });
    }
  }

  protected onSkipClicked() {
    if (this.winState) {
      clearTimeout(this.timeoutId);
      clearTimeout(this.winTimerId);
      this.currentLevel = this.targetLevel - 1;
      this.currentState = STATES[this.currentLevel];
      this.isSkipping = true;
      this.playNextWinAnimation();
      this.playEndAnimation();
      this.bigWinAnimsArray.forEach((anim) => {
        anim.stopAnimation();
      });
      this.winTicker.skipToFinalValue();
      EventHandler.dispatchEvent(SlotEvents.SKIP_REELTICKER_WIN);
      const duration = 2000;
      this.winTimerId = setTimeout(() => this.notifyWinDone(), duration);
    }
  }

  public async showSpinWin() {
    const winType = appModel.getWinType();
    if (winType === CONSTANTS.BELOW_TOTALBET_WIN || winType === CONSTANTS.STANDARD_WIN) {
      const duration = 1500;
      clearTimeout(this.winTimerId);
      this.winTicker.showSpinValue(appModel.getSpinWin());
      EventHandler.dispatchEvent(SlotEvents.SHOW_REELTICKER_WIN, {
        value: appModel.getSpinWin(),
        duration: 0,
      });
      this.winTimerId = setTimeout(() => this.notifyWinDone(), duration);
    } else {
      this.winState = true;
      this.skipRect.visible = true;
      this.currentLevel = 0;
      this.currentState = CONSTANTS.BIG_WIN;
      switch (winType) {
        case CONSTANTS.BIG_WIN:
          this.targetLevel = 1;
          this.totalDuration = 4000;
          break;
        case CONSTANTS.MEGA_WIN:
          this.targetLevel = 2;
          this.totalDuration = 6000;
          break;
        case CONSTANTS.GIGANTIC_WIN:
          this.targetLevel = 3;
          this.totalDuration = 8000;
          break;
        case CONSTANTS.UNBELIEVABLE_WIN:
          this.targetLevel = 4;
          this.totalDuration = 10000;
          break;
        default:
          break;
      }
      if (this.targetLevel > this.currentLevel) {
        this.bigWinAnimsArray.forEach((anim) => {
          anim.visible = true;
        });

        this.winTicker.countUpValue(appModel.getSpinWin(), this.totalDuration);
        this.playNextWinAnimation();
        this.intervalDelay = (this.totalDuration - 2000) / this.targetLevel;
        EventHandler.dispatchEvent(SlotEvents.SHOW_REELTICKER_WIN, {
          value: appModel.getSpinWin(),
          duration: this.totalDuration,
        });
        if (this.currentLevel < this.targetLevel - 1) {
          this.timeoutId = setTimeout(this.playEndAnimation.bind(this), this.intervalDelay);
        }
      }
    }
    this.visible = true;
  }

  protected notifyWinDone(): void {
    this.winState = false;
    this.enableSkipVal = false;
    this.skipRect.visible = false;
    clearTimeout(this.timeoutId);
    clearTimeout(this.winTimerId);
    StateManager.doNextStep();
  }
  public clearSpinWin(): void {
    clearTimeout(this.winTimerId);
    this.winTicker.reset();
    clearTimeout(this.timeoutId);
    this.bigWinAnimsArray.forEach((anim) => {
      anim.stopAnimation();
      anim.visible = false;
    });
    this.visible = false;
  }
  public showLineWin(): void { }

  protected playNextWinAnimation(): void {
    const currentAnim = this.configData.data.animations[this.currentState];
    this.bigWinAnimsArray.forEach((anim) => {
      anim?.playAnimation({
        state: currentAnim.start,
        loop: false,
        nextState: currentAnim.idle,
        nextLoop: true,
        defaultMix: 0,
      });
    });
  }
  protected onAnimComplete(data: any): void {
    if (this.isSkipping) {
      return;
    }
    if (data.animation.name === this.configData.data.animations[this.currentState]?.end) {
      this.checkForNextAnim();
    }
  }

  protected onCountUpCompleted(): void {
    clearTimeout(this.timeoutId);
    EventHandler.dispatchEvent("PLAY_ROLL_UP_TERM_SOUND");

    this.timeoutId = setTimeout(this.notifyWinDone.bind(this), 1000);
  }
  protected playEndAnimation(): void {
    if (this.configData.data.animations[this.currentState]?.end) {
      this.bigWinAnimsArray.forEach((anim) => {
        anim?.playAnimation({ state: this.configData.data.animations[this.currentState].end, loop: false });
      });
    } else {
      this.checkForNextAnim();
    }
  }
  protected checkForNextAnim() {
    this.currentLevel++;
    if (this.currentLevel >= this.targetLevel) {
      //console.log('all completed send done notification');
    } else {
      this.currentState = STATES[this.currentLevel];
      this.playNextWinAnimation();
      if (this.currentLevel < this.targetLevel - 1) {
        this.timeoutId = setTimeout(this.playEndAnimation.bind(this), this.intervalDelay);
      }
      EventHandler.dispatchEvent(STATES[this.currentLevel] + "START");
    }
  }
}
