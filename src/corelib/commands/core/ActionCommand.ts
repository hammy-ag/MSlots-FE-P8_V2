import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { Logger } from '@core/utils/LoggerService';

export class ActionCommand {
  public execute(data: any = null, sender?: any): void {
    //Logger.log('ACTION : ' + this.constructor.name);
    EventHandler.dispatchEvent("PLAY_GENERIC_BUTTON_SOUND");
  }
}
