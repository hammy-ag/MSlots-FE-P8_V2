import { ShowSpinWinState } from '@core/commands/states/ShowSpinWinState';
import { StateCommand } from '@core/commands/core/StateCommand';
import { StateManager } from '@core/states/StateManagerService';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';

class PinataShowSpinWinStateCommand extends StateCommand {
  private timeoutId: any;
  private completedIndex: number;
  public async execute(data: any = null) {
    super.execute(data);
    if (appModel.isDynamiteTriggered()) {
      StateManager.setCallback(this.onDynamiteEnd.bind(this));
      EventHandler.dispatchEvent('SHOW_DYNAMITE_SYMBOL_REPLACEMENT');
      return;
    }
    if (appModel.isRewardPaid()) {
      EventHandler.dispatchEvent('SHOW_SPECIAL_REWARD_COLLECTION');
    } else {
      this.doNextStep(data);
    }
  }
  public onDynamiteEnd(): void {
    if (appModel.isRewardPaid()) {
      EventHandler.dispatchEvent('SHOW_SPECIAL_REWARD_COLLECTION');
    } else {
      this.doNextStep();
    }
  }
  public doNextStep(data: any = null) {
    super.doNextStep(data);
    if (appModel.getWildCollectedPositions().length > 0) {
      EventHandler.dispatchEvent('SHOW_WILD_COLLECTION');
    } else {
      this.doNextStep2(data);
    }
  }
  public doNextStep2(data: any = null): void {
    StateManager.next();
  }
}

export const GCShowSpinWinState = new PinataShowSpinWinStateCommand();
