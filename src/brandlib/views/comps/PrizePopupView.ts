
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { PrizePopupComp } from "./PrizePopupComp";
import { UIUtil } from "@core/utils/UIUtilService";
import { PixText } from "@core/pixiwrapper/PixText";
import { appModel } from "@core/models/services/AppModelService";
import { Util } from "@core/utils/UtilService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { SlotEvents } from "@core/events/SlotEvents";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { ResponsesiveView } from "@core/pixiwrapper/ResponsesiveView";
import { StateManager } from "@core/states/StateManagerService";
import { SoundFactory } from "@core/sound/SoundServiceProxy";

export class PrizePopupView extends ResponsesiveChildrenView {
    private prizePopupComp: PrizePopupComp;
    private giftFSHeadText: PixText;
    private rect: PixGraphics;
    private popupType: string;
    private isCloseView: boolean = true;
    constructor(config) {
        super(config);
        this.isCloseView = true;
        this.guideRect = this.elementsList["guideRect"];
        UIUtil.setModalState(this.guideRect);

        this.prizePopupComp = this.elementsList["prizePopupComp"];
        this.hide();

        this.giftFSHeadText = this.prizePopupComp.elementsList["giftFSHeadText"];
        if (appModel.getBetTypeForPromoFS) {
            this.giftFSHeadText.text = Util.getContent("giftBBHeadText");
        } else {
            this.giftFSHeadText.text = Util.getContent("giftFSHeadTxt");
        }

        this.guideRect.visible = false;
        this.rect = UIUtil.getRectangle(3500, 3500, 0x00B140);
        this.rect.x = 0;
        this.rect.y = 0;
        this.addChild(this.rect);
        this.rect.alpha = 0;
        this.rect.cursor = 'pointer';
        UIUtil.setClickable(this.rect, false);
        this.prizePopupComp.visible = false;
        UIUtil.addInteraction(this.rect, this.closeView.bind(this));

        if (!appModel.isReplayLaunch) {
            EventHandler.addEventListener(SlotEvents.ON_SPACE_BUTTON_PRESS, this.closeView.bind(this));
        }
        EventHandler.addEventListener(SlotEvents.SHOW_PROMOFS_PRIZE_POPUP, this.showPrizePopup.bind(this));
    }
    show() {
        this.isCloseView = false;
        this.visible = true;
    }
    hide() {
        this.visible = false;
    }

    setEnabled(flag) {
        UIUtil.setClickable(this.rect, flag);
    }

    closeView() {
        if (this.isCloseView) return;
        this.isCloseView = true;
        this.setEnabled(false);
        setTimeout(() => {
            this.hide();
            this.guideRect.visible = true;
            this.guideRect.alpha = 0;
            AnimationProxy.animateTween(this.prizePopupComp, { duration: 0.5, alpha: 0, ease: 'Strong.easeIn', onComplete: this.onGFSPopupVanished.bind(this) });
        }, 500);
    }

    onGFSPopupVanished() {
        this.prizePopupComp.scale.set(1);
        this.prizePopupComp.alpha = 1;
        this.prizePopupComp.visible = false;
        if (this.popupType === "intro") {
            appModel.setPromoFSBet();
            EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
            StateManager.goToState('PROMO_FS_SPIN_START_STATE');
            EventHandler.dispatchEvent('START_MAINGAME_BG_MUSIC');
        } else {
            EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
            EventHandler.dispatchEvent(SlotEvents.UPDATE_UI_FOR_PROMO_FS_END);
            StateManager.doNextStep()
        }
    }

    showPrizePopup(type) {
        EventHandler.dispatchEvent("GFS_POPUP_APPEARED");
        this.setEnabled(true);
        this.popupType = type;
        let delay = 0;
        this.guideRect.visible = true;
        this.guideRect.alpha = 0.7;
        if (type == "outro") {
            delay = 1
            this.guideRect.visible = true;
            this.guideRect.alpha = 0;
            AnimationProxy.animateTween(this.guideRect, { delay, duration: 0, alpha: 0.7 });
        }
        this.show();
        AnimationProxy.animateTween(this.prizePopupComp, { delay, duration: 0.1, alpha: 1, ease: 'Bounce.easeOut', onComplete: this.updatePrizePopup.bind(this, type) });
    }

    updatePrizePopup(type) {
        SoundFactory.playSound({ name: "sfxGiftBoxCongratulationsBanner", loop: false, volume: 1 });
        if (type == "intro") {
            SoundFactory.playSound({ name: "VO_Congratulations", loop: false, volume: 1 });
            this.prizePopupComp.introPopup();
        } else {
            this.prizePopupComp.outroPopup();
        }
        this.resizeView();
        this.prizePopupComp.visible = true;
    }

    resizeView() {
        super.resizeView();
        this.prizePopupComp.resizeView();
        this.guideRect.width = UIUtil.getGameWidth();
        this.guideRect.height = UIUtil.getGameHeight();


        let centerX, centerY;
        this.prizePopupComp.scale.set(1);
        if (DeviceProxy.isDevice()) {
            if (DeviceProxy.config.isPortrait) {
                const baseWidth = (this.prizePopupComp.getWidth() / this.prizePopupComp.scale.x);

                const targetWidth = this.guideRect.width * 0.88;
                const scaleFactor = targetWidth / baseWidth;
                this.prizePopupComp.scale.set(scaleFactor);

                const scaledWidth = baseWidth * scaleFactor;
                const scaledHeight = this.prizePopupComp.getHeight();
                centerX = (this.guideRect.width - scaledWidth) / 2;
                const minus = 100 / window.devicePixelRatio;
                centerY = (this.guideRect.height - scaledHeight) / 2 - minus;
            } else {
                UIUtil.scaleObjectWithRef(this.prizePopupComp, this.guideRect, 0.9, 0.9);
                centerX = (this.guideRect.width - this.prizePopupComp.width) / 2;
                centerY = (this.guideRect.height - this.prizePopupComp.height) / 2;
            }
        } else {
            UIUtil.scaleObjectWithRef(this.prizePopupComp, this.guideRect, 0.6, 0.6);

            centerX = (this.guideRect.width - this.prizePopupComp.getWidth()) / 2;
            centerY = (this.guideRect.height - this.prizePopupComp.getHeight()) / 2;
        }
        UIUtil.setPositionX(this.prizePopupComp, centerX);
        UIUtil.setPositionY(this.prizePopupComp, centerY);
    }

}
