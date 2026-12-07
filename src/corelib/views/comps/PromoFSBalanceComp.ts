
import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { PixText } from "@core/pixiwrapper/PixText";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { UIUtil } from "@core/utils/UIUtilService";
import { Util } from "@core/utils/UtilService";
import bigDecimal from "js-big-decimal";

export class PromoFSBalanceComp extends ResponsesiveChildrenView {
    clickBG: PixSprite;
    valueText: PixText;
    totalWin: number;
     private currencyMode: number = 1;
    constructor(config) {
        super(config);
        this.totalWin = 0;
        this.clickBG = this.elementsList["clickBG"];
        this.valueText = this.elementsList["valueText"];
        UIUtil.setClickable(this.clickBG, true);
        this.valueText.x = this.clickBG.x + this.clickBG.width / 2 + this.clickBG.width * 0.1;
        this.valueText.y = this.clickBG.y + this.clickBG.height / 2;
        UIUtil.addInteraction(this.clickBG, this.toggleCoinCashMode.bind(this));
        this.changeCoinCashIcons();
        this.clickBG.cursor = 'pointer'
        EventHandler.addEventListener(SlotEvents.UPDATE_PROMO_WIN_BALANCE, this.updateBalance.bind(this))
        EventHandler.addEventListener("UPDATE_RPOMO_SPIN_WIN_BALANCE", this.updatePromoWinBalance.bind(this))
    }
    toggleCoinCashMode() {
        this.currencyMode++;
        if (this.currencyMode > 1) this.currencyMode = 0;
        appModel.setCoinCashMode(this.currencyMode);
        EventHandler.dispatchEvent(SlotEvents.COIN_CASH_MODE_CHANGED);
        this.changeCoinCashMode();
    }
    changeCoinCashMode() {
        this.valueText.text = Util.formatCurrency(this.totalWin);
        this.changeCoinCashIcons();
    }
    updatePromoWinBalance(totalwin = 0){
        if(totalwin>0){
            this.valueText.text = Util.formatCurrency(totalwin);
        }
    }
    updateBalanceCoinCash() {
        this.valueText.text = Util.formatCurrency(this.totalWin);
        this.changeCoinCashIcons();
    }
    public updatePromoBalance() {
        let promoFsData = appModel.getPromoFSData;
        let totalWin = promoFsData.winAmount;
        this.valueText.text = Util.formatCurrency(totalWin);
        this.changeCoinCashIcons();
        this.totalWin = totalWin;
    }

    updateBalance(balance) {
        if (!appModel.getIsFeatureTriggered() && !appModel.getIsFreeSpinsSession()) {
            this.totalWin = +(bigDecimal.add(balance, this.totalWin));
            this.valueText.text = Util.formatCurrency(this.totalWin);
            this.changeCoinCashIcons();
        }
    }

    changeCoinCashIcons() {
        this.valueText.scale.set(1);
        if (this.valueText.width > this.clickBG.width * 0.6) {
            const sc = (this.clickBG.width * 0.6) / this.valueText.width;
            this.valueText.scale.set(sc);
            this.valueText.x = this.clickBG.x + this.clickBG.width / 2 + this.clickBG.width * 0.12;
        }
    }
}