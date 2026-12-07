import { PixSpine } from '@core/pixiwrapper/PixSpine';
import { UIUtil } from '@core/utils/UIUtilService';
import { PixView } from '@core/pixiwrapper/PixView';
import { IPoolable } from '@core/utils/ObjectPool';

export interface ISpineConfig {
  name: string;
  type: string;
  spineName: string;
  defaultSkin: string;
  defaultState: string;
  scale: { x: number; y: number };
  x: number;
  y: number;
  loop: boolean;
}

export default class SpineAnimComp extends PixView implements IPoolable {
  protected spines: Map<string, PixSpine> = new Map();

  constructor(spineConfigs: ISpineConfig[]) {
    super(); // no configData needed, PixView handles that
    this.createSpines(spineConfigs);
  }

  protected createSpines(spineConfigs: ISpineConfig[]): void {
    spineConfigs.forEach((config) => {
      const spine = UIUtil.getSpineAnim(config.spineName, config);
      spine.visible = false;
      spine.scale.x = config.scale.x;
      spine.scale.y = config.scale.y;
      this.spines.set(config.spineName, spine);
      this.addChild(spine); // from PixView → PIXI.Container
    });
  }

  public play({spineName, animName, loop = true, skinName, timeScale = 1} : 
    { spineName: string, animName: string, loop: boolean, skinName: string, timeScale?: number }
  ): void {
    const spine = this.spines.get(spineName);
    if (!spine) return;
    spine.visible = true;
    (skinName !== '' || skinName !== '') && this.setSkin(spineName, skinName);
    spine.playAnimation({ state: animName, loop: loop, timeScale });
  }

  public stop(spineName: string): void {
    const spine = this.spines.get(spineName);
    if (!spine) return;
    spine.spineAnim.state.clearTracks();
    spine.visible = false;
  }

  public setSkin(spineName: string, skinName: string): void {
    const spine = this.spines.get(spineName);
    if (!spine) return;
    spine.spineAnim.skeleton.setSkinByName(skinName);
    spine.spineAnim.skeleton.setToSetupPose();
  }

  public addEventListener(spineName: string, listener: any): void {
    const spine = this.spines.get(spineName);
    if (!spine) return;
    spine.spineAnim.state.addListener(listener);
  }
  // IPoolable — resets all spines back to clean state
  public reset(): void {
    this.spines.forEach((spine) => {
      spine.visible = false;
      spine.spineAnim.state.clearTracks();
      spine.spineAnim.state.clearListeners();
      spine.spineAnim.skeleton.setSkinByName(spine.spineAnim.skeleton.skin.name);
      spine.spineAnim.skeleton.setToSetupPose();
    });
  }
  public destroyPool(): void {
    this.spines.clear();
    this.destroyView();
  }

  // use PixView's destroyView() for full cleanup
  // this just clears the spines map on top of it
  public override destroyView(): void {
    this.spines.clear();
    super.destroyView(); // PixView handles removeChildren + destroy + killTweens
  }
}
