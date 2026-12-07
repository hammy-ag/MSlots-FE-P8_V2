import { FSPopupComp } from "@brand/views/popups/FSPopupComp";
import { CoreUIConfig } from "@brand/config/CoreUIConfig";

export const FS_POPUP_CONFIG = {
  name: "popupComp",
  type: "Comp",
  class: FSPopupComp,
  Elements: [
    { name: "guideRect", type: "Graphics", width: 1296, height: 1028, color: 0xff0000, alpha: 0 },
    {
      name: "popupbg",
      type: "Sprite",
      image: "popupBG",
      anchor: { x: 0.5, y: 0.5 },
      layoutData: {
        Desktop: { hAlign: "center", vAlign: "middle", refComponent: "guideRect" },
        Portrait: { hAlign: "center", vAlign: "middle", refComponent: "guideRect" },
        Landscape: { hAlign: "center", vAlign: "middle", refComponent: "guideRect" },
      },
    },
    {
      name: "titleText",
      type: "Text",
      contentText: "",
      style: "popupTitleStyle",
      anchor: { x: 0.5, y: 0.5 },
      x: 650,
      y: 350,
    },
    {
      name: "message1",
      type: "Text",
      contentText: "",
      style: "popupMessage1Style",
      anchor: { x: 0.5, y: 0.5 },
      x: 650,
      y: 500,
    },
    {
      name: "message2",
      type: "Text",
      contentText: "",
      style: "popupTitleStyle",
      anchor: { x: 0.5, y: 0.5 },
      x: 650,
      y: 650,
    },
    {
      name: "message3",
      type: "Text",
      contentText: "",
      style: "popupMessage1Style",
      anchor: { x: 0.5, y: 0.5 },
      x: 650,
      y: 780,
      fontMLProps: { bn: { y: 790 }, ms: { wordWrap: true, wordWrapWidth: 1200, align: 'center' } },
    },
    {
      name: "okBtn",
      type: "Button",
      options: {
        defaultView: "okButton",
        hoverView: "okButton",
        pressedView: "okButton",
        disabledView: "okButton",
        animations: CoreUIConfig.buttonStates,
      },
      textConfig: {
        name: "okBtnTxt",
        type: "Text",
        content: "okText",
        style: "popupTitleStyle",
        toUpperCase: true,
        fontMLProps: { bn: { fontSize: 80 }, zh: { fontSize: 120 }, zh_hant: { fontSize: 120 }, tr: { fontSize: 90 }, my: { fontSize: 90 } },
      },
      layoutData: {
        Desktop: { hAlign: "center", vAlign: "bottom", refComponent: "popupbg", vPaddingPerc: 0.09 },
        Portrait: { hAlign: "center", vAlign: "bottom", refComponent: "popupbg", vPaddingPerc: 0.09 },
        Landscape: { hAlign: "center", vAlign: "bottom", refComponent: "popupbg", vPaddingPerc: 0.09 },
      },
    },
  ],
  layoutData: {
    Desktop: { hAlign: "center", vAlign: "middle", widthPerc: 0.8, heightPerc: 0.8, maxScale: 1, vPaddingPerc: -0.08 },
    Portrait: { hAlign: "center", vAlign: "middle", widthPerc: 0.9, heightPerc: 0.8, maxScale: 1, vPaddingPerc: -0.08 },
    Landscape: { hAlign: "center", vAlign: "middle", widthPerc: 0.8, heightPerc: 0.8, maxScale: 1, vPaddingPerc: -0.08 },
  },
};
