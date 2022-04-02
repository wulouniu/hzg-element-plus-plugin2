var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
/// <reference path = "ELCommandBase.ts" />
var ElementCommands;
(function (ElementCommands) {
    var ShowMessBoxInputType;
    (function (ShowMessBoxInputType) {
        ShowMessBoxInputType[ShowMessBoxInputType["text"] = 0] = "text";
        ShowMessBoxInputType[ShowMessBoxInputType["textarea"] = 1] = "textarea";
        ShowMessBoxInputType[ShowMessBoxInputType["password"] = 2] = "password";
    })(ShowMessBoxInputType || (ShowMessBoxInputType = {}));
    var ShowMessageBox = /** @class */ (function (_super) {
        __extends(ShowMessageBox, _super);
        function ShowMessageBox() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        ShowMessageBox.prototype.execute = function () {
            var _this = this;
            var _a = this.CommandParam, Title = _a.Title, Message = _a.Message, ShowClose = _a.ShowClose, Type = _a.Type, ShowConfirmButton = _a.ShowConfirmButton, ConfirmButtonText = _a.ConfirmButtonText, ShowCancelButton = _a.ShowCancelButton, CancelButtonText = _a.CancelButtonText, DialogResult = _a.DialogResult, _b = _a.AdvancedSettings, CloseOnClickModal = _b.CloseOnClickModal, CloseOnPressEscape = _b.CloseOnPressEscape, ShowInput = _b.ShowInput, InputPlaceholder = _b.InputPlaceholder, InputType = _b.InputType, Center = _b.Center, RoundButton = _b.RoundButton, InputBoxResult = _b.InputBoxResult, DistinguishCancelAndClose = _b.DistinguishCancelAndClose;
            console.log(this.CommandParam);
            var title = this.evaluateFormula(Title);
            var message = this.evaluateFormula(Message);
            var type = this.evaluateFormula(Type);
            var showConfirmButton = !!ShowConfirmButton;
            var confirmButtonText = this.evaluateFormula(ConfirmButtonText);
            var showCancelButton = !!ShowCancelButton;
            var cancelButtonText = this.evaluateFormula(CancelButtonText);
            var showClose = !!ShowClose;
            var closeOnClickModal = !!CloseOnClickModal;
            var closeOnPressEscape = !!CloseOnPressEscape;
            var showInput = !!ShowInput;
            var inputPlaceholder = this.evaluateFormula(InputPlaceholder);
            var inputType = ShowMessBoxInputType[InputType];
            var center = !!Center;
            var roundButton = !!RoundButton;
            var distinguishCancelAndClose = !!DistinguishCancelAndClose;
            var Ctor = Vue.extend();
            var obj = (new Ctor());
            var callback = function (action, instance) {
                Forguncy.CommandHelper.setVariableValue(DialogResult, action);
                Forguncy.CommandHelper.setVariableValue(InputBoxResult, instance.inputValue);
                _this.CommandExecutingInfo.suspend = false;
            };
            $("#pageLoadingCover").css("display", "none");
            obj.$msgbox({
                title: title,
                message: message,
                type: type,
                showClose: showClose,
                showConfirmButton: showConfirmButton,
                confirmButtonText: confirmButtonText,
                showCancelButton: showCancelButton,
                cancelButtonText: cancelButtonText,
                closeOnClickModal: closeOnClickModal,
                closeOnPressEscape: closeOnPressEscape,
                showInput: showInput,
                inputPlaceholder: inputPlaceholder,
                inputType: inputType,
                center: center,
                roundButton: roundButton,
                callback: callback,
                distinguishCancelAndClose: distinguishCancelAndClose,
            });
            this.CommandExecutingInfo.suspend = true;
        };
        return ShowMessageBox;
    }(ElementCommands.ElementCommandBase));
    ElementCommands.ShowMessageBox = ShowMessageBox;
})(ElementCommands || (ElementCommands = {}));
Forguncy.Plugin.CommandFactory.registerCommand("ElementUI.Commands.ShowMessageBox, ElementUI", ElementCommands.ShowMessageBox);
