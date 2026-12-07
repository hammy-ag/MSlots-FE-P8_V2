import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { PixText } from "@core/pixiwrapper/PixText";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";

export class PromoFSCountComp extends ResponsesiveChildrenView {
    promoFSCountBg: PixSprite;
    giftBoxAnim: PixSpine;
    promoFSCount: PixText;
    constructor(config) {
        super(config);

        this.promoFSCountBg = this.elementsList["promoFSCountBg"];
        this.giftBoxAnim = this.elementsList["giftBoxAnim"];
        this.giftBoxAnim.addEventListener("complete", this.ongiftBoxAnimComplete.bind(this));
        this.promoFSCount = this.elementsList["promoFSCount"];
        EventHandler.addEventListener(SlotEvents.UPDATE_PROMO_FS_COUNT, this.updateValues.bind(this))
    }

    playGiftBoxAnim() {
        this.giftBoxAnim.playAnimation({state: "gift_win", loop: true});
    }

    ongiftBoxAnimComplete(e) {
        if(e.animation.name === 'gift_win'){
            this.giftBoxAnim.playAnimation({ state: "gift_Idle", loop: true});
        }
    }

    updateUIForFSStart() {
        this.hideWinPanelBg();
    }

    updateUIForFSEnd() {
        this.showWinPanelBg();
    }

    hideWinPanelBg() {
        this.promoFSCountBg.visible = false;
        this.promoFSCount.visible = false;
        this.giftBoxAnim.stopAnimation()
        this.giftBoxAnim.visible = false;
    }

    showWinPanelBg() {
        if (!appModel.isPromoFSAvailable) {
            return;
        }
        this.promoFSCountBg.visible = true;
        this.promoFSCount.visible = true;
        this.giftBoxAnim.visible = true;
        this.initialPromoCount();
    }

    public initialPromoCount(){
        let promoFsData = appModel.getPromoFSData;
        let remCount = promoFsData.remainingPlayCount;
        this.promoFSCount.text = remCount;
    }

    updateValues() {
        let promoFsData = appModel.getPromoFSData;
        let remCount = promoFsData.remainingPlayCount - 1;
        this.promoFSCount.text = remCount;
    }

}
