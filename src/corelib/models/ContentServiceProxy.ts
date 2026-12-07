import { Cache } from 'pixi.js';
import { AbstractProxy } from '@core/models/AbstractProxy';

class ContentServiceProxy extends AbstractProxy {
  private _content!: any;
  private _textConfig!: any;
  public textConfigAll: Record<string, any> = {};

  constructor() {
    super();
    this._content = {};
    this._textConfig = {};
  }

  public initiate() {
    const data = (Cache as any)._cache;
    this.setContent(data.get('gameContent.json'));
    this.updateContent(data.get('commonContent.json'));
    this.setTextConfig(data.get('commonTextConfig.json'))
    this.updateTextConfig(data.get('TextConfig.json'));
  }

  public setContent(data: any) {
    this._content = data;
    if (!this._content) {
      this._content = {};
    }
  }

  public setTextConfig(data: any, lang: string = "en") {
    this._textConfig = data;
    if (lang) {
      this.textConfigAll[lang] = data;
    }
  }

  public update3rdPartyContent(data: any): void {
    if (data) {
      for (const p in data) {
        this._content[p] = data[p];
      }
    }
  }

  public updateContent(data: any) {
    if (data) {
      for (const p in data) {
        this._content[p] = data[p];
      }
    }
  }

  public updateTextConfig(data: any, lang?: string) {
    if (data) {
      for (const p in data) {
        this._textConfig[p] = data[p];
      }
      if (lang) {
        if (!this.textConfigAll[lang]) this.textConfigAll[lang] = {};
        for (const p in data) {
          this.textConfigAll[lang][p] = data[p];
        }
      }
    }
  }

  public get content(): any {
    return this._content;
  }

  public get textConfig(): any {
    return this._textConfig;
  }
}

export const ContentProxy = new ContentServiceProxy();
