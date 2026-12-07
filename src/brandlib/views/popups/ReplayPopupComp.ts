import { ResponsesiveChildrenView } from '@core/pixiwrapper/ResponsesiveChildrenView';
import { PixText } from '@core/pixiwrapper/PixText';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { UIUtil } from '@core/utils/UIUtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { Util } from '@core/utils/UtilService';
import { PixGraphics } from '@core/pixiwrapper/PixGraphics';
import { appModel } from '@core/models/services/AppModelService';
import { StateManager } from '@core/states/StateManagerService';
import { STATES } from '@core/states/StateConstants';
import { isMobile } from 'pixi.js';
import { GameProxy } from '@core/models/GameConfigProxy';
import { WrapperProxy } from '@brand/models/WrapperServiceProxy';
import gsap from 'gsap';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';

export class ReplayPopupComp extends ResponsesiveChildrenView {
  private modalRect: PixGraphics;
  watchAgainBtn: any;
  watchAgainTxt: any;
  replayPopupCont: any;
  copyLinkBtn: any;
  linkCopiedBtn: any;
  copyLinkTxt: PixText;
  linkCopiedTxt: PixText;
  linkCopiedTimeoutId: number;
  replayTextCont: any;
  replayText: any;
  replayGuideRect: any;
  constructor(config: any) {
    super(config);
    this.modalRect = this.elementsList["guideRect"];
    this.modalRect.interactive = true;
    this.replayPopupCont = this.elementsList["replayPopupCont"];
    this.watchAgainBtn = this.replayPopupCont.elementsList["watchAgainBtn"];
    this.watchAgainTxt = this.replayPopupCont.elementsList["watchAgainTxt"];
    UIUtil.updatePadding(this.watchAgainTxt, 50);
    UIUtil.updateTrim(this.watchAgainTxt);
    this.watchAgainBtn.interactive = true;
    UIUtil.setClickable(this.watchAgainBtn, true);
    this.watchAgainBtn.on("pointerdown", () => {
      EventHandler.dispatchEvent('SPIN_CLICKED');
      const delay = appModel.doubleTurboMode ? (appModel.getTotalCascadeWin() > 0 ? 200 : 10) : 250;
      setTimeout(() => StateManager.goToState("SPIN_START_STATE"), delay);
      this.hideReplayPopup();
      this.linkCopiedBtn.alpha = 0;
      this.linkCopiedTxt.alpha = 0;
    });

    this.copyLinkBtn = this.replayPopupCont.elementsList["copyLinkBtn"];
    this.copyLinkTxt = this.replayPopupCont.elementsList["copyLinkTxt"];
    UIUtil.updatePadding(this.copyLinkTxt, 50);
    UIUtil.updateTrim(this.copyLinkTxt);
    this.linkCopiedBtn = this.replayPopupCont.elementsList["linkCopiedBtn"];
    this.linkCopiedTxt = this.replayPopupCont.elementsList["linkCopiedTxt"];
    UIUtil.updatePadding(this.linkCopiedTxt, 50);
    UIUtil.updateTrim(this.linkCopiedTxt);
    if (appModel.language == "tr") {
      if (DeviceProxy.config.isDevice) {
        UIUtil.updateFontSize(this.copyLinkTxt, 21);
      } else {
        UIUtil.updateFontSize(this.copyLinkTxt, 18);
        UIUtil.updateFontSize(this.linkCopiedTxt, 15);
      }
    }
    const BUBBLE_WIDTH = 180;
    const BUBBLE_HEIGHT = DeviceProxy.config.isPortrait ? 50 : 50;
    const ARROW_HEIGHT = DeviceProxy.config.isPortrait ? 10 : DeviceProxy.config.isLandscape ? 10 : 12;
    const ARROW_WIDTH = 25;
    const RECT_RADIUS = 5;
    const BUBBLE_COLOR = 0x4caf50;
    const SPACING = 8;

    const graphics = this.linkCopiedBtn;
    graphics.clear();
    graphics.beginFill(BUBBLE_COLOR);

    graphics.drawRoundedRect(0, 0, BUBBLE_WIDTH, BUBBLE_HEIGHT, RECT_RADIUS);

    const centerX = BUBBLE_WIDTH / 2;
    const rectBottomY = BUBBLE_HEIGHT;

    const arrowPoints = [
      centerX - (ARROW_WIDTH / 2), rectBottomY - 1,
      centerX, rectBottomY + ARROW_HEIGHT,
      centerX + (ARROW_WIDTH / 2), rectBottomY - 1,
    ];

    graphics.drawPolygon(arrowPoints);
    graphics.endFill();

    const totalBubbleHeight = BUBBLE_HEIGHT + ARROW_HEIGHT;
    if (this.linkCopiedBtn) {
      this.linkCopiedBtn.y = this.copyLinkBtn.y - totalBubbleHeight - SPACING;
      this.linkCopiedTxt.y = this.linkCopiedBtn.y + (BUBBLE_HEIGHT / 2);
    }


    this.copyLinkBtn.interactive = true;
    UIUtil.setClickable(this.copyLinkBtn, true);
    const copyEvent = !isMobile.apple.device ? 'pointerdown' : 'touchend';
    this.copyLinkBtn.on(copyEvent, () => {
      UIUtil.setClickable(this.copyLinkBtn, false);
      const urlLink = "replay.html";
      const url = `${GameProxy.config.gameInfoBaseURL}${GameProxy.config.gameId}/${urlLink}?roundId=${WrapperProxy.getPlayerData().roundId}&SK=${WrapperProxy.getPlayerData().SK}&language=${appModel.language}`
      this.copyToClipboardAndShowToast(url);
      gsap.to(this.linkCopiedBtn, { alpha: 1, duration: 0.5 });
      gsap.to(this.linkCopiedTxt, { alpha: 1, duration: 0.5 });
      clearTimeout(this.linkCopiedTimeoutId);
      this.linkCopiedTimeoutId = setTimeout(() => {
        gsap.to(this.linkCopiedBtn, { alpha: 0, duration: 0.5 });
        gsap.to(this.linkCopiedTxt, { alpha: 0, duration: 0.5 });
        UIUtil.setClickable(this.copyLinkBtn, true);
      }, 1000)
    });


    EventHandler.addEventListener("SHOW_REPLAY_POPUP", this.showReplayPopup.bind(this));
    EventHandler.addEventListener("HIDE_REPLAY_POPUP", this.hideReplayPopup.bind(this));


    let config5 = {
      name: "replayTextCont", type: "Container",
      Elements: [
        { name: "guideRect", type: "Graphics", width: 250, height: 60, color: 0x000000, alpha: 0.5 },
        { name: "replayText", type: "Text", content: "replayTxt", style: "commonBoldFontStyle", fontSize: 45, mFontSize: 48, color: 0XFFFFFF, anchor: { x: 0.5, y: 0.5 }, x: 125, y: 30, padding: 50, trim: true },
      ]
    }
    this.replayTextCont = UIUtil.getElement(config5);
    this.addChild(this.replayTextCont);
    this.replayText = this.replayTextCont.elementsList["replayText"];
    this.replayGuideRect = this.replayTextCont.elementsList["guideRect"];

    gsap.to(this.replayText, {
      alpha: 0.2,
      duration: 1.2,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut"
    });
    this.resizeView();
    this.hideReplayPopup();
  }

  async copyToClipboardAndShowToast(url: string): Promise<void> {
    await navigator.clipboard.writeText(url);
  }

  hideReplayPopup() {
    this.replayPopupCont.visible = false;
    this.guideRect.visible = false;
    if (!appModel.isReplayLaunch) {
      this.visible = false
    } else {
      this.visible = true
    }
  }

  showReplayPopup() {
    this.replayPopupCont.visible = true;
    this.guideRect.visible = true;
    this.resizeView();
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

  protected resizeView(): void {
    super.resizeView();
    if (this.replayTextCont) {
      if (DeviceProxy.config.isDevice) {
        this.replayTextCont.scale.set(1);
        if (DeviceProxy.config.isPortrait) {
          this.replayPopupCont.y = 450;
          this.setPercentageScale(this.replayTextCont, 1, 1, 1.5);
          this.replayText.scale.set(1);
          if (this.replayText.width > this.replayGuideRect.width * 0.95) {
            this.replayText.scale.set(this.replayGuideRect.width * 0.95 / this.replayText.width);
          }
          if (this.replayText.height > this.replayGuideRect.height * 0.95) {
            this.replayText.scale.set(this.replayGuideRect.height * 0.95 / this.replayText.height);
          }
          this.watchAgainBtn.x = 165;
          this.watchAgainBtn.y = 19;
          this.watchAgainTxt.x = 287;
          this.watchAgainTxt.y = 53;
          this.linkCopiedBtn.x = 199;
          this.linkCopiedBtn.y = 98;
          this.linkCopiedTxt.x = 293;
          this.linkCopiedTxt.y = 126;
          this.copyLinkBtn.x = -2;
          this.copyLinkBtn.y = 166;
          this.copyLinkTxt.x = 284;
          this.copyLinkTxt.y = 201;
          this.replayPopupCont.scale.set(1);
          this.setPercentageScale(this.replayPopupCont, 1.3, 1.3, 2);
          this.replayPopupCont.x = this.modalRect.width / 2 - this.replayPopupCont.width / 2 - 6;
          this.replayPopupCont.y = UIUtil.getGameHeight() / 2 - this.replayPopupCont.height / 2 - 4;

        } else {
          if (appModel.language == "tr") {
            UIUtil.updateFontSize(this.copyLinkTxt, 20);
          }
          this.replayPopupCont.y = 175;
          this.setPercentageScale(this.replayTextCont, 0.8, 0.8, 1.5);
          this.replayText.scale.set(1);
          if (this.replayText.width > this.replayGuideRect.width * 0.95) {
            this.replayText.scale.set(this.replayGuideRect.width * 0.95 / this.replayText.width);
          }
          if (this.replayText.height > this.replayGuideRect.height * 0.95) {
            this.replayText.scale.set(this.replayGuideRect.height * 0.95 / this.replayText.height);
          }
          this.watchAgainBtn.x = 18;
          this.watchAgainBtn.y = 15;
          this.watchAgainTxt.x = 143;
          this.watchAgainTxt.y = 50;
          this.linkCopiedBtn.x = 355;
          this.linkCopiedBtn.y = -48;
          this.linkCopiedTxt.x = 445;
          this.linkCopiedTxt.y = -24;
          this.copyLinkBtn.x = 155;
          this.copyLinkBtn.y = 15;
          this.copyLinkTxt.x = 445;
          this.copyLinkTxt.y = 50;
          this.setPercentageScale(this.replayPopupCont, 1.5, 1.5, 2);
          const dprCorrection = window.devicePixelRatio / DeviceProxy.config.appResolution;
          const contHeight = this.replayPopupCont.height * dprCorrection;
          this.replayPopupCont.x = this.modalRect.width / 2 - this.replayPopupCont.width / 2 - 5;
          this.replayPopupCont.y = UIUtil.getGameHeight() / 2 - contHeight * 0.15 + 5;
        }
      } else {
        this.replayTextCont.scale.set(1);
        if (this.replayTextCont.width > UIUtil.getGameWidth() * 0.2) {
          this.setPercentageScale(this.replayTextCont, 0.2, 0.2, 2);

        }
        this.replayText.scale.set(1);
        if (this.replayText.width > this.replayGuideRect.width * 0.95) {
          this.replayText.scale.set(this.replayGuideRect.width * 0.95 / this.replayText.width);
        }
        if (this.replayText.height > this.replayGuideRect.height * 0.85) {
          this.replayText.scale.set(this.replayGuideRect.height * 0.85 / this.replayText.height);
        }
        this.linkCopiedBtn.x = 335;
        this.linkCopiedBtn.y = -68;
        this.linkCopiedTxt.x = 425;
        this.linkCopiedTxt.y = -43;
        this.copyLinkBtn.x = 135;
        this.copyLinkBtn.y = 0;
        this.replayPopupCont.scale.set(1);
        if (this.replayPopupCont.width > UIUtil.getGameWidth() * 0.6) {
          this.setPercentageScale(this.replayPopupCont, 0.6, 0.6, 2);
        }
        this.replayPopupCont.x = this.modalRect.width / 2 - this.replayPopupCont.width / 2 + 1;
        this.replayPopupCont.y = UIUtil.getGameHeight() / 2 - this.replayPopupCont.height / 2 + 32;
      }

      if (appModel.language == "my") {
        if (DeviceProxy.config.isDevice) {
          UIUtil.updateFontSize(this.linkCopiedTxt, 16);
        } else {
          UIUtil.updateFontSize(this.linkCopiedTxt, 18);
        }
      }
    }
  }

}
