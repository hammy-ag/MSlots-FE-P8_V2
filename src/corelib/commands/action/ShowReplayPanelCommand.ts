import { ActionCommand } from '@core/commands/core/ActionCommand';
import { GameProxy } from '@core/models/GameConfigProxy';
import { loadReplayPanel } from '@common/replay/ReplayPanel';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';

class ShowReplayPanelCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    GameProxy.config.exterPageOpened = true;
    loadReplayPanel();
    EventHandler.dispatchEvent(SlotEvents.HIDE_MENU);
  }
}

export const ShowReplayPanelCommand = new ShowReplayPanelCmd();
