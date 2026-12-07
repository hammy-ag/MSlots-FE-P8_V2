import { FancyButton } from '@pixi/ui';
import { TooltipComp } from '@brand/views/comps/TooltipComp';
import { ActionCommand } from '@core/commands/core/ActionCommand';
import { UIUtil } from '@core/utils/UIUtilService';
import { ColorMatrixFilter } from 'pixi.js';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
export class PixFancyButton extends FancyButton {
  private toolTip: TooltipComp;
  private _onWindowPointerUp!: (e: PointerEvent) => void;
  private _onVisibilityChange!: () => void;

  set configData(value: any) {
    this._configData = value;
  }
  private _configData: any;
  public name: string;

  constructor(btnData: any, configData: any) {
    super(btnData);
    this.configData = {};
    // cloning
    for (const p in configData) {
      this.configData[p] = configData[p];
    }
    this.onPress.connect(this.onButtonPress.bind(this));

    if (this.configData.options?.animations?.disabled?.props?.faded) {
      const flt: ColorMatrixFilter = new ColorMatrixFilter();
      flt.grayscale(0.3, false);
      this.disabledView.filters = flt;
      this.disabledView.alpha = 0.8;
    }
    if (this.configData.tooltipText) {
      this.toolTip = new TooltipComp({ tooltipText: this.configData.tooltipText });
      this.addChild(this.toolTip);
      if (this.toolTip.width > this.width) {
        this.toolTip.scale.set((this.width / this.toolTip.width) * 0.9);
      }
      this.toolTip.x = 0;
      this.toolTip.y = this.height / 2;
    }
    this.name = this.configData.name;

    // Tab-switch / pointer-lost fix
    this._onWindowPointerUp = this._handleWindowPointerUp.bind(this);
    this._onVisibilityChange = this._handleVisibilityChange.bind(this);
    window.addEventListener('pointerup', this._onWindowPointerUp);
    window.addEventListener('pointercancel', this._onWindowPointerUp);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }
  // ─── Tab-switch / pointer-lost fix ───────────────────────────────────────
  private _handleWindowPointerUp(e: PointerEvent): void {
    // Only intervene when pointerup fires outside the canvas
    const canvas = (this as any).renderer?.view ?? document.querySelector('canvas');
    if (e.target !== canvas) {
      this._resetPressedState();
    }
  }

  private _handleVisibilityChange(): void {
    if (document.visibilityState === 'hidden') {
      this._resetPressedState();
    }
  }

  private _resetPressedState(): void {
    try {
      const btn = this as any;
      if (this.state === 'pressed' || this.state === 'hover') {
        btn.setState('default');
        btn.playAnimations('default');
      }
    } catch (e) {
      // silent fail — button may already be destroyed
    }
  }

  // ─── Bounds overrides (exclude tooltip) ──────────────────────────────────

  public getBounds(skipUpdate?: boolean, rect?: any) {
    // Get bounds without tooltip to prevent scaling issues
    if (this.toolTip) {
      const tooltipVisible = this.toolTip.visible;
      this.toolTip.visible = false;
      const bounds = super.getBounds(skipUpdate, rect);
      this.toolTip.visible = tooltipVisible;
      return bounds;
    }
    return super.getBounds(skipUpdate, rect);
  }

  // Override getLocalBounds to exclude tooltip from local bounds calculation
  public getLocalBounds(rect?: any) {
    if (this.toolTip) {
      const tooltipVisible = this.toolTip.visible;
      this.toolTip.visible = false;
      const bounds = super.getLocalBounds();
      this.toolTip.visible = tooltipVisible;
      return bounds;
    }
    return super.getLocalBounds();
  }

  // Override width getter to return button-only width, excluding tooltip
  public get width() {
    if (this.toolTip) {
      const tooltipVisible = this.toolTip.visible;
      this.toolTip.visible = false;
      const w = super.width;
      this.toolTip.visible = tooltipVisible;
      return w;
    }
    return super.width;
  }

  // Override height getter to return button-only height, excluding tooltip
  public get height() {
    if (this.toolTip) {
      const tooltipVisible = this.toolTip.visible;
      this.toolTip.visible = false;
      const h = super.height;
      this.toolTip.visible = tooltipVisible;
      return h;
    }
    return super.height;
  }

  public click(): void {
    this.onButtonPress();
  }

  public addActionCommand(actionCommand: ActionCommand): void {
    if (!this.configData.action) {
      this.configData.action = {};
    }
    this.configData.action.press = actionCommand;
  }

  protected onButtonPress(): void {
    if (this.configData?.action?.press) {
      const action: ActionCommand = this.configData.action.press;
      action?.execute(this.configData.data, this);
    }
  }

  public setData(data: any) {
    this.configData.data = data;
  }

  public updateText(str): void {
    this.textView.text = str;
  }

  public updateTextPos(): void {
    if (!this.textView || !this.configData.textConfig) return;
    if (this.configData.textConfig.x !== undefined) {
      this.textView.x = this.configData.textConfig.x;
    }
    if (this.configData.textConfig.y !== undefined) {
      this.textView.y = this.configData.textConfig.y;
    }
  }

  public get configData() {
    return this._configData;
  }

  getConfigData() {
    return this.configData;
  }
  getWidth() {
    return this.width;
  }
  getHeight() {
    return this.height;
  }
  changeTextColor(col: number): void {
    if (this.textView) {
      UIUtil.updateTextColor(this.textView as any, col);
    }
  }

  // ─── Cleanup ──────────────────────────────────────────────────────────────
  public override destroy(options?: any): void {
    window.removeEventListener('pointerup', this._onWindowPointerUp);
    window.removeEventListener('pointercancel', this._onWindowPointerUp);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    super.destroy(options);
  }
}