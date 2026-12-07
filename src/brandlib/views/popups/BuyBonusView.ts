import { ResponsesiveChildrenView } from '@core/pixiwrapper/ResponsesiveChildrenView';

import { Util } from '@core/utils/UtilService';
import { appModel } from '@core/models/services/AppModelService';
import { UIUtil } from '@core/utils/UIUtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { GameProxy } from '@core/models/GameConfigProxy';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { PixIconFancyButton } from '@core/pixiwrapper/PixIconFancyButton';
import { BuyBonusCard } from '@core/views/comps/BuyBonusCard';
import { PixText } from '@core/pixiwrapper/PixText';
import { PixFancyButton } from '@core/pixiwrapper/PixFancyButton';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';

export class BuyBonusView extends ResponsesiveChildrenView {
  private stakeTitleText: any;
  private stakeText: any;
  private bbBetText: any;
  private betStakeContainer: any;
  private balanceText: any;
  private buyBonustitleText: any;
  private bgRect: any;
  private betContainer: any;
  private downStakeBtn: PixIconFancyButton;
  private upStakeBtn: PixIconFancyButton;
  private slideBtnRight: PixFancyButton;
  private slideBtnLeft: PixFancyButton;

  private cardsHolder: any;
  private cardsContainer: any;
  private slideMaskRect: any;
  private cardsArray: BuyBonusCard[] = [];
  private bbDescription: any;
  private currentCard: number;
  private currentPosition: number;

  constructor(config: any) {
    super(config);

    this.currentCard = 0;
    this.currentPosition = 0;
    this.betStakeContainer = this.elementsList['betStakeContainer'];
    this.balanceText = this.elementsList['balanceText'];
    this.buyBonustitleText = this.elementsList['buyBonustitleText'];
    this.bgRect = this.elementsList['bgRect'];
    this.guideRect = this.betStakeContainer?.elementsList?.['guideRect'];
    this.betContainer = this.betStakeContainer?.elementsList?.['betContainer'];
    this.stakeTitleText = this.betContainer?.elementsList?.['stakeTitleText'];
    this.stakeText = this.betContainer?.elementsList?.['stakeText'];
    this.bbBetText = this.betContainer?.elementsList?.['bbBetText'];
    this.downStakeBtn = this.betContainer?.elementsList?.['downStakeBtn'];
    this.upStakeBtn = this.betContainer?.elementsList?.['upStakeBtn'];

    this.cardsHolder = this.betStakeContainer?.elementsList?.['cardsHolder'];
    this.cardsContainer = this.cardsHolder?.elementsList?.['cardsContainer'];
    this.slideMaskRect = this.cardsHolder?.elementsList?.['slideMaskRect'];

    this.slideBtnLeft = this.betStakeContainer?.elementsList?.['slideBtnLeft'];
    this.slideBtnRight = this.betStakeContainer?.elementsList?.['slideBtnRight'];
    this.stakeText.interactiveChildren = false;
    this.visible = false;
    this.onInitialViewCreated();
    this.resizeTitleAndBalance();

    UIUtil.stopPropagation(this);

    EventHandler.addEventListener(SlotEvents.SHOW_BUY_BONUS_VIEW, this.showBuyBonusView.bind(this));
    EventHandler.addEventListener(SlotEvents.HIDE_BUY_BONUS_VIEW, this.hideBuyBonusView.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_TOTALBET, this.updateBuyBonusBets.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_BALANCE, this.updateBalance.bind(this));
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));
    EventHandler.addEventListener(SlotEvents.TOGGLE_ICREMENT_DECREMENT_BET, this.toggleIncrementDecreamentBet.bind(this));
    EventHandler.addEventListener(SlotEvents.BUY_BONUS_SLIDE_LEFT, this.onSlideBtnClicked.bind(this, 'moveLeft'));
    EventHandler.addEventListener(SlotEvents.BUY_BONUS_SLIDE_RIGHT, this.onSlideBtnClicked.bind(this, 'moveRight'));
    this.adjustText();
  }

  private adjustText(): void {
    if (appModel.language == 'id' || appModel.language == 'ms' || appModel.language == 'tr') {
      const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
      if (DeviceProxy.config.isDevice) {
        this.buyBonustitleText.scale.set(1);
        UIUtil.updateFontSize(this.buyBonustitleText, 30);
      }
    }
  }

  protected onInitialViewCreated(): void {
    const features: any[] = GameProxy.config.buyBonusData?.features ?? [];
    const howmany = features.length;
    if (howmany <= 3) {
      this.guideRect.width = 800 + (howmany * 160)
    } else {
      this.guideRect.width = 800 + (3 * 160)
    }
    this.createCards();
    this.applySliderMask();
    this.rePositionCards();
  }

  private createCards(): void {
    if (!this.cardsContainer) return;
    this.cardsArray = [];
    const features: any[] = GameProxy.config.buyBonusData?.features ?? [];
    const howmany = features.length;
    if (howmany === 0) return;
    for (let k = 0; k < howmany; k++) {
      this.configData.bonusCardConfig.cardData = {
        ...features[k],
        buyMultiplier: appModel.getBuyBonusMultiplier(GameProxy.config.selectedBB),
      };
      const card: BuyBonusCard = UIUtil.getElement(this.configData.bonusCardConfig);
      this.cardsContainer.addChild(card);
      this.cardsArray.push(card);
      card.x = k * card.width * 1.1;
    }
    this.currentCard = 1;
  }

  private applySliderMask(): void {
    if (this.cardsContainer && this.slideMaskRect) {
      this.cardsContainer.mask = this.slideMaskRect;
    }
  }

  private rePositionCards() {
    if (!this.cardsArray || this.cardsArray.length === 0) return;
    const features: any[] = GameProxy.config.buyBonusData?.features ?? [];
    let howmany = features.length;
    // if (slotModel.getbbBetMultiplierSettings() && CoreLib.Model.GameConfig.roma) {
    //   howmany = Object.keys(slotModel.getbbBetMultiplierSettings()).length;
    // }
    const { isDevice, isPortrait } = DeviceProxy.config
    if (howmany && howmany > 0) {
      if (isDevice) {
        if (isPortrait) {
          let cardsToShow = 1
          if (howmany > cardsToShow) {
            this.slideBtnLeft.visible = true;
            this.slideBtnRight.visible = true;
            this.enableSliderBtns(true);
          } else {
            this.slideBtnLeft.visible = false;
            this.slideBtnRight.visible = false;
            this.enableSliderBtns(false);
          }
        } else {
          let cardsToShow = Math.min(howmany, 3);
          if (this.slideMaskRect) {
            this.slideMaskRect.width = ((cardsToShow - 1) * this.cardsArray[0].betPanelBg.width * 1.1) + this.cardsArray[0].betPanelBg.width + 10;
          }
          if (howmany > cardsToShow) {
            this.slideBtnLeft.visible = true;
            this.slideBtnRight.visible = true;
            this.enableSliderBtns(true);
          } else {
            this.slideBtnLeft.visible = false;
            this.slideBtnRight.visible = false;
            this.enableSliderBtns(false);
          }
        }
      } else {
        let cardsToShow = Math.min(howmany, 3);
        if (this.cardsArray.length && this.cardsArray[0].betPanelBg) {
          this.slideMaskRect.width = ((cardsToShow - 1) * this.cardsArray[0].betPanelBg.width * 1.1) + this.cardsArray[0].betPanelBg.width + 10;
        }
        if (howmany > cardsToShow) {
          this.slideBtnLeft.visible = true;
          this.slideBtnRight.visible = true;
          this.enableSliderBtns(true);
        } else {
          this.slideBtnLeft.visible = false;
          this.slideBtnRight.visible = false;
          this.enableSliderBtns(false);
        }
      }
    }
  }

  enableSliderBtns(flag) {
    const features: any[] = GameProxy.config.buyBonusData?.features ?? [];
    let howmany = features.length;
    if (!flag) {
      this.slideBtnLeft.enabled = flag;
      this.slideBtnRight.enabled = flag;
      for (let i = 0; i < this.cardsArray.length; i++) {
        const card = this.cardsArray[i];
        card.x = i * card.width * 1.1
      }
      this.currentCard = 1;
      this.currentPosition = 0;
    } else {
      const { isDevice, isPortrait } = DeviceProxy.config
      if (isDevice) {
        if (isPortrait) {
          if (this.currentCard >= 1 && this.currentCard < howmany) {
            this.slideBtnRight.enabled = true;
          } else {
            this.slideBtnRight.enabled = false;
          }
          if (this.currentCard > 1 && this.currentCard <= howmany) {
            this.slideBtnLeft.enabled = true;
          } else {
            this.slideBtnLeft.enabled = false;
          }
        } else {
          if (this.currentCard >= 1 && this.currentCard < (howmany - 3)) {
            this.slideBtnRight.enabled = true;
          } else {
            this.slideBtnRight.enabled = false;
          }
          if (this.currentCard > 1 && this.currentCard <= howmany - 3) {
            this.slideBtnLeft.enabled = true;
          } else {
            this.slideBtnLeft.enabled = false;
          }
        }
      } else {
        if (this.currentCard >= 1 && this.currentCard < (howmany - 3)) {
          this.slideBtnRight.enabled = true;
        } else {
          this.slideBtnRight.enabled = false;
        }
        if (this.currentCard > 1 && this.currentCard <= howmany - 3) {
          this.slideBtnLeft.enabled = true;
        } else {
          this.slideBtnLeft.enabled = false;
        }
      }
    }
  }

  onSlideBtnClicked(direction) {
    const cardWidth = this.cardsArray[0].width * 1.1;
    if (direction === "moveRight") {
      this.currentPosition -= cardWidth * 1;
      this.currentCard++;
    } else {
      this.currentCard--;
      this.currentPosition += cardWidth * 1;
    }
    for (let i = 0; i < this.cardsArray.length; i++) {
      const card = this.cardsArray[i];
      AnimationProxy.animateTween(card, { duration: 0.25, x: (i * cardWidth) + this.currentPosition, ease: 'Linear.easeOut' })
    }
    this.enableSliderBtns(true)
  }

  protected hideBuyBonusView(): void {
    if (this.visible) {
      EventHandler.dispatchEvent(SlotEvents.HIDE_MODAL_VIEW);
      this.visible = false;
    }
  }

  protected toggleIncrementDecreamentBet(): void {
    const betPos: number = appModel.getBetPos();
    const betArrLen: number = appModel.getBetArrLength();
    if (betPos === 0) {
      this.downStakeBtn.disable();
    } else {
      this.downStakeBtn.enable();
    }
    if (betPos === betArrLen - 1) {
      this.upStakeBtn.disable();
    } else {
      this.upStakeBtn.enable();
    }
  }

  protected updateBuyBonusBets(): void {
    if (this.stakeText) {
      this.stakeText.text = Util.formatCurrency(appModel.getTotalBet());
    }
    if (this.bbBetText && GameProxy.config.selectedBB !== undefined) {
      const multiplier = appModel.getBuyBonusMultiplier(GameProxy.config.selectedBB);
      this.bbBetText.text = Util.formatCurrency(appModel.getTotalBet() * multiplier);
    }
  }

  protected updateBalance(): void {
    if (!this.balanceText) return;
    const balance = appModel.getBalance();
    const formattedBalance = Util.formatCurrency(balance, true);
    const balanceCapsWithNum = Util.getContent('balanceCaps') + " : " + formattedBalance;
    const balanceCaps = Util.getContent('balanceCaps') + " : " + appModel.currency + " " + formattedBalance;
    this.balanceText.text = appModel.getCoinCashMode() === 2 ? balanceCaps : balanceCapsWithNum;
  }

  protected showBuyBonusView(bbId: any): void {
    GameProxy.config.selectedBB = bbId;
    this.updateBalance();
    this.updateBuyBonusBets();
    this.visible = true;
    this.resizeView();
    EventHandler.dispatchEvent(SlotEvents.SHOW_MODAL_VIEW);
  }

  protected resizeView(): void {
    super.resizeView();
    UIUtil.adjustWidthHeightForMobile(this.guideRect);
    UIUtil.adjustWidthHeightForMobile(this.slideMaskRect);
    UIUtil.adjustElement(this.guideRect);
    UIUtil.adjustElement(this.slideMaskRect);
    this.resizeTitleAndBalance();
    this.adjustText();
  }

  protected changeCoinCashMode(): void {
    this.updateBalance();
    this.updateBuyBonusBets();
    const stakeTitle = Util.getContent("bet").toUpperCase();
    this.stakeTitleText.text = appModel.getCoinCashMode() === 2 ? stakeTitle + " " + "(" + appModel.currency + ")" : stakeTitle;
    this.resizeTitleAndBalance();
  }

  private resizeTitleAndBalance(): void {
    if (!this.buyBonustitleText || !this.balanceText) return;

    const gameWidth = UIUtil.getGameWidth();
    const gameHeight = UIUtil.getGameHeight();
    const { isDevice, isLandscape } = DeviceProxy.config;

    if (!isDevice) {
      UIUtil.setPercentageScale(this.buyBonustitleText, 0.4, 0.2, 1);
      this.buyBonustitleText.x = UIUtil.getPercentageWidth(0.5);
      this.buyBonustitleText.y = UIUtil.getPercentageHeight(0.06);

      this.balanceText.anchor.set(0.5, 0.5);
      UIUtil.setPercentageScale(this.balanceText, 0.3, 0.1, 1);
      this.balanceText.x = UIUtil.getPercentageWidth(0.01) + this.balanceText.width / 2;
      this.balanceText.y = UIUtil.getPercentageHeight(0.06);
    } else if (isLandscape) {
      UIUtil.setHeightPercentageScale(this.buyBonustitleText, 0.08);
      this.buyBonustitleText.x = UIUtil.getPercentageWidth(0.5);
      this.buyBonustitleText.y = UIUtil.getPercentageHeight(0.06);

      this.balanceText.anchor.set(0, 0.5);
      this.setPercentageScale(this.balanceText, 0.3, 0.1, 1);
      this.balanceText.x = this.bgRect.x;
      this.balanceText.y = UIUtil.getPercentageHeight(0.06);
    } else {
      UIUtil.setWidthPercentageScale(this.buyBonustitleText, 0.38);
      this.buyBonustitleText.x = UIUtil.getPercentageWidth(0.5);
      this.buyBonustitleText.y = this.bgRect.y - this.buyBonustitleText.height;

      this.balanceText.anchor.set(0.5, 0.5);
      UIUtil.setPercentageScale(this.balanceText, 0.6, 0.03, 1);
      this.balanceText.x = gameWidth / 2;
      this.betStakeContainer.y = this.bgRect.y + this.buyBonustitleText.height - 14;
      setTimeout(() => {
        this.betStakeContainer.y = this.bgRect.y + this.buyBonustitleText.height - 14;
        this.balanceText.y = this.balanceText.height / 2 + (this.betStakeContainer.height + this.betStakeContainer.y) + ((this.betStakeContainer.height + this.betStakeContainer.y) * 0.04);
      }, 0);
    }
  }

  private setPercentageScale(element, widthPerc, heightPerc, maxScale = 2) {
    let sc = 1/window.devicePixelRatio;
    element.scale.set(sc);
    const wsc = (UIUtil.getGameWidth() * widthPerc) / element.width;
    const hsc = (UIUtil.getGameHeight() * heightPerc) / element.height;
    sc = Math.min(wsc, hsc);
    sc = Math.min(sc, maxScale);
    element.scale.set(sc/window.devicePixelRatio);
  }
}
