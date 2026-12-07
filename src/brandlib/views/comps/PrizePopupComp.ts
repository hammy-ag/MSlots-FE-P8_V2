import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixView } from "@core/pixiwrapper/PixView";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { ResponsesiveView } from "@core/pixiwrapper/ResponsesiveView";
import { UIUtil } from "@core/utils/UIUtilService";
import { Util } from "@core/utils/UtilService";

export class PrizePopupComp extends PixView {
    popupbg: any;
    giftFSHeadText: any;
    borderLine: any;
    congratText: any;
    message1: any;
    valueText: any;
    message2: any;
    worthText: any;
    worthValueText: any;
    clickToContText: any;
    message3: any;
    private currentLayout: "intro" | "outro" = null;
    constructor(config) {
        super(config);
        this.popupbg = this.elementsList["popupbg"];
        this.giftFSHeadText = this.elementsList["giftFSHeadText"];
        this.borderLine = this.elementsList["borderLine"];
        this.congratText = this.elementsList["congratText"];
        this.message1 = this.elementsList["message1"];
        this.valueText = this.elementsList["valueText"];
        this.message2 = this.elementsList["message2"];
        this.worthText = this.elementsList["worthText"];
        this.worthValueText = this.elementsList["worthValueText"];
        this.clickToContText = this.elementsList["clickToContText"];
        this.message3 = this.elementsList["message3"];
        // this.message3.visible = true;
        this.positionElements();

        UIUtil.updatePadding(this.congratText, 50);
        UIUtil.updatePadding(this.message1, 50);
        UIUtil.updatePadding(this.valueText, 50);
        UIUtil.updatePadding(this.message2, 50);
        UIUtil.updatePadding(this.worthText, 50);
        UIUtil.updatePadding(this.worthValueText, 50);
        UIUtil.updatePadding(this.clickToContText, 50);
        UIUtil.updatePadding(this.message3, 50);
    }

    closeClicked() {
        this.emit("CloseClicked");
    }

    introPopup() {
        let promoFsData = appModel.getPromoFSData;
        this.message1.text = Util.getContent("youhavewongiftedTxt");
        this.valueText.text = promoFsData.remainingPlayCount;
        if (appModel.getBetTypeForPromoFS) {
            this.message2.text = Util.getContent("buyBonusTitle");
        } else {
            this.message2.text = Util.getContent("freespinTextCaps");
        }
        this.worthValueText.text = promoFsData.currencyCode + " " + Util.formatCurrency(promoFsData.worthValue);
        let betAmount;
        if (appModel.getBetTypeForPromoFS) {
            betAmount = Util.formatCurrency(promoFsData.bbBetAmount);
        } else {
            betAmount = Util.formatCurrency(promoFsData.betAmount);
        }
        let arr = [betAmount];
        let str;
        if (appModel.getBetTypeForPromoFS) {
            str = Util.parseMessage(Util.getContent("gfsmessage3_1"), arr);
        } else {
            str = Util.parseMessage(Util.getContent("gfsmessage3"), arr);
        }
        this.message3.text = str;
        this.currentLayout = "intro";
        this.adjustTextForIntro();
    }

    adjustTextForIntro() {
        // Authored at scale 1; scale the y by the same factor the children are scaled by in resizeView.
        const sc = 1 / window.devicePixelRatio;
        this.congratText.y = 183 * sc;
        this.message1.y = 243 * sc;
        this.valueText.y = 321 * sc;
        this.message2.y = 406 * sc;
        this.worthText.y = 466 * sc;
        this.worthValueText.y = 528 * sc;
        this.clickToContText.y = 604 * sc;
        this.message3.y = 666 * sc;
    }

    outroPopup() {
        EventHandler.dispatchEvent("UPDATE_PROMO_FS_WIN");
        let promoFsData = appModel.getPromoFSData;
        this.message1.text = Util.getContent("youhavewonText");
        this.valueText.text = Util.formatCurrency(promoFsData.winAmount);
        if (appModel.getBetTypeForPromoFS) {
            this.message2.text = Util.getContent("gfsmessage2_1");
        } else {
            this.message2.text = Util.getContent("gfsmessage2");
        }
        this.message3.visible = false;
        this.worthText.visible = false;
        this.worthValueText.visible = false;
        this.currentLayout = "outro";
        this.adjustTextForOutro();
    }

    adjustTextForOutro() {
        // Authored at scale 1; scale the y by the same factor the children are scaled by in resizeView.
        const sc = 1 / window.devicePixelRatio;
        this.congratText.y = 247 * sc;
        this.message1.y = 336 * sc;
        this.valueText.y = 415 * sc;
        this.message2.y = 532 * sc;
        this.clickToContText.y = 651 * sc;
    }

    positionElements() {
        // Keep the fixed-position elements aligned with the scaled children (config y * scale factor).
        const sc = 1 / window.devicePixelRatio;
        this.giftFSHeadText.y = 88 * sc;
        this.borderLine.y = 137 * sc;

        UIUtil.setPositionX(this.giftFSHeadText, this.popupbg.width / 2);

        UIUtil.updateWordWrapWidth(this.message3, 600)
        UIUtil.setPositionX(this.borderLine, (this.popupbg.width - this.borderLine.width) / 2);
        UIUtil.setPositionX(this.congratText, this.popupbg.width / 2);
        UIUtil.setPositionX(this.message1, this.popupbg.width / 2);
        UIUtil.setPositionX(this.valueText, this.popupbg.width / 2);
        UIUtil.setPositionX(this.message2, this.popupbg.width / 2);
        UIUtil.setPositionX(this.worthText, this.popupbg.width / 2);
        UIUtil.setPositionX(this.worthValueText, this.popupbg.width / 2);
        UIUtil.setPositionX(this.clickToContText, this.popupbg.width / 2);
        UIUtil.setPositionX(this.message3, this.popupbg.width / 2);
    }

    resizeView() {
        // super.resizeView();
        this.children.forEach((element)=>{
            let sc = 1 / window.devicePixelRatio;
            element.scale.set(sc)

        })
        this.positionElements();
        // Re-apply the active layout's y positions so they stay scaled after a resize.
        if (this.currentLayout === "intro") {
            this.adjustTextForIntro();
        } else if (this.currentLayout === "outro") {
            this.adjustTextForOutro();
        }
    }

}
