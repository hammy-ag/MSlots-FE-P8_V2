import { isMobile } from 'pixi.js';
import { AbstractProxy } from '@core/models/AbstractProxy';
class DeviceConfigProxy extends AbstractProxy {
  get stageScale(): number {
    return this._stageScale;
  }

  set stageScale(value: number) {
    this._stageScale = value;
  }
  protected _config!: any;

  get config(): any {
    return this._config;
  }
  private _stageScale: number;

  public getIsLocal(): boolean {
    return import.meta.env.VITE_IS_STANDALONE === 'true';
  }
  private getSafeAreaInsets(): { top: number; bottom: number; left: number; right: number } {
    const style = getComputedStyle(document.documentElement);
    const parse = (prop: string) => parseFloat(style.getPropertyValue(prop)) || 0;
    return {
      top: parse('--safe-inset-top'),
      bottom: parse('--safe-inset-bottom'),
      left: parse('--safe-inset-left'),
      right: parse('--safe-inset-right'),
    };
  }

  private patchIsMobileAnyForTouchInput(): void {
    if (isMobile.any) return;
    const primaryInputIsTouch = window.matchMedia?.('(pointer: coarse) and (hover: none)').matches;
    if (primaryInputIsTouch) {
      isMobile.any = true;
    }
  }

  public readDevice(): void {
    this.patchIsMobileAnyForTouchInput();
    this._config = {};
    this._config.hostName = location.hostname;
    let ratio = window.devicePixelRatio > 1 ? 2 : window.devicePixelRatio;
    const rawWidth = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
    const rawHeight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
    const safeArea = this.getSafeAreaInsets();
    const maxHorizInset = Math.max(safeArea.left, safeArea.right);
    this._config.windowWidth = rawWidth - 2 * maxHorizInset;
    this._config.windowHeight = rawHeight - safeArea.top - safeArea.bottom;
    this._config.isIOSDevice = isMobile.apple.device;
    this._config.isIOSMobile = isMobile.apple.phone;
    this._config.isTablet = isMobile.tablet;

    this._config.isDesktop = this.isDesktop();
    this._config.isMobile = isMobile.phone;
    this._config.isDevice = this._config.isMobile || this._config.isTablet;

    this._config.isIE11 = false;
    this._config.isLandscape = false;
    this._config.isPortrait = false;
    this._config.orientation = this.checkOrientation();
    if (this._config.orientation === 1) {
      this._config.isLandscape = true;
      this._config.scaleFactor = this._config.windowWidth / this._config.windowHeight;
    } else {
      this._config.isPortrait = true;
      this._config.scaleFactor = this._config.windowHeight / this._config.windowWidth;
    }
    if (this._config.isDesktop) {
      ratio = 1;
    } else {
      ratio = 1;
    }
    this._config.pixelRatio = ratio > 2 ? 2 : ratio;
    this._config.fontFactor = window.devicePixelRatio;
    this._config.pixelRatioString = '@' + this._config.pixelRatio + 'x';
    this._config.appResolution = this._config.pixelRatio;
    this._config.assetResolution = '@1x'; // Force @1x for all devices until @0.5x assets are added
    this._config.commonAssetResolution= '@1x';
    // Commented out - @0.5x assets don't exist yet
    if (this._config.isDesktop || this._config.isTablet) {
      this._config.assetResolution = '@1x';
    } else {
      this._config.assetResolution = '@0.5x';
    }
    if (this._config.isDesktop) {
      this._config.gameWidth = this._config.windowWidth * this._config.appResolution;
      this._config.gameHeight = this._config.windowHeight * this._config.appResolution;
    } else {
      this._config.gameWidth = this._config.windowWidth * this._config.appResolution;
      this._config.gameHeight = this._config.windowHeight * this._config.appResolution;
    }
  }

  isDesktop(): boolean {
    return !isMobile.phone && !isMobile.tablet;
  }
  isDevice(): boolean {
    return !this.isDesktop();
  }

  checkOrientation(): number {
    let wid = this._config.windowWidth;
    let ht = this._config.windowHeight;
    if (wid === undefined) {
      wid = window.innerWidth;
    }
    if (ht === undefined) {
      ht = window.innerHeight;
    }
    if (typeof wid != 'number') {
      wid = Number(wid);
    }
    if (typeof ht != 'number') {
      ht = Number(ht);
    }
    let o = 1;
    if (ht > wid) {
      o = 2;
    }
    return o;
  }
}

export const DeviceProxy = new DeviceConfigProxy();
