import { ActionCommand } from '@core/commands/core/ActionCommand';
import { loadHistoryPanel } from '@common/history/HistoryPanel';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { GameProxy } from '@core/models/GameConfigProxy';

class ShowHistoryPannelCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    GameProxy.config.exterPageOpened = true;
    loadHistoryPanel();
    EventHandler.dispatchEvent(SlotEvents.HIDE_MENU);
  }
}

export const ShowHistoryPannelCommand = new ShowHistoryPannelCmd();
