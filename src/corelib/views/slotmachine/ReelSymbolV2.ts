import { ColorMatrixFilter } from 'pixi.js';
import { PixView } from '@core/pixiwrapper/PixView';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { Util } from '@core/utils/UtilService';
import { UIUtil } from '@core/utils/UIUtilService';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';
import { GlowFilter } from 'pixi-filters';
import { Sine } from 'gsap';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { GameProxy } from '@core/models/GameConfigProxy';

// ─── interfaces ──────────────────────────────────────────────

export interface IWinAnimation {
  type: string;
  spineName: string;
  defaultSkin?: string;
  defaultState: string;
  winState: string;
  landingState: string;
  symbolPool: number;
  scale: number;
  loop: boolean;
  timeScale?: number;
  scaleBasedOnSize?: number[];
  appearAnim?: string
}

export interface ISymbolData {
  name: string;
  scale?: number;
  /** y of the sprite inside the symbol (optional, default 0) */
  spriteY?: number;
  reelNumber?: number;
  winAnimation?: IWinAnimation;
}

export interface ISymbolConfig {
  data: ISymbolData;
  label?: string;
  name?: string;
}

// ─── class ───────────────────────────────────────────────────

export default class ReelSymbolV2 extends PixView {
  protected symbol: PixSprite;
  protected isBlurred: boolean = false;
  private glowFilter: GlowFilter;
  private colorMatrixFilter: ColorMatrixFilter;

  constructor(configData: ISymbolConfig) {
    super({ ...configData, name: configData.data.name });
    this.createFilters();
    this.createSymbol();
  }

  // ─── creation ────────────────────────────────────────────
  public setSymbolGuideRect() {
    this.guideRect.width = this.symbol.width;
    this.guideRect.height = this.symbol.height;
    this.guideRect.x = -this.guideRect.width * 0.5;
    this.guideRect.y = -this.guideRect.height * 0.5;
  }
  public setGuideRectInteractiver(flag) {
    this.guideRect.interactive = flag;
  }
  protected createSymbol(): void {
    this.destroySymbol();
    this.symbol = UIUtil.getSprite(this.getData().name);
    this.symbol.label = this.getData().name;
    this.symbol.anchor.set(0.5);
    this.symbol.scale.set(Util.getDefaultValue(this.getData().scale, 1));
    this.symbol.y = this.getData().spriteY ?? 0;
    this.addChild(this.symbol);
    
    this.guideRect = UIUtil.getRectangle(this.symbol.width, this.symbol.height, 0x000000);
    this.addChild(this.guideRect);
    this.guideRect.interactive = true;
    this.guideRect.alpha = 0;
    this.guideRect.x = -this.guideRect.width * 0.5;
    this.guideRect.y = -this.guideRect.height * 0.5;
    UIUtil.addInteraction(this.guideRect, this.onSymbolClick.bind(this));
  }
  public onSymbolClick() {
    EventHandler.dispatchEvent("ON_SYMBOL_CLICK", this);
  }
  protected createFilters(): void {
    this.glowFilter = new GlowFilter({
      distance: 2,
      outerStrength: 1,
      innerStrength: 1,
      color: 0xffc600,
      quality: 0.5,
    });
    this.colorMatrixFilter = new ColorMatrixFilter();
  }

  // ─── symbol state ────────────────────────────────────────

  public setNewSymbol(data: ISymbolData, reelno: number): void {
    for (const p in data) {
      this.configData.data[p] = data[p];
    }
    this.label = this.getData().name;
    this.symbol.label = this.getData().name;
    this.symbol.texture = UIUtil.getTexture(this.getTextureName());
    this.symbol.y = this.getData().spriteY ?? 0;
  }

  public setBlurredTexture(): void {
    if (this.symbol && !this.isBlurred) {
      this.isBlurred = true;
      this.symbol.texture = UIUtil.getTexture(this.getTextureName());
    }
  }

  public setNormalTexture(): void {
    if (this.symbol && this.isBlurred) {
      this.isBlurred = false;
      this.symbol.texture = UIUtil.getTexture(this.getTextureName());
    }
  }

  public swapSymbolTexture(name: string): void {
    this.configData.data.name = name;
    this.label = name;
    this.symbol.label = name;
    this.symbol.texture = UIUtil.getTexture(this.getTextureName());
  }

  public toggleSymbolTexture(flag: boolean): void {
    // if(this.symbol.label == 'WD' && flag) return;
    this.symbol.visible = flag;
  }

  // ─── idle ────────────────────────────────────────────────

  public showIdle(): void { }

  public stopIdleAnim(): void {
    if (!this.symbol) return;
    AnimationProxy.killTweensOf(this.symbol);
    AnimationProxy.killTweensOf(this.glowFilter);
    this.resetSymbol();
    this.symbol.skew.set(0, 0);
    this.symbol.filters = null;
  }

  // ─── winning ─────────────────────────────────────────────

  public showWinning(): void {
    this.symbol.filters = null;
    this.symbol.visible = false;
    this.symbol.scale.set(Util.getDefaultValue(this.getData().scale, 1));
    if (this.getData().winAnimation && appModel.secondaryAssetsLoaded) return;
    this.playFallbackWin();
  }

  public showFeatureTriggerAnimation(): void {
    this.symbol.filters = null;
    this.symbol.scale.set(Util.getDefaultValue(this.getData().scale, 1));
    if (this.getData().winAnimation && appModel.secondaryAssetsLoaded) return;
    this.playFallbackWin();
  }

  public playFallbackWin(): void {
    // reset filter values before reuse
    this.glowFilter.distance = 2;
    this.glowFilter.outerStrength = 1;
    this.glowFilter.innerStrength = 1;
    this.symbol.filters = [this.glowFilter];
    AnimationProxy.animateTween(this.glowFilter, {
      duration: 0.5,
      distance: 50,
      outerStrength: 20,
      innerStrength: 2,
      repeat: -1,
      yoyo: true,
    }, true);
    AnimationProxy.animateTween(this.symbol, {
      duration: 0.5,
      scaleX: 1.1,
      scaleY: 1.1,
      repeat: -1,
      yoyo: true,
    }, true);
  }

  // ─── fading ──────────────────────────────────────────────

  public showFaded(): void {
    if (["pinatastack", "winboxpinatastack", "princessofradiance"].includes(GameProxy.config.gameId)) {return}
    this.colorMatrixFilter.brightness(0.4, false);
    this.symbol.filters = [this.colorMatrixFilter];
  }

  // ─── blast / replace ─────────────────────────────────────

  public showBlastAnim(onComplete?: () => void): void {
    AnimationProxy.animateTween(this.symbol.scale, {
      duration: 0.8,
      x: 0,
      y: 0,
      ease: Sine.easeOut,
      delay: 0.1,
      onComplete: () => onComplete?.(),
    });
  }

  public replaceSymbol(symb: string, onComplete?: () => void): void {
    this.swapSymbolTexture(symb);
    this.symbol.scale.set(0);
    AnimationProxy.animateTween(this.symbol, {
      duration: 0.8,
      scaleX: 1,
      scaleY: 1,
      ease: Sine.easeOut,
      onComplete: () => onComplete?.(),
    });
  }

  public showLanding(): void { }

  // ─── cleanup ─────────────────────────────────────────────

  public cleanUpSymbolWin(): void {
    this.symbol.filters = null;
    // if(this.symbol.label == 'WD'){
    // this.symbol.visible = true;
    // }
    AnimationProxy.killTweensOf(this.symbol);
    AnimationProxy.killTweensOf(this.glowFilter);
    this.symbol.scale.set(Util.getDefaultValue(this.getData().scale, 1));
  }
  public resetSymbol(): void {
    if (!this.symbol) return;
    this.symbol.x = 0;
    this.symbol.y = this.getData().spriteY ?? 0;
    this.symbol.rotation = 0;
    this.symbol.alpha = 1;
    this.symbol.filters = null;
    this.symbol.scale.set(Util.getDefaultValue(this.getData().scale, 1));
  }

  public resetScale(): void {
    this.symbol.scale.set(Util.getDefaultValue(this.getData().scale, 1));
  }

  public destroySymbol(): void {
    if (this.symbol) {
      AnimationProxy.killTweensOf(this.symbol);
      this.symbol.destroy();
      this.symbol = null;
    }
  }

  // ─── getters ─────────────────────────────────────────────

  public getData(): ISymbolData {
    return this.configData.data;
  }

  public getSymbolName(): string {
    return this.getData().name;
  }

  public getSymbolNameForPayout(): string {
    const name = this.getSymbolName();
    return name.includes('_') ? name.split('_')[0] : name;
  }

  public getReelNumber(): number {
    return this.getData().reelNumber;
  }

  public getSymbolWidth(): number {
    return this.symbol.width;
  }

  public getSymbolHeight(): number {
    return this.symbol.height;
  }

  // ─── private helpers ─────────────────────────────────────

  protected getTextureName(): string {
    return this.isBlurred ? this.getData().name + '_blur' : this.getData().name;
  }

  // ─── destroy ─────────────────────────────────────────────

  public override destroyView(): void {
    this.destroySymbol();
    this.glowFilter?.destroy();
    this.colorMatrixFilter?.destroy();
    this.glowFilter = null;
    this.colorMatrixFilter = null;
    super.destroyView();
  }
}
