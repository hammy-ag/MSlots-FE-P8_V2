import { PromoFSBalanceComp } from "@core/views/comps/PromoFSBalanceComp";

export const PROMO_FS_TOTAL_WIN_CONFIG = {
    name: "promoFSTotalWinComp", type: "Comp", class: PromoFSBalanceComp,
        Elements: [
            { name: "clickBG", type: "Sprite", image: "winbg_promofs" },
            { name: "valueText", type: "Text", contentText: "", style: "commonFontStyle", fontSize: 40, mFontSize: 41, anchor: { x: 0.5, y: 0.5 } }
        ]
}