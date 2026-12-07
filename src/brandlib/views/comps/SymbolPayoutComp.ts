import { StandardView } from '@core/pixiwrapper/StandardView';
import { PixText } from '@core/pixiwrapper/PixText';
import { Util } from '@core/utils/UtilService';
import { appModel } from '@core/models/services/AppModelService';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { UIUtil } from '@core/utils/UIUtilService';
import { PixView } from '@core/pixiwrapper/PixView';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { Sprite } from 'pixi.js';
import { GameProxy } from '@core/models/GameConfigProxy';

export class SymbolPayoutComp extends StandardView {
  private textContainer: PixView;
  private scInfoText: PixText;
  private wdInfoText: PixText;
  private originalFontSize: number;
  private bg: PixSprite;
  private reelsData: any;
  private symbol: Sprite
  private paytableTextArr: PixText[] = [];
  private maxWidth: number = 0;
  private symbolName: string;
  private symbolPosition: { reel: number, row: number, yPos: number }
  constructor(config) {
    super(config);
    this.textContainer = this.elementsList["textContainer"]
    this.scInfoText = this.textContainer.elementsList["scInfoText"]
    this.wdInfoText = this.textContainer.elementsList["wdInfoText"]
    this.bg = this.elementsList["bg"];
    this.symbol = this.elementsList["symbol"];
    this.symbolName = "H1";
    this.reelsData = null;
    this.symbolPosition = { reel: 2, row: 1, yPos: 98.5 };
    this.visible = false;
  }
  public storeReelsData({ reelsData }) {
    this.reelsData = reelsData;
    this.createTextFeild();
  }
  private getSymbolValie() {
    const pays = appModel.getPaytableData();
    let name = this.symbolName;
    const data = pays ? pays[name] : null;
    const rows: { key: string; value: string }[] = [];
    if (data) {
      for (let i in data) {
        if (data[i] > 0) {
          rows.push({
            key: `${i}x`,
            value: Util.formatCurrency(appModel.getSymbolPayoutValue(data[i])),
          });
        }
      }
    }
    return rows
  }
  createTextFeild() {
    this.paytableTextArr = [];
    this.maxWidth = 0;
    let rows = this.getSymbolValie();
    // build the payout rows for this symbol: index = match count, value = multiplier

    const rowHeight = this.configData.rowHeight ?? 60;
    const valueGap = this.configData.valueGap ?? 50;

    for (let i = 0; i < rows.length; i++) {
      const keyText: PixText = UIUtil.getElement({ name: "noOfSymbol", type: 'Text', style: 'paytableSymbolNum' });
      keyText.anchor.set(1, 0);
      keyText.text = rows[i].key;
      keyText.y = i * rowHeight;
      this.textContainer.addChild(keyText);

      const valueText: PixText = UIUtil.getElement({ name: "valueOfSymbol", type: 'Text', style: 'paytableSymbolVal' });
      valueText.text = rows[i].value;
      valueText.x = valueGap;
      valueText.y = i * rowHeight;
      this.textContainer.addChild(valueText);

      this.paytableTextArr.push(keyText, valueText);

      if (keyText.width > this.maxWidth) {
        this.maxWidth = keyText.width;
      }
    }
  }
  updateValueText() {
    let rows = this.getSymbolValie();
    for (let i = 0; i < rows.length; i++) {
      this.paytableTextArr[i + 1].text = rows[i].value;
    }
    this.adjustTextPosition();
  }
  adjustTextPosition() {
    this.bg.height = this.textContainer.height > this.symbol.height ? this.textContainer.height :
      this.symbol.height + this.reelsData.symbolHeight * 0.1;
    this.bg.width = this.textContainer.width + this.symbol.width * 1.2;
    const bounds = this.textContainer.getLocalBounds(); // Force recalculation of bounds
    this.textContainer.pivot.set(bounds.x, bounds.y);

    if (this.symbolPosition.reel < this.reelsData.noOfReels - 2) {
      this.textContainer.x = - this.symbol.x + this.symbol.width * 0.5;
      this.bg.x = this.bg.width * 0.5 - this.symbol.width * 0.55;
    } else {
      this.textContainer.x = -this.textContainer.width - this.symbol.width * 0.5;
      this.bg.x = -(this.bg.width * 0.5) + (this.symbol.width * 0.55);
    }
    this.textContainer.y = (this.bg.height - this.textContainer.height) * 0.5 - (this.bg.height * 0.5);

    let symbolSize = this.symbolName;
    if (DeviceProxy.isDesktop()) {
      this.x = this.reelsData.deviceLayout.Desktop.reelPositionX[this.symbolPosition.reel];
      this.y = this.symbolPosition.yPos;
    }
  }
  public showComp(symbol: string, symbolAtLeft: any): void {
    if (!GameProxy.config.gameIdle) return;
    this.visible = true;
    this.symbolName = symbol;
    this.symbolPosition.reel = symbolAtLeft.reelno;
    this.symbolPosition.row = symbolAtLeft.rowno;
    this.symbolPosition.yPos = symbolAtLeft.y;
    this.symbol.texture = UIUtil.getTexture(this.symbolName);
    if (this.symbolName == "SC_1" || this.symbolName.includes("WD")) {
      this.paytableTextArr.forEach((text) => {
        text.visible = false;
      })
      if (this.symbolName === "SC_1") {
        this.textContainer.visible = true;
        this.wdInfoText.visible = false;
        this.scInfoText.visible = true;
        this.adjustTextPosition();
        return;
      }
      this.textContainer.visible = true;
      this.wdInfoText.visible = false;
      this.scInfoText.visible = true;
      this.adjustTextPosition();
      return;
    }
    this.scInfoText.visible = false;
    this.wdInfoText.visible = false;
    this.paytableTextArr.forEach((text) => {
      text.visible = true;
    })
    this.updateValueText();
  }
  public hidePopup() {
    this.visible = false;
  }
}
