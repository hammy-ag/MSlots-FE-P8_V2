import { StateCommand } from '@core/commands/core/StateCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { GameProxy } from '@core/models/GameConfigProxy';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { STATES } from '@core/states/StateConstants';
import { StateManager } from '@core/states/StateManagerService';

class PromoFSExitStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    appModel.quickStop = false;
    GameProxy.config.gameIdle = false;
    EventHandler.dispatchEvent(SlotEvents.SHOW_PROMOFS_PRIZE_POPUP, 'outro')
  }
  public doNextStep(): void {
    appModel.isPromoFSSpinSession = false;
    EventHandler.dispatchEvent(SlotEvents.UPDATE_UI_FOR_PROMO_FS_END);
    appModel.setPromoFSData = null;
    appModel.revertToSavedOrDefaultBet();
    EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
    StateManager.goToState(STATES.IDLE_STATE);
  }
}

export const PromoFSExitState = new PromoFSExitStateCommand();
