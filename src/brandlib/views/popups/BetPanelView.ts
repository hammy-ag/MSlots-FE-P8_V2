import { ResponsesiveChildrenView } from '@core/pixiwrapper/ResponsesiveChildrenView';
import { PixToggleButton } from '@core/pixiwrapper/PixToggleButton';
import { Util } from '@core/utils/UtilService';
import { appModel } from '@core/models/services/AppModelService';
import { UIUtil } from '@core/utils/UIUtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { Container } from 'pixi.js';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { PixDualSpriteToggleButton } from '@core/pixiwrapper/PixDualSpriteToggleButton';
import { WrapperProxy } from '@brand/models/WrapperServiceProxy';

const size = {
  portrait: {
    height: 105,
    width: 195,
  },
  landscape: {
    height: 70,
    width: 223,
  }
}

export class BetPanelView extends ResponsesiveChildrenView {
  private closeBtn: any;
  private balanceText: any;
  private titleText1: any;
  private betBtnsArray: PixToggleButton[] = [];
  private btnContainer: Container;
  private betBtnConfig: any;
  private bgRect: any;

  constructor(config: any) {
    super(config);

    this.closeBtn = this.elementsList['closeBtn'];
    this.balanceText = this.elementsList['balanceText'];
    this.titleText1 = this.elementsList['titleText1'];
    this.bgRect = this.elementsList['bgRect'];
    this.betBtnConfig = config.btnConfig;

    this.btnContainer = new Container();
    this.btnContainer.name = 'btnContainer';
    this.addChild(this.btnContainer);

    const totalBetsArray = Util.cloneArray(appModel.getAllBets());

    if (totalBetsArray && totalBetsArray.length > 0) {
      for (let i = 0; i < totalBetsArray.length; i++) {
        const btn = UIUtil.getElement(this.betBtnConfig) as PixDualSpriteToggleButton;
        btn.enabled = true;
        btn.onDown.connect(() => this.onBtnDown(totalBetsArray[i], btn));
        btn.on('pointerup', () => this.onBtnSelected(i, totalBetsArray[i]));
        btn.on('pointerout', () => this.onBtnOut(btn));
        this.btnContainer.addChild(btn);
        this.betBtnsArray.push(btn);
      }
      this.updateBetBtnsText();
    }

    this.visible = false;

    UIUtil.stopPropagation(this);

    EventHandler.addEventListener(SlotEvents.SHOW_BET_PANEL, this.showBetPanel.bind(this));
    EventHandler.addEventListener(SlotEvents.HIDE_BET_PANEL, this.hideBetPanel.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_TOTALBET, this.updateBetPanel.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_BALANCE, this.updateBalance.bind(this));
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));
    this.adjustText();
  }

  private adjustText(): void {
    if (appModel.language == 'id' || appModel.language == 'ms' || appModel.language == 'tr') {
      const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
      if (DeviceProxy.config.isDevice) {
        this.titleText1.scale.set(1);
        UIUtil.updateFontSize(this.titleText1, 30);
      }
    }
  }

  private updateBetBtnsText(): void {
    const totalBetsArray = Util.cloneArray(appModel.getAllBets());
    this.betBtnsArray.forEach((btn, index) => {
      if (btn.textView) {
        btn.updateText(Util.formatCurrency(totalBetsArray[index]));
        btn.setData(totalBetsArray[index]);
        btn.textView.anchor.set(0.5, 0.5);
      }
    });
    this.positionBetButtons();
  }

  private updateBalance(): void {
    if (!this.balanceText) return;
    const balance = appModel.getBalance();
    const formattedBalance = Util.formatCurrency(balance, true);
    const balanceCapsWithNum = Util.getContent('balanceCaps') + " : " + formattedBalance;
    const balanceCaps = Util.getContent('balanceCaps') + " : " + appModel.currency + " " + formattedBalance;
    this.balanceText.text = appModel.getCoinCashMode() === 2 ? balanceCaps : balanceCapsWithNum;
  }

  private positionBetButtons(): void {
    const columnSize = 5;
    const len = this.betBtnsArray.length;
    let xIndex = 0;
    let yIndex = 0;
    if (len === 0) return;
    const { isDevice, isPortrait } = DeviceProxy.config;
    const isPortrait2 = isDevice && isPortrait;
    const btnWidth = isPortrait2 ? size.portrait.width : size.landscape.width;
    const btnHeight = isPortrait2 ? size.portrait.height : size.landscape.height;
    const scale = isDevice ? isPortrait ? 1 : 1.322 : 1;
    const xgap = btnWidth * 1.1 * scale;
    const ygap = btnHeight * 1.7 * scale;

    for (let k = 0; k < len; k++) {
      if (k % columnSize === 0 && k !== 0) {
        xIndex = 0;
        yIndex++;
      }
      this.betBtnsArray[k].scale.set(scale);
      this.betBtnsArray[k].x = xIndex * xgap;
      this.betBtnsArray[k].y = yIndex * ygap;
      xIndex++;
    }

    this.resizeButtonContainer();
  }

  private resizeButtonContainer(): void {
    if (this.betBtnsArray.length === 0) return;

    const gameWidth = UIUtil.getGameWidth();
    const gameHeight = UIUtil.getGameHeight();
    const { isLandscape, isDevice } = DeviceProxy.config;

    this.btnContainer.scale.set(1);
    if (!isDevice) {
      let scaleX = (gameWidth * 0.64) / this.btnContainer.width;
      if (scaleX > 1) scaleX = 1;
      this.btnContainer.scale.set(scaleX);
    } else if (isLandscape) {
      // const scaleX = (gameWidth * 0.631) / this.btnContainer.width;
      // this.btnContainer.scale.set(scaleX);
      this.setPercentageScale(this.btnContainer, 0.75, 0.8, 1)
    } else {
      const scaleX = (gameWidth * 0.94) / this.btnContainer.width;
      this.btnContainer.scale.set(scaleX);
    }

    this.centerButtonContainer();
  }

  private centerButtonContainer(): void {
    if (this.betBtnsArray.length === 0) return;

    const gameWidth = UIUtil.getGameWidth();
    const gameHeight = UIUtil.getGameHeight();
    const { isDevice, isLandscape, isPortrait } = DeviceProxy.config;

    this.btnContainer.x =
      (gameWidth - this.btnContainer.width) / 2 +
      this.betBtnsArray[0].width * this.btnContainer.scale.x * 0.5;
    this.resizeTitleAndBalance();
  }

  private resizeTitleAndBalance(): void {
    if (!this.titleText1 || !this.balanceText) return;

    const gameWidth = UIUtil.getGameWidth();
    const gameHeight = UIUtil.getGameHeight();
    const { isDevice, isLandscape } = DeviceProxy.config;

    if (!isDevice) {
      UIUtil.setPercentageScale(this.titleText1, 0.4, 0.2, 1);
      this.titleText1.x = UIUtil.getPercentageWidth(0.5);
      this.titleText1.y = UIUtil.getPercentageHeight(0.06);

      UIUtil.setPercentageScale(this.balanceText, 0.25, 0.1, 1);
      this.balanceText.x = UIUtil.getPercentageWidth(0.01) + this.balanceText.width / 2;
      this.balanceText.y = UIUtil.getPercentageHeight(0.06);

      this.btnContainer.y = gameHeight * 0.22;
    } else if (isLandscape) {
      UIUtil.setHeightPercentageScale(this.titleText1, 0.08);
      this.titleText1.x = UIUtil.getPercentageWidth(0.5);
      this.titleText1.y = UIUtil.getPercentageHeight(0.06);

      this.setPercentageScale(this.balanceText, 0.3, 0.1, 1);
      this.balanceText.x = this.bgRect.x + this.balanceText.width / 2;
      this.balanceText.y = UIUtil.getPercentageHeight(0.06);
      this.btnContainer.y = gameHeight * 0.22;
    } else {
      UIUtil.setWidthPercentageScale(this.titleText1, 0.15);
      this.titleText1.x = UIUtil.getPercentageWidth(0.5);
      this.titleText1.y = UIUtil.getPercentageHeight(0.21);

      if (appModel.language == 'my') {
        UIUtil.setWidthPercentageScale(this.titleText1, 0.25);
      }

      this.setPercentageScale(this.balanceText, 0.6, 0.03, 1);
      this.balanceText.x = gameWidth / 2;
      this.balanceText.y = this.bgRect.y + this.balanceText.height * 1.4;

      this.btnContainer.y = this.balanceText.y + UIUtil.getPercentageHeight(0.06);
    }
  }

  private onBtnDown(betValue: number, btn: PixDualSpriteToggleButton): void {
    if (appModel.getTotalBet() === betValue) {
      btn.setState('default');
    }
  }

  private onBtnSelected(betPos: number, betValue: number): void {
    WrapperProxy.setBetValue(betPos);
    if (appModel.getTotalBet() !== betValue) {
      appModel.setTotalBet(betValue);
      EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
      EventHandler.dispatchEvent(SlotEvents.PLAY_BET_SOUND, betPos + 1)
    }
    EventHandler.dispatchEvent(SlotEvents.HIDE_BET_PANEL);
  }

  private onBtnOut(btn: PixDualSpriteToggleButton): void {
    if (btn.state === 'pressed') {
      btn.setState('default');
      (btn as any).playAnimations('default');
    }
  }

  protected hideBetPanel(): void {
    if (this.visible) {
      EventHandler.dispatchEvent(SlotEvents.HIDE_MODAL_VIEW);
      this.visible = false;
    }
  }

  protected showBetPanel(): void {
    EventHandler.dispatchEvent(SlotEvents.SHOW_MODAL_VIEW);
    this.updateBalance();
    this.updateBetPanel();
    this.resizeView();
    this.visible = true;
  }

  protected updateBetPanel(data: any = null): void {
    const currentBet = appModel.getTotalBet();
    this.betBtnsArray.forEach((btn) => {
      btn.setSelected(btn.configData.data === currentBet);
    });
  }

  public resizeView(): void {
    super.resizeView();
    this.positionBetButtons();
    this.resizeTitleAndBalance();  // ✏️ added
    this.adjustText();
  }

  protected changeCoinCashMode(): void {
    this.updateBalance();
    this.updateBetBtnsText();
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
