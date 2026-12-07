import { ReplayPopupComp } from "@brand/views/popups/ReplayPopupComp";

export const REPLAY_POPUP_CONFIG = {
    name: "replayPopupComp", type: "Comp", class: ReplayPopupComp,
    Elements: [
        {
            name: "guideRect",
            type: "Graphics",
            width: 1650,
            height: 1450,
            color: 0x000000,
            alpha: 0.6,
            layoutData: {
                Desktop: { fitToScreen: true, hAlign: "left", vAlign: "top" },
                Portrait: { fitToScreen: true, hAlign: "left", vAlign: "top" },
                Landscape: { fitToScreen: true, hAlign: "left", vAlign: "top" },
            },
        },
        {
            name: "replayPopupCont", type: "Container", y: 440,
            Elements: [
                { name: "replayPopupGuideRect", type: "Graphics", width: 550, height: 70, color: 0x000000, alpha: 0, x: 0, y: 0 },
                { name: "watchAgainBtn", type: "BorderRectangle", width: 245, height: 65, backgroundColor: 0x000000, borderColor: 0xFFFFFF, borderWidth: 4, alpha: 0.9, x: 0, y: 0, },
                { name: "watchAgainTxt", type: "Text", content: "watchAgainTxt", style: "commonFontStyle", fontSize: 23, color: 0XFFFFFF, anchor: { x: 0.5, y: 0.5 }, x: 124, y: 34 },
                { name: "linkCopiedBtn", type: "Graphics", width: 180, height: 55, Color: 0x4caf50, x: 335, y: -68, alpha: 0 },
                { name: "linkCopiedTxt", type: "Text", content: "linkCopiedTxt", style: "commonBoldFontStyle", fontSize: 18, alpha: 0, color: 0XFFFFFF, anchor: { x: 0.5, y: 0.5 }, x: 450, y: 35 },
                { name: "copyLinkBtn", type: "BorderRectangle", width: 245, height: 65, backgroundColor: 0x000000, borderColor: 0xFFFFFF, borderWidth: 4, alpha: 0.9, x: 165, y: 0 },
                { name: "copyLinkTxt", type: "Text", content: "copyLinkTxt", style: "commonFontStyle", fontSize: 23, color: 0XFFFFFF, anchor: { x: 0.5, y: 0.5 }, x: 425, y: 34 },
            ],
            layoutData: {
                // Desktop: { refComponent: "guideRect", hAlign: "center", widthPerc: 0.35 },
                // Portrait: { refComponent: "guideRect", hAlign: "center", widthPerc: 1 },
                // Landscape: { refComponent: "guideRect", hAlign: "center", widthPerc: 0.45 },
            },
        }
    ],
    layoutData: {
        "Desktop": { hAlign: "center", vAlign: "middle", heightPerc: 1, widthPerc: 1 },
        "Portrait": { hAlign: "center", vAlign: "middle", heightPerc: 1, widthPerc: 1 },
        "Landscape": { hAlign: "center", vAlign: "middle", heightPerc: 1, widthPerc: 1 },
    }
}
