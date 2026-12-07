import { SpinClickCommand } from "@core/commands/action/SpinClickCommand";
import { ControlPanelViewV2 } from "@game/views/containers/ControlPanelViewV2";
import { SpinButtonV2 } from "@game/views/comps/SpinButtonV2";
import { CONTROL_PANEL_CONFIG } from "@brand/config/ControlPanelConfig";
import { Util } from "@core/utils/UtilService";

const V2_DATA = {
  name: "controlPanelView",
  type: "Comp",
  class: ControlPanelViewV2,
  Elements: [
    {
      name: "spinBtn",
      type: "Comp",
      class: SpinButtonV2,
      action: {
        press: SpinClickCommand,
      },
      Elements: [
        { name: "guideRect", type: "Circle", radius: 100, color: 0xff0000, alpha: 0 },
        {
          name: "spinButtonAnim",
          type: "Spine",
          spineName: "Spin",
          defaultState: "idleRotate",
          disableState: "idleNoAtctive",
          upState: "tapAfter",
          hoverState: "Hover",
          downState: "tap",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "autoSpinBtn",
          type: "Spine",
          spineName: "Spin",
          defaultState: "idleRotate_autospin",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "autoCounterText",
          type: "Text",
          contentText: "",
          style: { fontFamily: "gameFont2", fill: 0xffffff, fontSize: 55, stroke: "0x6d2e0b", strokeThickness: 6 },
          anchor: { x: 0.5, y: 0.5 },
        },
      ],
    },
  ],
};

export const CONTROL_PANEL_CONFIG_V2 = Util.mergeConfig(CONTROL_PANEL_CONFIG, V2_DATA);
