import { PromoFSSpinWinComp } from "@core/views/comps/PromoFSSpinWinComp";

export const PROMO_FS_SPIN_WIN_CONFIG = {
    name: "promoFSSpinWinComp", type: "Comp", class: PromoFSSpinWinComp,
    Elements: [
        { name: "coinShower1", type: "Spine", spineName: "coins_fountan", defaultState: "", loop: false },
        { name: "coinShower2", type: "Spine", spineName: "coins_fountan", defaultState: "", loop: false },
        { name: "clickBG", type: "Graphics", width: 200, height: 50, color: 0x00ff00, alpha: 0 },
        { name: "valueText", type: "Text", contentText: "", style: "promoFSSpinWinStyle", fontSize: 50, anchor: { x: 0.5, y: 0.5 } },
    ]
}