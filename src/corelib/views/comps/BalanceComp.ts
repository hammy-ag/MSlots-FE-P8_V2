import { StandardView } from '@core/pixiwrapper/StandardView';
import { UIUtil } from '@core/utils/UIUtilService';
import { appModel } from '@core/models/services/AppModelService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { Util } from '@core/utils/UtilService';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';


const currencySymbConfig = {
    name: "currencySymb",
    type: "Text",
    contentText: "",
    style: { fontFamily: 'commonFont2', fontSize: 32.8, mFontSize: 35, fill: 0xffffff },
    anchor: { x: 0.5, y: 0.5 }
};

export class BalanceComp extends StandardView {
    private valueText: any;
    private totalScore: number = 0;
    private clickBG: any;
    private currencySymb: any;
    private balance: number = 0;
    private currencyMode: number = 1; // 0: points, 1: coins, 2: currency

    constructor(config: any) {
        super(config);
        this.currencyMode = appModel.getCoinCashMode() ?? 1;
        this.valueText = this.elementsList["valueText"];
        this.clickBG = this.elementsList["clickBG"];

        if (this.clickBG) {
            this.clickBG.interactive = true;
            this.clickBG.buttonMode = true;
            this.clickBG.eventMode = 'static';
            this.clickBG.cursor = 'pointer';
        }

        this.currencySymb = UIUtil.getElement(currencySymbConfig);
        this.addChild(this.currencySymb);

        if (DeviceProxy.config.isMobile) {
            this.currencySymb.x = this.clickBG.x + this.clickBG.width * 0.14;
            this.currencySymb.y = this.clickBG.y + this.clickBG.height / 2;
        } else {
            this.currencySymb.x = this.clickBG.x + this.clickBG.width * 0.1;
            this.currencySymb.y = this.clickBG.y + this.clickBG.height / 2;
        }

        this.valueText.x = this.clickBG.x + this.clickBG.width / 2 + this.clickBG.width * 0.1;
        this.valueText.y = this.clickBG.y + this.clickBG.height / 2;

        if (this.clickBG) {
            this.clickBG.on('pointerdown', this.toggleCoinCashMode.bind(this));
        }
        EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));

        this.changeCoinCashMode();
    }
    setEnable(flag: boolean = true) {
        if (this.clickBG) {
            this.clickBG.interactive = flag;
            this.clickBG.buttonMode = flag;
        }
    }
    toggleCoinCashMode() {
        this.currencyMode++;
        if (this.currencyMode > 2) this.currencyMode = 0;
        appModel.setCoinCashMode(this.currencyMode);
        EventHandler.dispatchEvent(SlotEvents.COIN_CASH_MODE_CHANGED);
        this.changeCoinCashMode()
    }

    updateBalanceDisplay() {
        if (appModel.isReplayLaunch) {
            this.valueText.text = "*********"
            UIUtil.updateTrim(this.valueText);
            return;
        }
        this.valueText.text = Util.formatCurrency(this.balance, true);
        this.updateAndPositionValueText();
    }

    updateBalance(balance: number) {
        this.balance = balance;
        this.totalScore = balance;
        this.updateBalanceDisplay();
        this.changeCoinCashMode();
    }

    updateCascadeBalance(balance: number) {
        this.totalScore = balance + this.totalScore;
        this.balance = this.totalScore;
        this.updateBalanceDisplay();
        this.changeCoinCashMode();
    }

    changeCoinCashMode() {
        const mode = appModel.getCoinCashMode();
        this.currencyMode = mode;
        const balanceBfArr = ["balancebg_point", "balancebg_coins", "balancebg_currency"];
        const balanceBg = balanceBfArr[mode];
        const currencySymbFlag = mode === 2 ? true : false;

        this.clickBG.texture = UIUtil.getTexture(balanceBg);
        this.toggleAndUpdateCurrencySym(currencySymbFlag);
        this.updateBalanceDisplay();
    }

    toggleAndUpdateCurrencySym(flag: boolean): void {
        this.currencySymb.visible = false;
        if (flag) {
            this.currencySymb.visible = true;
            this.currencySymb.text = appModel.currency;
            if (this.currencySymb.width > this.clickBG.width * 0.2) {
                const sc = (this.clickBG.width * 0.2) / this.currencySymb.width;
                this.currencySymb.scale.set(sc);
            }
        }
    }

    updateAndPositionValueText() {
        this.valueText.scale.set(1);
        if (this.valueText.width > this.clickBG.width * 0.6) {
            const sc = (this.clickBG.width * 0.6) / this.valueText.width;
            this.valueText.scale.set(sc);
            this.valueText.x = this.clickBG.x + this.clickBG.width / 2 + this.clickBG.width * 0.12;
        } else {
            this.valueText.x = this.clickBG.x + this.clickBG.width / 2 + this.clickBG.width * 0.1;
        }
    }
}