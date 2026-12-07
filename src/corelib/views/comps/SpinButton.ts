import { StandardView } from '@core/pixiwrapper/StandardView';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { UIUtil } from '@core/utils/UIUtilService';
import { SlotEvents } from '@core/events/SlotEvents';
import { appModel } from '@core/models/services/AppModelService';

export class SpinButton extends StandardView {
  protected btn: any;
  protected sphere1Glow: any;
  protected sphere2Glow: any;
  protected sphere1GlowTop: any;
  protected particleExplosion: any;
  protected smallSphere: any;
  protected sphereParticles: any;
  protected sphereNoise: any;
  protected sphere1: any;
  protected sphere2: any;
  public enabled: boolean = true;
  protected isSpinning: boolean = false;

  constructor(config) {
    super(config);
  }

  async createView() {
    await super.createView();

    this.smallSphere = this.elementsList['smallSphere'];
    this.sphereParticles = this.elementsList['sphereParticles'];
    this.sphereNoise = this.elementsList['sphereNoise'];
    this.sphere1Glow = this.elementsList['sphere1Glow'];
    this.sphere1 = this.elementsList['sphere1'];
    this.sphere2Glow = this.elementsList['sphere2Glow'];
    this.sphere2 = this.elementsList['sphere2'];
    this.sphere1GlowTop = this.elementsList['sphere1GlowTop'];
    this.particleExplosion = this.elementsList['particleExplosion'];

    this.hideGlowEffects();

    this.createClickableArea();
    this.initListeners();

    EventHandler.addEventListener(SlotEvents.QUICK_STOP_SPIN, this.onStopSpinClicked.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_STOPSPIN_BUTTON, this.onShowStopSpinButton.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_SPIN_BUTTON, this.onShowSpinButton.bind(this));
  }

  protected createClickableArea() {
    const bounds = this.getBounds();
    const width = bounds.width || 200;
    const height = bounds.height || 200;

    this.btn = UIUtil.getRectangle(width, height, 0xff0000);
    this.addChild(this.btn);
    this.btn.alpha = 0;
    this.btn.x = -width / 2;
    this.btn.y = -height / 2;
  }

  protected hideGlowEffects() {
    if (this.sphere1Glow) this.sphere1Glow.visible = false;
    if (this.sphere2Glow) this.sphere2Glow.visible = false;
    if (this.sphere1GlowTop) this.sphere1GlowTop.visible = false;
    if (this.particleExplosion) this.particleExplosion.visible = false;
  }

  onStopSpinClicked() {
    if (this.isSpecialGame()) {
      this.hideGlowEffects();
      if (this.particleExplosion) {
        this.particleExplosion.playAnimation();
        this.particleExplosion.visible = true;
      }
    }
  }

  enable() {
    this.setEnabled(true);
  }

  disable() {
    this.setEnabled(false);
  }

  initListeners() {
    if (!this.btn) return;

    this.btn.interactive = true;
    this.btn.buttonMode = true;
    this.btn.eventMode = 'static';
    this.btn.cursor = 'pointer';
    this.btn.on('pointerdown', this.onButtonDown.bind(this));
    this.btn.on('pointerover', this.onButtonOver.bind(this));
    this.btn.on('pointerout', this.onButtonOut.bind(this));
    this.btn.on('pointerup', this.onButtonClick.bind(this));
    this.btn.on('pointerupoutside', this.onButtonOut.bind(this));
  }

  onButtonDown() {
    this.showDownState();
  }

  onButtonOver() {
    this.showOverState();
  }

  onButtonOut() {
    this.showUpState();
  }

  showUpState() {
    this.hideGlowEffects();
  }

  showOverState() {
    if (this.sphere1Glow) {
      this.sphere1Glow.playAnimation();
      this.sphere1Glow.visible = true;
    }
    if (this.sphere2Glow) {
      this.sphere2Glow.playAnimation();
      this.sphere2Glow.visible = true;
    }
    if (this.sphere1GlowTop) {
      this.sphere1GlowTop.playAnimation();
      this.sphere1GlowTop.visible = true;
    }
  }

  showDownState() {
    this.hideGlowEffects();
    if (!this.isSpecialGame() && this.particleExplosion) {
      this.particleExplosion.playAnimation();
      this.particleExplosion.visible = true;
    }
  }

  setEnabled(enable: boolean) {
    this.enabled = enable;
    if (!this.btn) return;

    this.btn.interactive = enable;
    this.btn.buttonMode = enable;
    this.btn.eventMode = enable ? 'static' : 'none';
    this.btn.cursor = enable ? 'pointer' : 'default';
    if (enable) {
      this.showUpState();
    }
  }

  onShowStopSpinButton() {
    this.isSpinning = true;
  }

  onShowSpinButton() {
    this.isSpinning = false;
  }

  onButtonClick() {
    if (this.isSpinning) {
      appModel.quickStop = true;
      this.isSpinning = false;
      this.disable();
    } else {
      if (this.configData?.action?.press) {
        this.configData.action.press.execute(this.configData.data, this);
        this.isSpinning = true;
      }
    }
  }

  protected isSpecialGame(): boolean {
    return (
      GameProxy.config.fafafa ||
      GameProxy.config.dungeonTreasure ||
      GameProxy.config.caribbeanTreasures ||
      GameProxy.config.royalChess ||
      GameProxy.config.farmFortune ||
      GameProxy.config.sugarbliss ||
      GameProxy.config.planetloots ||
      GameProxy.config.dolphinreef2 ||
      GameProxy.config.chocolatemania ||
      GameProxy.config.juicyfruity ||
      GameProxy.config.cocktailfiesta
    );
  }
}
