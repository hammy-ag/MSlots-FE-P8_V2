import { StandardView } from '@core/pixiwrapper/StandardView';
import { PixText } from '@core/pixiwrapper/PixText';
import { Util } from '@core/utils/UtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { PixFancyButton } from '@core/pixiwrapper/PixFancyButton';
import { appModel } from '@core/models/services/AppModelService';
import { ActionCommand } from '@core/commands/core/ActionCommand';

export class BetComp extends StandardView {
  private valueText: PixText;
  private titleText: PixText;
  private betBtn: PixFancyButton;
  private cont: any;
  private isAllowed: boolean = true;
  constructor(config) {
    super(config);
    this.cont = this.elementsList["cont"];
    this.betBtn = this.elementsList["betBtn"];
    this.titleText = this.cont.elementsList["titleText"];
    this.valueText = this.cont.elementsList["valueText"];

    this.alignElements();
    this.initListeners();

    EventHandler.addEventListener(SlotEvents.UPDATE_TOTALBET, this.updateBetText.bind(this));
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.updateBetText.bind(this));
    EventHandler.addEventListener(SlotEvents.ENABLE_CONTROLPANEL, this.enablePanel.bind(this));
    EventHandler.addEventListener(SlotEvents.DISABLE_CONTROLPANEL, this.disablePanel.bind(this));
    this.updateBetText();

  }

  alignElements() {
    this.titleText.x = 0;
    this.titleText.y = 0;
    this.valueText.x = this.titleText.x + this.titleText.width + this.betBtn.width * 0.04;
    this.valueText.y = this.titleText.y;
  }

  initListeners() {
    if (!this.betBtn) return;

    this.betBtn.interactive = false;
    this.betBtn.eventMode = 'static';

    this.betBtn.cursor = 'pointer';
    // this.betBtn.on('pointerdown', this.onButtonPress.bind(this));
    // this.betBtn.on('pointerover', this.onButtonOver.bind(this));
    // this.betBtn.on('pointerout', this.onButtonOut.bind(this));
    this.betBtn.on('pointerup', this.onButtonPress.bind(this));
    // this.betBtn.on('pointerupoutside', this.onButtonOut.bind(this));
  }

  public addActionCommand(actionCommand: ActionCommand): void {
    if (!this.configData.action) {
      this.configData.action = {};
    }
    this.configData.action.press = actionCommand;
  }

  protected onButtonPress(): void {
    if (this.configData?.action?.press && this.isAllowed) {
      const action: ActionCommand = this.configData.action.press;
      action?.execute(this.configData.data, this);
    }
  }
  public setEnable(flag: boolean) {
    flag ? this.enablePanel() : this.disablePanel();
  }
  protected enablePanel(): void {
    const btn = (this.betBtn as any).button;
    btn.disconnectEvents(this.betBtn);
    btn.connectEvents(this.betBtn);
    this.betBtn.interactive = true;
    this.betBtn.enabled = true;
    this.betBtn.eventMode = 'static';
    this.betBtn.cursor = 'pointer';
    this.isAllowed = true;
}
  protected disablePanel(): void {
    const btn = (this.betBtn as any).button;
    this.betBtn.off('mousedown', btn.processDown, btn);
    this.betBtn.off('click', btn.processPress, btn);
    this.isAllowed = false;
  }

  protected updateBetText() {
    const totalBet = Util.formatCurrency(appModel.getTotalBet());
    const currency = appModel.currency;
    this.titleText.text = appModel.getCoinCashMode() === 2 ? currency : Util.getContent("totalBetsCaps");
    this.valueText.text = totalBet;
    this.alignElements();
    this.reposition();
  }

  reposition() {
    this.cont.scale.set(1);
    if (this.cont.width > this.betBtn.width * 0.85) {
      const sc = (this.betBtn.width * 0.85) / this.cont.width;
      this.cont.scale.set(sc);
    }
    this.cont.x = -this.betBtn.width * 0.5 + (this.betBtn.width - this.cont.width) / 2;
    this.cont.y = -this.betBtn.height * 0.5 + (this.betBtn.height - this.cont.height) / 2;
  }
}
