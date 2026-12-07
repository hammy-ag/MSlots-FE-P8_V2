import { appModel } from '../models/services/AppModelService';
import { ContentProxy } from '../models/ContentServiceProxy';
import i18next from 'i18next';
import { GameProxy } from '@core/models/GameConfigProxy';

class UtilService {
  protected gameUtil: any;
  protected supportedCurrencies: any;

  public pickRandomProperty(obj: any): any {
    let prop,
      len = 0,
      randomPos: number,
      pos = 0;
    for (prop in obj) {
      if (obj.hasOwnProperty(prop)) {
        len += 1;
      }
    }
    // eslint-disable-next-line prefer-const
    randomPos = Math.floor(Math.random() * len);
    for (prop in obj) {
      if (obj.hasOwnProperty(prop)) {
        if (pos === randomPos) {
          return obj[prop];
        }
        pos += 1;
      }
    }
  }
  public unicodeToChar(text: string): string {
    return text.replace(/\\u[\dA-F]{4}/gi, function (match) {
      return String.fromCharCode(parseInt(match.replace(/\\u/g, ''), 16));
    });
  }
  public inRange(value: number, first: number, last: number): boolean {
    const lower = Math.min(first, last);
    const upper = Math.max(first, last);
    return value >= lower && value <= upper;
  }
  public getNextHundred(num: number): number {
    return Math.ceil(num / 100) * 100;
  }
  public getDecimalRandom(min: number, max: number, decimalPlaces = 2): number {
    const rand = Math.random() * (max - min) + min;
    const power = Math.pow(10, decimalPlaces);
    return Math.floor(rand * power) / power;
  }
  public getRandomRange(min: number, max: number): number {
    const val: number = Math.floor(Math.random() * (max - min + 1)) + min;
    return val;
  }
  public getAnyRandom(num1: number, num2: number): number {
    const rnd = this.getRandomRange(1, 2);
    if (rnd == 1) {
      return num1;
    } else {
      return num2;
    }
  }
  public parseMessage(str: string, map: Array<any>): string {
    let st = '';
    const len = map.length;
    for (let n = 0; n < len; n++) {
      st = '{{text' + (n + 1) + '}}';
      str = str.replace(st, map[n]);
    }
    return str;
  }
  public getContent(str: string, arr: (string | number)[] = [], toUpperCase = false): string {
    const text = this.parseMessage(ContentProxy.content[str], arr);
    if (toUpperCase) {
      return text.toUpperCase();
    } else {
      return text;
    }
  }
  getCurrentTime(): string {
    const now = new Date();
    const pretty: string = [now.getHours(), ':', now.getMinutes(), ':', now.getSeconds()].join('');
    return pretty;
  }

  public getCurrentTimeInMili(): number {
    return Date.now();
  }

  public getDefaultValue(val: any, originalVal: any = null): any {
    return val === undefined || isNaN(val) ? originalVal : val;
  }

  public stripText(str: string) {
    const strLength = str.split('').length;
    if (strLength > 15) {
      return str.substring(0, 15) + '...';
    }
    return str;
  }

  getTwoDecimalValue2(num) {
    return parseFloat(num.toFixed(2));
  }

  checkSupportedCurrency(currency) {
    return Intl.supportedValuesOf("currency").includes(currency);
  }

  buildCompactOptions(base, num, maxCharacters) {
    if (num >= maxCharacters) {
      return {
        ...base,
        notation: "compact",
        compactDisplay: "short",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      };
    }
    return base;
  }

  changeFractionNumber(num, formatArr) {
    if (num == null) return formatArr;
    const compact = formatArr.find((el) => el.type === "compact");
    if (!compact || compact.value === "K") {
      return formatArr.filter((el) => el.type !== "fraction" && el.type !== "decimal");
    }
    const integerPart = formatArr.find((el) => el.type === "integer");
    const fractionPart = formatArr.find((el) => el.type === "fraction");
    const integerLength = integerPart?.value.length ?? 0;
    const fractionLength = fractionPart?.value.length ?? 0;
    const numStr = num.toString();
    let correctedFraction = "";
    if ((numStr.includes(".") || numStr.includes(",")) && fractionLength > 0) {
      const parts = numStr.split(".");
      correctedFraction =
        integerLength === parts[0].length
          ? parts[1].slice(0, fractionLength)
          : numStr.slice(integerLength, integerLength + fractionLength);
    } else {
      correctedFraction =
        fractionLength > 0 ? numStr.slice(integerLength, integerLength + fractionLength) : "";
    }
    if (correctedFraction.length) {
      return formatArr.map((el) =>
        el.type === "fraction" ? { ...el, value: correctedFraction } : el
      );
    }
    const correctedInteger = integerLength > 0 ? numStr.slice(0, integerLength) : "";
    return formatArr.map((el) =>
      el.type === "integer" ? { ...el, value: correctedInteger } : el
    );
  }

  getFormattedNumber(arr, arr2, num) {
    const isCompact = num >= 1000000;
    const decimalValue = arr.find((el) => el.type === "fraction")?.value ?? "";
    const shouldHideFraction = isCompact && (decimalValue === "0" || decimalValue === "00");
    let result = "";
    for (const part of arr) {
      switch (part.type) {
        case "literal":
          break;
        case "decimal":
          if (!isCompact || shouldHideFraction) break;
          result += part.value;
          break;
        case "fraction":
          if (!isCompact || shouldHideFraction) break;
          result += part.value;
          break;
        case "group":
        case "integer":
          result += part.value;
          break;
      }
    }
    const compactSuffix = arr2.find((el) => el.type === "compact");
    if (compactSuffix) result += compactSuffix.value;

    return result;
  }
  formatWinCurrency(num, decimal = 2) {
    let result;
    decimal = 2;
    let shortCurrency = false;
    if (num == null) return undefined;
    const value = +num;
    const coinCashMode = appModel.getCoinCashMode();
    const currency = appModel.currency;
    const { currencyConfig, shortCurrencyNotReq } = GameProxy.config;
    const config = currencyConfig[currency];

    if (num === undefined || num === null) {
      return;
    }

    if (coinCashMode === 0) {
      const options: Intl.NumberFormatOptions = {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }
      if (Intl) {
        if (GameProxy.config.currencyConfig[currency] !== undefined
          && GameProxy.config.shortCurrencyNotReq === undefined
        ) {
          const maxCharacters = GameProxy.config.currencyConfig[currency].value;
          options.minimumFractionDigits = 0;
          if (num >= maxCharacters) {
            options.notation = "compact";
            options.compactDisplay = "short";
            options.minimumFractionDigits = 2;
          }
          shortCurrency = true;
          options.maximumFractionDigits = 2;
        }
        if (shortCurrency) {
          let language = GameProxy.config.currencyConfig[currency].lang;
          let arr = new Intl.NumberFormat(language, options).formatToParts(num);
          let arr2 = new Intl.NumberFormat("EN", options).formatToParts(num);
          arr = this.changeFractionNumber(num, arr)
          const getDeStructurecurrency = this.destructureCurrencyArr(arr, arr2, num);
          result = getDeStructurecurrency;
        } else {
          result = new Intl.NumberFormat("en-US", options).formatToParts(num * 100);
        }
      } else {
        result = currency + num;
      }
    } else {
      const options: Intl.NumberFormatOptions = {
        minimumFractionDigits: decimal,
        maximumFractionDigits: decimal
      };
      if (GameProxy.config.currencyConfig[currency] !== undefined
        && GameProxy.config.shortCurrencyNotReq === undefined
      ) {

        const maxCharacters = GameProxy.config.currencyConfig[currency].value;
        options.minimumFractionDigits = 0;
        if (num >= maxCharacters) {
          options.notation = "compact";
          options.compactDisplay = "short";
          options.minimumFractionDigits = 2;
        }
        shortCurrency = true;
        options.maximumFractionDigits = 2;
      }

      if (Intl) {
        if (shortCurrency) {
          let language = GameProxy.config.currencyConfig[currency].lang;

          let arr = new Intl.NumberFormat(language, options).formatToParts(num);
          let arr2 = new Intl.NumberFormat("EN", options).formatToParts(num);
          arr = this.changeFractionNumber(num, arr)
          const getDeStructurecurrency = this.destructureCurrencyArr(arr, arr2, num);
          result = getDeStructurecurrency;
        } else {
          result = new Intl.NumberFormat("en-US", options).formatToParts(num);
        }
      }
      else {
        result = currency + num;
      }
    }
    return result;
  }
  destructureCurrencyArr(arr, arr2, num) {

    let decimalValue = ""
    let getCompact = arr2.filter((el) => el.type === "compact")
    let formatArr = arr.map((el) => {
      if (el.type === "compact") {
        return { ...getCompact[0] }
      }
      if (el.type === "literal") {
        return {
          "type": "literal",
          "value": ""
        }
      }
      return el;
    })

    for (let k = 0; k < formatArr.length; k++) {
      if (formatArr[k].type == "fraction") {
        decimalValue = formatArr[k].value;
      }
    }
    let compact = formatArr.filter((el) => el.type === "compact");
    if (!compact.length || compact[0].value === "K") {

      return formatArr.filter((el) => {
        if (el.type !== "fraction" &&
          el.type !== "decimal"
        ) {
          return el
        }
      });
    } else {
      return formatArr.filter((el) => {
        if ((el.type === "decimal" || el.type === "fraction") && (decimalValue === "0" || decimalValue === "00")) {
          return; // Exclude the element
        }
        return el; // Include the element
      });
    }
    return formatArr;
  }
  formatToParts(num) {
    const roundedNum = this.getTwoDecimalValue2(num);
    const coinCashMode = appModel.getCoinCashMode();
    const currency = appModel.currency;
    const { currencyConfig } = GameProxy.config;
    if (coinCashMode === 0) {
      return (roundedNum * 100).toFixed(0);
    }
    if (!Intl) return `${currency}${roundedNum}`;
    const language = currencyConfig[currency]?.lang ?? "en-US";
    return new Intl.NumberFormat(language, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).formatToParts(roundedNum);
  }

  public formatCurrency(num, showOriginalVal = false, showDefaultCurrencyFormat = false) {
    if (num == null) return undefined;
    const value = +num;
    const coinCashMode = appModel.getCoinCashMode();
    const currency = appModel.currency;
    const { currencyConfig, shortCurrencyNotReq } = GameProxy.config;
    const config = currencyConfig[currency];

    // ── Coin mode ───────────────────────────────────────────────────────────────
    if (coinCashMode === 0 && !showDefaultCurrencyFormat) {
      if (!config || shortCurrencyNotReq !== undefined || showOriginalVal) {
        return (value * 100).toFixed(0);
      }
      if (!Intl) return `${currency}${value}`;
      const options = this.buildCompactOptions(
        { minimumFractionDigits: 2, maximumFractionDigits: 2 },
        value,
        config.value
      );
      const language = config.lang;
      let parts = new Intl.NumberFormat(language, options).formatToParts(value);
      const partsEN = new Intl.NumberFormat("en", options).formatToParts(value);
      parts = this.changeFractionNumber(value, parts);
      return this.getFormattedNumber(parts, partsEN, value);
    }

    // ── Cash mode ───────────────────────────────────────────────────────────────
    if (!Intl) return `${currency}${value}`;
    const shouldApplyShortFormat =
      config !== undefined && shortCurrencyNotReq === undefined && !showOriginalVal;
    const options = shouldApplyShortFormat
      ? this.buildCompactOptions(
        { currency, minimumFractionDigits: 2, maximumFractionDigits: 2 },
        value,
        config.value
      )
      : { currency, minimumFractionDigits: 2, maximumFractionDigits: 2 };
    const language = config?.lang ?? "en-US";
    if (!this.checkSupportedCurrency(currency)) {
      const { currency: _removed, ...optionsWithoutCurrency } = options;
      return new Intl.NumberFormat("en", optionsWithoutCurrency).format(this.getTwoDecimalValue2(value));
    }
    if (shouldApplyShortFormat) {
      let parts = new Intl.NumberFormat(language, options).formatToParts(value);
      const partsEN = new Intl.NumberFormat("en", options).formatToParts(value);
      parts = this.changeFractionNumber(value, parts);
      return this.getFormattedNumber(parts, partsEN, value);
    }
    return new Intl.NumberFormat(language, options).format(this.getTwoDecimalValue2(value));
  }

  public formatCurrencyNoSymbol(num: number, decimal = 2) {
    let str = '';
    if (Intl) {
      str = new Intl.NumberFormat('en', {
        currency: 'USD',
        minimumFractionDigits: decimal,
        maximumFractionDigits: decimal,
      }).format(num);
    } else {
      str = appModel.currency + num;
    }
    return str;
  }

  public getDegrees(radians: number): number {
    const pi = Math.PI;
    return radians * (180 / pi);
  }
  public getRadians(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  public setGameUtilClass(ref: any) {
    this.gameUtil = ref;
  }

  public getGameUtilClass(): any {
    return this.gameUtil;
  }

  public getTwoDecimalValue(value: number): number {
    return Math.round(value);
  }

  cloneArray(arr: any[]): any[] {
    const arrCopy: any[] = JSON.parse(JSON.stringify(arr));
    return arrCopy;
  }

  combineBlastPoisitions(data: any[]) {
    const arr = this.cloneArray(data);
    const combinedPositions = arr.flatMap(
      (item) => item.positions ? item.positions : item.position || []
    );
    const unique = Array.from(
      new Set(combinedPositions.map((item) => item.join(',')))
    ).map((item) => item.split(',').map(Number));
    unique.sort((a, b) => {
      if (a[0] !== b[0]) return a[0] - b[0]; // sort by x
      return a[1] - b[1]; // then by y
    });

    return unique;
  }
  deepClone(obj, hash = new WeakMap()) {
    if (Object(obj) !== obj) return obj; // Return primitive values
    if (hash.has(obj)) return hash.get(obj); // Handle circular references

    const result = Array.isArray(obj) ? [] : Object.create(Object.getPrototypeOf(obj));
    hash.set(obj, result); // Store the reference in the hash to track circular references

    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        result[key] = this.deepClone(obj[key], hash);
      }
    }
    return result;
  }
  moveElement(arr: any, from: number, to: number): any {
    let numberOfDeletedElm = 1;
    const elm = arr.splice(from, numberOfDeletedElm)[0];
    numberOfDeletedElm = 0;
    if (to > arr.length - 1) {
      to = arr.length;
    }
    arr.splice(to, numberOfDeletedElm, elm);
    return arr;
  }

  trimString(input: string, length: number, postfix: string = '') {
    if (input.length > length) {
      return input.slice(0, length) + '...';
    }
    return input;
  }

  convertToDHMS(seconds: number): string {
    const days = Math.floor(seconds / (24 * 3600));
    seconds %= 24 * 3600;
    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    const minutes = Math.floor(seconds / 60);
    seconds %= 60;

    return `${days}d ${hours}h ${minutes}m ${Math.ceil(seconds)}s`;
  }

  convertToHMS(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    const minutes = Math.floor(seconds / 60);
    seconds %= 60;

    return `${hours}h ${minutes}m ${Math.ceil(seconds)}s`;
  }

  convertToD(seconds: number): string {
    const days = Math.floor(seconds / (24 * 3600));
    seconds %= 24 * 3600;
    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    const minutes = Math.floor(seconds / 60);
    seconds %= 60;

    return `${days}d`;
  }

  async addDelays(duration: number): Promise<void> {
    const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

    await sleep(duration);
  }

  public mergeConfig = (base, overrides) => {
    if (!base || typeof base !== 'object' || Array.isArray(base)) return overrides;
    if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) return overrides;
    const result = { ...base };
    for (const key in overrides) {
      const baseValue = base[key];
      const overrideValue = overrides[key];
      if (key === 'Elements' && Array.isArray(baseValue) && Array.isArray(overrideValue)) {
        result[key] = this.mergeElements(baseValue, overrideValue);
      }
      else if (overrideValue && typeof overrideValue === 'object' && !Array.isArray(overrideValue)) {
        result[key] = this.mergeConfig(baseValue || {}, overrideValue);
      }
      else {
        result[key] = overrideValue;
      }
    }
    return result;
  };

  mergeElements = (baseArr, overrideArr) => {
    const merged = [...baseArr];
    overrideArr.forEach(newItem => {
      const index = merged.findIndex(oldItem => oldItem.name === newItem.name);
      if (index !== -1) {
        const isContainer = merged[index].type && merged[index].type.includes('Container');
        if (isContainer) {
          merged[index] = this.mergeConfig(merged[index], newItem);
        } else {
          merged[index] = newItem;
        }
      } else {
        merged.push(newItem);
      }
    });
    return merged;
  };
}

export const Util = new UtilService();
