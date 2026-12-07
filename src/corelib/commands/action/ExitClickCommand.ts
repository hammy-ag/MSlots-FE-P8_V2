import { ActionCommand } from '@core/commands/core/ActionCommand';
import { WrapperProxy } from '@brand/models/WrapperServiceProxy';
import { appModel } from '@core/models/services/AppModelService';

class ExitClickCmd extends ActionCommand {
  public execute() {
    super.execute();

    const homeUrl = appModel.getHomeURL();
    if (!homeUrl) return;

    const isFullscreen =
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement;

    if (isFullscreen) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      } else if ((document as any).mozCancelFullScreen) {
        (document as any).mozCancelFullScreen();
      } else if ((document as any).msExitFullscreen) {
        (document as any).msExitFullscreen();
      }

      setTimeout(() => {
        WrapperProxy.navigateToHome();
      }, 200);
    } else {
      WrapperProxy.navigateToHome();
    }
  }
}

export const ExitClickCommand = new ExitClickCmd();