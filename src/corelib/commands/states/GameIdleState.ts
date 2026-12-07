import { StateCommand } from '@core/commands/core/StateCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { appModel } from '@core/models/services/AppModelService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { StateManager } from '@core/states/StateManagerService';
import { STATES } from '@core/states/StateConstants';

class GameIdleStateCommand extends StateCommand {
  private intervalId: any;
  public async execute(data: any = null) {
    super.execute(data);
    GameProxy.config.gameIdle = true;
    appModel.quickStop = false;
    EventHandler.dispatchEvent(SlotEvents.ENABLE_CONTROLPANEL);
    EventHandler.dispatchEvent(SlotEvents.IDLE_STATE_ENTRY);
    EventHandler.dispatchEvent(SlotEvents.UPDATE_BALANCE);
    const winData = appModel.getWinData();
    if (!appModel.isCascadeGame()) {
      if (winData?.length > 0) {
        if (winData.length > 1) {
          this.showLineWin();
          this.intervalId = setInterval(this.showLineWin.bind(this), 2000);
        } else {
          this.showLineWin();
        }
      } else {
        EventHandler.dispatchEvent(SlotEvents.SHOW_SYMBOL_IDLE_ANIMATION);
      }
    } else {
      EventHandler.dispatchEvent(SlotEvents.SHOW_SYMBOL_IDLE_ANIMATION);
    }
    if (appModel.isReplayLaunch) {
      EventHandler.dispatchEvent('SPIN_CLICKED');
      StateManager.goToState(STATES.SPIN_START_STATE);
    }
  }

  protected showLineWin(): void {
    EventHandler.dispatchEvent(SlotEvents.CLEAR_WINS);
    EventHandler.dispatchEvent(SlotEvents.SHOW_LINE_WIN);
  }

  public async destroy(data: any = null): Promise<void> {
    super.destroy(data);
    clearInterval(this.intervalId);
  }
}

export const GameIdleState = new GameIdleStateCommand();
