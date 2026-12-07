import { StandardView } from "@core/pixiwrapper/StandardView";
import { PixText } from "@core/pixiwrapper/PixText";
import { Util } from "@core/utils/UtilService";
import { appModel } from "@core/models/services/AppModelService";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { UIUtil } from "@core/utils/UIUtilService";
import { PixView } from "@core/pixiwrapper/PixView";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { Sprite } from "pixi.js";
import { GameProxy } from "@core/models/GameConfigProxy";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { PixSpine } from "@core/pixiwrapper/PixSpine";

export class GameSymbolPayoutComp extends StandardView {
  private textContainer: PixView;
  private scInfoText: PixText;
  private wdInfoText: PixText;
  private originalFontSize: number;
  private bg: PixSprite;
  private reelsData: any;
  private symbol: Sprite;
  private paytableTextArr: PixText[] = [];
  private maxWidth: number = 0;
  private symbolName: string;
  private frameBack: PixSpine;
  private frameFace: PixSpine;
  private scAnim: PixSpine;
  private wdAnim: PixSpine;
  private symbolPosition: { reel: number; row: number; yPos: number };
  constructor(config) {
    super(config);
    this.scAnim = this.elementsList["scAnim"];
    this.wdAnim = this.elementsList["wdAnim"];
    this.frameFace = this.elementsList["frameFace"];
    this.frameBack = this.elementsList["frameBack"];
    this.textContainer = this.elementsList["textContainer"];
    this.scInfoText = this.textContainer.elementsList["scInfoText"];
    this.wdInfoText = this.textContainer.elementsList["wdInfoText"];
    this.bg = this.elementsList["bg"];
    this.symbol = this.elementsList["symbol"];
    this.symbolName = "L2_2";
    this.reelsData = null;
    this.symbolPosition = { reel: 2, row: 1, yPos: 98.5 };
    this.scInfoText.visible = false;
    this.wdInfoText.visible = false;
    this.frameBack.visible = false;
    this.frameFace.visible = false;
    this.scAnim.visible = false;
    this.wdAnim.visible = false;
    this.visible = false;
    EventHandler.addEventListener(SlotEvents.UPDATE_TOTALBET, this.updateValueText.bind(this));
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.updateValueText.bind(this));
  }
  public storeReelsData({ reelsData }) {
    this.reelsData = reelsData;
    this.createTextFeild();
    this.adjustTextPosition();
  }
  private getSymbolValie() {
    const pays = appModel.getPaytableData();
    let name = this.symbolName.split("_")[0];
    const data = pays ? pays[name] : null;
    const rows: { key: string; value: string }[] = [];
    const len = data && Object.keys(data).length;
    if (len) {
      for (let i = 3; i < len + 3; i++) {
        if (data[i] > 0) {
          rows.push({
            key: `${i}`,
            value: Util.formatCurrency(appModel.getSymbolPayoutValue(data[i])),
          });
        }
      }
    }
    return rows;
  }
  createTextFeild() {
    this.paytableTextArr = [];
    this.maxWidth = 0;
    let rows = this.getSymbolValie();

    // build the payout rows for this symbol: index = match count, value = multiplier
    const rowHeight = this.configData.rowHeight ?? 65;
    const valueGap = this.configData.valueGap ?? 70;

    for (let i = 0; i < rows.length; i++) {
      const keyText: PixText = UIUtil.getElement({ name: "noOfSymbol", type: "Text", style: "paytableSymbolNum" });
      keyText.anchor.set(1, 0);
      keyText.text = rows[i].key;
      keyText.y = i * rowHeight;
      this.textContainer.addChild(keyText);

      const valueText: PixText = UIUtil.getElement({ name: "valueOfSymbol", type: "Text", style: "paytableSymbolVal" });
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
      this.paytableTextArr[i * 2 + 1].text = rows[i].value;
    }
    this.adjustTextPosition();
  }

  private getMeasuredHeight(target: PixSpine | Sprite): number {
    if (!target) return 0;
    if (target.height > 0) return target.height;
    const localBounds = target.getLocalBounds?.();
    return localBounds?.height ?? 0;
  }

  adjustTextPosition() {
    const SYMBOL_TEXT_GAP = 30;
    const MAX_SYMBOL_WIDTH = 293;
    const gap = SYMBOL_TEXT_GAP;
    const baseSymbol = this.symbolName.split("_")[0];
    const isScatter = baseSymbol === "SC";
    const isWild = baseSymbol === "WD" || this.symbolName.includes("WD");
    const isGold = this.symbolName.includes("_G");
    const isSpecial = isScatter || isWild;
    const baseSymbolWidth = MAX_SYMBOL_WIDTH;
    const visualWidth = isGold ? this.frameBack.width : baseSymbolWidth;
    const offset = isGold ? this.frameBack.width * 0.5 : isSpecial ? baseSymbolWidth * 0.7 : baseSymbolWidth * 0.47;
    const defaultBgHeight = this.symbol.height + this.reelsData.symbolHeight * 0.3;
    const specialAnim = isScatter ? this.scAnim : this.wdAnim;
    const specialAnimHeight =
      this.getMeasuredHeight(specialAnim) ||
      this.getMeasuredHeight(this.scAnim) ||
      this.getMeasuredHeight(this.wdAnim);

    this.bg.anchor.set(0, 0.5);
    this.bg.height = isSpecial
      ? (specialAnimHeight > 0 ? specialAnimHeight * 0.75 : defaultBgHeight)
      : defaultBgHeight;
    this.bg.width = this.textContainer.width + (isGold ? this.frameBack.width : visualWidth * (isSpecial ? 1.3 : 1.1));
    const bounds = this.textContainer.getLocalBounds();
    this.textContainer.pivot.set(bounds.x, bounds.y);

    const isRightSide =
      this.symbolPosition.reel < this.reelsData.noOfReels - 2;
    if (isRightSide) {
      this.bg.x = -offset;
      this.textContainer.x = isGold ? this.frameBack.x + this.frameBack.width * 0.4 : this.symbol.x + this.symbol.width * 0.5;
    } else {
      this.bg.x = -(this.bg.width - offset);
      this.textContainer.x = this.bg.x + (!isGold ? isSpecial ? this.bg.width * 0.05 : this.bg.width * 0.15 : this.bg.width * 0.07);
    }
    this.textContainer.y =
      (this.bg.height - this.textContainer.height) * 0.5 -
      (this.bg.height * (isSpecial ? 0.5 : 0.4));

    this.bg.y = 0;
    if (DeviceProxy.isDesktop()) {
      this.x = this.reelsData.deviceLayout.Desktop.reelPositionX[this.symbolPosition.reel];
    } else {
      this.x = this.reelsData.deviceLayout.Portrait.reelPositionX[this.symbolPosition.reel];
    }
    this.y = this.symbolPosition.yPos;
  }

  adjustSymbolScale() {
    let name = this.symbolName.split("_")[0];
    let getSymbolData = this.reelsData.symbolsData[name];
    let getIndex = (+this.symbolName.split("_")[1] || 1) - 1;
    this.symbol.scale.set(1);
    if (!DeviceProxy.isDesktop()) {
      let scale = getSymbolData.pScale[getIndex];
      if (typeof scale === "object" && scale.x) {
        this.symbol.scale.set(scale.x, scale.y);
      } else {
        this.symbol.scale.set(Util.getDefaultValue(scale, 1));
      }
    } else {
      let scale = getSymbolData.scale?.[getIndex];
      if (typeof scale === "object" && scale.x) {
        this.symbol.scale.set(scale.x, scale.y);
      } else {
        this.symbol.scale.set(Util.getDefaultValue(scale, 1));
      }
    }
  }
  public showComp(symbol: string, symbolAtLeft: any): void {
    if (!GameProxy.config.gameIdle) return;
    this.visible = true;
    this.symbolName = symbol;
    const baseSymbol = this.symbolName.split("_")[0];
    const isScatter = baseSymbol === "SC";
    const isWild = baseSymbol === "WD" || this.symbolName.includes("WD");
    const isSpecial = isScatter || isWild;
    this.symbol.alpha = 1;
    this.scInfoText.visible = false;
    this.wdInfoText.visible = false;
    this.scAnim.visible = false;
    this.scAnim.stopAnimation();
    this.wdAnim.visible = false;
    this.wdAnim.stopAnimation();
    this.symbolPosition.reel = symbolAtLeft.reelno;
    this.symbolPosition.row = symbolAtLeft.rowno;
    this.symbolPosition.yPos = symbolAtLeft.y;
    this.symbol.texture = UIUtil.getTexture(this.symbolName.split("_")[0]);
    this.resizeSymbol();
    this.frameBack.stopAnimation();
    this.frameBack.visible = false;
    this.frameFace.stopAnimation();
    this.frameFace.visible = false;
    // this.adjustSymbolScale();
    if (isSpecial) {
      this.paytableTextArr.forEach((text) => {
        text.visible = false;
      });
      this.symbol.alpha = 0;
      if (isScatter) {
        this.textContainer.visible = true;
        this.wdInfoText.visible = false;
        this.scInfoText.visible = true;
        this.scAnim.visible = true;
        this.scAnim.playAnimation({ state: "idle", loop: true });
        this.adjustTextPosition();
        return;
      }
      this.wdAnim.visible = true;
      this.wdAnim.playAnimation({ state: "idle", loop: true });
      this.textContainer.visible = true;
      this.wdInfoText.visible = true;
      this.scInfoText.visible = false;
      this.adjustTextPosition();
      return;
    }

    if (!isSpecial && this.symbolName.includes("_G")) {
      let nameArr = this.symbolName.split("_");
      this.symbol.texture = UIUtil.getTexture(nameArr[0]);
      this.frameBack.playAnimation({ state: `idle`, loop: true });
      this.frameFace.playAnimation({ state: `idle`, loop: true });
      this.frameBack.visible = true;
      this.frameFace.visible = true;
    }
    this.paytableTextArr.forEach((text) => {
      text.visible = true;
    });
    this.updateValueText();
  }
  public hidePopup() {
    this.visible = false;
    this.frameBack.visible = false;
    this.frameFace.visible = false;
    this.scAnim.visible = false;
    this.wdAnim.visible = false;
    this.scAnim;
  }
  resizeSymbol() { }
}
