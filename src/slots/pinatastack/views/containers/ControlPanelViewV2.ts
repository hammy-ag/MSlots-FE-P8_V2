import { ControlPanelView } from "@brand/views/containers/ControlPanelView";
import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { UIUtil } from "@core/utils/UIUtilService";

export class ControlPanelViewV2 extends ControlPanelView {
  constructor(config: any) {
    super(config);
    this.addChild(this.spinBtn);
  }
  protected showStopSpinButton(): void {
    if (this.spinBtn && typeof this.spinBtn.enable === "function") {
    }
    this.autoSpinBtn.visible = !appModel.getIsAutoSession();
    this.autoSpinBtn.enabled = false;
  }
  protected updateUIForAutoStart() {
    super.updateUIForAutoStart();
    this.spinBtn.showAutoSpinBtn(true);
  }
  protected onAutoplayEnded(): void {
    super.onAutoplayEnded();
    this.spinBtn.showAutoSpinBtn(false);
  }
  protected updateUIAutoCount() {
    super.updateUIAutoCount();
    this.spinBtn.showAutoSpinBtn(true);
  }
  protected onFreeSpinsEnded(): void {
    this.showSpinButton();
    this.bgRect.interactive = false;
    this.autoSpinBtn.visible = true;
    this.autoCounterBG.visible = false;
    this.autoCounterText.visible = appModel.getIsAutoSession() || appModel.getIsFreeSpinsSession();
    this.autoCounterText.text = "";
    this.spinBtn.showAutoSpinBtn(false);
    this.adjustAutoCounterText();
    if (appModel.getPromoFSData) {
      const fsWin = appModel.fsInfo.totalWin;
      this.promoFSSpinWinComp.updateWin(fsWin, true);
    }
  }
  showPromofsWinAnim() {
    if (appModel.getPromoFSData) {
      if (!appModel.getIsFeatureTriggered() && !appModel.getIsFreeSpinsSession() && appModel.getTotalCascadeWin()> 0) {
        if (!appModel.isTumbleRemaining()) {
          this.promoFSCountComp.playGiftBoxAnim();
          this.promoFSSpinWinComp.updateWin(appModel.getTotalCascadeWin(), true);
        }
      }
    }
  }
  protected updateUIForFreeSpinsStart(): void {
    this.bgRect.interactive = true;
    this.autoCounterBG.visible = true;
    this.autoCounterText.visible = true;
    this.autoSpinBtn.visible = true;
    this.autoSpinBtn.enabled = true;
    this.autoCounterText.text = appModel.getCurrentFreeSpin() + "/" + appModel.getTotalFreespins();
    this.autoStopBtn.visible = appModel.getIsAutoSession() && appModel.getIsFreeSpinsSession();
    appModel.isPromoFSSpinSession = false;
    this.betBtnComp.setEnable(false);
    this.spinBtn.showAutoSpinBtn(true);
    this.adjustAutoCounterText();
    this.updatePromoFSView();
  }
  protected updateBalanceForBBSpin(): void {
    this.spinBtn.setButtonState();
    const newBalance = appModel.getBetDeductedBalance();
    this.updateBalance(newBalance);
  }
  protected adjustAutoCounterText() {
    this.autoCounterText.scale.set(1);
    if (this.autoCounterText.width > this.spinGuideRect.width * 0.8) {
      this.autoCounterText.width = this.spinGuideRect.width * 0.75;
      this.autoCounterText.scale.set(this.autoCounterText.scale.x);
    }
  }
  public alignForDesktop() {
    super.alignForDesktop();
    this.setPercentageScale(this.spinBtn, 0.12, 0.22, 1);
    this.spinBtn.x =
      this.spinGuideRect.width * this.spinBtn.scale.x * 0.5 +
      UIUtil.getGameWidth() -
      this.spinGuideRect.width * this.spinBtn.scale.x -
      UIUtil.getPercentageWidth(0.018);
    this.spinBtn.y =
      this.spinGuideRect.height * this.spinBtn.scale.y * 0.5 +
      (UIUtil.getGameHeight() - this.spinGuideRect.height * this.spinBtn.scale.y) / 2;
    UIUtil.setPercentageScale(this.autoCounterBG, 0.12, 0.22, 1);
    this.autoCounterBG.x = this.spinBtn.x;
    this.autoCounterBG.y = this.spinBtn.y;

    UIUtil.setPercentageScale(this.autoSpinBtn, 0.05, 0.09, 1);
    this.autoSpinBtn.x = this.spinBtn.x - UIUtil.getPercentageWidth(0.002);
    this.autoSpinBtn.y =
      this.spinBtn.y +
      this.spinGuideRect.height * this.spinBtn.scale.y * 0.5 +
      this.autoSpinBtn.height * this.autoSpinBtn.scale.y * 0.5 +
      UIUtil.getPercentageHeight(0.04);
    UIUtil.setSameProps(this.autoStopBtn, this.autoSpinBtn);
    UIUtil.setPercentageScale(this.turboBtn, 0.05, 0.09, 1);
    this.turboBtn.x = this.spinBtn.x - UIUtil.getPercentageWidth(0.002);
    this.turboBtn.y =
      this.spinBtn.y -
      (this.spinGuideRect.height * this.spinBtn.scale.y * 0.5 + this.turboBtn.height * this.turboBtn.scale.y * 0.5) -
      UIUtil.getPercentageHeight(0.04);
    UIUtil.setSameProps(this.turboSelectedBtn, this.turboBtn);
    UIUtil.setSameProps(this.doubleTurboSelectedBtn, this.turboBtn);
    this.promoSpinBtnPosOnResize();
  }

  public alignForMobileLandscape() {
    super.alignForMobileLandscape();
    this.setPercentageScale(this.spinBtn, 0.12, 0.26, 1);
    this.spinBtn.x =
      this.spinGuideRect.width * this.spinBtn.scale.x * 0.5 +
      UIUtil.getGameWidth() -
      this.spinGuideRect.width * this.spinBtn.scale.x -
      UIUtil.getPercentageWidth(0.018);
    this.spinBtn.y =
      this.spinGuideRect.height * this.spinBtn.scale.y * 0.5 +
      (UIUtil.getGameHeight() - this.spinGuideRect.height * this.spinBtn.scale.y) / 2;
    UIUtil.setPercentageScale(this.autoCounterBG, 0.12, 0.22, 1);
    this.autoCounterBG.x = this.spinBtn.x;
    this.autoCounterBG.y = this.spinBtn.y;

    UIUtil.setPercentageScale(this.autoSpinBtn, 0.06, 0.13, 1);
    this.autoSpinBtn.x = this.spinBtn.x - UIUtil.getPercentageWidth(0.002);
    this.autoSpinBtn.y =
      this.spinBtn.y +
      this.spinGuideRect.height * this.spinBtn.scale.y * 0.5 +
      this.autoSpinBtn.height * this.autoSpinBtn.scale.y * 0.5 +
      UIUtil.getPercentageHeight(0.06);
    UIUtil.setSameProps(this.autoStopBtn, this.autoSpinBtn);
    UIUtil.setPercentageScale(this.turboBtn, 0.06, 0.13, 1);
    this.turboBtn.x = this.spinBtn.x - UIUtil.getPercentageWidth(0.002);
    this.turboBtn.y =
      this.spinBtn.y -
      (this.spinGuideRect.height * this.spinBtn.scale.y * 0.5 +
        this.autoSpinBtn.height * this.autoSpinBtn.scale.y * 0.5) -
      UIUtil.getPercentageHeight(0.06);
    UIUtil.setSameProps(this.turboSelectedBtn, this.turboBtn);
    UIUtil.setSameProps(this.doubleTurboSelectedBtn, this.turboBtn);
    this.promoSpinBtnPosOnResize();
  }

  public alignForMobilePortrait() {
    super.alignForMobilePortrait();
    this.setPercentageScale(this.spinBtn, 0.29, 0.14, 1.5);
    this.spinBtn.x = UIUtil.getGameWidth() / 2;
    this.spinBtn.y = UIUtil.getGameHeight() * 0.8;
    UIUtil.setPercentageScale(this.autoCounterBG, 0.29, 0.14, 1.5);
    this.autoCounterBG.x = this.spinBtn.x;
    this.autoCounterBG.y = this.spinBtn.y;

    UIUtil.setPercentageScale(this.turboBtn, 0.13, 0.06, 1.5);
    this.turboBtn.x = UIUtil.getGameWidth() * 0.03 + this.turboBtn.width * 0.5;
    if (appModel.getIsBuyBonusAvailable()) {
      this.turboBtn.y = this.spinBtn.y + this.turboBtn.height * 0.5 + UIUtil.getPercentageHeight(0.01);
    } else {
      this.turboBtn.y = this.spinBtn.y;
    }
    UIUtil.setSameProps(this.turboSelectedBtn, this.turboBtn);
    UIUtil.setSameProps(this.doubleTurboSelectedBtn, this.turboBtn);

    UIUtil.setPercentageScale(this.autoSpinBtn, 0.13, 0.06, 1.5);
    this.autoSpinBtn.x = UIUtil.getGameWidth() - this.autoSpinBtn.width * 0.5 - UIUtil.getPercentageWidth(0.03);
    this.autoSpinBtn.y = this.spinBtn.y;
    UIUtil.setSameProps(this.autoStopBtn, this.autoSpinBtn);

    UIUtil.setPercentageScale(this.buybonusBtn, 0.13, 0.06, 1.5);
    this.buybonusBtn.x = this.turboBtn.x;
    this.buybonusBtn.y = this.spinBtn.y - this.buybonusBtn.height * 0.5 - UIUtil.getPercentageHeight(0.01);
    this.promoSpinBtnPosOnResize();
  }

  setPercentageScale(element, widthPerc, heightPerc, maxScale = 2) {
    element.scale.set(1);
    let sc = 1;
    const wsc = (UIUtil.getGameWidth() * widthPerc) / element.getWidth();
    const hsc = (UIUtil.getGameHeight() * heightPerc) / element.getHeight();
    sc = Math.min(wsc, hsc);
    sc = Math.min(sc, maxScale);
    element.scale.set(sc);
  }
  promoSpinBtnPosOnResize() {
    if (appModel.getPromoFSData) {
      this.promoFSSpinBtn.scale.set(this.spinBtn.scale.x * 0.17, this.spinBtn.scale.y * 0.17);
      this.promoFSSpinBtn.x = this.spinBtn.x;
      this.promoFSSpinBtn.y = this.spinBtn.y + this.promoFSSpinBtn.height * 0.0515;
    }
  }
}
