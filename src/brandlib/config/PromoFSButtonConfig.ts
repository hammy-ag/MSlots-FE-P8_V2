import { PromoFSSpinButton } from "@core/views/comps/PromoFSSpinButton";

export const PROMO_FS_BUTTON_CONFIG = {
    name: "promoFSSpinBtn", type: "Comp", class: PromoFSSpinButton,
        Elements: [
            { name: "centerRed", type: "Spine", spineName: "center_red", defaultState: "wild_idle", loop: true, scale: 2, x: 16, y: 116 },
            { name: "character", type: "Spine", spineName: "Caishen", defaultState: "Caishen_Idle", loop: true,  scale: 1.65 },
            { name: "circle", type: "Spine", spineName: "circle", defaultState: "wild_idle", loop: true },
            { name: "giftFSText", type: "Spine", spineName: "gift_free_spin_text", defaultState: "wild_idle", loop: true },
        ]
}