import { PrizePopupComp } from "@brand/views/comps/PrizePopupComp";

export const PRIZE_POPUP_CONFIG = {
  name: "PrizePopupView", type: "Comp",
  Elements: [
    { name: "guideRect", type: "Graphics", width: 2560, height: 1440, color: 0x000000, alpha: 0.7 },
    {
      name: "prizePopupComp", type: "Comp", class: PrizePopupComp,
      Elements: [
        { name: "popupbg", type: "DualSprite", image: "Frame" },
        { name: "giftFSHeadText", type: "Text", contentText: "aa", toUpperCase: true, style: "commonHeadStyleItalic", fontSize: 50, anchor: { x: 0.5, y: 0.5 }, y: 88 },
        { name: "borderLine", type: "DualSprite", image: "line", y: 137 },
        { name: "congratText", type: "Text", content: "giftFsCongratText", style: "commonFontStyle", fontSize: 47, anchor: { x: 0.5, y: 0.5 }, y: 183, fontMLProps: { zh: { trim: true }, zh_hant: { trim: true } } },
        { name: "message1", type: "Text", content: "", style: "commonFontStyle1", fontSize: 27, anchor: { x: 0.5, y: 0.5 }, y: 243 },
        { name: "valueText", type: "Text", contentText: "", style: "commonFontStyleItalic", fontSize: 118, fill: 0xFFCA0D, anchor: { x: 0.5, y: 0.5 }, y: 321, padding: 30 },
        { name: "message2", type: "Text", content: "", style: "commonFontStyle", fontSize: 40, anchor: { x: 0.5, y: 0.5 }, y: 406 },
        { name: "worthText", type: "Text", content: "worthText", style: "commonFontStyle", fontSize: 40, fontMLProps: { my: { fontSize: 35 } }, anchor: { x: 0.5, y: 0.5 }, fill: 0xFFCA0D, y: 466 },
        { name: "worthValueText", type: "Text", contentText: "MYR 900.00", style: "commonFontStyleItalic", fontSize: 70, fill: 0xFFCA0D, anchor: { x: 0.5, y: 0.5 }, y: 528, padding: 30 },
        { name: "clickToContText", type: "Text", content: "clickToCont", style: "commonFontStyle", fontSize: 40, fontMLProps: { my: { fontSize: 35, trim: true } }, anchor: { x: 0.5, y: 0.5 }, fill: 0xFFCA0D, y: 604 },
        { name: "message3", type: "Text", content: "gfsmessage3", style: "commonFontStyle1", fontSize: 27, anchor: { x: 0.5, y: 0.5 }, align: "center", y: 666, wordWrap: true, wordWrapWidth: 700, breakWords: true },
      ],
    }
  ],
  layoutData: {
  }
}
