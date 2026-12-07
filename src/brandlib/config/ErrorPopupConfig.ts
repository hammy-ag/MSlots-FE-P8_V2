import { ErrorPopup } from "@brand/views/popups/ErrorPopup";
import { CoreUIConfig } from '@brand/config/CoreUIConfig';

export const ERROR_POPUP_CONFIG = {
    name: 'errorPopupView', type: 'Comp', class: ErrorPopup,
    x: 0, y: 0,
    Elements: [
        { name: "popupbg", type: "Graphics", width: 1000, height: 600, color: 0x000000, alpha: 0.9, isModalRect: true },
        { name: "titlebg", type: "Graphics", width: 1000, height: 70, color: 0x000000, alpha: 0.7, y: 30 },
        { name: "titleText", type: "Text", contentText: "", style: "commonBoldItalicFontStyle", fontSize: 56, mFontSize: 70, fill: ['0xffca0d'], fontMLProps: { my: { fontWeight: "bold" } }, anchor: { x: 0.5, y: 0.5 } },
        { name: "messageText", type: "Text", contentText: "", style: "commonFontStyle", fontSize: 44, mFontSize: 66, anchor: { x: 0.5, y: 0 }, fontMLProps: { my: { fontWeight: "bold", lineHeight: 105, padding: 80 } }, align: "center" },
        { name: "errorText", type: "Text", contentText: "", style: "commonFontStyle", fill: 0xFFCA0D, fontSize: 24, mFontSize: 40, anchor: { x: 0.5, y: 0 }, align: "center" },
        { name: "actionText", type: "Text", content: "", style: "commonFontStyle", fill: 0xFFCA0D, fontSize: 24, mFontSize: 40, anchor: { x: 0.5, y: 0 }, align: "center" },
        { name: "instructionText", type: "Text", content: "", style: "commonFontStyle", fill: ['0xffffff'], fontSize: 24, mFontSize: 40, anchor: { x: 0.5, y: 0 }, align: "center" },
        { name: "headerLine", type: "Graphics", width: 1920, height: 5, color: 0xA48723, anchor: { x: 0.5, y: 0 } },
        {
            name: "cancelBtn", type: "IconFancyButton", action: {
                press: '',
            },
            options: {
                defaultView: 'cancelBtn_up',
                hoverView: 'cancelBtn_over',
                pressedView: 'cancelBtn_down',
                disabledView: 'cancelBtn_down',
                animations: CoreUIConfig.buttonStates,
                icon: 'cancelIcon_up',
                iconHover: 'cancelIcon_up',
                iconPressed: 'cancelIcon_down',
            }, scale: 0.8
        },
        {
            name: "okBtn", type: "IconFancyButton", action: {
                press: '',
            },
            options: {
                defaultView: 'confirmBtn_up',
                hoverView: 'confirmBtn_over',
                pressedView: 'confirmBtn_down',
                disabledView: 'confirmBtn_down',
                animations: CoreUIConfig.buttonStates,
                icon: 'confirmIcon_up',
                iconHover: 'confirmIcon_up',
                iconPressed: 'confirmIcon_down',
            }, scale: 0.8
        }
    ],
    layoutData: {
        "Desktop": {},
        "Portrait": {},
        "Landscape": {},
    }
}