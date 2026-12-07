import { ActionCommand } from '@core/commands/core/ActionCommand';
import { loadGameRulesPanel } from '@common/rules/RulesPanel';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { GameProxy } from '@core/models/GameConfigProxy';

class ShowGameRulesCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    GameProxy.config.exterPageOpened = false;
    loadGameRulesPanel();
    EventHandler.dispatchEvent(SlotEvents.HIDE_MENU);
  }
}

export const ShowGameRulesCommand = new ShowGameRulesCmd();
