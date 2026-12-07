import { StateCommand } from "@core/commands/core/StateCommand";
import { SlotEvents } from "@core/events/SlotEvents";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { appModel } from "@core/models/services/AppModelService";
import { MessageProxy } from "@brand/models/MessageServiceProxy";
import { StateManager } from "@core/states/StateManagerService";
import { STATES } from "@core/states/StateConstants";
import { GameProxy } from "@core/models/GameConfigProxy";

class BBSpinStartStateCommand extends StateCommand {
  private timeoutId: any;
  public async execute(data: any = null) {
    super.execute(data);
    GameProxy.config.gameIdle = false;
    appModel.spinResponseRecieved = false;
    EventHandler.dispatchEvent(SlotEvents.DISABLE_CONTROLPANEL);
    EventHandler.dispatchEvent(SlotEvents.CLEAR_WINS);
    EventHandler.dispatchEvent(SlotEvents.CLEAR_ROUND);
    EventHandler.dispatchEvent(SlotEvents.RESET_MULTIPLIER); // reset multiplier to lvl1 on each spin
    EventHandler.dispatchEvent(SlotEvents.START_SPIN);
    EventHandler.dispatchEvent(SlotEvents.UPDATE_BALANCE_FOR_BB_SPIN);
    GameProxy.config.buyBonusFeatureId =
      GameProxy.config.buyBonusData.features[GameProxy.config.buyBonusData.features.length - 1].btn.data.id;
    GameProxy.config.buyBonusBetMultiplier = appModel.getBuyBonusMultiplier(GameProxy.config.selectedBB);
    appModel.resetSpinData();
    await MessageProxy.requestSpinResult(true);
    if (!appModel.isErrorOccurred) {
      StateManager.goToState(STATES.SPIN_RESPONSE_RECEIVED_STATE);
    } else {
      EventHandler.dispatchEvent(SlotEvents.RESET_REEL_FOR_ERROR);
    }
  }
}

export const BBSpinStartState = new BBSpinStartStateCommand();
