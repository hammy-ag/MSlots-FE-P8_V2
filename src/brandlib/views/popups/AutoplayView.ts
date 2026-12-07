import { ResponsesiveChildrenView } from '@core/pixiwrapper/ResponsesiveChildrenView';
import { UIUtil } from '@core/utils/UIUtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { AppEvents } from '@core/events/AppEvents';
import { StateManager } from '@core/states/StateManagerService';
import { STATES } from '@core/states/StateConstants';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';
import { PixFancyButton } from '@core/pixiwrapper/PixFancyButton';
import { PixToggleButton } from '@core/pixiwrapper/PixToggleButton';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { appModel } from '@core/models/services/AppModelService';
import { GameProxy } from '@core/models/GameConfigProxy';

export class AutoplayView extends ResponsesiveChildrenView {
  private valuesArray: number[];
  private spinBtnsArray: any[] = [];
  private baseContainer: any;
  private titleText: any;
  private btnContainer: any;
  private oContainer: any;
  private cancelBtn: any;
  private okBtn: any;
  private numberOfSpinsText: any;
  private bg: any;
  private stopSpinText: any;
  private onAnyWin: any;
  private onBonusWin: any;
  private headerLine: any;
  private separatorLine: any;
  private singleWinSlider: any;
  private balanceIncreaseSlider: any;
  private balanceDecreaseSlider: any;
  private singleWinExceeds: any;
  private balanceIncreaseBy: any;
  private balanceDecreaseBy: any;
  private selectedSpins: number = 50;
  private autoplayConfig: any;
  private onAnyWinText: any;
  private onBonusWinText: any;
  private buttonsArray: any;
  private closeBtn: any;
  private onAnyWinChildCont: any;
  private onBonusWinChildCont: any;

  constructor(config: any) {
    super(config);
    this.autoplayConfig = config;
    this.bg = this.elementsList["bg"];
    this.titleText = this.elementsList['titleText'];
    this.closeBtn = this.elementsList['closeBtn'];
    this.headerLine = this.elementsList['headerLine'];
    this.separatorLine = this.elementsList['separatorLine'];
    this.cancelBtn = this.elementsList['cancelBtn'];
    this.okBtn = this.elementsList['okBtn'];
    this.numberOfSpinsText = this.elementsList['numberOfSpinsText'];
    this.stopSpinText = this.elementsList['stopSpinText'];
    this.onAnyWin = this.elementsList['onAnyWin'];
    this.onBonusWin = this.elementsList['onBonusWin'];
    this.onAnyWinText = this.onAnyWin?.elementsList?.['onAnyWinText'];
    this.onAnyWinChildCont = this.onAnyWin?.children[0];
    this.onBonusWinText = this.onBonusWin?.elementsList?.['onBonusWinText'];
    this.onBonusWinChildCont = this.onBonusWin?.children[0];
    this.singleWinSlider = this.elementsList['singleWinSlider'];
    this.balanceIncreaseSlider = this.elementsList['balanceIncreaseSlider'];
    this.balanceDecreaseSlider = this.elementsList['balanceDecreaseSlider'];
    this.singleWinExceeds = this.elementsList['singleWinExceeds'];
    this.balanceIncreaseBy = this.elementsList['balanceIncreaseBy'];
    this.balanceDecreaseBy = this.elementsList['balanceDecreaseBy'];

    this.valuesArray = [10, 50, 100, 500, 1000, Infinity];

    this.btnContainer = UIUtil.getContainer();
    let len = this.valuesArray.length;
    this.btnContainer.name = "BtnContainer";
    this.buttonsArray = [];
    for (let i = 0; i < len; i++) {
      const btn = UIUtil.getElement(this.autoplayConfig.btnConfig);
      if (btn && btn.textView) {
        const displayText = this.valuesArray[i] === Infinity ? '∞' : this.valuesArray[i].toString();
        btn.updateText(displayText);
        btn.setData(this.valuesArray[i]);
        btn.textView.anchor.set(0.5, 0.5);
        this.spinBtnsArray.push(btn);
      }

      this.buttonsArray.push(btn);
      btn.enabled = true;
      // btn.addInteraction(this.onBtnSelected.bind(this, btn, this.valuesArray[k]));
      this.btnContainer.addChild(btn);
    }
    this.btnContainer.addChild(this.numberOfSpinsText);
    this.oContainer = UIUtil.getContainer();
    this.oContainer.name = "OContainer"
    this.oContainer.name = this.oContainer;
    this.oContainer.addChild(this.onAnyWin, this.onBonusWin, this.singleWinExceeds, this.singleWinSlider, this.balanceIncreaseBy, this.balanceIncreaseSlider, this.balanceDecreaseBy, this.balanceDecreaseSlider, this.stopSpinText);

    this.updateSelectedBtn(this.valuesArray[1]);
    this.visible = false;

    this.baseContainer = UIUtil.getContainer();
    this.baseContainer.name = "BaseContainer";
    this.baseContainer.addChild(this.btnContainer, this.oContainer, this.separatorLine, this.okBtn, this.cancelBtn)
    this.addChild(this.baseContainer);

    // const wid = 1300;
    // this.singleWinSlider.resize(wid);
    // this.balanceIncreaseSlider.resize(wid);
    // this.balanceDecreaseSlider.resize(wid);

    this.balanceDecreaseSlider.enable();
    this.balanceIncreaseSlider.enable();
    this.singleWinSlider.enable();

    UIUtil.stopPropagation(this.baseContainer);

    EventHandler.addEventListener(SlotEvents.SHOW_AUTO_PLAY_PANEL, this.showAutoPlayPanel.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_NO_OF_SPIN_BTN_CLICKED, this.updateSelectedBtn.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_UPDATE_TOGGLE_STATE, this.onToggleStateUpdate.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_CANCEL_CLICKED, this.hideAutoPlayPanel.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_CONFIRM_BTN_CLICKED, this.onOkClicked.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_ENDED, this.resetAutoplayView.bind(this));
    EventHandler.addEventListener(AppEvents.APP_RESIZE, this.resizeView.bind(this));
    EventHandler.addEventListener(AppEvents.APP_RESIZE_UPDATE_UI, this.fixInfinityTextScale.bind(this));
    this.positionBetButtons();
    this.setPositionForToggleBtns();
    this.adjustText();
  }

  private setPositionForToggleBtns(): void {
    const { isDevice, isPortrait } = DeviceProxy.config;
    const xPos = isDevice ? isPortrait ? 116 : 110 : 116;
    UIUtil.setPositionX(this.onBonusWinText, this.onBonusWinChildCont.width + 16);
    UIUtil.setPositionX(this.onAnyWinText, this.onAnyWinChildCont.width + 16);
    // if (appModel.language == 'id' || appModel.language == 'ms' || appModel.language == 'tr') {
    //   if (isDevice) {
    //     this.onBonusWinText.anchor.set(0, 0.5)
    //     this.onAnyWinText.anchor.set(0, 0.5)
    //   }
    // }
    UIUtil.setPositionY(this.onBonusWinText, (this.onBonusWinChildCont.height - this.onBonusWinText.height) / 2);
    UIUtil.setPositionY(this.onAnyWinText, (this.onAnyWinChildCont.height - this.onAnyWinText.height) / 2);
  }

  private adjustText(): void {
    if (appModel.language == 'tr') {
      UIUtil.updateWordWrapWidth(this.onAnyWinText, 300, 'left', false);
      UIUtil.updateFontSize(this.onBonusWinText, 30);
      if (DeviceProxy.config.isDevice) {
        this.titleText.scale.set(1);
        UIUtil.updateFontSize(this.titleText, 30);
      }
    } else if (appModel.language == 'id') {
      const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
      if (isPortrait) {
        UIUtil.updateFontSize(this.onBonusWinText, 30);
      }
      if (DeviceProxy.config.isDevice) {
        this.titleText.scale.set(1);
        UIUtil.updateFontSize(this.titleText, 30);
      }
      UIUtil.updateWordWrapWidth(this.onAnyWinText, 300, 'left', false);
    } else if (appModel.language == 'ms') {
      const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
      if (DeviceProxy.config.isDevice) {
        UIUtil.updateFontSize(this.onBonusWinText, 30);
        UIUtil.updateWordWrapWidth(this.onBonusWinText, 400, 'left', false);
      }
      if (DeviceProxy.config.isDevice) {
        this.titleText.scale.set(1);
        UIUtil.updateFontSize(this.titleText, 30);
      }
      UIUtil.updateWordWrapWidth(this.onAnyWinText, 350, 'left', false);
    }
    if (appModel.language == 'en') {
      if (DeviceProxy.config.isDesktop) {
        this.titleText.style.trim = true;
      }
    }
    this.setPositionForToggleBtns();
  }

  protected hideAutoPlayPanel(): void {
    if (this.visible) {
      EventHandler.dispatchEvent(SlotEvents.HIDE_MODAL_VIEW);
      this.visible = false;
    }
  }

  protected onOkClicked(): void {
    const obj: any = {};
    obj.selectedSpins = this.selectedSpins;
    obj.onAnyWin = this.onAnyWin?.isSelected || false;
    obj.onBonusWin = this.onBonusWin?.isSelected || false;
    obj.onSingleWinExceeds = this.singleWinSlider?.getSelectedValue() || 0;
    obj.balanceIncreaseBy = this.balanceIncreaseSlider?.getSelectedValue() || 0;
    obj.balanceDecreaseBy = this.balanceDecreaseSlider?.getSelectedValue() || 0;
    StateManager.goToState(STATES.START_AUTOSPIN_STATE, obj);
    this.hideAutoPlayPanel();
  }

  // Reset to defaults and show autoplay panel
  protected showAutoPlayPanel(): void {
    this.resetAutoplayView();
    EventHandler.dispatchEvent(SlotEvents.SHOW_MODAL_VIEW);
    GameProxy.config.isModalOpened = false;
    this.onBonusWin.setSelected(true);
    this.resizeView();
    // if (this.btn6?.textView) {
    //   this.btn6.textView.y = -5;
    // }
    AnimationProxy.fadeIn(this, 0.5);
  }

  protected updateSelectedBtn(value: number): void {
    this.selectedSpins = value;
    for (let i = 0; i < this.spinBtnsArray.length; i++) {
      this.spinBtnsArray[i].setSelected(false);
      if (this.spinBtnsArray[i].configData.data === value) {
        this.spinBtnsArray[i].setSelected(true);
      }
    }
    this.fixInfinityTextScale();
  }

  protected onToggleStateUpdate(btn: PixToggleButton): void {
    const oContainer = this.baseContainer.elementsList['oContainer'];
    if (btn) {
      btn.setSelected(!btn.isSelected);
    }
  }

  // Reset autoplay panel to default values after autoplay completes
  protected resetAutoplayView(): void {
    this.updateSelectedBtn(this.valuesArray[1]);
    if (this.onAnyWin?.isSelected) this.onAnyWin.setSelected(false);
    if (this.onBonusWin?.isSelected) this.onBonusWin.setSelected(false);
    if (this.singleWinSlider) this.singleWinSlider.init(0);
    if (this.balanceIncreaseSlider) this.balanceIncreaseSlider.init(0);
    if (this.balanceDecreaseSlider) this.balanceDecreaseSlider.init(0);
  }

  protected resizeView(): void {
    super.resizeView();
    this.bg.width = UIUtil.getGameWidth();
    this.bg.height = UIUtil.getGameHeight();
    this.positionBetButtons();
    this.adjustText();
  }

  private resizeSlider(slider: any, targetWidth: number): void {
    if (!slider || !targetWidth) return;
    slider.resize(targetWidth);
  }

  positionBetButtons() {
    const { isDevice, isLandscape, isPortrait } = DeviceProxy.config;
    const gameWidth = UIUtil.getGameWidth();
    const gameHeight = UIUtil.getGameHeight();
    this.numberOfSpinsText.anchor.set(0);
    this.numberOfSpinsText.y = 0;
    const len = this.buttonsArray.length;

    for (let k = 0; k < len; k++) {
      if (!isDevice) {
        this.numberOfSpinsText.x = -this.numberOfSpinsText.width / 2;
        this.buttonsArray[k].y = this.numberOfSpinsText.y + this.numberOfSpinsText.height + this.buttonsArray[k].height * 1 + k * this.buttonsArray[k].height * 1.25;
      } else if (isLandscape) {
        if (appModel.language == "zh" || appModel.language == "zh_hant") {
          this.numberOfSpinsText.x = 95;
          this.buttonsArray[k].x = this.numberOfSpinsText.width;
        } else if (appModel.language == "th" || appModel.language == "vi") {
          this.numberOfSpinsText.x = 40;
          this.buttonsArray[k].x = this.numberOfSpinsText.x + this.numberOfSpinsText.width / 2;
        } else if (appModel.language == "my") {
          const { isDevice, isLandscape, isPortrait } = DeviceProxy.config;
          if (isDevice && isLandscape) {
            UIUtil.updateFontSize(this.numberOfSpinsText, 40);
            this.numberOfSpinsText.x = 40;
            this.buttonsArray[k].x = this.numberOfSpinsText.x + this.numberOfSpinsText.width / 2;
          }
        } else if (appModel.language == "hi") {
          this.numberOfSpinsText.x = 60;
          this.buttonsArray[k].x = this.numberOfSpinsText.x + this.numberOfSpinsText.width / 2;
        } else if (appModel.language == "ja") {
          this.numberOfSpinsText.x = 70;
          this.buttonsArray[k].x = this.numberOfSpinsText.x + this.numberOfSpinsText.width / 2;
        } else if (appModel.language == "ko") {
          this.numberOfSpinsText.x = 100;
          this.buttonsArray[k].x = this.numberOfSpinsText.x + this.numberOfSpinsText.width / 2;
        } else if (appModel.language == "bn") {
          this.numberOfSpinsText.x = 30;
          this.buttonsArray[k].x = this.numberOfSpinsText.x + this.numberOfSpinsText.width / 2;
        } else {
          this.numberOfSpinsText.x = 0;
          this.buttonsArray[k].x = (this.numberOfSpinsText.width / 2);
        }
        this.buttonsArray[k].scale.set(0.96 * 1.35);
        const gap = UIUtil.getGameHeight() * 0.045;
        if (k === 0) {
          this.buttonsArray[0].y = this.numberOfSpinsText.y + this.numberOfSpinsText.height + (this.buttonsArray[0].height * this.buttonsArray[0].scale.y) / 2 + UIUtil.getGameHeight() * 0.06;
        } else {
          this.buttonsArray[k].y = this.buttonsArray[k - 1].y + this.buttonsArray[0].height * this.buttonsArray[0].scale.y + gap;
        }
      } else {
        this.buttonsArray[k].scale.set(1.33);
        this.buttonsArray[k].x = k * this.buttonsArray[k].width * 1.1;
        this.buttonsArray[k].y = this.numberOfSpinsText.y + this.numberOfSpinsText.height + this.buttonsArray[k].height;
        if (k == len - 3) {
          this.numberOfSpinsText.x = (this.buttonsArray[k].x / 2);
        }
      }
    }
    // UIUtil.setPositionX(this.numberOfSpinsText, (this.oContainer.width - this.stopSpinText.width) / 2);
    if (isPortrait && appModel.language !== 'en') {
      this.numberOfSpinsText.anchor.set(0.5, 0)
      this.numberOfSpinsText.x = (this.btnContainer.width - this.buttonsArray[5].width) * 0.5;
    }
    this.positionSelectionElements();
  }

  positionSelectionElements() {
    const { isDevice, isLandscape, isPortrait } = DeviceProxy.config;
    let gapX = UIUtil.getGameWidth() * 0.30;
    let gapY = 50;
    let wid = 700;
    let titleToSliderGap = UIUtil.getPercentageHeight(0.04);
    if (!isDevice) {
      titleToSliderGap = 0;
    } else {
      if (isLandscape) {
        wid = 1300;
        gapX = UIUtil.getGameWidth() * 0.2;
        gapY = UIUtil.getGameHeight() * 0.054;
        titleToSliderGap = 0;
      } else {
        gapX = UIUtil.getGameHeight() * 0.22;
        wid = this.btnContainer.width * 0.98;
        gapY = UIUtil.getGameHeight() * 0.06;
        titleToSliderGap = UIUtil.getGameHeight() * 0.02;
      }
    }

    UIUtil.setPositionX(this.stopSpinText, 0);
    UIUtil.setPositionY(this.stopSpinText, 0);
    UIUtil.setPositionX(this.onAnyWin, 0);
    UIUtil.setPositionX(this.onBonusWin, this.singleWinSlider.x + this.singleWinSlider.width - this.onBonusWin.width);
    UIUtil.setPositionY(this.onAnyWin, this.stopSpinText.y + this.stopSpinText.height + gapY * 0.8);
    UIUtil.setPositionY(this.onBonusWin, this.onAnyWin.y);


    UIUtil.setPositionX(this.singleWinExceeds, this.onAnyWin.x);
    UIUtil.setPositionY(this.singleWinExceeds, this.onAnyWin.y + this.onAnyWin.height + gapY);

    if (appModel.language == 'ms' || appModel.language == 'tr') {
      if (!isDevice) {
        UIUtil.setPositionY(this.singleWinExceeds, this.onAnyWin.y + this.onAnyWin.height * 0.5 + gapY);
      }
    } else if (appModel.language == 'id') {
      if (isDevice) {
        UIUtil.setPositionY(this.onAnyWin, this.stopSpinText.y + this.stopSpinText.height + gapY * 2);
        UIUtil.setPositionY(this.onBonusWin, this.onAnyWin.y);
      } else {
        UIUtil.setPositionY(this.singleWinExceeds, this.onAnyWin.y + this.onAnyWin.height * 0.5 + gapY);
      }
    }
    UIUtil.setPositionX(this.singleWinSlider, this.onAnyWin.x);
    UIUtil.setPositionY(this.singleWinSlider, this.singleWinExceeds.y + titleToSliderGap);

    UIUtil.setPositionX(this.balanceIncreaseBy, this.onAnyWin.x);
    UIUtil.setPositionY(this.balanceIncreaseBy, this.singleWinSlider.y + this.singleWinSlider.height + gapY);
    UIUtil.setPositionX(this.balanceIncreaseSlider, this.onAnyWin.x);
    UIUtil.setPositionY(this.balanceIncreaseSlider, this.balanceIncreaseBy.y + titleToSliderGap);

    UIUtil.setPositionX(this.balanceDecreaseBy, this.onAnyWin.x);
    UIUtil.setPositionY(this.balanceDecreaseBy, this.balanceIncreaseSlider.y + this.balanceIncreaseSlider.height + gapY);
    UIUtil.setPositionX(this.balanceDecreaseSlider, this.onAnyWin.x);
    UIUtil.setPositionY(this.balanceDecreaseSlider, this.balanceDecreaseBy.y + titleToSliderGap);
    if (isPortrait) {
      UIUtil.setPositionX(this.stopSpinText, (this.oContainer.width - this.stopSpinText.width) / 2);
    }
    this.alignNow();
  }

  alignNow() {
    const { isDevice, isLandscape, isPortrait, isDesktop } = DeviceProxy.config;
    if (isDesktop) {
      this.headerLine.width = UIUtil.getPercentageWidth(0.98);
      this.headerLine.height = 2.77;
      this.headerLine.x = (UIUtil.getGameWidth() - this.headerLine.width) / 2;
      this.headerLine.y = UIUtil.getPercentageHeight(0.12);

      UIUtil.setPercentageScale(this.titleText, 0.4, 0.2, 1);
      this.titleText.x = UIUtil.getPercentageWidth(0.5);
      this.titleText.y = UIUtil.getPercentageHeight(0.065);
      this.separatorLine.x = this.btnContainer.x + this.btnContainer.width * 0.5 + UIUtil.getPercentageWidth(0.02);
      this.separatorLine.y = this.btnContainer.y + 10;
      this.oContainer.x = this.separatorLine.x + this.separatorLine.width + UIUtil.getPercentageWidth(0.04);
      this.oContainer.y = 0;
      this.okBtn.x = this.okBtn.width * 0.5 - this.btnContainer.width * 0.5;
      this.okBtn.y = this.btnContainer.height * 1.25;
      this.cancelBtn.x = this.oContainer.x + this.oContainer.width - this.cancelBtn.width * 0.5;
      this.cancelBtn.y = this.okBtn.y;
      UIUtil.setPercentageScale(this.baseContainer, 0.6, 0.7);
    } else {
      if (isLandscape) {
        if (GameProxy.config.isFixedScreen) {
          this.bg.x = 0;
          this.bg.y = -240;
          this.bg.scale.set(1.25, 1.45);

          this.headerLine.x = 24.02;
          // this.headerLine.y = 129.78;
          this.headerLine.scale.set(1.23, 0.55);

          this.closeBtn.x = 2257.13;
          // this.closeBtn.y = 64.89;
          this.closeBtn.scale.set(0.73);

          this.titleText.x = 1200.93;
          // this.titleText.y = 64.89;
          this.titleText.scale.set(0.87);
        } else {
          this.headerLine.width = UIUtil.getPercentageWidth(0.98);
          this.headerLine.height = 2.77;
          this.headerLine.x = (UIUtil.getGameWidth() - this.headerLine.width) / 2;
          this.headerLine.y = UIUtil.getPercentageHeight(0.12)

          UIUtil.setHeightPercentageScale(this.titleText, 0.08);
          this.titleText.x = UIUtil.getPercentageWidth(0.5);
          this.titleText.y = UIUtil.getPercentageHeight(0.065);
        }
        this.separatorLine.visible = true;
        this.separatorLine.width = 3
        this.separatorLine.height = this.oContainer.height * 0.98;
        this.separatorLine.x = this.btnContainer.x + this.btnContainer.width + UIUtil.getPercentageWidth(0.055);
        this.separatorLine.y = this.btnContainer.y + 10;
        this.oContainer.x = this.separatorLine.x + this.separatorLine.width + UIUtil.getPercentageWidth(0.055);
        this.oContainer.y = 0;

        this.okBtn.scale.set(0.8 * 1.334);
        this.cancelBtn.scale.set(0.8 * 1.334);
        this.cancelBtn.x = this.cancelBtn.width * 0.5 - this.btnContainer.width * 0.5 + this.oContainer.x + this.oContainer.width + this.cancelBtn.width * 0.5;
        this.cancelBtn.y = this.btnContainer.y + this.btnContainer.height - this.cancelBtn.height * 0.5 - (this.buttonsArray[0].height - this.cancelBtn.height) / 2;

        this.okBtn.x = this.cancelBtn.x;
        this.okBtn.y = this.cancelBtn.y - this.okBtn.height * 1.4;
        UIUtil.setPercentageScale(this.baseContainer, 0.96, 0.8);
      } else {
        if (GameProxy.config.isFixedScreen) {
          this.bg.x = 0;
          this.bg.y = -306;
          this.bg.scale.set(0.82, 3.21);

          this.headerLine.x = 32;
          this.headerLine.y = 545;
          this.headerLine.scale.set(0.78, 1);

          this.closeBtn.x = 1430;
          // this.closeBtn.y = 94;
          this.closeBtn.scale.set(0.85);

          this.titleText.x = 785;
          this.titleText.y = 421;
          this.titleText.scale.set(1.2);

        } else {
          this.headerLine.width = UIUtil.getPercentageWidth(0.94);
          this.headerLine.height = 2.77;
          this.headerLine.x = (UIUtil.getGameWidth() - this.headerLine.width) / 2;
          this.headerLine.y = UIUtil.getPercentageHeight(0.25);

          UIUtil.setWidthPercentageScale(this.titleText, 0.35);
          this.titleText.x = UIUtil.getPercentageWidth(0.5);
          this.titleText.y = this.headerLine.y - this.titleText.height;
        }

        this.separatorLine.height = this.btnContainer.height * 0.96;
        this.separatorLine.x = this.btnContainer.x + this.btnContainer.width * 0.5 + UIUtil.getPercentageWidth(0.02);
        this.separatorLine.y = this.btnContainer.y + 10;
        this.separatorLine.visible = false;
        this.oContainer.x = this.btnContainer.x - this.buttonsArray[0].width * 0.5;
        this.oContainer.y = this.btnContainer.y + this.btnContainer.height * 1.2;

        this.okBtn.scale.set(0.9 * 1.33);
        this.cancelBtn.scale.set(0.9 * 1.33);
        this.okBtn.x = this.okBtn.width * 0.5 - this.buttonsArray[0].width * 0.5;
        this.okBtn.y = this.oContainer.y + this.oContainer.height * 1.2;

        this.cancelBtn.x = this.oContainer.x + this.oContainer.width - this.cancelBtn.width * 0.56;
        this.cancelBtn.y = this.okBtn.y;
        UIUtil.setPercentageScale(this.baseContainer, 0.88, 0.7);
      }
    }

    if (isDesktop) {
      this.baseContainer.x = (this.bg.width - this.baseContainer.width) / 2 + this.buttonsArray[0].width * 0.5 * this.baseContainer.scale.x;
    } else {
      if (isLandscape) {
        if (GameProxy.config.isFixedScreen) {
        } else {
          this.baseContainer.x = (this.bg.width - this.baseContainer.width) / 2;
        }
      } else {
        if (GameProxy.config.isFixedScreen) {
        } else {
          this.baseContainer.x = (this.bg.width - this.baseContainer.width) / 2 + this.buttonsArray[0].width * 0.5 * this.baseContainer.scale.x;
        }
      }
    }
    if (GameProxy.config.isFixedScreen) {
      if (!isDevice) {
        UIUtil.setPositionY(this.baseContainer, this.headerLine.y + (UIUtil.getGameHeight() - this.headerLine.y - this.baseContainer.height) / 2);
      }
    } else {
      UIUtil.setPositionY(this.baseContainer, this.headerLine.y + (UIUtil.getGameHeight() - this.headerLine.y - this.baseContainer.height) / 2);
    }
    if (!isDesktop) {
      if (isPortrait) {
        if (GameProxy.config.isFixedScreen) {
          this.baseContainer.x = 201.5;
          this.baseContainer.y = 629.5;
          this.baseContainer.scale.set(1.05);
        } else {
          UIUtil.setPositionY(this.baseContainer, this.headerLine.y + UIUtil.getPercentageHeight(0.02));
        }
      } else {
        if (GameProxy.config.isFixedScreen) {
          this.baseContainer.x = 48.04;
          this.baseContainer.y = 165;
          this.baseContainer.scale.set(0.93);
        }
      }
    }
  }
  private fixInfinityTextScale(): void {
    if (DeviceProxy.config.isDevice && (DeviceProxy.config.isPortrait || DeviceProxy.config.isLandscape)) {
      const infBtn = this.spinBtnsArray[this.spinBtnsArray.length - 1];
      if (infBtn?.textView) {
        infBtn.textView.scale.set(1.8);
      }
    }
  }
}
