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
/// <reference path = "Base.ts" />
var ElementCellTypes;
(function (ElementCellTypes) {
    var InputNumberCellType = /** @class */ (function (_super) {
        __extends(InputNumberCellType, _super);
        function InputNumberCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        InputNumberCellType.prototype.setValueToElement = function (jelement, value) {
            var _a;
            if (value === null) {
                return (_a = this._vue) === null || _a === void 0 ? void 0 : _a.setValue(undefined);
            }
            return _super.prototype.setValueToElement.call(this, jelement, value);
        };
        InputNumberCellType.prototype.onPageLoaded = function () {
            var _this = this;
            var self = this;
            var cellType = this.CellElement.CellType;
            this.addCustomClass("el-input-number-custom");
            if (cellType.controlsPosition) {
                this.addCustomClass("el-input-number-custom-right");
            }
            var compent2 = {
                el: "#" + this.uId,
                template: "\n<el-input-number v-model=\"input\"\n:min=\"min\" :max=\"max\" :step=\"step\" :step-strictly=\"stepStrictly\" :precision=\"precision\" :disabled=\"disabled\"\n:controls-position=\"controlsPosition\" :placeholder=\"placeholder\" :controls=\"controls\"\nref=\"elInput\"\n>\n</el-input-number>\n",
                data: function () {
                    return {
                        input: undefined,
                        min: self.calcNumber(cellType.min),
                        max: self.calcNumber(cellType.max),
                        step: self.calcNumber(cellType.step),
                        stepStrictly: cellType.stepStrictly,
                        precision: cellType.precision,
                        disabled: undefined,
                        controlsPosition: cellType.controlsPosition === true ? "right" : "",
                        placeholder: cellType.placeholder,
                        controls: cellType.controls ? true : false,
                    };
                },
                methods: {
                    getValue: function () {
                        return this.input;
                    },
                    setValue: function (value) {
                        if (value !== null && value !== undefined && value !== "") {
                            this.input = Number(value);
                        }
                        else {
                            this.input = undefined;
                        }
                    },
                    disable: function () {
                        this.disabled = true;
                    },
                    enable: function () {
                        this.disabled = false;
                    }
                },
                mounted: function () {
                    var _a, _b, _c;
                    var input = (_c = (_b = (_a = this.$refs) === null || _a === void 0 ? void 0 : _a.elInput) === null || _b === void 0 ? void 0 : _b.$children[0]) === null || _c === void 0 ? void 0 : _c.getInput();
                    if (input) {
                        self.fontDom = $(input);
                        self.setFontToDom();
                    }
                },
                watch: {
                    input: function (value) {
                        if (!this.stepStrictly) {
                            self.commitValue();
                            return;
                        }
                        if (value % this.step === 0) {
                            self.commitValue();
                        }
                    }
                }
            };
            this._vue = new Vue(compent2);
            this.onDependenceCellValueChanged(function () {
                _this._vue.min = _this.calcNumber(cellType.min);
                _this._vue.max = _this.calcNumber(cellType.max);
                _this._vue.step = _this.calcNumber(cellType.step);
            });
            _super.prototype.onPageLoaded.call(this);
        };
        InputNumberCellType.prototype.SetMinValue = function (value) {
            this._vue.min = Number(value);
        };
        InputNumberCellType.prototype.SetMaxValue = function (value) {
            this._vue.max = Number(value);
        };
        InputNumberCellType.prototype.SetStep = function (value) {
            this._vue.step = Number(value);
        };
        InputNumberCellType.prototype.Focus = function () {
            this._vue.$refs.elInput.focus();
        };
        InputNumberCellType.prototype.Select = function () {
            this._vue.$refs.elInput.select();
        };
        return InputNumberCellType;
    }(ElementCellTypes.InputCellTypeBase));
    ElementCellTypes.InputNumberCellType = InputNumberCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.InputNumberCellType, ElementUI", ElementCellTypes.InputNumberCellType);
