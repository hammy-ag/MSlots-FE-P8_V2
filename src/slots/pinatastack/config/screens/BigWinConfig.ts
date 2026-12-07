import { PixAmountText } from "@core/pixiwrapper/PixAmountText";
import { BigWinTicker } from "@core/views/comps/BigWinTicker";
import { WinTicker } from "@core/views/comps/WinTicker";
import { Skin } from "@esotericsoftware/spine-pixi-v8";
import { BigWinsCompPinata } from "@game/views/comps/BigWinsCompPinata";

export const BIG_WIN_CONFIG = {
  name: "bigWinsComp",
  type: "Comp",
  class: BigWinsCompPinata,
  data: {
    animations: {
      BIG_WIN: { start: "start", idle: "idle", skin: "BigWin" },
      MEGA_WIN: { start: "start", idle: "idle", skin: "MegaWin" },
      GIGANTIC_WIN: { start: "start", idle: "idle", skin: "Gigantic" },
      UNBELIEVABLE_WIN: { start: "start", idle: "idle", skin: "Unbelievable" },
    },
    bigWinElements: ["bigWinEffectsAnim", "bigWinAnim"],
  },
  Elements: [
    { name: "guideRect", type: "Graphics", width: 1510, height: 932, color: 0xffff00, x: 0, y: 0, alpha: 0 },
    { name: "skipRect", type: "Graphics", width: 5000, height: 5000, color: 0x000000, x: -2500, y: -2500, alpha: 0.5 },
    {
      name: "bigWinEffectsAnim",
      type: "Spine",
      spineName: "Win",
      loop: true,
      scale: 1.4,
      x: 755,
      y: 420,
    },
    {
      name: "bigWinAnim",
      type: "Spine",
      spineName: "WinText",
      loop: true,
      scale: 1.6,
      x: 755,
      y: 380,
    },
    {
      name: "winTicker",
      type: "Comp",
      class: WinTicker,
      x: 755,
      y: 820,
      Elements: [{ name: "valueText", type: "Comp", class: PixAmountText, anchor: { x: 0.5, y: 0.5 }, scale: 0.75 }],
    },
  ],
  layoutData: {
    Desktop: { widthPerc: 0.6, heightPerc: 0.7, hAlign: "center", vAlign: "middle", vPaddingPerc: 0, hPaddingPerc: 0 },
    Portrait: {
      widthPerc: 1.05,
      heightPerc: 1,
      hAlign: "center",
      vAlign: "middle",
      hPaddingPerc: 0,
      vPaddingPerc: -0.05,
    },
    Landscape: {
      widthPerc: 0.71,
      heightPerc: 0.71,
      hAlign: "center",
      vAlign: "middle",
      vPaddingPerc: -0.05,
      hPaddingPerc: 0,
    },
  },
};
