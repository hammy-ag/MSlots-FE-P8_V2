import { SlotMachineView } from "@core/views/slotmachine/SlotMachineView";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { GameProxy } from "@core/models/GameConfigProxy";
import { CONSTANTS } from "@core/utils/CONSTANTS";
import { LineWinAmountComp } from "@core/views/comps/LineWinAmountComp";
import { UIUtil } from "@core/utils/UIUtilService";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";

export class GameSlotMachineView extends SlotMachineView {
  private lineWinAmountComp: LineWinAmountComp;

  private animIndex: number;
  private guideRect1: PixGraphics;
  constructor(config: any) {
    super(config);
    this.resizeView()
    this.lineWinAmountComp = this.slotReel.elementsList["lineWinAmountComp"];
    this.guideRect1 = this.elementsList["guideRect"];
    UIUtil.adjustElement(this.guideRect1);
    EventHandler.addEventListener("SHOW_BIG_WIN", this.showBigWin.bind(this));
  }
  protected showSpinWin(): void {
    this.slotReel.showSpinWin();
    this.lineWinAmountComp.showWin(appModel.getSpinWin());
  }
  protected showBigWin(): void {
    // this.bigWinsComp.showSpinWin();
    EventHandler.dispatchEvent(SlotEvents.PLAY_BIG_WIN);
  }
  protected resizeView(): void {
    if (this.slotReel) {
      UIUtil.adjustForMobile(this.slotReel);
    }
  }
}
