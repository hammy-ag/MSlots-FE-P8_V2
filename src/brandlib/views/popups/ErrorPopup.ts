
import { ActionCommand } from "@core/commands/core/ActionCommand";
import { SlotEvents } from "@core/events/SlotEvents";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { PixText } from "@core/pixiwrapper/PixText";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { UIUtil } from "@core/utils/UIUtilService";
import { Util } from "@core/utils/UtilService";
import { WindowUtil } from "@core/utils/WindowUtil";

export class ErrorPopup extends ResponsesiveChildrenView {
  private popupbg: PixGraphics;
  private titlebg: PixGraphics;
  private titleText: PixText;
  private messageText: PixText;
  private errorText: PixText;
  private instructionText: PixText;
  private cancelBtn: any;
  private actionText: any;
  private okBtn: any;
  private headerLine: PixGraphics;
  private isSmall: any;
  constructor(config) {
    super(config);

    this.popupbg = this.elementsList["popupbg"];
    this.popupbg.eventMode = 'static'; 
    this.titlebg = this.elementsList["titlebg"];
    this.titleText = this.elementsList["titleText"];
    this.messageText = this.elementsList["messageText"];
    this.errorText = this.elementsList["errorText"];
    this.instructionText = this.elementsList["instructionText"];
    this.cancelBtn = this.elementsList["cancelBtn"];
    this.actionText = this.elementsList["actionText"];
    this.okBtn = this.elementsList["okBtn"];
    this.headerLine = this.elementsList["headerLine"];
    this.resizeView();

    EventHandler.addEventListener(SlotEvents.SHOW_ERROR_POPUP, this.showAlertPopup.bind(this));
    EventHandler.addEventListener(SlotEvents.HIDE_ERROR_POPUP, this.hideAlertPopup.bind(this));
    this.visible = false;

    this.okBtn.visible = false;
    this.cancelBtn.visible = false;
  }

  private assignButtonCallback(btn: any, callback: Function): void {
    const cmd = new ActionCommand();
    cmd.execute = () => callback?.();
    btn.configData.action.press = cmd;
  }

  showAlertPopup(obj) {
    if (appModel.isReplayLaunch) return;
    this.okBtn.visible = false;
    this.titleText.text = obj.title;
    this.visible = true;
    this.isSmall = obj.isPopup;

    if (obj.callbankFunc) {
      this.okBtn.visible = true;
      this.assignButtonCallback(this.okBtn, obj.callbankFunc);
      this.okBtn.x = 0;
    }
    if (obj.data) {
      if (obj.data.content != undefined) {
        this.messageText.text = Util.getContent(obj.data.content);
      } else {
        if (obj.data.messageType == "gameinit") {
          this.messageText.text = Util.getContent(obj.data.init);
        } else {
          this.messageText.text = Util.getContent(obj.data.spin);
        }
      }
      if (obj.data.errorCode) {
        this.errorText.text = Util.getContent("errorCodeText") + " " + obj.data.errorCode;
      } else {
        this.errorText.text = "";
      }

      if (obj.data.buttonType) {
        this.actionText.text = Util.getContent(obj.data.buttonType);
      } else {
        this.actionText.text = "";
      }

      if (obj.data.instruction != undefined) {
        this.instructionText.text = Util.getContent(obj.data.instruction);
      } else {
        this.instructionText.text = "";
      }
    }
    this.resizeView();
  }
  hideAlertPopup() {
    this.visible = false;
    this.okBtn.visible = false;
  }

  resizeView(layoutData = null) {
    if (!this.visible) {
      return;
    }
    super.resizeView();
    if (this.isSmall) {
      if (DeviceProxy.isDesktop()) {
        this.popupbg.width = UIUtil.getGameWidth() * 0.5;
        this.popupbg.height = UIUtil.getGameHeight() * 0.5;

      } else {
        if (DeviceProxy.config.isLandscape) {
          this.popupbg.width = UIUtil.getGameWidth() * 0.75;
          this.popupbg.height = UIUtil.getGameHeight() * 0.75;
        } else {
          this.popupbg.width = UIUtil.getGameWidth();
          this.popupbg.height = UIUtil.getGameHeight() * 0.32;
        }

      }
      this.titlebg.width = this.popupbg.width;

      if (DeviceProxy.config.isLandscape) {
        this.titlebg.height = this.popupbg.height * 0.12;
      } else {
        this.titlebg.height = this.popupbg.height * 0.08;
      }
      this.titleText.scale.set(1);
      let sc = (this.titlebg.height * 0.6) / this.titleText.height;
      if (sc < 1) {
        this.titleText.scale.set(sc);
      }
      UIUtil.setPositionX(this.titleText, this.titlebg.width / 2);
      UIUtil.setPositionY(this.titleText, this.titlebg.y + this.titlebg.height / 2);

      this.instructionText.scale.set(this.titleText.scale.x)
      UIUtil.setPositionX(this.instructionText, this.titlebg.width / 2)
      UIUtil.setPositionY(this.instructionText, this.popupbg.height / 2)

      this.messageText.scale.set(this.titleText.scale.x);
      UIUtil.setPositionX(this.messageText, this.titlebg.width / 2);
      UIUtil.setPositionY(this.messageText, this.popupbg.height / 2);

      let total = this.okBtn.width + this.cancelBtn.width * 2;
      let start = (this.popupbg.width - total) / 2;
      UIUtil.setPosition(this.cancelBtn, start, this.popupbg.height - this.cancelBtn.height * 1.5);
      UIUtil.setPosition(this.okBtn, (this.popupbg.width - this.okBtn.width) / 2, this.cancelBtn.y);

    } else {
      
      const dpr = window.devicePixelRatio;
      this.popupbg.width = UIUtil.getGameWidth();
      this.popupbg.height = UIUtil.getGameHeight();
      this.titlebg.width = this.popupbg.width;
      this.headerLine.width = UIUtil.getPercentageWidth(0.98);
      this.headerLine.height = 2.77;
      this.headerLine.x = (UIUtil.getGameWidth() - this.headerLine.width) / 2;
      if (DeviceProxy.config.isLandscape) {
        this.titlebg.height = this.popupbg.height * 0.12;
      } else {
        this.titlebg.height = this.popupbg.height * 0.08;
      }
      if (DeviceProxy.config.isDevice) {
        this.titlebg.y = 30 / dpr;
      }
      this.titleText.scale.set(1);
      this.titleText.height = DeviceProxy.config.isDevice ? 86 : 69;
      const sc = (this.titlebg.height * 0.6) / this.titleText.height;
      const maxScale = DeviceProxy.config.isPortrait ? 1 / dpr : 1;
      this.titleText.scale.set(Math.min(sc, maxScale));


      UIUtil.setPositionX(this.titleText, this.titlebg.width / 2);
      UIUtil.setPositionY(this.titleText, this.titlebg.y + this.titlebg.height / 2);
      this.headerLine.y = this.titleText.y + this.titleText.height * 1.04;

      UIUtil.updateWordWrapWidth(this.messageText, this.popupbg.width * 0.9 * dpr);
      this.messageText.scale.set(this.titleText.scale.x);
      UIUtil.setPositionX(this.messageText, this.titlebg.width / 2);
      UIUtil.setPositionY(this.messageText, this.popupbg.height / 2 - this.messageText.height / 2);
      if (this.messageText.y < this.headerLine.y) {
        this.messageText.y = this.headerLine.y + 50;
      }
      
      let scale = DeviceProxy.config.isDevice ? this.titleText.scale.x : 1;
      UIUtil.updateWordWrapWidth(this.instructionText, this.popupbg.width * 0.8 * dpr);
      this.instructionText.scale.set(scale);
      UIUtil.setPositionX(this.instructionText, this.titlebg.width / 2);
      UIUtil.setPositionY(this.instructionText, this.popupbg.height * 0.88);

      UIUtil.updateWordWrapWidth(this.errorText, this.popupbg.width * 0.9 * dpr);
      this.errorText.scale.set(scale);
      UIUtil.setPositionX(this.errorText, this.titlebg.width / 2);
      UIUtil.setPositionY(this.errorText, this.messageText.y + this.messageText.height * 1.6);


      if (this.cancelBtn.visible) {

        this.okBtn.scale.set(1);
        this.cancelBtn.scale.set(1);
        let total = this.okBtn.width + this.cancelBtn.width * 2;
        let wsc = (this.popupbg.width * 0.6) / total;
        let hsc = (this.popupbg.height * 0.2) / this.okBtn.height;
        this.okBtn.scale.set(Math.min(wsc, hsc));
        total = this.okBtn.width + this.cancelBtn.width * 2;
        let start = (this.popupbg.width - total) / 2;

        UIUtil.setPosition(this.cancelBtn, start, this.popupbg.height - this.cancelBtn.height * 1.5);
        UIUtil.setPosition(this.okBtn, start + this.okBtn.width * 2, this.cancelBtn.y);

      } else {
        this.okBtn.scale.set(1);
        let wsc = (this.popupbg.width * 0.5) / this.okBtn.width;
        let hsc = (this.popupbg.height * 0.1) / this.okBtn.height;
        this.okBtn.scale.set(Math.min(wsc, hsc));
        this.cancelBtn.scale.set(this.okBtn.scale.x);

        UIUtil.setPosition(this.cancelBtn, 0, this.popupbg.height - this.okBtn.height * 1.5);
        UIUtil.setPosition(this.okBtn, this.popupbg.width / 2, this.cancelBtn.y);

      }
    }

    if (this.actionText) {
      let scale = DeviceProxy.config.isDevice ? this.titleText.scale.x : 1;
      this.actionText.scale.set(scale);
      this.actionText.x = this.popupbg.width / 2;
      this.actionText.y = this.errorText.y + this.errorText.height * 2.4;
    }
  }
}
