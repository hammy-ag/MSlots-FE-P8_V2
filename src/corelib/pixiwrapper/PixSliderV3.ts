import { UIUtil } from '@core/utils/UIUtilService';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';
import { Util } from '@core/utils/UtilService';
import { PixView } from '@core/pixiwrapper/PixView';
import { GameProxy } from '@core/models/GameConfigProxy';

export class PixSliderV3 extends PixView {
  private SLIDE_LENGTH = 0;
  private SLIDE_WIDTH = 0;
  private SLIDE_X0 = 0;
  private SLIDE_Y0 = 0;
  private totalValue = 0;
  private isMapped = false;
  private valueMap: any[] = [];
  private currentValue = 0;
  private currentText: any;
  private sliderXValue = 0;

  private sliderContainer: any;
  private slide: any;
  private slidebg: any;
  private maskRect: any;
  private knob: any;
  private valueText: any;

  constructor(config: any, _configData?: any) {
    super(config);
    this.buildSlider();
  }

  private buildSlider(): void {
    const cfg = this.configData;
    const { isDevice } = DeviceProxy.config;

    this.SLIDE_LENGTH = (isDevice ? (cfg.mSliderLength ?? cfg.sliderLength) : cfg.sliderLength) ?? 1300;
    this.SLIDE_WIDTH = (isDevice ? (cfg.mSliderWidth ?? cfg.sliderWidth) : cfg.sliderWidth) ?? 4;
    const scale = (isDevice ? 1.33 : 1 );
    this.totalValue = cfg.totalValue ?? 1000;

    this.sliderContainer = UIUtil.getContainer({});
    this.addChild(this.sliderContainer);

    const halfW = Math.ceil(this.SLIDE_WIDTH / 2);

    // slide is the track background and the click/hover target
    this.slide = UIUtil.getRectangle(this.SLIDE_LENGTH, this.SLIDE_WIDTH, 0xffffff);
    this.slide.alpha = 0.4;
    this.slide.y = -halfW;
    this.slide.name = 'slide';
    this.slide.eventMode = 'static';
    this.slide.cursor = 'pointer';
    this.slide.on('pointerdown', this.onSliderClick.bind(this));

    // slidebg shows the filled progress — purely visual, no events
    this.slidebg = UIUtil.getRectangle(this.SLIDE_LENGTH, this.SLIDE_WIDTH, 0xffffff);
    this.slidebg.alpha = 0.8;
    this.slidebg.y = -halfW;
    this.slidebg.name = 'slidebg';
    this.slidebg.eventMode = 'none';

    // maskRect clips slidebg to show progress — purely visual, no events
    this.maskRect = UIUtil.getRectangle(this.SLIDE_LENGTH, 8, 0xA48723);
    this.maskRect.y = -halfW;
    this.maskRect.name = 'maskRect';
    this.maskRect.eventMode = 'none';

    this.knob = UIUtil.getSprite('sliderknob');
    this.knob.eventMode = 'static';
    this.knob.cursor = 'pointer';
    this.knob.anchor.x = 0.1;
    this.knob.anchor.y = 0.5;
    this.knob.x = this.SLIDE_X0;
    this.knob.y = this.SLIDE_Y0;
    this.knob.scale.set(scale);

    // slide added first (lowest z), knob last (highest z) so knob intercepts its own area
    this.sliderContainer.addChild(this.slide);
    this.sliderContainer.addChild(this.slidebg);
    this.sliderContainer.addChild(this.maskRect);
    this.sliderContainer.addChild(this.knob);

    this.slidebg.mask = this.maskRect;

    this.valueText = UIUtil.getElement({
      name: 'sliderText',
      type: 'Text',
      content: '',
      style: 'commonFontStyle',
      anchor: { x: 0, y: 0 },
      fontSize: 35,
      mFontSize: 60,
      fill: 0xffca0d,
      padding: 50,
    });
    this.valueText.text = 'None';
    this.addChild(this.valueText);

    this.valueText.y = -10;
    this.sliderContainer.y = this.valueText.height * 2;

    this.knob.on('pointerdown', (e: any) => {
      e.stopPropagation();
      this.knob.alpha = 0.9;
      this.knob.dragging = true;
      document.addEventListener('pointermove', this.onDocDrag);
      document.addEventListener('pointerup', this.stopDrag);
    });

    this.knob.on('pointerup', this.stopDrag);
    this.knob.on('pointerupoutside', this.stopDrag);

    this.updateValue();
  }

  private onSliderClick = (event: any): void => {
    const newPosition = this.sliderContainer.toLocal(event.global);
    const perc = Math.max(0, Math.min(100, Math.round((newPosition.x / this.SLIDE_LENGTH) * 100)));
    this.setSliderVal(perc, true);
  };

  private onDocDrag = (e: PointerEvent): void => {
    const app = GameProxy.config.app;
    if (!app) return;
    const canvas = app.canvas as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();
    const scaleX = app.screen.width / rect.width;
    const scaleY = app.screen.height / rect.height;
    const globalX = (e.clientX - rect.left) * scaleX;
    const globalY = (e.clientY - rect.top) * scaleY;
    const local = this.sliderContainer.toLocal({ x: globalX, y: globalY });
    const maxX = this.SLIDE_X0 + this.SLIDE_LENGTH - this.knob.width / 2;
    this.knob.x = Math.max(this.SLIDE_X0, Math.min(local.x, maxX));
    this.updateValue();
  };

  private stopDrag = (): void => {
    this.knob.alpha = 1;
    this.knob.dragging = false;
    document.removeEventListener('pointermove', this.onDocDrag);
    document.removeEventListener('pointerup', this.stopDrag);
  };

  disable(): void {
    this.init();
    this.knob.eventMode = 'none';
    this.slide.eventMode = 'none';
  }

  enable(): void {
    this.knob.eventMode = 'static';
    this.slide.eventMode = 'static';
  }

  resize(wid: number): void {
    this.SLIDE_LENGTH = wid;
    const halfW = Math.ceil(this.SLIDE_WIDTH / 2);

    this.slide.clear();
    this.slide.rect(0, 0, this.SLIDE_LENGTH, this.SLIDE_WIDTH).fill(0xffffff);

    this.slidebg.clear();
    this.slidebg.rect(0, 0, this.SLIDE_LENGTH, this.SLIDE_WIDTH).fill(0xffffff);

    this.maskRect.destroy();
    this.maskRect = UIUtil.getRectangle(this.SLIDE_LENGTH, 8, 0xA48723);
    this.maskRect.y = -halfW;
    this.maskRect.eventMode = 'none';
    this.sliderContainer.addChild(this.maskRect);
    this.slidebg.mask = this.maskRect;

    this.setSliderVal(this.sliderXValue);
    this.updateValue();
  }

  updateValue(_flag?: boolean): void {
    this.currentValue = Math.round(this.totalValue * this.getSliderVal() / 100);
    if (this.isMapped) {
      const perc = this.currentValue / this.totalValue;
      let index = Math.round((this.valueMap.length - 1) * perc);
      index = Math.min(index, this.valueMap.length - 1);
      this.currentText = this.valueMap[index];
    } else {
      this.currentText = this.currentValue;
    }
    if (this.valueText) {
      if (this.configData.isAmountField) {
        this.valueText.text = (this.currentValue <= 0 && !this.isMapped)
          ? Util.getContent('notSet')
          : Util.formatCurrency(this.currentText);
      } else {
        this.valueText.text = (this.currentValue <= 0 && !this.isMapped)
          ? Util.getContent('notSet')
          : this.currentText;
      }
      this.valueText.x = this.slidebg.x + this.slidebg.width - this.valueText.width;
    }
    this.maskRect.scale.x = this.currentValue / this.totalValue;
    this.emit('SliderUpdate', this.currentValue);
  }

  setMapValues(arr: any[]): void {
    this.isMapped = true;
    this.valueMap = arr;
  }

  getSliderVal(): number {
    if (!this.knob) return 0;
    return (this.knob.x - this.SLIDE_X0) / (this.SLIDE_LENGTH - this.knob.width / 2) * 100;
  }

  getSelectedValue(): number {
    return this.currentValue;
  }

  setSliderVal(x: number, isAnimate = false): void {
    this.sliderXValue = x;
    if (!this.knob) return;
    const targetX = Math.round(x * (this.SLIDE_LENGTH - this.knob.width / 2) / 100 + this.SLIDE_X0);
    if (isAnimate) {
      AnimationProxy.animateTween(this.knob, {
        duration: 0.1,
        x: targetX,
        ease: 'power2.out',
        onComplete: this.onKnobAnimComplete.bind(this),
      });
    } else {
      this.knob.x = targetX;
    }
  }

  private onKnobAnimComplete(): void {
    this.updateValue();
  }

  init(val = 0): void {
    this.setSliderVal(val);
    this.updateValue(true);
  }
}
