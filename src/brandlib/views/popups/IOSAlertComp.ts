import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { GameProxy } from "@core/models/GameConfigProxy";
import { appModel } from "@core/models/services/AppModelService";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { UIUtil } from "@core/utils/UIUtilService";
import { SlotEvents } from "@core/events/SlotEvents";

export class IOSAlertComp extends ResponsesiveChildrenView {
  private popupbg: any;
  private phone: any;
  private phonebg: any;
  private topInstrText1: any;
  private topInstrText2: any;
  private phoneInstrText1: any;
  private phoneInstrText2: any;
  private hideToolbar: any;
  private highlighter: any;
  private handIcon: any;
  private phonebar: any;
  private circle: any;
  private phonebarAnim: boolean;
  private maskmc: any;
  private frame: any;
  private closeBtn: any;
  private dontShowComp: any;
  private originalPhoneScale: number;

  constructor(config: any) {
    super(config);
    this.popupbg = this.elementsList["popupbg"];
    UIUtil.setModalState(this.popupbg);
    this.phone = this.elementsList["iphone"];
    this.guideRect = this.phone.elementsList["guideRect"];
    this.phonebg = this.phone.elementsList["phonebg"];
    this.topInstrText1 = this.phone.elementsList["topInstrText1"];
    this.topInstrText2 = this.phone.elementsList["topInstrText2"];
    this.phoneInstrText1 = this.phone.elementsList["phoneInstrText1"];
    this.phoneInstrText2 = this.phone.elementsList["phoneInstrText2"];
    this.hideToolbar = this.phone.elementsList["hideToolbar"];
    this.hideToolbar.visible = false;
    this.highlighter = this.hideToolbar.elementsList["highlighter"];
    this.highlighter.visible = false;
    this.handIcon = this.phone.elementsList["handIcon"];
    this.phonebar = this.phone.elementsList["phonebar"];
    this.circle = this.phonebar.elementsList["circle"];
    this.phonebarAnim = false;
    this.circle.visible = false;
    this.maskmc = this.phone.elementsList["maskmc"];
    this.frame = this.phone.elementsList["frame"];
    this.phonebar.mask = this.maskmc;
    this.closeBtn = this.elementsList["closeBtn"];
    this.dontShowComp = this.elementsList["dontShowComp"];
    EventHandler.addEventListener("SHOW_IOS_TUTORIAL", this.showTutorial.bind(this));
    EventHandler.addEventListener(SlotEvents.SPLASH_START_CLICKED, this.closeClicked.bind(this));
    EventHandler.addEventListener(SlotEvents.IOS_ALERT_CANCEL_BTN_CLICKED, this.closeClicked.bind(this));
    this.visible = false;
    if (!DeviceProxy.config.isIOSDevice) {
      this.isDestroyed = true;
    }
    this.originalPhoneScale = this.phone.scale.x;
    this.repositionView();
    if (appModel.language === "vi") {
      this.phoneInstrText1.x = 100;
      UIUtil.updateFontSize(this.phoneInstrText1, 50);
    }
    if (appModel.language === "tr") {
      this.phoneInstrText1.x = 100;
      UIUtil.updateFontSize(this.phoneInstrText1, 45);
      UIUtil.updateFontSize(this.phoneInstrText2, 45);
    }
    if (appModel.language === "my") {
      this.phoneInstrText1.x = 100;
      UIUtil.updateFontSize(this.phoneInstrText1, 45);
      UIUtil.updateFontSize(this.topInstrText2, 55);
    }
    this.showTutorial();
  }

  showTutorial() {
    if (GameProxy.config.tutorialState) {
      if (DeviceProxy.config.isPortrait) {
        this.visible = true;
        setTimeout(this.startAnimation.bind(this), 1000);
      }
    } else {
      this.doStep8();
    }
  }

  startAnimation() {
    this.phonebarAnim = true;
    AnimationProxy.animateTween(this.phonebar, { duration: 0.5, y: 1680, onComplete: this.doStep2.bind(this) });
  }

  doStep2() {
    AnimationProxy.animateTween(this.handIcon, {
      duration: 0.25,
      delay: 1,
      x: 154,
      y: 1736,
      onComplete: this.doStep3.bind(this),
    });
  }

  doStep3() {
    this.circle.visible = true;
    this.hideToolbar.visible = true;
    this.hideToolbar.alpha = 0;
    AnimationProxy.animateTween(this.hideToolbar, {
      duration: 0.5,
      delay: 0.25,
      x: 93,
      y: 1300,
      alpha: 1,
      ease: "linear",
      onComplete: this.doStep4.bind(this),
    });
  }

  doStep4() {
    AnimationProxy.animateTween(this.handIcon, { duration: 0.5, x: 300, y: 1500, delay: 0.5 });
    setTimeout(this.doStep5.bind(this), 750);
  }

  doStep5() {
    this.highlighter.visible = true;
    this.highlighter.alpha = 0;
    AnimationProxy.animateTween(this.highlighter, { duration: 0.2, alpha: 1, onComplete: this.doStep6.bind(this) });
  }

  doStep6() {
    AnimationProxy.animateTween(this.phonebar, {
      duration: 0.4,
      delay: 0.25,
      alpha: 0,
      y: 2000,
      onComplete: this.doStep7.bind(this),
    });
    AnimationProxy.animateTween(this.hideToolbar, { duration: 0.4, delay: 0.25, alpha: 0, x: 93, y: 1436 });
  }

  doStep7() {
    AnimationProxy.animateTween(this, { duration: 0.5, alpha: 0, delay: 1.5, onComplete: this.doStep8.bind(this) });
  }

  doStep8() {
    if (!this.isDestroyed) {
      this.isDestroyed = true;
      this.destroyView();
    }
  }

  closeClicked() {
    AnimationProxy.killTweensOf(this.handIcon);
    AnimationProxy.killTweensOf(this.highlighter);
    AnimationProxy.killTweensOf(this.hideToolbar);
    AnimationProxy.killTweensOf(this);
    this.doStep8();
  }

  protected repositionView(): void {
    if (this.isDestroyed) return;
    if (!this.guideRect) return;
    super.repositionView();
    if (DeviceProxy.config.isIOSDevice && DeviceProxy.config.isPortrait) {
      this.visible = true;
    } else {
      this.visible = false;
      return;
    }

    this.popupbg.width = UIUtil.getGameWidth();
    this.popupbg.height = UIUtil.getGameHeight();

    //
    this.topInstrText1.x = (this.guideRect.width - this.topInstrText1.width) / 2;
    this.topInstrText1.y = -1;
    this.topInstrText2.x = (this.guideRect.width - this.topInstrText2.width) / 2;
    this.topInstrText2.y = 124;
    this.phonebg.x = (this.guideRect.width - this.phonebg.width) / 2;
    this.phonebg.y = 380;
    this.frame.x = this.phonebg.x;
    this.frame.y = this.phonebg.y;
    this.phoneInstrText1.x = this.phonebg.x + (this.phonebg.width - this.phoneInstrText1.width) / 2;
    this.phoneInstrText1.y = 693;
    this.phoneInstrText2.x = this.phonebg.x + (this.phonebg.width - this.phoneInstrText2.width) / 2;
    this.phoneInstrText2.y = 1031;
    this.handIcon.x = this.phonebg.x + (this.phonebg.width - this.handIcon.width) / 2;
    this.handIcon.y = 1400;
    this.phonebar.x = 89;
    if (!this.phonebarAnim) this.phonebar.y = 1820;
    this.maskmc.x = 93;
    this.maskmc.y = 1436;
    this.hideToolbar.x = 93;
    this.hideToolbar.y = 1436;

    this.setPercentageScale(this.phone, 0.9, 0.8, 1);
    this.phone.x = (this.popupbg.width - this.phone.width) / 2;
    this.phone.y = (this.popupbg.height - this.phone.height) / 2;
    this.closeBtn.scale.set(1);
    const sc = (UIUtil.getGameWidth() * 0.1) / this.closeBtn.width;
    this.closeBtn.scale.set(sc);
    this.closeBtn.x = UIUtil.getGameWidth() - this.closeBtn.width * 0.5 - UIUtil.getPercentageWidth(0.02);
    this.closeBtn.y = UIUtil.getPercentageHeight(0.04);

    this.dontShowComp.scale.set(1 / window.devicePixelRatio);
    const lb = this.dontShowComp.getLocalBounds();
    this.dontShowComp.x = UIUtil.getGameWidth() / 2 - (lb.x + lb.width / 2) * this.dontShowComp.scale.x;
    this.dontShowComp.y = UIUtil.getGameHeight() - this.dontShowComp.height;
  }

  private setPercentageScale(element, widthPerc, heightPerc, maxScale = 2) {
    let sc = 1 / window.devicePixelRatio;
    element.scale.set(sc);
    const wsc = (UIUtil.getGameWidth() * widthPerc) / element.width;
    const hsc = (UIUtil.getGameHeight() * heightPerc) / element.height;
    sc = Math.min(wsc, hsc);
    sc = Math.min(sc, maxScale);
    element.scale.set(sc / window.devicePixelRatio);
  }
}
