import { StateCommand } from '@core/commands/core/StateCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { MessageProxy } from '@brand/models/MessageServiceProxy';
import { appModel } from '@core/models/services/AppModelService';
import { STATES } from '@core/states/StateConstants';
import { StateManager } from '@core/states/StateManagerService';
import { Clock } from '@core/utils/Clock';
import { GameProxy } from '@core/models/GameConfigProxy';

class PromoFSSpinStartStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    await this.waitForReplayTransition();
    appModel.quickStop = false;
    GameProxy.config.gameIdle = false;
    appModel.spinResponseRecieved = false;
    appModel.clearUnfinishedInfo();

    EventHandler.dispatchEvent(SlotEvents.UPDATE_PROMO_FS_COUNT);
    EventHandler.dispatchEvent(SlotEvents.UPDATE_RPOMO_BALANCE);
    EventHandler.dispatchEvent(SlotEvents.DISABLE_CONTROLPANEL);
    EventHandler.dispatchEvent(SlotEvents.CLEAR_WINS);
    EventHandler.dispatchEvent(SlotEvents.CLEAR_ROUND);
    EventHandler.dispatchEvent(SlotEvents.RESET_MULTIPLIER);
    EventHandler.dispatchEvent(SlotEvents.START_SPIN);

    if (!appModel.isReplayLaunch) {
      if (appModel.getBetTypeForPromoFS) {
        await MessageProxy.requestPromoSpinResult(true);
      } else {
        await MessageProxy.requestPromoSpinResult(false);
      }
    } else {
      appModel.replayIndex++;
      MessageProxy.handleServerResponse("spin", GameProxy.config.replayResponseData.extraData[appModel.replayIndex]);
    }
    if (!appModel.isErrorOccurred) {
      if (appModel.isReplayLaunch && appModel.turboMode) {
        setTimeout(() => {
          StateManager.goToState(STATES.SPIN_RESPONSE_RECEIVED_STATE);
        }, 500);
      } else {
        StateManager.goToState(STATES.SPIN_RESPONSE_RECEIVED_STATE);
      }
    } else {
      EventHandler.dispatchEvent(SlotEvents.RESET_REEL_FOR_ERROR);
    }
  }

  private waitForReplayTransition(): Promise<void> {
    if (!appModel.isReplayLaunch || !appModel.transitionActive) {
      return Promise.resolve();
    }

    return new Promise(resolve => {
      const onTransitionEnded = () => {
        EventHandler.removeEventListener('TRANSITION_VIEW_ENDED', onTransitionEnded);
        resolve();
      };

      EventHandler.addEventListener('TRANSITION_VIEW_ENDED', onTransitionEnded);
    });
  }
}

export const PromoFSSpinStartState = new PromoFSSpinStartStateCommand();
