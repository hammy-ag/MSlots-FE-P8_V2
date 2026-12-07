import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { BalanceComp } from "@core/views/comps/BalanceComp";
import { MenuComp } from "@brand/views/comps/MenuComp";
import { PixFancyButton } from "@core/pixiwrapper/PixFancyButton";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { PixText } from "@core/pixiwrapper/PixText";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { GameProxy } from "@core/models/GameConfigProxy";
import { UIUtil } from "@core/utils/UIUtilService";
import { Util } from "@core/utils/UtilService";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { Sine } from "gsap";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { SoundFactory } from "@core/sound/SoundServiceProxy";
import { AppEvents } from "@core/events/AppEvents";
import { RequestFullscreenCommand } from "@core/commands/action/RequestFullscreenCommand";
import { BetComp } from "@core/views/comps/BetComp";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { WrapperProxy } from "@brand/models/WrapperServiceProxy";
import { PROMO_FS_COUNT_CONFIG } from "@brand/config/PromoFSCountConfig";
import { PromoFSCountComp } from "@core/views/comps/PromoFSCountComp";
import { PROMO_FS_BUTTON_CONFIG } from "@brand/config/PromoFSButtonConfig";
import { PromoFSSpinButton } from "@core/views/comps/PromoFSSpinButton";
import { PromoFSBalanceComp } from "@core/views/comps/PromoFSBalanceComp";
import { PROMO_FS_TOTAL_WIN_CONFIG } from "@brand/config/PromoFSBalanceConfig";
import { PROMO_FS_SPIN_WIN_CONFIG } from "@brand/config/promoFSSpinWinConfig";
import { PromoFSSpinWinComp } from "@core/views/comps/PromoFSSpinWinComp";

enum SpinButtonEnum {
  ENABLE_SPIN,
  DISABLE_SPIN,
  STOP_SPIN,
  SPIN
}

export class ControlPanelView extends ResponsesiveChildrenView {
  public bgRect: PixGraphics;
  private balanceComp: BalanceComp;
  private menuComp: MenuComp;
  private soundOnBtn: PixFancyButton;
  private soundOffBtn: PixFancyButton;
  protected turboSelectedBtn: PixFancyButton;
  protected turboBtn: PixFancyButton;
  private cheatBtn: PixFancyButton;
  private menuBtn: PixFancyButton;
  private exitBtn: PixFancyButton;
  private devSettingsBtn: PixFancyButton;
  protected buybonusBtn: PixFancyButton;
  protected spinBtn: any;
  protected autoSpinBtn: PixFancyButton;
  protected spinGuideRect: any;
  public betBtnComp: BetComp;
  private clickOutsideHandler: any;
  protected autoCounter: PixSprite;
  protected autoCounterBG: PixSprite;
  protected autoCounterText: PixText;
  protected autoStopBtn: PixFancyButton;
  private bbButtonsArray: PixFancyButton[];
  private gameNameTxt: PixText;
  private gameLogo: PixSprite | PixSpine;
  private lightningBtn: PixFancyButton;
  protected isSpinning: boolean = false;
  private musicOnBtn: PixFancyButton;
  private musicOffBtn: PixFancyButton;
  private sfxOnBtn: PixFancyButton;
  private sfxOffBtn: PixFancyButton;
  private helpBtn: PixFancyButton;
  private replayBtn: PixFancyButton;
  private historyBtn: PixFancyButton;
  private fullscreenBtn: PixFancyButton;
  private smallscreenBtn: PixFancyButton;
  private soundBtnFlag: boolean = true;
  private menuBtnFlag: boolean;
  protected doubleTurboSelectedBtn: PixFancyButton;
  public panelBG: PixSprite;
  protected promoFSCountComp: PromoFSCountComp;
  protected promoFSSpinBtn: PromoFSSpinButton;
  protected promoFSBalanceComp: PromoFSBalanceComp;
  protected promoFSSpinWinComp: PromoFSSpinWinComp;
  private betDialogueOpened: boolean = false;
  private buyBonusDialogueOpened: boolean = false;

  constructor(config: any) {
    super(config);

    this.panelBG = this.elementsList["panelBG"];
    this.bgRect = this.elementsList["bgRect"];
    this.balanceComp = this.elementsList["balanceComp"];
    // this.menuComp = this.elementsList['menuComp'];
    this.exitBtn = this.elementsList["exitBtn"];
    this.buybonusBtn = this.elementsList["buybonusBtn"];
    this.devSettingsBtn = this.elementsList["devSettingsBtn"];
    this.soundOnBtn = this.elementsList["soundOnBtn"];
    this.soundOffBtn = this.elementsList["soundOffBtn"];
    this.turboBtn = this.elementsList["turboBtn"];
    this.turboSelectedBtn = this.elementsList["turboSelectedBtn"];
    this.doubleTurboSelectedBtn = this.elementsList["doubleTurboSelectedBtn"];
    this.cheatBtn = this.elementsList["cheatBtn"];
    this.menuBtn = this.elementsList["menuBtn"];
    this.spinBtn = this.elementsList["spinBtn"];
    this.spinGuideRect = this.spinBtn.elementsList["guideRect"];
    this.autoSpinBtn = this.elementsList["autoSpinBtn"];
    this.autoStopBtn = this.elementsList["autoStopBtn"];
    this.betBtnComp = this.elementsList["betBtnComp"];
    this.autoCounterBG = this.elementsList["autoCounter"].elementsList["autoCounterBG"];
    this.autoCounterText = this.elementsList["spinBtn"].elementsList["autoCounterText"];
    this.gameNameTxt = this.elementsList["gameNameTxt"];
    this.lightningBtn = this.elementsList["lightningBtn"];
    this.musicOnBtn = this.elementsList["musicOnBtn"];
    this.musicOffBtn = this.elementsList["musicOffBtn"];
    this.sfxOnBtn = this.elementsList["sfxOnBtn"];
    this.sfxOffBtn = this.elementsList["sfxOffBtn"];
    this.helpBtn = this.elementsList["helpBtn"];
    this.replayBtn = this.elementsList["replayBtn"];
    this.historyBtn = this.elementsList["historyBtn"];
    this.fullscreenBtn = this.elementsList["fullscreenBtn"];
    this.smallscreenBtn = this.elementsList["smallscreenBtn"];
    if (appModel.isReplayLaunch) {
      this.spinBtn.interactiveChildren = false;
    }
    // this.menuComp.visible = false;
    if (DeviceProxy.config.isDevice) {
      this.hideFullscreenButtonsOnMobile();
    }
    this.autoCounterText.visible = false;
    this.autoCounterBG.visible = false;

    this.hideBtnsAfterInitResponse();
    this.hideMenuButtons();
    EventHandler.addEventListener(SlotEvents.UPDATE_BALANCE_FOR_SPIN, this.updateBalanceForSpin.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_BALANCE_FOR_BB_SPIN, this.updateBalanceForBBSpin.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_BALANCE, this.updateBalance.bind(this));
    EventHandler.addEventListener(SlotEvents.SOUND_STATE_CHANGED, this.onSoundStateChanged.bind(this));
    EventHandler.addEventListener(SlotEvents.TURBO_STATE_CHANGED, this.onTurboStateChanged.bind(this));
    EventHandler.addEventListener(SlotEvents.HIDE_MENU, this.hideMenu.bind(this));

    EventHandler.addEventListener(SlotEvents.MENU_CLICKED, this.onMenuClicked.bind(this));
    EventHandler.addEventListener(SlotEvents.MENU_COMP_AMBIENT_SOUND_TOGGLED, this.onAmbientSoundToggled.bind(this));
    EventHandler.addEventListener(SlotEvents.MENU_COMP_SFX_SOUND_TOGGLED, this.onSfxSoundToggled.bind(this));

    EventHandler.addEventListener(SlotEvents.ENABLE_CONTROLPANEL, this.enablePanel.bind(this));
    EventHandler.addEventListener(SlotEvents.DISABLE_CONTROLPANEL, this.disablePanel.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_SPIN_BUTTON, this.showSpinButton.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_STOPSPIN_BUTTON, this.showStopSpinButton.bind(this));
    EventHandler.addEventListener(SlotEvents.DISABLE_STOPSPIN_BUTTON, this.disableStopSpinButton.bind(this));

    EventHandler.addEventListener(SlotEvents.AUTOPLAY_UPDATE_UI_START, this.updateUIForAutoStart.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_UPDATE_COUNT, this.updateUIAutoCount.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_ENDED, this.onAutoplayEnded.bind(this));
    EventHandler.addEventListener(SlotEvents.AUTOPLAY_UPDATE_UI_STOP, this.onAutoplayEnded.bind(this));

    EventHandler.addEventListener(SlotEvents.FREESPINS_UPDATE_UI_START, this.updateUIForFreeSpinsStart.bind(this));
    EventHandler.addEventListener(SlotEvents.FREESPINS_UPDATE_COUNT, this.updateUIFreeSpinsCount.bind(this));
    EventHandler.addEventListener(SlotEvents.FREESPINS_UPDATE_UI_END, this.onFreeSpinsEnded.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_FULLSCREEN_MODE, this.onFullScreenModeChange.bind(this));
    EventHandler.addEventListener(AppEvents.APP_RESIZE, this.resizeView.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_ERROR_POPUP, this.disableAllButtons.bind(this));
    EventHandler.addEventListener(SlotEvents.HIDE_ERROR_POPUP, this.disableAllButtons.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_UI_FOR_PROMO_FS_START, this.updatePromoFSView.bind(this))
    EventHandler.addEventListener(SlotEvents.UPDATE_RPOMO_BALANCE, this.updatePromoBalance.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_PROMO_FS_WIN, this.showPromofsWinAnim.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_UI_FOR_PROMO_FS_END, this.updatePromoFSEndView.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_BUY_BONUS_VIEW, () => this.onBuyBonusDialogueToggle(true));
    EventHandler.addEventListener(SlotEvents.HIDE_BUY_BONUS_VIEW, () => this.onBuyBonusDialogueToggle(false));
    EventHandler.addEventListener(SlotEvents.SHOW_BET_PANEL, () => this.onBetDialogueToggle(true));
    EventHandler.addEventListener(SlotEvents.HIDE_BET_PANEL, () => this.onBetDialogueToggle(false));
    if (appModel.getPromoFSData) {
      this.createPromoFSViewElement();
    }
    if (!appModel.getIsDevMode()) {
      this.removeChild(this.cheatBtn);
      this.removeChild(this.devSettingsBtn);
    }
    this.addKeyboardEvents();
    // this.createBBButtons();
    this.createGameTitle();
    // this.addChild(this.menuComp);
    this.resizeView()
    // setTimeout(() => this.resizeView(), 0);
    this.updateBalance();
    // this.updateBetText();
    EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
    this.disablePanel();
    if (appModel.isReplayLaunch) {
      this.disableAllButtons();
    }
    // this.addChild(this.bgRect);
    this.bgRect.interactive = false;
    UIUtil.addInteraction(this.bgRect, this.onStageClick.bind(this));
    this.setSoundInitialStates();
  }
  updatePromoFSEndView() {
    this.spinBtn.visible = true;
    this.autoSpinBtn.visible = true;
    this.balanceComp.visible = true;
    this.promoFSCountComp.visible = false;
    this.promoFSBalanceComp.visible = false;
    this.promoFSSpinBtn.visible = false;
    this.promoFSSpinWinComp.visible = false;
  }
  showPromofsWinAnim() {
    if (appModel.getPromoFSData) {
      if (!appModel.getIsFeatureTriggered() && !appModel.getIsFreeSpinsSession()) {
        if (appModel.getTumbleSpinWin()) {
          this.promoFSCountComp.playGiftBoxAnim();
          this.promoFSSpinWinComp.updateWin(appModel.getTumbleSpinWin());
        }
      }
    }
  }
  createPromoFSViewElement() {
    this.promoFSCountComp = UIUtil.getElement(PROMO_FS_COUNT_CONFIG);
    this.addChild(this.promoFSCountComp);

    this.promoFSSpinBtn = UIUtil.getElement(PROMO_FS_BUTTON_CONFIG);
    this.addChild(this.promoFSSpinBtn);

    this.promoFSBalanceComp = UIUtil.getElement(PROMO_FS_TOTAL_WIN_CONFIG);
    this.addChild(this.promoFSBalanceComp);

    this.promoFSSpinWinComp = UIUtil.getElement(PROMO_FS_SPIN_WIN_CONFIG);
    this.addChild(this.promoFSSpinWinComp);
  }
  showPromoBalanceAnimation() {
    if (!appModel.getIsFeatureTriggered() && !appModel.getIsFreeSpinsSession()) {
      if (appModel.getTotalCascadeWin()) {
        this.promoFSSpinWinComp.updateWin(appModel.getTotalCascadeWin(), true);
      }
    }
  }
  updatePromoFSView() {
    if (appModel.getPromoFSData) {
      if (appModel.getIsFeatureTriggered()) {
        if (!appModel.getIsFreeSpinsSession()) {
          this.promoFSCountComp.visible = false;
          this.spinBtn.visible = false;
          this.autoSpinBtn.visible = false;
          this.autoStopBtn.visible = false;
        } else {
          this.promoFSCountComp.visible = false;
          this.promoFSSpinBtn.visible = false;
          this.spinBtn.visible = true;
          this.autoSpinBtn.visible = true;
          this.autoStopBtn.visible = false;
        }
      } else {
        this.promoFSCountComp.visible = true;
        this.promoFSSpinBtn.visible = true;
        this.spinBtn.visible = false;
        this.autoSpinBtn.visible = false;
        this.autoStopBtn.visible = false;
      }
      this.balanceComp.visible = false;
      this.promoFSBalanceComp.updatePromoBalance();
      this.promoFSCountComp.initialPromoCount();
    }
  }

  onBetDialogueToggle(opened: boolean): void {
    this.betDialogueOpened = opened;
  }

  onBuyBonusDialogueToggle(opened: boolean): void {
    this.buyBonusDialogueOpened = opened;
  }

  setSoundInitialStates() {
    SoundFactory.ambientState = GameProxy.config.ambientSoundState;
    SoundFactory.sfxState = GameProxy.config.fxSoundState;
    this.onAmbientSoundToggled(SoundFactory.ambientState)
    this.onSfxSoundToggled(SoundFactory.sfxState)
    this.onSoundStateChanged(SoundFactory.ambientState || SoundFactory.sfxState)
  }

  private onStageClick() {
    if (appModel.getIsFreeSpinsSession() && appModel.spinResponseRecieved && this.spinBtn.spinState === SpinButtonEnum.SPIN) {
      this.spinBtn.spinState = SpinButtonEnum.DISABLE_SPIN;
      EventHandler.dispatchEvent(SlotEvents.QUICK_STOP_SPIN);
    } else if (appModel.getIsFreeSpinsSession() && appModel.spinResponseRecieved) {
      EventHandler.dispatchEvent("STOP_CASCADE_ANTICIPATION", true);
    }
  }
  protected disableAllButtons(flag: boolean = false): void {
    flag === true ? (flag = true) : (flag = false);
    if (!appModel.isReplayLaunch) {
      this.turboBtn.enabled = flag;
      this.devSettingsBtn.enabled = flag;
      this.fullscreenBtn.enabled = flag;
      this.soundOnBtn.enabled = flag;
      this.soundOffBtn.enabled = flag;
      this.menuBtn.enabled = flag;
    } else {
      this.soundOnBtn.enabled = true;
      this.fullscreenBtn.enabled = true;
      this.menuBtn.enabled = true;
    }
    this.spinBtn.setEnabled(flag);
    !flag ? this.disablePanel() : this.enablePanel();
    this.smallscreenBtn.enabled = appModel.isReplayLaunch ? true : flag;
    this.betBtnComp.setEnable(flag);
    this.balanceComp.setEnable(appModel.isReplayLaunch ? true : flag);
    this.exitBtn.enabled = flag;
    this.adjustText();
  }
  protected addKeyboardEvents(): void {
    window.addEventListener("keyup", this.handleKeyUp.bind(this));
    window.addEventListener("keypress", this.onKeyPress.bind(this));
    window.addEventListener("keydown", this.handleKeyDown.bind(this));
  }

  protected onKeyPress(e: any): void {
    if (e.keyCode == 13 || e.keyCode === 32) {
      // Handle freespin skip (mirrors onStageClick logic)
      if (!GameProxy.config.isSplashRemoved && !appModel.isReplayLaunch) {
        if (!GameProxy.config.isSplashReady) return;
        EventHandler.dispatchEvent(SlotEvents.SPLASH_START_CLICKED);
        return;
      }

      const wasSpinBtnClickable = !!(this.spinBtn && this.spinBtn.visible && this.spinBtn.enabled);

      EventHandler.dispatchEvent(SlotEvents.ON_SPACE_BUTTON_PRESS);

      if (appModel.spinResponseRecieved && this.spinBtn.spinState === SpinButtonEnum.SPIN) {
        this.spinBtn.spinState = SpinButtonEnum.DISABLE_SPIN;
        EventHandler.dispatchEvent(SlotEvents.QUICK_STOP_SPIN);
      } else if (appModel.spinResponseRecieved) {
        EventHandler.dispatchEvent("STOP_CASCADE_ANTICIPATION", true);
      }
      if (GameProxy.config.exterPageOpened) {
        return;
      }

      if (appModel.isReplayLaunch) {
        return;
      }

      if (this.betDialogueOpened || this.buyBonusDialogueOpened) {
        return;
      }

      if (wasSpinBtnClickable) {
        EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_CANCEL_CLICKED);
        this.spinBtn.onButtonClick();
      }
    }
  }
  protected handleKeyUp(e: any): void {
    if (e.key === "F11" || e.keyCode === 122) {
      e.preventDefault();
      RequestFullscreenCommand.execute(); // Always use the API, never native
    }
  }

  protected handleKeyDown(e: any): void {
    if (e.key === "F11" || e.keyCode === 122) {
      e.preventDefault(); // Block browser native F11 BEFORE it triggers
    }
  }

  hideBtnsAfterInitResponse() {
    if (!appModel.getHomeURL() || appModel.isReplayLaunch) {
      this.exitBtn.enabled = false;
      this.exitBtn.visible = false;
    }

    if (appModel.isReplayLaunch) {
      this.replayBtn.enabled = false;
      this.historyBtn.enabled = false;
      this.helpBtn.enabled = false;
      this.devSettingsBtn.visible = false;
      this.cheatBtn.visible = false;
    }

    if (!appModel.getIsBuyBonusAvailable()) {
      this.buybonusBtn.enabled = false;
      this.buybonusBtn.visible = false;
    }
  }

  protected createGameTitle() {
    if (GameProxy.config.gameLogo) {
      this.gameLogo = UIUtil.getElement(GameProxy.config.gameLogo);
      this.addChild(this.gameLogo);
      this.elementsList[this.gameLogo.configData.name] = this.gameLogo;
    }
  }
  protected createBBButtons(): void {
    // this.bbButtonsArray = [];
    // const len = GameProxy.config.buyBonusData?.features?.length || 0;
    // if (len > 0) {
    //   for (let k = 0; k < len; k++) {
    //     const btn = UIUtil.getElement(GameProxy.config.buyBonusData.features[k].btn);
    //     const bbBet = this.getMultiplier(GameProxy.config.buyBonusData.features[k].featureId) * appModel.getTotalBet();
    //     const bbBetAmt = Util.formatCurrency(bbBet);
    //     if (k == 0) {
    //       //btn.tText.text = Util.parseMessage(Util.getContent('BuyFreeSpinText'), [bbBetAmt]);
    //     } else {
    //       //btn.tText.text = Util.parseMessage(Util.getContent('BuySuperFreeSpinText'), [bbBetAmt]);
    //     }
    //     // this.bbButtonsArray.push(btn);
    //     // this.addChild(btn);
    //     // Connect the button's action command if it exists
    //     /*if (btn.configData && btn.configData.action && btn.configData.action.press) {
    //       btn.onPress.connect(() => {
    //         btn.configData.action.press.execute(btn);
    //       });
    //     }*/
    //     //btn.onPress.connect(this.onBBBtnClicked.bind(this));
    //   }
    // }
  }
  protected onBBBtnClicked(btn: any): void { }
  getMultiplier(featureId) {
    if (appModel.getbbBetMultiplierSettings()) {
      return appModel.getbbBetMultiplierSettings()[featureId];
    } else {
      return null;
    }
  }

  protected updateBalanceForSpin(): void {
    const newBalance = appModel.getBetDeductedBalance();
    this.updateBalance(newBalance);
  }
  protected updateBalanceForBBSpin(): void {
    this.spinBtn.setEnabled(false)
    const newBalance = appModel.getBetDeductedBalance();
    this.updateBalance(newBalance);
  }
  protected updatePromoBalance() {
    if (appModel.getPromoFSData) {
      this.promoFSBalanceComp.updatePromoBalance();
    }
  }
  protected updateBalance(value: number = undefined) {
    if (this.balanceComp) {
      this.balanceComp.updateBalance(value == undefined ? appModel.getBalance() : value);
    }
  }
  // protected updateTotalbet(value: number = null) {
  //   this.updateBetText();
  // }

  // protected updateBetText() {
  //   if (this.betBtn && this.betBtn.textView) {
  //     const totalBet = Util.formatCurrency(appModel.getTotalBet());
  //     const currency = appModel.currency;
  //     this.betBtn.textView.text = appModel.getCoinCashMode() === 2 ? `${currency} ${totalBet}` : `BET ${totalBet}`;
  //   }
  // }
  protected onSoundStateChanged(flag: boolean): void {
    this.soundOnBtn.visible = flag;
    this.soundOffBtn.visible = !flag;
    this.soundBtnFlag = flag;
  }
  protected onTurboStateChanged(count): void {
    switch (count) {
      case 0:
        this.turboBtn.visible = false;
        this.turboSelectedBtn.visible = true;
        this.doubleTurboSelectedBtn.visible = false;
        break;
      case 1:
        this.turboBtn.visible = false;
        this.turboSelectedBtn.visible = false;
        this.doubleTurboSelectedBtn.visible = true;
        break;
      case 2:
        this.turboBtn.visible = true;
        this.turboSelectedBtn.visible = false;
        this.doubleTurboSelectedBtn.visible = false;
        break;
    }
  }
  protected onFullScreenModeChange(flag: boolean): void {
    // Hide buttons on mobile devices
    if (DeviceProxy.config.isDevice) {
      this.hideFullscreenButtonsOnMobile();
      return;
    }
    // Toggle buttons on desktop
    if (flag) {
      this.fullscreenBtn.visible = false;
      this.smallscreenBtn.visible = true;
    } else {
      this.fullscreenBtn.visible = true;
      this.smallscreenBtn.visible = false;
    }
  }
  protected hideFullscreenButtonsOnMobile(): void {
    if (this.fullscreenBtn) {
      this.fullscreenBtn.visible = false;
    }
    if (this.smallscreenBtn) {
      this.smallscreenBtn.visible = false;
    }
  }
  hideMenu(): void {
    this.hideMenuButtons();
    // AnimationProxy.animateTween(this.menuComp, {
    //   duration: 0.25,
    //   x: UIUtil.getGameWidth(),
    //   ease: Sine.easeOut,
    //   onComplete: this.onMenuCompHidden.bind(this),
    // });
    this.removeClickOutsideListener();
  }
  onMenuClicked() {
    const isVisible =
      this.musicOnBtn.visible ||
      this.musicOffBtn.visible ||
      this.sfxOnBtn.visible ||
      this.sfxOffBtn.visible ||
      this.helpBtn.visible ||
      this.replayBtn.visible ||
      this.historyBtn.visible;
    if (!isVisible) {
      // Show buttons based on current sound states
      this.musicOnBtn.visible = SoundFactory.ambientState;
      this.musicOffBtn.visible = !SoundFactory.ambientState;
      this.sfxOnBtn.visible = SoundFactory.sfxState;
      this.sfxOffBtn.visible = !SoundFactory.sfxState;
      this.helpBtn.visible = true;
      this.replayBtn.visible = true;
      this.historyBtn.visible = true;
      this.menuBtnFlag = true;
      this.toggleSoundOnAndOffButtons(false);
      // this.resizeView();
      // this.resizeView();
      // this.resizeView();
      this.addClickOutsideListener();
    } else {
      this.hideMenuButtons();
      this.removeClickOutsideListener();
    }
  }

  protected toggleSoundOnAndOffButtons(flag: boolean): void {
    const { isDevice, isPortrait, isLandscape } = DeviceProxy.config;
    if (!isDevice) return;
    const showButtons = isLandscape || (isPortrait && flag);
    this.soundOnBtn.visible = showButtons && this.soundBtnFlag;
    this.soundOffBtn.visible = showButtons && !this.soundBtnFlag;
  }

  protected resizeView(): void {
    super.resizeView();
    this.toggleSoundOnAndOffButtons(!this.menuBtnFlag);
    const { isDevice, isPortrait } = DeviceProxy.config;
    if (isDevice) {
      if (isPortrait) {
        this.alignForMobilePortrait();
      } else {
        this.alignForMobileLandscape();
      }
    } else {
      this.alignForDesktop();
    }
    this.adjustText();
  }

  adjustText() {
    const { isDevice, isPortrait } = DeviceProxy.config;
    if (appModel.language == "bn") {
      if (this.buybonusBtn?.textView) {
        UIUtil.updateFontSize(this.buybonusBtn.textView as PixText, 50);
      }
    } else if (appModel.language == "zh" || appModel.language == "zh_hant") {
      if (this.buybonusBtn?.textView) {
        this.buybonusBtn.textView.scale.set(1);
      }
      if (this.buybonusBtn?.textView) {
        if (isDevice) {
          UIUtil.updateFontSize(this.buybonusBtn.textView as PixText, 30);
          UIUtil.updateWordWrapWidth(this.buybonusBtn.textView as PixText, 80);
        } else {
          UIUtil.updateFontSize(this.buybonusBtn.textView as PixText, 35);
          UIUtil.updateWordWrapWidth(this.buybonusBtn.textView as PixText, 100);
        }
      }
    } else if (appModel.language == "th") {
      if (this.buybonusBtn?.textView) {
        UIUtil.updateFontSize(this.buybonusBtn.textView as PixText, 40);
        UIUtil.updateWordWrapWidth(this.buybonusBtn.textView as PixText, 130);
      }
    } else if (appModel.language == "tr") {
      if (this.buybonusBtn?.textView) {
        UIUtil.updateFontSize(this.buybonusBtn.textView as PixText, 35);
      }
    }
  }

  protected hideMenuButtons(): void {
    this.menuBtnFlag = false;
    this.toggleSoundOnAndOffButtons(true);
    this.musicOnBtn.visible = false;
    this.musicOffBtn.visible = false;
    this.sfxOnBtn.visible = false;
    this.sfxOffBtn.visible = false;
    this.helpBtn.visible = false;
    this.replayBtn.visible = false;
    this.historyBtn.visible = false;
  }

  protected onAmbientSoundToggled(isOn: boolean): void {
    this.musicOnBtn.visible = isOn && this.menuBtnFlag;
    this.musicOffBtn.visible = !isOn && this.menuBtnFlag;
    WrapperProxy.setAmbientState(isOn);
    if (this.musicOnBtn.visible || this.sfxOnBtn.visible) {
      this.soundOnBtn.visible = true;
      this.soundOffBtn.visible = false;
    }
    this.resizeView();
  }

  protected onSfxSoundToggled(isOn: boolean): void {
    this.sfxOnBtn.visible = isOn && this.menuBtnFlag;
    this.sfxOffBtn.visible = !isOn && this.menuBtnFlag;
    WrapperProxy.setFXState(isOn);
    if (this.musicOnBtn.visible || this.sfxOnBtn.visible) {
      this.soundOnBtn.visible = true;
      this.soundOffBtn.visible = false;
    }
    this.resizeView();
  }
  protected onMenuCompHidden(): void {
    // this.menuComp.visible = false;
  }

  private addClickOutsideListener() {
    setTimeout(() => {
      this.clickOutsideHandler = (e: any) => {
        const { x, y } = e.global;
        let clickedOnButton = false;

        // Check if clicked on any menu button
        const buttons = [
          this.musicOnBtn,
          this.musicOffBtn,
          this.sfxOnBtn,
          this.sfxOffBtn,
          this.helpBtn,
          this.replayBtn,
          this.historyBtn,
          this.menuBtn,
        ];
        for (const btn of buttons) {
          if (btn && btn.visible) {
            const bounds = btn.getBounds();
            if (x >= bounds.x && x <= bounds.x + bounds.width && y >= bounds.y && y <= bounds.y + bounds.height) {
              clickedOnButton = true;
              break;
            }
          }
        }

        if (!clickedOnButton) {
          this.hideMenuButtons();
          this.removeClickOutsideListener();
        }
      };
      if (this.parent) {
        (this.parent as any).eventMode = "static";
        this.parent.on("pointerdown", this.clickOutsideHandler);
      }
    }, 100);
  }

  private removeClickOutsideListener() {
    if (this.clickOutsideHandler && this.parent) {
      this.parent.off("pointerdown", this.clickOutsideHandler);
      (this.parent as any).eventMode = "auto";
      this.clickOutsideHandler = null;
    }
  }

  protected enablePanel(): void {
    if (this.spinBtn && typeof this.spinBtn.enable === "function") {
      this.spinBtn.enable();
    }
    if (this.lightningBtn) {
      this.lightningBtn.enabled = true;
    }
    this.autoSpinBtn.enabled = !appModel.isReplayLaunch;
    this.autoSpinBtn.visible = true;
    this.betBtnComp.setEnable(!appModel.isReplayLaunch);
    this.buybonusBtn.enabled = true;
    this.menuBtn.enabled = true;
  }
  protected disablePanel(): void {
    if (this.lightningBtn) {
      this.lightningBtn.enabled = false;
    }
    this.autoSpinBtn.enabled = false;
    this.buybonusBtn.enabled = false;
    this.autoSpinBtn.visible = !appModel.getIsAutoSession() && !appModel.isPromoFSSpinSession;
    this.betBtnComp.setEnable(false);
  }

  protected showSpinButton(): void {
    this.isSpinning = false;
    if (this.spinBtn && typeof this.spinBtn.showUpState === "function") {
      this.spinBtn.showUpState();
    }
    this.autoSpinBtn.visible = !appModel.getIsAutoSession() && !appModel.isPromoFSSpinSession;
  }
  protected showStopSpinButton(): void {
    this.isSpinning = true;
    if (this.spinBtn && typeof this.spinBtn.enable === "function") {
      this.spinBtn.enable();
    }
    this.autoSpinBtn.visible = true;
    this.autoSpinBtn.enabled = false;
  }
  protected disableStopSpinButton(): void {
    this.showSpinButton();
  }

  protected updateUIForAutoStart(): void {
    this.autoCounterBG.visible = true;
    this.autoCounterText.visible = true;
    this.autoSpinBtn.visible = !appModel.getIsAutoSession();
    this.autoStopBtn.visible = appModel.getIsAutoSession();
    this.adjustAutoCounterText();
    this.resizeView();
  }

  protected updateUIAutoCount(): void {
    this.spinBtn.setEnabled(false);
    this.autoCounterText.text = appModel.getAutoSpinRemainingCount();
    this.adjustAutoCounterText();
  }
  protected adjustAutoCounterText() { }
  // Re-enable control panel buttons when autoplay completes
  protected onAutoplayEnded(): void {
    this.showSpinButton();
    this.autoSpinBtn.visible = true;
    this.autoStopBtn.visible = false;
    this.autoCounterBG.visible = false;
    this.autoCounterText.visible = appModel.getIsAutoSession() || appModel.getIsFreeSpinsSession();
    this.adjustAutoCounterText();
  }

  protected updateUIForFreeSpinsStart(): void {
    this.bgRect.interactive = true;
    this.autoCounterBG.visible = true;
    this.autoCounterText.visible = true;
    this.autoSpinBtn.visible = !appModel.getIsAutoSession();
    this.autoSpinBtn.enabled = !appModel.getIsFreeSpinsSession();
    this.autoStopBtn.visible = appModel.getIsAutoSession() && appModel.getIsFreeSpinsSession();
    this.betBtnComp.setEnable(false);
    this.adjustAutoCounterText();
    this.updatePromoFSView();
    appModel.isPromoFSSpinSession = false;
    // this.autoCounterText.scale.set(1);
  }

  protected updateUIFreeSpinsCount(): void {
    this.spinBtn.spinState = SpinButtonEnum.SPIN;
    this.autoCounterText.text = appModel.getCurrentFreeSpin() + '/' + appModel.getTotalFreespins();
    this.adjustAutoCounterText();
  }

  protected onFreeSpinsEnded(): void {
    this.showSpinButton();
    this.bgRect.interactive = false;
    this.autoSpinBtn.visible = true;
    this.autoCounterBG.visible = false;
    this.autoCounterText.visible = appModel.getIsAutoSession() || appModel.getIsFreeSpinsSession();
    if (appModel.getPromoFSData) {
      const fsWin = appModel.fsInfo.totalWin;
      this.promoFSSpinWinComp.updateWin(fsWin, true);
    }
    // this.enablePanel();
  }

  protected repositionView() {
    super.repositionView();
    this.bgRect.width = UIUtil.getGameWidth();
    this.bgRect.height = UIUtil.getGameHeight();
    const { isDevice, isPortrait } = DeviceProxy.config;
    if (isDevice) {
      if (isPortrait) {
        this.alignForMobilePortrait();
      } else {
        this.alignForMobileLandscape();
      }
    } else {
      this.alignForDesktop();
    }
  }
  public alignForDesktop() {
    UIUtil.setPercentageScale(this.spinBtn, 0.12, 0.22, 1);
    this.spinBtn.x =
      this.spinBtn.width * this.spinBtn.scale.x * 0.5 +
      UIUtil.getGameWidth() -
      this.spinBtn.width * this.spinBtn.scale.x -
      UIUtil.getPercentageWidth(0.02);
    this.spinBtn.y =
      this.spinBtn.height * this.spinBtn.scale.y * 0.5 +
      (UIUtil.getGameHeight() - this.spinBtn.height * this.spinBtn.scale.y) / 2;
    UIUtil.setPercentageScale(this.autoCounterBG, 0.12, 0.22, 1);
    this.autoCounterBG.x = this.spinBtn.x;
    this.autoCounterBG.y = this.spinBtn.y;

    UIUtil.setPercentageScale(this.autoSpinBtn, 0.05, 0.09, 1);
    this.autoSpinBtn.x = this.spinBtn.x;
    this.autoSpinBtn.y =
      this.spinBtn.y +
      this.spinBtn.height * this.spinBtn.scale.y * 0.5 +
      this.autoSpinBtn.height * this.autoSpinBtn.scale.y * 0.5 +
      UIUtil.getPercentageHeight(0.03);
    UIUtil.setSameProps(this.autoStopBtn, this.autoSpinBtn);
    UIUtil.setPercentageScale(this.turboBtn, 0.05, 0.09, 1);
    this.turboBtn.x = this.spinBtn.x;
    this.turboBtn.y =
      this.spinBtn.y -
      (this.spinBtn.height * this.spinBtn.scale.y * 0.5 + this.autoSpinBtn.height * this.autoSpinBtn.scale.y * 0.5) -
      UIUtil.getPercentageHeight(0.03);
    UIUtil.setSameProps(this.doubleTurboSelectedBtn, this.turboBtn);
    UIUtil.setSameProps(this.turboSelectedBtn, this.turboBtn);

    UIUtil.setPercentageScale(this.menuBtn, 0.05, 0.09, 1);
    this.menuBtn.x = UIUtil.getGameWidth() - this.menuBtn.width * 0.5 - UIUtil.getPercentageWidth(0.01);
    this.menuBtn.y = UIUtil.getPercentageHeight(0.02) + this.menuBtn.height * 0.5;

    UIUtil.setPercentageScale(this.soundOnBtn, 0.05, 0.09, 1);
    this.soundOnBtn.x = this.menuBtn.x - this.soundOnBtn.width - UIUtil.getPercentageWidth(0.01);
    this.soundOnBtn.y = this.menuBtn.y;
    UIUtil.setSameProps(this.soundOffBtn, this.soundOnBtn);

    UIUtil.setPercentageScale(this.fullscreenBtn, 0.05, 0.09, 1);
    this.fullscreenBtn.x = this.soundOnBtn.x - this.fullscreenBtn.width - UIUtil.getPercentageWidth(0.01);
    this.fullscreenBtn.y = this.menuBtn.y;

    UIUtil.setPercentageScale(this.smallscreenBtn, 0.05, 0.09, 1);
    this.smallscreenBtn.x = this.fullscreenBtn.x;
    this.smallscreenBtn.y = this.fullscreenBtn.y;

    UIUtil.setPercentageScale(this.musicOnBtn, 0.05, 0.09, 1);
    this.musicOnBtn.x = this.menuBtn.x;
    this.musicOnBtn.y = this.menuBtn.y + this.menuBtn.height + UIUtil.getGameHeight() * 0.01;
    UIUtil.setSameProps(this.musicOffBtn, this.musicOnBtn);

    UIUtil.setPercentageScale(this.sfxOnBtn, 0.05, 0.09, 1);
    this.sfxOnBtn.x = this.musicOnBtn.x - this.sfxOnBtn.width;
    this.sfxOnBtn.y = this.musicOnBtn.y;
    UIUtil.setSameProps(this.sfxOffBtn, this.sfxOnBtn);

    UIUtil.setPercentageScale(this.helpBtn, 0.05, 0.09, 1);
    this.helpBtn.x = this.sfxOnBtn.x - this.helpBtn.width;
    this.helpBtn.y = this.musicOnBtn.y;

    UIUtil.setPercentageScale(this.replayBtn, 0.05, 0.09, 1);
    this.replayBtn.x = this.helpBtn.x - this.replayBtn.width;
    this.replayBtn.y = this.musicOnBtn.y;

    UIUtil.setPercentageScale(this.historyBtn, 0.05, 0.09, 1);
    // if (appModel.getIsReplay()) {
    this.historyBtn.x = this.replayBtn.x - this.historyBtn.width;
    // } else {
    // this.historyBtn.x = this.replayBtn.x;
    // }
    this.historyBtn.y = this.musicOnBtn.y;

    UIUtil.setPercentageScale(this.exitBtn, 0.05, 0.09, 1);
    this.exitBtn.x = this.exitBtn.width * 0.5 + UIUtil.getPercentageWidth(0.01);
    this.exitBtn.y = this.exitBtn.height * 0.5 + UIUtil.getPercentageHeight(0.02);

    UIUtil.setPercentageScale(this.cheatBtn, 0.05, 0.09, 1);
    this.cheatBtn.x = this.exitBtn.x + this.cheatBtn.width + UIUtil.getPercentageWidth(0.01);
    this.cheatBtn.y = this.exitBtn.y;

    UIUtil.setPercentageScale(this.betBtnComp, 0.14, 0.09, 1);
    this.betBtnComp.x = UIUtil.getGameWidth() - this.betBtnComp.width * 0.5 - UIUtil.getPercentageWidth(0.01);
    this.betBtnComp.y = UIUtil.getGameHeight() - this.betBtnComp.height * 0.5 - UIUtil.getPercentageHeight(0.02);

    UIUtil.setPercentageScale(this.balanceComp, 0.3, 0.14, 1);
    this.balanceComp.scale.set(this.exitBtn.scale.x);
    this.balanceComp.x = this.exitBtn.x - this.exitBtn.width / 2;
    this.balanceComp.y = UIUtil.getGameHeight() - this.betBtnComp.height - UIUtil.getPercentageHeight(0.01);

    UIUtil.setPercentageScale(this.buybonusBtn, 0.05, 0.09, 1);
    this.buybonusBtn.x = UIUtil.getPercentageWidth(0.01) + this.buybonusBtn.width * 0.5;
    this.buybonusBtn.y = this.balanceComp.y - this.buybonusBtn.height * 0.5 - UIUtil.getPercentageHeight(0.02);

    UIUtil.setPercentageScale(this.devSettingsBtn, 0.05, 0.09, 1);
    this.devSettingsBtn.x = this.buybonusBtn.x;
    if (appModel.getIsBuyBonusAvailable()) {
      this.devSettingsBtn.y = this.buybonusBtn.y - this.devSettingsBtn.height - UIUtil.getPercentageHeight(0.02);
    } else {
      this.devSettingsBtn.y = this.buybonusBtn.y;
    }
    if (appModel.getPromoFSData) {
      UIUtil.setPercentageScale(this.promoFSCountComp, 0.15, 0.15, 1);
      this.promoFSCountComp.x = UIUtil.getGameWidth() - this.promoFSCountComp.width - UIUtil.getPercentageWidth(0.01);
      this.promoFSCountComp.y = this.betBtnComp.y - this.betBtnComp.height * 2;

      UIUtil.setPercentageScale(this.promoFSBalanceComp, 0.3, 0.14, 1);
      this.promoFSBalanceComp.scale.set(this.exitBtn.scale.x)
      this.promoFSBalanceComp.x = this.exitBtn.x - this.exitBtn.width / 2;
      this.promoFSBalanceComp.y = UIUtil.getGameHeight() - this.betBtnComp.height - UIUtil.getPercentageHeight(0.01);

      UIUtil.setPercentageScale(this.promoFSSpinWinComp, 0.3, 0.14, 1);
      this.promoFSSpinWinComp.scale.set(this.exitBtn.scale.x)
      this.promoFSSpinWinComp.x = (this.promoFSBalanceComp.width - this.promoFSSpinWinComp.width * 0.5) / 2;
      this.promoFSSpinWinComp.y = this.promoFSBalanceComp.y - this.promoFSBalanceComp.height * 0.5 - UIUtil.getPercentageHeight(0.01);
    }
    this.promoSpinBtnPosOnResize();
  }
  public alignForMobileLandscape() {
    UIUtil.setPercentageScale(this.spinBtn, 0.12, 0.26, 1);
    this.spinBtn.x =
      this.spinBtn.width * this.spinBtn.scale.x * 0.5 +
      UIUtil.getGameWidth() -
      this.spinBtn.width * this.spinBtn.scale.x -
      UIUtil.getPercentageWidth(0.02);
    this.spinBtn.y =
      this.spinBtn.height * this.spinBtn.scale.y * 0.5 +
      (UIUtil.getGameHeight() - this.spinBtn.height * this.spinBtn.scale.y) / 2;

    UIUtil.setPercentageScale(this.autoCounterBG, 0.12, 0.26, 1);
    this.autoCounterBG.x = this.spinBtn.x;
    this.autoCounterBG.y = this.spinBtn.y;

    UIUtil.setPercentageScale(this.autoSpinBtn, 0.06, 0.13, 1.5);
    this.autoSpinBtn.x = this.spinBtn.x;
    this.autoSpinBtn.y =
      this.spinBtn.y +
      this.spinBtn.height * this.spinBtn.scale.y * 0.5 +
      this.autoSpinBtn.height * this.autoSpinBtn.scale.y * 0.5 +
      UIUtil.getPercentageHeight(0.03);
    UIUtil.setSameProps(this.autoStopBtn, this.autoSpinBtn);
    UIUtil.setPercentageScale(this.turboBtn, 0.06, 0.13, 1.5);
    this.turboBtn.x = this.spinBtn.x;
    this.turboBtn.y =
      this.spinBtn.y -
      (this.spinBtn.height * this.spinBtn.scale.y * 0.5 + this.autoSpinBtn.height * this.autoSpinBtn.scale.y * 0.5) -
      UIUtil.getPercentageHeight(0.03);
    UIUtil.setSameProps(this.turboSelectedBtn, this.turboBtn);
    UIUtil.setSameProps(this.doubleTurboSelectedBtn, this.turboBtn);

    UIUtil.setPercentageScale(this.menuBtn, 0.06, 0.13, 1.5);
    this.menuBtn.x = UIUtil.getGameWidth() - this.menuBtn.width * 0.5 - UIUtil.getPercentageWidth(0.01);
    this.menuBtn.y = UIUtil.getPercentageHeight(0.02) + this.menuBtn.height * 0.5;

    UIUtil.setPercentageScale(this.soundOnBtn, 0.06, 0.13, 1.5);
    this.soundOnBtn.x = this.menuBtn.x - this.soundOnBtn.width - UIUtil.getPercentageWidth(0.01);
    this.soundOnBtn.y = this.menuBtn.y;
    UIUtil.setSameProps(this.soundOffBtn, this.soundOnBtn);

    UIUtil.setPercentageScale(this.musicOnBtn, 0.06, 0.13, 1.5);
    this.musicOnBtn.x = this.menuBtn.x;
    this.musicOnBtn.y =
      this.menuBtn.y + this.menuBtn.height * 0.5 + this.musicOnBtn.height * 0.5 + UIUtil.getPercentageHeight(0.01);
    UIUtil.setSameProps(this.musicOffBtn, this.musicOnBtn);

    UIUtil.setPercentageScale(this.sfxOnBtn, 0.06, 0.13, 1.5);
    this.sfxOnBtn.x = this.musicOnBtn.x - this.sfxOnBtn.width;
    this.sfxOnBtn.y = this.musicOnBtn.y;
    UIUtil.setSameProps(this.sfxOffBtn, this.sfxOnBtn);

    UIUtil.setPercentageScale(this.helpBtn, 0.06, 0.13, 1.5);
    this.helpBtn.x = this.sfxOnBtn.x - this.helpBtn.width;
    this.helpBtn.y = this.musicOnBtn.y;

    UIUtil.setPercentageScale(this.replayBtn, 0.06, 0.13, 1.5);
    this.replayBtn.x = this.helpBtn.x - this.replayBtn.width;
    this.replayBtn.y = this.musicOnBtn.y;

    UIUtil.setPercentageScale(this.historyBtn, 0.06, 0.13, 1.5);
    // if (appModel.getIsReplay()) {
    this.historyBtn.x = this.replayBtn.x - this.historyBtn.width;
    // } else {
    //   this.historyBtn.x = this.replayBtn.x;
    // }
    this.historyBtn.y = this.musicOnBtn.y;

    this.fullscreenBtn.visible = false;
    this.smallscreenBtn.visible = false;

    UIUtil.setPercentageScale(this.exitBtn, 0.06, 0.13, 1.5);
    this.exitBtn.x = this.exitBtn.width * 0.5 + UIUtil.getPercentageWidth(0.01);
    this.exitBtn.y = this.exitBtn.height * 0.5 + UIUtil.getPercentageHeight(0.02);

    UIUtil.setPercentageScale(this.cheatBtn, 0.06, 0.13, 1.5);
    this.cheatBtn.x = this.exitBtn.x + this.cheatBtn.width + UIUtil.getPercentageWidth(0.01);
    this.cheatBtn.y = this.exitBtn.y;

    this.balanceComp.scale.set(1);
    this.balanceComp.scale.set(this.exitBtn.scale.y);
    this.balanceComp.x = this.exitBtn.x - this.exitBtn.width / 2;
    this.balanceComp.y = UIUtil.getGameHeight() - this.balanceComp.height - UIUtil.getPercentageHeight(0.02);

    this.betBtnComp.scale.set(this.balanceComp.scale.x);
    this.betBtnComp.x = UIUtil.getGameWidth() - this.betBtnComp.width * 0.5 - UIUtil.getPercentageWidth(0.01);
    this.betBtnComp.y = UIUtil.getGameHeight() - this.betBtnComp.height * 0.5 - UIUtil.getPercentageHeight(0.02);

    UIUtil.setPercentageScale(this.buybonusBtn, 0.06, 0.13, 1.5);
    this.buybonusBtn.x = UIUtil.getPercentageWidth(0.01) + this.buybonusBtn.width * 0.5;
    this.buybonusBtn.y = this.balanceComp.y - this.buybonusBtn.height * 0.5 - UIUtil.getPercentageHeight(0.02);

    UIUtil.setPercentageScale(this.devSettingsBtn, 0.06, 0.13, 1.5);
    this.devSettingsBtn.x = this.buybonusBtn.x;
    if (appModel.getIsBuyBonusAvailable()) {
      this.devSettingsBtn.y = this.buybonusBtn.y - this.devSettingsBtn.height - UIUtil.getPercentageHeight(0.02);
    } else {
      this.devSettingsBtn.y = this.buybonusBtn.y;
    }
    this.promoFsCountCompResizePos();
    this.promoSpinBtnPosOnResize();
  }
  public alignForMobilePortrait() {
    UIUtil.setPercentageScale(this.spinBtn, 0.29, 0.14, 1.5);
    this.spinBtn.x = UIUtil.getGameWidth() / 2;
    this.spinBtn.y = UIUtil.getGameHeight() * 0.8;
    UIUtil.setPercentageScale(this.autoCounterBG, 0.29, 0.14, 1.5);
    this.autoCounterBG.x = this.spinBtn.x;
    this.autoCounterBG.y = this.spinBtn.y;

    UIUtil.setPercentageScale(this.turboBtn, 0.13, 0.06, 1.5);
    this.turboBtn.x = UIUtil.getGameWidth() * 0.03 + this.turboBtn.width * this.turboBtn.scale.x * 0.5;
    this.turboBtn.y =
      this.spinBtn.y + this.turboBtn.height * this.turboBtn.scale.y * 0.5 + UIUtil.getPercentageHeight(0.01);
    UIUtil.setSameProps(this.turboSelectedBtn, this.turboBtn);
    UIUtil.setSameProps(this.doubleTurboSelectedBtn, this.turboBtn);

    UIUtil.setPercentageScale(this.autoSpinBtn, 0.13, 0.06, 1.5);
    this.autoSpinBtn.x =
      UIUtil.getGameWidth() - this.autoSpinBtn.width * this.autoSpinBtn.scale.x * 0.5 - UIUtil.getPercentageWidth(0.03);
    this.autoSpinBtn.y = this.spinBtn.y;
    UIUtil.setSameProps(this.autoStopBtn, this.autoSpinBtn);

    UIUtil.setPercentageScale(this.buybonusBtn, 0.13, 0.06, 1.5);
    this.buybonusBtn.x = this.turboBtn.x;
    this.buybonusBtn.y =
      this.spinBtn.y - this.buybonusBtn.height * this.buybonusBtn.scale.y * 0.5 - UIUtil.getPercentageHeight(0.01);

    UIUtil.setPercentageScale(this.menuBtn, 0.13, 0.06, 1.5);
    this.menuBtn.x = UIUtil.getGameWidth() - this.menuBtn.width * 0.5 - UIUtil.getPercentageWidth(0.03);
    this.menuBtn.y = UIUtil.getPercentageHeight(0.01) + this.menuBtn.height * 0.5;

    UIUtil.setPercentageScale(this.soundOnBtn, 0.13, 0.06, 1.5);
    this.soundOnBtn.x = this.menuBtn.x;
    this.soundOnBtn.y = this.menuBtn.y + this.soundOnBtn.height + UIUtil.getGameHeight() * 0.01;
    UIUtil.setSameProps(this.soundOffBtn, this.soundOnBtn);

    UIUtil.setPercentageScale(this.historyBtn, 0.13, 0.06, 1.5);
    this.historyBtn.x = this.menuBtn.x;
    this.historyBtn.y =
      this.menuBtn.y + this.menuBtn.height * 0.5 + this.historyBtn.height * 0.5 + UIUtil.getPercentageHeight(0.01);

    UIUtil.setPercentageScale(this.replayBtn, 0.13, 0.06, 1.5);
    this.replayBtn.x = this.historyBtn.x;
    this.replayBtn.y = this.historyBtn.y + this.replayBtn.height;

    UIUtil.setPercentageScale(this.helpBtn, 0.13, 0.06, 1.5);
    this.helpBtn.x = this.replayBtn.x;
    // if (appModel.getIsReplay()) {
    this.helpBtn.y = this.replayBtn.y + this.helpBtn.height;
    // } else {
    //   this.helpBtn.y = this.replayBtn.y;
    // }

    UIUtil.setPercentageScale(this.sfxOnBtn, 0.13, 0.06, 1.5);
    this.sfxOnBtn.x = this.helpBtn.x;
    this.sfxOnBtn.y = this.helpBtn.y + this.sfxOnBtn.height;
    UIUtil.setSameProps(this.sfxOffBtn, this.sfxOnBtn);

    UIUtil.setPercentageScale(this.musicOnBtn, 0.13, 0.06, 1.5);
    this.musicOnBtn.x = this.sfxOnBtn.x;
    this.musicOnBtn.y = this.sfxOnBtn.y + this.musicOnBtn.height;
    UIUtil.setSameProps(this.musicOffBtn, this.musicOnBtn);

    this.fullscreenBtn.visible = false;
    this.smallscreenBtn.visible = false;

    UIUtil.setPercentageScale(this.exitBtn, 0.13, 0.06, 1.5);
    this.exitBtn.x = UIUtil.getPercentageWidth(0.03) + this.exitBtn.width * 0.5;
    this.exitBtn.y = UIUtil.getPercentageHeight(0.01) + this.exitBtn.height * 0.5;

    UIUtil.setPercentageScale(this.devSettingsBtn, 0.13, 0.06, 1.5);
    this.devSettingsBtn.x = this.exitBtn.x;
    this.devSettingsBtn.y = this.exitBtn.y + this.devSettingsBtn.height + UIUtil.getGameHeight() * 0.01;

    UIUtil.setPercentageScale(this.cheatBtn, 0.13, 0.06, 1.5);
    this.cheatBtn.x = this.devSettingsBtn.x;
    this.cheatBtn.y = this.devSettingsBtn.y + this.cheatBtn.height + UIUtil.getGameHeight() * 0.01;

    UIUtil.setPercentageScale(this.balanceComp, 0.44, 0.06, 1.5);
    this.balanceComp.x = UIUtil.getGameWidth() * 0.03;
    this.balanceComp.y = UIUtil.getGameHeight() - this.balanceComp.height - UIUtil.getPercentageHeight(0.02);

    this.betBtnComp.scale.set(this.balanceComp.scale.x);
    this.betBtnComp.x = UIUtil.getGameWidth() - this.betBtnComp.width * 0.5 - UIUtil.getPercentageWidth(0.03);
    this.betBtnComp.y = this.balanceComp.y + this.betBtnComp.height * 0.5;
    this.promoFsCountCompResizePos();
    this.promoSpinBtnPosOnResize();
  }
  promoFsCountCompResizePos() {
    if (appModel.getPromoFSData) {
      if (DeviceProxy.config.isPortrait) {
        this.promoFSCountComp.scale.set(this.balanceComp.scale.x * 0.98);
        this.promoFSCountComp.x = this.betBtnComp.x - this.promoFSCountComp.width * 0.54;
        this.promoFSCountComp.y = this.betBtnComp.y - this.betBtnComp.height * 1.82;

        UIUtil.setPercentageScale(this.promoFSBalanceComp, 0.44, 0.06, 1.5);
        this.promoFSBalanceComp.x = UIUtil.getGameWidth() * 0.03;
        if (DeviceProxy.config.isIOSDevice) {
          this.promoFSBalanceComp.y = UIUtil.getGameHeight() - this.promoFSBalanceComp.height - UIUtil.getPercentageHeight(0.02);
        } else {
          this.promoFSBalanceComp.y = UIUtil.getGameHeight() - this.promoFSBalanceComp.height - UIUtil.getPercentageHeight(0.02);
        }
        this.setPercentageScale(this.promoFSSpinWinComp, 0.44, 0.06, 1.5);
        this.promoFSSpinWinComp.x = (this.promoFSBalanceComp.width - this.promoFSSpinWinComp.width * 0.5) / 2;
        this.promoFSSpinWinComp.y = this.promoFSBalanceComp.y - this.promoFSBalanceComp.height * 0.5 - UIUtil.getPercentageHeight(0.01);

      } else {
        this.promoFSBalanceComp.scale.set(1);
        this.promoFSBalanceComp.scale.set(this.exitBtn.scale.x, this.exitBtn.scale.y);
        this.promoFSBalanceComp.x = this.exitBtn.x - this.exitBtn.width / 2;
        this.promoFSBalanceComp.y = UIUtil.getGameHeight() - this.promoFSBalanceComp.height - UIUtil.getPercentageHeight(0.02);

        // UIUtil.setPercentageScale(this.promoFSCountComp, 0.15, 0.15, 1);
        this.promoFSCountComp.scale.set(this.betBtnComp.scale.x * 1.01);
        this.promoFSCountComp.x = UIUtil.getGameWidth() - this.promoFSCountComp.width - UIUtil.getPercentageWidth(0.008);
        this.promoFSCountComp.y = this.betBtnComp.y - this.betBtnComp.height * 1.8;

        this.promoFSSpinWinComp.scale.set(this.promoFSBalanceComp.scale.x / 1.3)
        this.promoFSSpinWinComp.x = (this.promoFSBalanceComp.width - this.promoFSSpinWinComp.width * 0.5) / 2;
        this.promoFSSpinWinComp.y = this.promoFSBalanceComp.y - this.promoFSBalanceComp.height * 0.5 - UIUtil.getPercentageHeight(0.01);
      }
    }
  }
  setPercentageScale(element, widthPerc, heightPerc, maxScale = 2) {
    element.scale.set(1);
    let sc = 1;
    const wsc = (UIUtil.getGameWidth() * widthPerc) / element.width;
    const hsc = (UIUtil.getGameHeight() * heightPerc) / element.height;
    sc = Math.min(wsc, hsc);
    maxScale = maxScale / window.devicePixelRatio;
    sc = Math.min(sc, maxScale);
    element.scale.set(sc);
  }
  promoSpinBtnPosOnResize() {
    if (appModel.getPromoFSData) {
      this.promoFSSpinBtn.scale.set(this.spinBtn.scale.x * 0.3, this.spinBtn.scale.y * 0.3);
      this.promoFSSpinBtn.x = this.spinBtn.x;
      this.promoFSSpinBtn.y = this.spinBtn.y + this.promoFSSpinBtn.height * 0.0515;
    }
  }
}
