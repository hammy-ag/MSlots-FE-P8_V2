import { StandardView } from '@core/pixiwrapper/StandardView';
import { PixText } from '@core/pixiwrapper/PixText';
import { Util } from '@core/utils/UtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { PixFancyButton } from '@core/pixiwrapper/PixFancyButton';
import { appModel } from '@core/models/services/AppModelService';
import { ActionCommand } from '@core/commands/core/ActionCommand';
import { UIUtil } from '@core/utils/UIUtilService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';

export class BuyBonusCard extends StandardView {
  public betPanelBg: any;
  private bbTitleText: PixText;
  private bbDescription: PixText;
  private buyBonusIcon: any;
  private bonusCardSymbMask: any;
  private bbBetText: PixText;
  private buyBtn: PixFancyButton;

  constructor(config: any) {
    super(config);

    this.betPanelBg = this.elementsList['betPanelBg'];
    this.bbTitleText = this.elementsList['bbTitleText'];
    this.bbDescription = this.elementsList['bbDescription'];
    this.buyBonusIcon = this.elementsList['buyBonusIcon'];
    this.bonusCardSymbMask = this.elementsList["bonusCardSymbMask"];
    this.bbBetText = this.elementsList['bbBetText'];
    this.buyBtn = this.elementsList['buyBtn'];
    this.buyBonusIcon.mask = this.bonusCardSymbMask;

    this.initCard();
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));
    EventHandler.addEventListener(SlotEvents.UPDATE_TOTALBET, this.updatePrice.bind(this));
    this.adjustText();
  }

  private adjustText(): void {
    if (appModel.language == 'ms') {
      const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
      UIUtil.updateFontSize(this.bbTitleText, 25);
      if (DeviceProxy.config.isDevice) {
        this.bbTitleText.scale.set(1);
        UIUtil.updateFontSize(this.bbTitleText, 38);
      }
    }
    if (appModel.language == 'my') {
      const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
      if (isPortrait) {
        UIUtil.updateFontSize(this.bbDescription, 18);
        UIUtil.setPositionY(this.bbDescription, 80);

      }
    }
  }

  // ─── Initialisation ────────────────────────────────────────────────────────

  private initCard(): void {
    this.onInitialViewCreated();
    this.updatePrice();
  }

  protected onInitialViewCreated(): void {
    this.layoutCard();
  }

  private layoutCard(): void {
    if (!this.betPanelBg) return;

    const bgW = this.betPanelBg.width;
    const bgH = this.betPanelBg.height;
    const lang = appModel.language ?? '';

    // ── Title ──
    this.bbTitleText.x = bgW / 2;
    this.bbTitleText.y = bgH * 0.02;

    // ── Description ──
    this.bbDescription.x = bgW / 2;
    this.bbDescription.y = this.bbTitleText.y + this.bbTitleText.height + bgH * 0.01;
    if (appModel.language == 'my') {
      UIUtil.setPositionY(this.bbDescription as PixText, 54);
    }

    // ── Buy button – full card width, anchored to bottom ──
    const sc = bgW / this.buyBtn.width;
    this.buyBtn.scale.set(sc);
    this.buyBtn.x = this.buyBtn.width / 2;
    this.buyBtn.y = bgH - this.buyBtn.height * 0.02;

    // ── Price text ──
    this.bbBetText.x = bgW / 2;
    this.bbBetText.y =
      this.buyBtn.y
      - this.buyBtn.height / 2
      - this.bbBetText.height
      - bgH * 0.02;

    // ── Icon – centred in the space between description and price text ──
    const availTop = this.bbDescription.y + this.bbDescription.height;
    const availBottom = this.bbBetText.y;
    const availHeight = availBottom - availTop;

    this.bonusCardSymbMask.x = (bgW - this.bonusCardSymbMask.width) / 2;
    this.bonusCardSymbMask.y = availTop + (availHeight - this.bonusCardSymbMask.height) / 2;

    UIUtil.scaleObjectWithRef(this.buyBonusIcon, this.bonusCardSymbMask, 1, 1);
    this.buyBonusIcon.x = bgW / 2;
    this.buyBonusIcon.y = availTop + availHeight / 2;
  }

  public updatePrice(): void {
    const multiplier = appModel.getBuyBonusMultiplier(GameProxy.config.selectedBB);
    if (multiplier == null) return;
    this.bbBetText.text = Util.formatCurrency(appModel.getTotalBet() * multiplier);
    if (this.betPanelBg) {
      const bgH = this.betPanelBg.height;
      this.bbBetText.y =
        this.buyBtn.y
        - this.buyBtn.height / 2
        - this.bbBetText.height
        - bgH * 0.02;
    }
  }

  protected changeCoinCashMode(): void {
    this.updatePrice();
  }

  public activateButton(flag: boolean): void {
    this.buyBtn.enabled = flag;
  }

  protected resizeView(): void {
    this.layoutCard();
    this.adjustText();
  }
}