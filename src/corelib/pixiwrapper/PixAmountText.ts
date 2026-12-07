import { UIUtil } from "@core/utils/UIUtilService";
import { PixView } from "./PixView";
import { GameProxy } from "@core/models/GameConfigProxy";
import { appModel } from "@core/models/services/AppModelService";
import { Util } from "@core/utils/UtilService";

export class PixAmountText extends PixView {
    private digitsContainer: PixView;
    private digitsArray: any[];
    constructor(config) {
        super(config);
        this.digitsContainer = UIUtil.getContainer();
        this.addChild(this.digitsContainer);
        this.digitsArray = [];
    }
    set text(data) {
        this.cleanUp();
        const tobj = { name: "digit", style: this.configData.style, type: "TextField" };
        const len = data.length;
        if (data && len > 0) {
            let digit;
            let xPos = 0;
            for (let k = 0; k < len; k++) {
                const val = data[k];
                if (val.type == "currency") {
                    digit = UIUtil.getSprite(this.getCurrency(val.value));
                    digit.y = digit.height * Util.getDefaultValue(GameProxy.config.currencyUI.currencySymbolYPadding, 0);
                    this.addChild(digit);
                    digit.scale.set(Util.getDefaultValue(GameProxy.config.currencyUI.currencySymbolScale, 1));
                    digit.x = 0;
                    xPos += digit.width + Util.getDefaultValue(GameProxy.config.currencyUI.currencyWidth, 4);
                    this.digitsArray.push(digit);
                } else {
                    const arr = val.value ? val.value.split("") : data[k];
                    const len2 = arr.length;
                    let lastWidth = 0;
                    if (len2 > 0) {
                        for (let i = 0; i < len2; i++) {
                            if (arr[i].length == 0 || arr[i] == "" || arr[i] == " " || arr[i] == " ") {
                                continue;
                            }
                            const sp = this.getMappedValue(arr[i], val.type);

                            if (sp === "group") {
                                digit = UIUtil.getRectangle(20, 10, 0xff0000);
                                digit.width = this.digitsArray[0].width * 0.5;
                                //digit.visible = false;
                            } else {
                                if (appModel.getCoinCashMode() === 0 && (sp == "period" || sp == "comma")) {
                                    if(!this.checkPeriodForCoinCashMode()){
                                        continue;
                                    }
                                }
                                digit = UIUtil.getSprite(sp);
                                digit.name = val.value;
                            }
                            //digit.anchor.set(0.5,0.5);
                            digit.y = Util.getDefaultValue(GameProxy.config.currencyUI.digitYPadding, 0);
                            let xPadding = 0;
                            if (sp == "comma") {
                                xPos -= digit.width * Util.getDefaultValue((GameProxy.config.currencyUI.digitXPadding - GameProxy.config.currencyUI.commaXPadding), 0);
                                lastWidth = digit.width * Util.getDefaultValue(GameProxy.config.currencyUI.commaXPadding, 0);
                            } else if (sp == "period") {
                                xPos -= digit.width * Util.getDefaultValue((GameProxy.config.currencyUI.digitXPadding - GameProxy.config.currencyUI.dotXPadding), 0);
                                lastWidth = digit.width * Util.getDefaultValue(GameProxy.config.currencyUI.dotXPadding, 0);
                            } else if (val.type === "compact") {
                                xPos -= digit.width * Util.getDefaultValue((GameProxy.config.currencyUI.digitXPadding - GameProxy.config.currencyUI.alphabetXPadding), 0);
                                lastWidth = digit.width * Util.getDefaultValue(GameProxy.config.currencyUI.alphabetXPadding, 0);
                            } else {
                                lastWidth = digit.width * Util.getDefaultValue(GameProxy.config.currencyUI.digitXPadding, 0);
                            }

                            this.digitsContainer.addChild(digit);
                            digit.x = xPos + xPadding;
                            xPos += lastWidth;
                            xPos = Math.round(xPos);

                            this.digitsArray.push(digit);
                        }
                    }
                }
            }
            this.digitsContainer.scale.set(Util.getDefaultValue(this.configData.scale, 1));
            this.digitsContainer.x = -this.digitsContainer.width / 2;
            this.digitsContainer.y = -this.digitsContainer.height / 2;
        }

    }
    getCurrency(str) {
        return null;
    }
    cleanUp() {
        const len = this.digitsArray.length;
        if (len > 0) {
            for (let k = 0; k < len; k++) {
                this.digitsContainer.removeChild(this.digitsArray[k]);
                this.digitsArray[k].destroy();
                this.digitsArray[k] = null;
            }
        }
        this.digitsArray = [];
    }
    getMappedValue(str, type) {
        let newstr;
        if (str === ",") {
            newstr = "comma";
        } else if (str == ".") {
            newstr = "period";
        } else if (str.charCodeAt(0) == 160) {
            newstr = type;
        } else {
            newstr = str;
        }
        newstr = newstr.replace(/&nbsp;/g, "");
        return newstr;
    }
    checkPeriodForCoinCashMode() {
        const currency = appModel.currency;
        if (GameProxy.config.currencyConfig[currency] !== undefined) {
            return true;
        }
        return false;
    }


}
