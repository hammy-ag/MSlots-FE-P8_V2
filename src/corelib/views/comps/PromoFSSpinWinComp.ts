
import { SlotEvents } from "@core/events/SlotEvents";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { PixText } from "@core/pixiwrapper/PixText";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { UIUtil } from "@core/utils/UIUtilService";
import { Util } from "@core/utils/UtilService";

export class PromoFSSpinWinComp extends ResponsesiveChildrenView {
    clickBG: PixSprite;
    valueText: PixText;
    coinShower1: PixSpine;
    coinShower2: PixSpine;
    timeoutId: number;
    win: number;
    constructor(config) {
        super(config);
        this.clickBG = this.elementsList["clickBG"];
        this.valueText = this.elementsList["valueText"];
        UIUtil.setClickable(this.clickBG, false);
        this.valueText.x = this.clickBG.x + this.clickBG.width / 2;
        this.valueText.y = this.clickBG.y + this.clickBG.height / 2;
        UIUtil.addInteraction(this.clickBG, this.changeCoinCashIcons.bind(this));

        this.coinShower1 = this.elementsList["coinShower1"];
        this.coinShower1.stopAnimation();
        this.coinShower1.visible = false;
        this.coinShower1.x = this.clickBG.x - 20;
        this.coinShower1.y = this.clickBG.height / 2;

        this.coinShower2 = this.elementsList["coinShower2"];
        this.coinShower2.stopAnimation();
        this.coinShower2.visible = false;
        this.coinShower2.x = this.clickBG.x + this.clickBG.width + 20;
        this.coinShower2.y = this.clickBG.height / 2;
        this.changeCoinCashIcons();
        EventHandler.dispatchEvent(SlotEvents.COIN_CASH_MODE_CHANGED, this.updateBalanceCoinCash.bind(this))
    }

    updateBalanceCoinCash() {
        if (this.win > 0) {
            this.valueText.text = Util.formatCurrency(this.win);
            this.changeCoinCashIcons();
        }
    }

    updateWin(win, updateImmdietly = false) {
        if (win > 0) {
            let promoFsData = appModel.getPromoFSData;
            let totalWin = promoFsData.winAmount;
            clearTimeout(this.timeoutId);
            EventHandler.dispatchEvent("PLAY_COUNT_GIFT_BOX_WIN_ANIM");
            this.coinShower1.visible = true;
            this.coinShower2.visible = true;
            let timeScale = appModel.turboMode ? 1.2 : appModel.doubleTurboMode ? 2 : 1;
            let timer = appModel.turboMode ? 500 : appModel.doubleTurboMode ? 200 : 1000;
            this.coinShower1.playAnimation({ state: "animation", loop: false, timeScale, reset: false });
            this.coinShower2.playAnimation({ state: "animation", loop: false, timeScale, reset: false });
            this.valueText.alpha = 1;
            this.valueText.text = " + " + Util.formatCurrency(win);
            this.valueText.x = this.clickBG.x + this.clickBG.width / 2;
            this.valueText.y = this.clickBG.y + this.clickBG.height / 2;
            this.changeCoinCashIcons();
            this.win = win;

            this.timeoutId = setTimeout(() => {
                this.timeoutId = null;
                AnimationProxy.animateTween(this.valueText, {
                    duration: 0.5,
                    delay: appModel.doubleTurboMode ? 0 : 0.1,
                    y: this.valueText.y + 50,
                    alpha: 0,
                    onComplete: this.onWinCompAnimComplete.bind(this, {updateImmdietly, totalWin})
                });
            }, timer);
        } else {
            this.onWinCompAnimComplete({updateImmdietly})
        }
    }

    onWinCompAnimComplete({updateImmdietly, totalWin = 0}) {
        this.coinShower1.visible = false;
        this.coinShower1.stopAnimation();
        this.coinShower2.visible = false;
        this.coinShower2.stopAnimation();
        this.valueText.y = this.clickBG.y + this.clickBG.height / 2;
        if (updateImmdietly) {
            if(totalWin>0){
                EventHandler.dispatchEvent("UPDATE_RPOMO_SPIN_WIN_BALANCE", totalWin);
            }
        } else {
            EventHandler.dispatchEvent(SlotEvents.UPDATE_PROMO_WIN_BALANCE, this.win);
        }
    }

    changeCoinCashIcons() {
        this.valueText.scale.set(1);
        if (this.valueText.width > this.clickBG.width * 0.95) {
            const sc = (this.clickBG.width * 0.95) / this.valueText.width;
            this.valueText.scale.set(sc);
        }
    }
}