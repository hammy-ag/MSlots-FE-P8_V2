
import { PixView } from "@core/pixiwrapper/PixView";
import { SlotEvents } from "@core/events/SlotEvents";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { UIUtil } from "@core/utils/UIUtilService";
import { Util } from "@core/utils/UtilService";
import { appModel } from "@core/models/services/AppModelService";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { PixText } from "@core/pixiwrapper/PixText";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { SCALE_MODES } from "@pixi/core";
import { SoundFactory } from "@core/sound/SoundServiceProxy";

const typeOfContent = {
    GIFT_ANIM_BB_TEXT: "giftAnimBBText",
    GIFT_FREE_SPIN_TEXT: "giftFreeSpinText",
};

export class GiftFreeSpinComp extends ResponsesiveChildrenView {
    private tapCount: number;
    private tapCountToOpenChest: number;
    private modalRect: PixGraphics;
    private giftAnim: PixSpine;
    private gbbGiftAnim: PixSpine;
    private giftTextComp: PixView;
    private tapToUnwrapText: PixText;
    private giftFSText: PixText;
    private rect: any;
    private basePositions: Map<any, { x: number; y: number }> = new Map();

    constructor(config) {
        super(config);
        this.visible = false;
        this.tapCount = 0;
        this.tapCountToOpenChest = 2;
        this.modalRect = this.elementsList["modalRect"];
        this.giftAnim = this.elementsList["giftAnim"];
        this.gbbGiftAnim = this.elementsList["gbbGiftAnim"];
        this.giftTextComp = this.elementsList["giftAnimComp"];
        this.guideRect = this.giftTextComp.elementsList["guideRect"];
        this.giftFSText = this.giftTextComp.elementsList["giftFSText"];
        this.tapToUnwrapText = this.giftTextComp.elementsList["tapToUnwrapText"];

        UIUtil.setModalState(this.modalRect);
        this.giftAnim.visible = false;
        this.gbbGiftAnim.visible = false;
        this.tapToUnwrapText.visible = false;
        const textKey = appModel.getBetTypeForPromoFS ? typeOfContent.GIFT_ANIM_BB_TEXT : typeOfContent.GIFT_FREE_SPIN_TEXT;
        this.giftFSText.text = Util.getContent(textKey);
        this.giftFSText.visible = false;
        this.gbbGiftAnim.angle = -15;
        this.giftAnim.addEventListener("complete", this.onGiftStartAnimComplete.bind(this));
        this.gbbGiftAnim.addEventListener("complete", this.onGBBGiftStartAnimComplete.bind(this));
        EventHandler.addEventListener(SlotEvents.SHOW_GIFT_BOX_FS_ANIM, this.showGiftFreeSpinAnim.bind(this));
        EventHandler.addEventListener("GFS_POPUP_APPEARED", this.hideGiftFreeSpinAnim.bind(this));
        EventHandler.addEventListener(SlotEvents.ON_SPACE_BUTTON_PRESS, this.onTapToUnwrapClicked.bind(this));
        this.initTapOverlay();
    }
    initTapOverlay() {
        this.rect = UIUtil.getRectangle(3500, 3500, 0x00B140);
        this.rect.x = 0;
        this.rect.y = 0;
        this.rect.alpha = 0;
        this.rect.visible = false;
        this.rect.cursor = 'pointer';
        this.addChild(this.rect);
        UIUtil.setClickable(this.rect, false);
        UIUtil.addInteraction(this.rect, this.onTapToUnwrapClicked.bind(this));
    }

    adjustText() {
    }

    hideGiftFreeSpinAnim() {
        this.modalRect.alpha = 0;
        this.visible = false;
        this.giftFSText.visible = false;
    }

    showGiftFreeSpinAnim() {
        this.visible = true;
        this.modalRect.alpha = 0.8;
        this.showGiftFreeSpinAnimNow();
    }

    showGiftFreeSpinAnimNow() {
        AnimationProxy.fadeIn(this.modalRect, 0.25, null, 0.8);
        SoundFactory.playSound({ name: "sfxGiftBoxIntro", loop: false, volume: 1 });
        if (appModel.getBetTypeForPromoFS) {
            SoundFactory.playSound({ name: "VO_GiftBuyBonus", loop: false, volume: 1 });
        } else {
            SoundFactory.playSound({ name: "VO_GiftFS", loop: false, volume: 1 });
        }
        this.playGiftInitialAnim();
    }

    playGiftInitialAnim() {
        this.giftFSText.visible = true;
        if (appModel.getBetTypeForPromoFS) {
            this.gbbGiftAnim.visible = true;
            this.gbbGiftAnim.playAnimation({ state: "intro_light", loop: false, timeScale: 0.5, reset: true, volume: 1 });
            // this.gbbGiftAnim.state.timeScale = 0.5;
        } else {
            this.giftAnim.visible = true;
            this.giftAnim.playAnimation({ state: "intro", loop: false, timeScale: 0.5, volume: 1 });
        }
        appModel.isPromoFSSpinSession = true;
        EventHandler.dispatchEvent(SlotEvents.UPDATE_UI_FOR_PROMO_FS_START);
    }

    onGiftStartAnimComplete(e) {
        if (e.animation.name == "intro") {
            this.tapToUnwrapText.visible = true;
            this.rect.visible = true;
            this.playTaptoWrapText();
            this.setEnabled(true);
        } else if (e.animation.name == "win") {
            this.onGiftOpened();
        }
    }
    protected playTaptoWrapText() {
        AnimationProxy.killTweensOf(this.tapToUnwrapText);
        AnimationProxy.animateTween(this.tapToUnwrapText, { duration: 1, scaleX: this.tapToUnwrapText.scale.x * 1.1, scaleY: this.tapToUnwrapText.scale.y * 1.1, repeat: -1, yoyo: true })
    }
    onGBBGiftStartAnimComplete(e) {
        if (e.animation.name == "intro_light") {
            this.tapToUnwrapText.visible = true;
            this.rect.visible = true;
            this.playTaptoWrapText();
            this.setEnabled(true);
        } else if (e.animation.name == "open_light") {
            this.onGiftOpened();
        }
    }

    setEnabled(flag) {
        UIUtil.setClickable(this.rect, flag);
    }

    onTapToUnwrapClicked() {
        if(!this.rect.visible) return;
        this.setEnabled(false);
        this.tapCount++;
        SoundFactory.playSound({ name: `sfxClick${this.tapCount}`, loop: false, volume: 1 });
        if (this.tapCount == this.tapCountToOpenChest) {
            this.tapToUnwrapText.visible = false;
            this.rect.visible = false;
            this.showWin()
        } else {
            this.anticipateBox(this.tapCount)
        }
    }

    anticipateBox(tapCount) {
        //const timeOut = (this.tapCountToOpenChest - tapCount) * 15;
        if (appModel.getBetTypeForPromoFS) {
            this.gbbGiftAnim.playAnimation({state: "intro_light", loop: false, reset: true, volume: 1});
        } else {
            this.giftAnim.playAnimation({ state: "press_rotate", loop: false, volume: 1 });
        }
        setTimeout(() => {
            this.setEnabled(true);
        }, 300);
    }

    showWin() {
        if (appModel.getBetTypeForPromoFS) {
            SoundFactory.playSound({ name: "sfxBoxAnticipationV2", loop: false, volume: 1 });
            this.gbbGiftAnim.playAnimation({ state: "open_light", loop: false, timeScale: 1.7, volume: 1 });
        } else {
            SoundFactory.playSound({ name: "sfxBoxAnticipation", loop: false, volume: 1 });
            this.giftAnim.playAnimation({ state: "win", loop: false });
        }
    }

    onGiftOpened() {
        this.giftFSText.visible = false;
        if (appModel.getBetTypeForPromoFS) {
            this.gbbGiftAnim.stopAnimation();
            this.gbbGiftAnim.visible = false;
        } else {
            this.giftAnim.stopAnimation();
            this.giftAnim.visible = false;
        }
        EventHandler.dispatchEvent(SlotEvents.SHOW_PROMOFS_PRIZE_POPUP, "intro");
    }


    resizeView() {
        super.resizeView();
        this.adjustGiftFreeSpinElements();
    }

    adjustGiftFreeSpinElements() {
        if (appModel.isPromoFSAvailable) {
            this.modalRect.width = UIUtil.getGameWidth();
            this.modalRect.height = UIUtil.getGameHeight();

            this.giftTextComp.scale.set(1);
            if (DeviceProxy.isDevice()) {
                const sc = 1 / window.devicePixelRatio;
                this.giftTextComp.children.forEach((element) => {
                    // Remember the authored (scale = 1) position once, so we don't compound across resizes.
                    if (!this.basePositions.has(element)) {
                        this.basePositions.set(element, { x: element.x, y: element.y });
                    }
                    const base = this.basePositions.get(element);
                    element.scale.set(sc);
                    element.x = base.x * sc;
                    element.y = base.y * sc;
                });
                this.playTaptoWrapText();
                if (this.giftTextComp.width > this.modalRect.width) {
                    this.giftTextComp.width = this.modalRect.width;
                    this.giftTextComp.scale.set(this.giftTextComp.scale.x)
                }
                if (this.giftTextComp.height > this.modalRect.height) {
                    this.giftTextComp.height = this.modalRect.height;
                    this.giftTextComp.scale.set(this.giftTextComp.scale.y);
                }
            } else {
                UIUtil.scaleObjectWithRef(this.giftTextComp, this.modalRect, 0.8, 0.8);
            }
            UIUtil.setPosition(this.giftTextComp, (this.modalRect.width - this.guideRect.width * this.giftTextComp.scale.x) / 2, (this.modalRect.height - this.guideRect.height * this.giftTextComp.scale.y) / 2);

            let centerX, centerY;
            if (appModel.getBetTypeForPromoFS) {
                centerX = (this.modalRect.width - this.gbbGiftAnim.scale.x) / 2;
                centerY = (this.modalRect.height - this.gbbGiftAnim.scale.y) / 2;
            } else {
                centerX = (this.modalRect.width - this.giftAnim.scale.x) / 2;
                centerY = (this.modalRect.height - this.giftAnim.scale.y) / 2;
            }

            if (DeviceProxy.isDevice()) {
                if (DeviceProxy.config.isPortrait) {
                    let sc = (this.giftTextComp.scale.x * 0.7) / window.devicePixelRatio;
                    if (appModel.getBetTypeForPromoFS) {
                        this.gbbGiftAnim.scale.set(sc);
                        centerY -= this.giftTextComp.height / 8;
                    } else {
                        this.giftAnim.scale.set(sc);
                        centerY -= this.giftTextComp.height / 4.8;
                    }
                } else {
                    let sc = (this.giftTextComp.scale.x * 0.5) / window.devicePixelRatio;
                    if (appModel.getBetTypeForPromoFS) {
                        this.gbbGiftAnim.scale.set(sc)
                        centerY -= this.giftTextComp.height / 15;
                    } else {
                        this.giftAnim.scale.set(sc);
                        centerY -= this.giftTextComp.height / 8;
                    }
                }
            } else {
                let sc = (this.giftTextComp.scale.x * 0.5);
                if (appModel.getBetTypeForPromoFS) {
                    this.gbbGiftAnim.scale.set(sc)
                    centerY -= this.giftTextComp.height / 15;
                } else {
                    this.giftAnim.scale.set(sc);
                    centerY -= this.giftTextComp.height / 8;
                }
            }

            if (appModel.getBetTypeForPromoFS) {
                UIUtil.setPositionX(this.gbbGiftAnim, centerX);
                UIUtil.setPositionY(this.gbbGiftAnim, centerY);
            } else {
                UIUtil.setPositionX(this.giftAnim, centerX);
                UIUtil.setPositionY(this.giftAnim, centerY);
            }

            this.adjustText();
        }
    }
};
