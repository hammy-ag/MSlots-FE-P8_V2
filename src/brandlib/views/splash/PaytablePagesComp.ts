import { AppEvents } from '@core/events/AppEvents';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { GameProxy } from '@core/models/GameConfigProxy';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { PixFancyButton } from '@core/pixiwrapper/PixFancyButton';
import { PixGraphics } from '@core/pixiwrapper/PixGraphics';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { PixView } from '@core/pixiwrapper/PixView';
import { ResponsesiveChildrenView } from '@core/pixiwrapper/ResponsesiveChildrenView';
import { ResponsesiveView } from '@core/pixiwrapper/ResponsesiveView';
import { UIUtil } from '@core/utils/UIUtilService';
import { Util } from '@core/utils/UtilService';
import { Container, Sprite } from 'pixi.js';

interface PageConfig {
  scrollGap?: number;
  [key: string]: any;
}

export class PaytablePagesComp extends ResponsesiveChildrenView {
  private pageRect: PixGraphics;
  private splashlogo: PixSprite;
  private pageContainer: PixView;
  private startBtn: PixFancyButton;
  private pagesArray: PixView[] = [];
  private pageIndicatorContainer: PixView;
  private indicatorArray: Sprite[] = [];
  private currentIndex: number = 0;
  private nextIndex: number = 0;
  private timerId: any;
  private configData1: PageConfig;
  private item1: any;
  private item3: any;
  item2: any;

  constructor(config: PageConfig) {
    super(config);

    this.configData1 = config;
    this.currentIndex = 0;
    this.pageRect = this.elementsList['pageRect'];
    this.splashlogo = this.elementsList['splashlogo'];
    this.pageContainer = this.elementsList['pageContainer'];
    this.startBtn = this.elementsList['startBtn'];
    this.item1 = this.pageContainer.elementsList.item1.children[1];
    this.item2 = this.pageContainer.elementsList.item2.children[1];
    this.item3 = this.pageContainer.elementsList.item3.children[1];
    this.resizeView();
    const len = this.pageContainer.children.length;
    this.pagesArray = [];
    this.pageIndicatorContainer = UIUtil.getContainer();
    this.addChild(this.pageIndicatorContainer);
    this.indicatorArray = [];
    this.startBtn.visible = false;
    for (let k = 1; k < len; k++) {
      if (this.pageContainer.children[k].label.indexOf('item') > -1) {
        this.pagesArray.push(this.pageContainer.children[k]);
      }

      const indicator = UIUtil.getSprite('pageIndicator_off');
      this.pageIndicatorContainer.addChild(indicator);
      indicator.x = (k - 1) * indicator.width * 1.5;
      this.indicatorArray.push(indicator);
    }
    // EventHandler.addEventListener(AppEvents.SOUNDS_LOADING_COMPLETE, this.onPrimaryAssetsLoaded.bind(this));

    // this.startBtn.textView.x = -this.startBtn.textView.width / 2;
    // this.startBtn.textView.y = -this.startBtn.textView.height / 2;
    this.currentIndex = 0;

  }

  public onPrimaryAssetsLoaded(): void {
    if (appModel.isErrorOccurred) return;
    this.startBtn.visible = true;
    AnimationProxy.animateTween(this.startBtn, {
      duration: 1,
      scaleX: this.startBtn.scale.x * 1.1,
      scaleY: this.startBtn.scale.x * 1.1,
      repeat: -1,
      yoyo: true,
    });
  }
  resizeCustom(): void {
    if (DeviceProxy.config.isDevice) {
      if (DeviceProxy.config.isPortrait) {
        this.adjustForPortrait();
      } else {
        this.adjustForLandscape();
      }
    } else {
      this.adjustForLandscape();
      this.pageIndicatorContainer.visible = false;
    }

    // this.pageContainer.x = (this.pageRect.width - this.pageContainer.width) / 2;
    // if (this.pageContainer && this.pageContainer.x < 0) {
    //   this.pageContainer.x = this.pageContainer.x * -1;
    // }
  }
  destroyView() {
    this.pagesArray.forEach((page) => {
      AnimationProxy.killTweensOf(page)
    })
    super.destroyView();
  }
  public adjustForPortrait(): void {
    const len = this.pagesArray.length;
    for (let k = 0; k < len; k++) {
      if (k === 0) {
        this.pagesArray[k].visible = true;
        this.pagesArray[k].x = 0;
      } else {
        this.pagesArray[k].visible = false;
      }
    }

    AnimationProxy.killTweensOf(this.startBtn);
    AnimationProxy.animateTween(this.startBtn, {
      duration: 1,
      scaleX: this.startBtn.scale.x * 1.1,
      scaleY: this.startBtn.scale.x * 1.1,
      repeat: -1,
      yoyo: true,
    });

    this.currentIndex = 0;
    this.pageIndicatorContainer.x = (this.pageRect.width - this.pageIndicatorContainer.width) / 2;
    this.pageIndicatorContainer.y = this.startBtn.y - this.startBtn.height * 1.1;
    this.pageIndicatorContainer.visible = true;

    this.startAutoScroll();
  }

  private updatePageIndicator(): void {
    const len = this.indicatorArray.length;
    for (let k = 0; k < len; k++) {
      if (k === this.currentIndex) {
        this.indicatorArray[k].texture = UIUtil.getTexture('pageIndicator_on');
      } else {
        this.indicatorArray[k].texture = UIUtil.getTexture('pageIndicator_off');
      }
    }
  }

  private startAutoScroll(): void {
    this.updatePageIndicator();
    const len = this.pageContainer.children.length;
    if (len > 2) {
      clearTimeout(this.timerId);
      this.timerId = setTimeout(this.navigateNext.bind(this), Util.getDefaultValue(this.configData1.scrollGap, 5000));
    }
  }

  public adjustForLandscape(): void {
    const len = this.pagesArray.length;
    for (let k = 0; k < len; k++) {
      AnimationProxy.killTweensOf(this.pagesArray[k]);
      this.pagesArray[k].visible = true;
      UIUtil.adjustElement(this.pagesArray[k]);
      // this.pagesArray[k]
    }

    this.startBtn.x = (this.pageRect.width - this.startBtn.width) / 2 + this.startBtn.width / 2;

    AnimationProxy.killTweensOf(this.startBtn);
    AnimationProxy.animateTween(this.startBtn, {
      duration: 1,
      scaleX: this.startBtn.scale.x * 1.1,
      scaleY: this.startBtn.scale.x * 1.1,
      repeat: -1,
      yoyo: true,
    });

    clearTimeout(this.timerId);
    this.pageIndicatorContainer.visible = false;
  }

  cleanUp(): void {
    clearTimeout(this.timerId);
  }

  private navigateNext(): void {
    if (this.currentIndex === this.pagesArray.length - 1) {
      this.nextIndex = 0;
    } else {
      this.nextIndex = this.currentIndex + 1;
    }

    const curPage = this.pagesArray[this.currentIndex];
    const nextPage = this.pagesArray[this.nextIndex];

    nextPage.visible = true;
    nextPage.x = UIUtil.getGameWidth() + curPage.width;

    const duration = 0.75;

    AnimationProxy.animateTween(curPage, {
      duration: duration,
      x: -UIUtil.getGameWidth() - curPage.width,
      onComplete: this.onPageHidden.bind(this, curPage),
    });

    AnimationProxy.animateTween(nextPage, { duration, x: 0 });

    this.emit('PT_PAGE_CHANGED', this.currentIndex);
    this.currentIndex = this.nextIndex;
    this.startAutoScroll();
  }

  private onPageHidden(element: Container): void {
    element.visible = false;
  }
}
