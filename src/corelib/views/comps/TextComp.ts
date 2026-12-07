import { PixBMPText } from '@core/pixiwrapper/PixBMPText';
import { PixText } from '@core/pixiwrapper/PixText';
import { PixView } from '@core/pixiwrapper/PixView';
import { IPoolable } from '@core/utils/ObjectPool';
import { UIUtil } from '@core/utils/UIUtilService';
import * as PIXI from 'pixi.js';

export class TextComp extends PixView implements IPoolable {
  private text: PixText | PixBMPText;
  private mulVal: number;

  constructor(configData) {
    super();
    this.text = configData.type == 'Text' ? UIUtil.getText(configData) : UIUtil.getBitmapText(configData);
    this.text.anchor.set(0.5);
    this.addChild(this.text);
  }

  public setValue(value: string | number, prefix: string = '', suffix: string = ''): void {
    this.text.text = `${prefix}${value}${suffix}`;
    this.visible = true;
  }

  public reset(): void {
    this.text.text = '';
    this.visible = false;
  }

  public removeEventListeners(): void {
    // TextComp does not attach custom event listeners, but the pool contract requires cleanup.
  }

  public destroyPool(): void {
    this.text?.destroy();
    this.destroyView();
  }
}
