import { StandardView } from "@core/pixiwrapper/StandardView";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";

enum SpinButtonEnum {
  ENABLE_SPIN,
  DISABLE_SPIN,
  STOP_SPIN,
  SPIN,
}

enum CurrentState {
  HOVER,
  PRESS,
  IDLE,
}

export class SpinButtonV2 extends StandardView {
  protected btn: any;
  protected spinButtonAnim: PixSpine;
  protected autoSpinBtn: PixSpine;

  private spinResponseRecieve: boolean;
  private enabled: boolean;
  protected spinState: SpinButtonEnum;
  private currentStat: CurrentState;

  constructor(config) {
    super(config);
    this.spinState = SpinButtonEnum.DISABLE_SPIN;
    this.currentStat = CurrentState.IDLE;
  }

  async createView() {
    await super.createView();
    this.guideRect = this.elementsList["guideRect"];
    this.spinButtonAnim = this.elementsList["spinButtonAnim"];
    this.autoSpinBtn = this.elementsList["autoSpinBtn"];
    this.currentStat = CurrentState.IDLE;
    this.createClickableArea();
    this.initListeners();
    this.updateButtonMode();
    this.spinResponseRecieve = false;
    this.showAutoSpinBtn(false);

    this.spinButtonAnim.addEventListener("complete", this.onAnimComplete.bind(this));

    // YOUR events — all preserved
    EventHandler.addEventListener("SPIN_RESPONSE_STATE", this.updateSpinResponseReciveState.bind(this));
    EventHandler.addEventListener("DISABLE_SPIN_BUTTON", this.disable.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_STOPSPIN_BUTTON, this.updateSpinResponseReciveState.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_SPIN_BUTTON, this.onShowSpinButton.bind(this));
    EventHandler.addEventListener(SlotEvents.QUICK_STOP_SPIN, this.disable.bind(this));
    EventHandler.addEventListener(SlotEvents.REELSPIN_COMPLETED, this.disable.bind(this));
    EventHandler.addEventListener("ON_REEL_STRIP_STOPPED", this.resetSpinButton.bind(this));
  }

  showAutoSpinBtn(flag: boolean) {
    if (appModel.getIsFreeSpinsSession() && !flag) {
      return;
    }
    this.autoSpinBtn.visible = flag;
    this.spinButtonAnim.visible = !flag;
  }

  updateSpinResponseReciveState() {
    if (appModel.spinResponseRecieved) {
      this.spinResponseRecieve = true;
    }
  }

  // YOUR logic — freeSpins guard preserved
  enable() {
    if (appModel.getIsFreeSpinsSession()) return;
    this.spinState = SpinButtonEnum.ENABLE_SPIN;
    this.showIdleAnimationState(true);
    this.updateButtonMode();
  }

  disable() {
    this.spinState = SpinButtonEnum.DISABLE_SPIN;
    this.showIdleAnimationState(false);
    this.updateButtonMode();
  }

  // YOUR method — needed for ON_REEL_STRIP_STOPPED
  resetSpinButton() {
    this.disable();
    this.spinResponseRecieve = false;
    this.currentStat = CurrentState.IDLE;
  }

  // YOUR method — needed for SHOW_SPIN_BUTTON
  onShowSpinButton() {
    this.spinState = SpinButtonEnum.ENABLE_SPIN;
  }

  public showIdleAnimationState(flag: boolean) {}

  updateButtonMode() {
    switch (this.spinState) {
      case SpinButtonEnum.ENABLE_SPIN:
        this.setEnabled(true);
        break;
      case SpinButtonEnum.DISABLE_SPIN:
        this.setEnabled(false);
        break;
      default:
        break;
    }
  }

  // YOUR guard — freeSpins check preserved
  setEnabled(enable: boolean) {
    if (appModel.getIsFreeSpinsSession()) {
      this.enabled = false;
      if (this.btn) {
        this.btn.interactive = false;
        this.btn.buttonMode = false;
      }
      return;
    }
    this.enabled = enable;
    if (!this.btn) return;
    this.btn.interactive = enable;
    this.btn.buttonMode = enable;
    this.btn.eventMode = enable ? "static" : "none";
    this.btn.cursor = enable ? "pointer" : "default";
  }

  // NEW animation state machine — fully adopted
  public onAnimComplete(e) {
    // if (e.animation.name === "hit") {
    //   this.currentStat = CurrentState.IDLE;
    //   // this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.disableState, loop: true });
    // }
    // if (e.animation.name === "hover") {
    //   if (this.spinState === SpinButtonEnum.ENABLE_SPIN) {
    //     this.currentStat = CurrentState.IDLE;
    //     this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.hoverState, loop: true });
    //   } else {
    //     // this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.disableState, loop: true });
    //   }
    // } else if (e.animation.name === "idle_active_end") {
    //   if (this.currentStat === CurrentState.HOVER) {
    //     this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.hoverState, loop: false });
    //   } else {
    //     // this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.press, loop: false });
    //   }
    // } else if (e.animation.name === "idle_active_start") {
    this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.defaultState, loop: true });
    // }
  }

  protected createClickableArea() {
    this.btn = this.guideRect;
  }

  initListeners() {
    if (!this.btn) return;
    if (appModel.isReplayLaunch) {
      return;
    }
    this.btn.interactive = true;
    this.btn.buttonMode = true;
    this.btn.on("pointerdown", this.onButtonDown.bind(this));
    this.btn.on("pointerover", this.onButtonOver.bind(this));
    this.btn.on("pointerup", this.onButtonClick.bind(this));
  }

  onButtonDown() {
    this.showDownState();
  }

  onButtonOver() {
    this.showOverState();
  }

  onButtonOut() {
    this.showUpState();
  }

  showUpState() {}

  showOverState() {
    this.currentStat = CurrentState.HOVER;
    if (DeviceProxy.config.isDesktop) {
      this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.hoverState, loop: false });
    }
  }

  // YOUR anim call preserved — new class had this empty
  showDownState() {
    // this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.downState, loop: false });
  }
  public setButtonState(): void {
    appModel.quickStop = false; // YOUR clean slate reset preserved
    this.spinResponseRecieve = false;
    this.currentStat = CurrentState.PRESS;
    // this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.downState, loop: false });
    this.spinState = SpinButtonEnum.SPIN;
  }

  public onButtonClick() {
    switch (this.spinState) {
      case SpinButtonEnum.ENABLE_SPIN:
        EventHandler.dispatchEvent("PLAY_SFX_SPIN_BUTTON_SOUND");
        if (this.configData?.action?.press) {
          this.configData.action.press.execute(this.configData.data, this);
        }
        appModel.quickStop = false; // YOUR clean slate reset preserved
        this.spinResponseRecieve = false;
        this.currentStat = CurrentState.PRESS;
        this.spinButtonAnim.playAnimation({ state: this.spinButtonAnim.configData.downState, loop: false });
        this.spinState = SpinButtonEnum.SPIN;
        break;

      case SpinButtonEnum.SPIN:
        appModel.quickStop = true;
        if (this.spinResponseRecieve && appModel.quickStop) {
          appModel.quickStop = false;
          EventHandler.dispatchEvent(SlotEvents.QUICK_STOP_SPIN);
          this.updateButtonMode();
          this.spinState = SpinButtonEnum.DISABLE_SPIN;
        }
        break;

      default:
        break;
    }
  }
}
