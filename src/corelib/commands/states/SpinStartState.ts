import { StateCommand } from '@core/commands/core/StateCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { appModel } from '@core/models/services/AppModelService';
import { MessageProxy } from '@brand/models/MessageServiceProxy';
import { StateManager } from '@core/states/StateManagerService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { Clock } from '@core/utils/Clock';

class SpinStartStateCommand extends StateCommand {
  private timeoutId: any;
  public async execute(data: any = null) {
    super.execute(data);
    await this.waitForReplayTransition();
    appModel.quickStop = false;
    GameProxy.config.gameIdle = false;
    appModel.spinResponseRecieved = false;
    EventHandler.dispatchEvent(SlotEvents.DISABLE_CONTROLPANEL);
    EventHandler.dispatchEvent(SlotEvents.CLEAR_WINS);
    EventHandler.dispatchEvent(SlotEvents.CLEAR_ROUND);
    EventHandler.dispatchEvent(SlotEvents.RESET_MULTIPLIER); // reset multiplier to lvl1 on each spin
    EventHandler.dispatchEvent(SlotEvents.START_SPIN);
    EventHandler.dispatchEvent("START_SPINNING");
    EventHandler.dispatchEvent(SlotEvents.UPDATE_BALANCE_FOR_SPIN);
    EventHandler.dispatchEvent(SlotEvents.SHOW_STOPSPIN_BUTTON);
    if (appModel.getIsAutoSession()) {
      EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_UPDATE_COUNT);
    }
    appModel.resetSpinData();
    if (!appModel.isReplayLaunch) {
      await MessageProxy.requestSpinResult(false);
      // (appModel.doubleTurboMode && (appModel.getIsFreeSpinsSession()|| appModel.getIsAutoSession())) && await Clock.wait(50);
    } else {
      this.handleReplaySpin();
    }
    if (!appModel.isErrorOccurred) {
      StateManager.next();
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

  handleReplaySpin() {
    MessageProxy.handleServerResponse("spinresult", GameProxy.config.replayResponseData.extraData[appModel.replayIndex]);
  }
}

export const SpinStartState = new SpinStartStateCommand();
