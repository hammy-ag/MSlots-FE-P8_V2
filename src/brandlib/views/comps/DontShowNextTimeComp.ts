import { PixView } from '@core/pixiwrapper/PixView';
import { PixToggleButton } from '@core/pixiwrapper/PixToggleButton';
import { UIUtil } from '@core/utils/UIUtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { WrapperProxy } from '@brand/models/WrapperServiceProxy';
import { SlotEvents } from '@core/events/SlotEvents';

export class DontShowNextTimeComp extends PixView {
  private toggleBtn: PixToggleButton;
  private titleText: any;
  private boundSyncToggle: () => void;

  constructor(config: any) {
    super(config);

    this.toggleBtn = this.elementsList["toggleBtn"];
    this.titleText = this.elementsList["titleText"];

    this.toggleBtn.scale.set(1);
    UIUtil.setPosition(
      this.titleText,
      this.toggleBtn.x + this.toggleBtn.width/2 + 10,
      this.toggleBtn.y
    );

    UIUtil.addInteraction(this.toggleBtn, this.onToggleClicked.bind(this));

    this.boundSyncToggle = this.syncToggleToTutorialState.bind(this);
    EventHandler.addEventListener(SlotEvents.LOCALDATA_STATE_CHANGE, this.boundSyncToggle);

    this.syncToggleToTutorialState();
  }

  private onToggleClicked() {
    GameProxy.config.tutorialState = !GameProxy.config.tutorialState;
    WrapperProxy.setTutorialState(GameProxy.config.tutorialState);
  }

  private syncToggleToTutorialState() {
    // tutorialState=true means "show tutorial" → toggle is OFF (not selected)
    this.toggleBtn.setSelected(!GameProxy.config.tutorialState);
  }

  public destroyView(): void {
    EventHandler.removeEventListener(SlotEvents.LOCALDATA_STATE_CHANGE, this.boundSyncToggle);
    super.destroyView();
  }
}