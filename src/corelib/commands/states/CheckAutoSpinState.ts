import { StateCommand } from "@core/commands/core/StateCommand";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { StateManager } from "@core/states/StateManagerService";
import { Util } from "@core/utils/UtilService";
import { ActionCommand } from '@core/commands/core/ActionCommand';
import { ShowLowBalanceErrorCommand } from '@core/commands/action/ShowLowBalanceErrorCommand';
import { STATES } from "@core/states/StateConstants";

class CheckAutoSpinStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    if (appModel.getIsAutoSession()) {
      if (appModel.getIsMaxCapReachedForNormalSpin()) {
        appModel.resetAutoplayData();
        EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_ENDED);
        this.enterIdleState();
      } else {
        appModel.incrementAutoSpin();
        appModel.setAutoPlayWin(appModel.getTotalBaseWin());
        const status = appModel.getNextAutoPossible();
        if (status === 1 && appModel.getIsSpinStartPossible()) {
          EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_UPDATE_COUNT);
          const delay = appModel.doubleTurboMode ? (appModel.getTotalCascadeWin() > 0 ? 200 : 10) : 250;
          setTimeout(() => StateManager.goToState("SPIN_START_STATE"), delay);
        } else {
          appModel.resetAutoplayData();
          EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_ENDED);
          this.enterIdleState();
          // show low balance error
          if (!appModel.getIsSpinStartPossible()) {
            const action: ActionCommand = ShowLowBalanceErrorCommand;
            action?.execute(null, this);
          }
        }
      }
    } else if (appModel.getPromoFSData) {
      appModel.clearFeatureResponse();
      appModel.setPromoFSBet();
      EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
      appModel.isPromoFSSpinSession = true;
      EventHandler.dispatchEvent(SlotEvents.UPDATE_UI_FOR_PROMO_FS_START)
      StateManager.goToState(STATES.CHECK_PROMOFS_STATE);
    } else {
      this.enterIdleState();
    }
  }
  private enterIdleState(): void {
    if (!appModel.isReplayLaunch) {
      appModel.isCascadeGame()
        ? appModel.isLastCascade()
          ? StateManager.goToState("IDLE_STATE")
          : null
        : StateManager.goToState("IDLE_STATE");
    } else {
      setTimeout(() => {
        appModel.replayIndex = 0;
        EventHandler.dispatchEvent("SHOW_REPLAY_POPUP");
      }, 1500);
    }
  }
}

export const CheckAutoSpinState = new CheckAutoSpinStateCommand();
