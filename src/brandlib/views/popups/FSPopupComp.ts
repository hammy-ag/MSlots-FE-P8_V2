import { ResponsesiveChildrenView } from '@core/pixiwrapper/ResponsesiveChildrenView';
import { PixText } from '@core/pixiwrapper/PixText';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { appModel } from '@core/models/services/AppModelService';
import { UIUtil } from '@core/utils/UIUtilService';

export class FSPopupComp extends ResponsesiveChildrenView {
  private okBtn: any;
  private titleText: PixText;
  private messageText1: PixText;
  private messageText2: PixText;
  private messageText3: PixText;
  private panelBG: PixSprite;
  private callbackFunction: any;
  private timeoutId: any;

  constructor(config: any) {
    super(config);
    this.okBtn = this.elementsList['okBtn'];
    this.titleText = this.elementsList['titleText'];
    this.messageText1 = this.elementsList['message1'];
    this.messageText2 = this.elementsList['message2'];
    this.messageText3 = this.elementsList['message3'];

    this.panelBG = this.elementsList['popupbg'];
    if (!appModel.isReplayLaunch) {
      this.okBtn.onPress.connect(this.onCloseClicked.bind(this));
    } else {
      UIUtil.setClickable(this.okBtn, false);
    }
    this.visible = false;
    EventHandler.addEventListener(SlotEvents.SHOW_FS_POPUP, this.showFSPopup.bind(this));
    if (!appModel.isReplayLaunch) {
      EventHandler.addEventListener(SlotEvents.ON_SPACE_BUTTON_PRESS, this.onCloseClicked.bind(this));
    }
  }

  protected showFSPopup(data: any): void {
    EventHandler.dispatchEvent(SlotEvents.SHOW_MODAL_VIEW);
    // console.trace("SHOW FS POPUPPP =====")
    this.visible = true;
    this.titleText.text = data.title;
    this.messageText1.text = data.message1;
    this.messageText2.text = data.message2;
    this.messageText3.text = data.message3;
    this.callbackFunction = data.callbackFunction;
    if (appModel.isReplayLaunch) {
      setTimeout(() => {
        this.onCloseClicked();
      }, 1500);
    }
  }
  protected onTimerEnd(): void {
    this.onCloseClicked();
  }

  protected onCloseClicked(): void {
    if (!this.visible) return;
    if (!appModel.getIsLightningSession()) {
      EventHandler.dispatchEvent(SlotEvents.HIDE_MODAL_VIEW);
    }
    clearTimeout(this.timeoutId);

    // Hide messageText2 to prevent showing again
    // this.messageText2.visible = false;

    this.visible = false;
    if (this.callbackFunction) {
      this.callbackFunction();
    }
  }
}
