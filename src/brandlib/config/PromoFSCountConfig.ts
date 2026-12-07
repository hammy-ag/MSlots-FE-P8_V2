import { PromoFSCountComp } from "@core/views/comps/PromoFSCountComp";

export const PROMO_FS_COUNT_CONFIG = {
    name: "promoFSCountComp", type: "Comp", class: PromoFSCountComp,
    Elements: [
        { name: "promoFSCountBg", type: "Sprite", image: "promoFScountBg" },
        { name: "giftBoxAnim", type: "Spine", spineName: "gift_box_2", defaultState: "gift_Idle", loop: true, x: 214, y: 55, scale: 0.6 },
        {
            name: "promoFSCount",
            type: "Text",
            content: "",
            style: "commonFontStyle",
            anchor: { x: 0.5, y: 0.5 },
            fontSize: 40,
            mFontSize: 40,
            x: 193, y: 53
        },
    ]
}