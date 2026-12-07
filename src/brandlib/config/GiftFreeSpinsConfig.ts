export const GIFT_FREE_SPINS_CONFIG = {
    name: "giftFreeSpinComp", type: 'Comp', resizeChildren: true,
    Elements: [
        { name: "modalRect", type: "Graphics", width: 100, height: 100, color: 0x000000, alpha: 0.8 },
        { name: "giftAnim", type: "Spine", spineName: "box3", defaultState: "", loop: false, x: 500 },
        { name: "gbbGiftAnim", type: "Spine", spineName: "box2", defaultState: "", defaultSkin: "orange", loop: false, angle: -15 },
        {
            name: "giftAnimComp", type: "Container",
            Elements: [
                { name: "guideRect", type: "Graphics", width: 1000, height: 1000, color: 0xffff00, alpha: 0 },
                { name: "giftFSText", type: "Text", content: "tapToUnWrapText", toUpperCase: true, style: "giftFreeSpinStyle", fontSize: 138, anchor: { x: 0.5, y: 0.5 }, x: 500, y: 730, padding: 100, fontMLProps: { bn: { fontSize: 100, lineHeight: 115, strokeThickness: 25 }, ms: { fontSize: 90, strokeThickness: 33, lineHeight: 95, y: 712 }, id: { fontSize: 90, strokeThickness: 33, lineHeight: 95, y: 712 }, th: { strokeThickness: 15, lineHeight: 180, y: 710 }, tr: { fontSize: 100, }, zh: { fontSize: 125, lineHeight: 135, strokeThickness: 20, y: 740 }, zh_hant: { fontSize: 125, lineHeight: 135, strokeThickness: 20, y: 740 }, my: { fontSize: 90, trim: true } } },
                { name: "tapToUnwrapText", type: "Text", content: "tapToUnWrapText", toUpperCase: true, style: "commonFontStyle", fontSize: 47, mFontSize: 45, anchor: { x: 0.5, y: 0.5 }, x: 500, y: 900, padding: 50, fontMLProps: { bn: { fontSize: 40, y: 890 }, ms: { y: 860 }, id: { y: 860 }, th: { y: 910 }, zh: { y: 937 }, zh_hant: { y: 937 }, tr: { y: 907 }, my: { y: 920, trim: true } } },
            ]
        }
    ],
    layoutData: {
    }
}
