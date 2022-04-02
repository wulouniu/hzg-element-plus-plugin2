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
    var SliderCellType = /** @class */ (function (_super) {
        __extends(SliderCellType, _super);
        function SliderCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        SliderCellType.prototype.onPageLoaded = function () {
            var _this = this;
            var cellType = this.CellElement.CellType;
            var self = this;
            var option = {
                el: "#" + this.uId,
                template: "<div id=\"".concat(this.uId, "-el-slider\"  class=\"fgc-slider\">\n                               <el-slider\n                                   v-model=\"value\" :min=\"min\" :max=\"max\" :disabled=\"disabled\" :showTooltip=\"showTooltip\"\n                                   :step=\"step\" :show-input=\"showInput\" :show-input-controls=\"showInputControls\"\n                                   :show-stops=\"showStops\" :range=\"range\" :vertical=\"vertical\" :height=\"height\"\n                                   :formatTooltip=\"formatTooltip\"\n                                   @change=\"handleChange\"\n                               />\n                            </div> \n                          "),
                data: function () {
                    return {
                        value: null,
                        height: null,
                        min: self.calcNumber(cellType.min),
                        max: self.calcNumber(cellType.max),
                        disabled: undefined,
                        step: self.calcNumber(cellType.step),
                        showTooltip: !!cellType.showTooltip,
                        showInput: cellType.showInput,
                        showInputControls: !!cellType.showInputControls,
                        showStops: cellType.showStops,
                        range: cellType.range,
                        vertical: cellType.layout === "vertical",
                    };
                },
                mounted: function () {
                    if (this.vertical) {
                        var element = document.getElementById("".concat(self.uId, "-el-slider"));
                        var height = (element.offsetHeight - 20) - (this.showInput ? 58 : 0);
                        this.height = "".concat(height, "px");
                        element.style.padding = "10px 0";
                    }
                },
                methods: {
                    getValue: function () {
                        return this.value;
                    },
                    setValue: function (value) {
                        if (value === null || value === "" || value === undefined) {
                            this.value = undefined;
                        }
                        else if (typeof value === "number") {
                            this.value = value;
                        }
                        else if (typeof value === "string") {
                            this.value = value.indexOf(',') !== -1 ?
                                value.split(",").map(function (i) { return Number(i); }) :
                                Number(value);
                        }
                    },
                    disable: function () {
                        this.disabled = true;
                    },
                    enable: function () {
                        this.disabled = false;
                    },
                    handleChange: function () {
                        self.commitValue();
                    },
                    formatTooltip: function (value) {
                        var result = Forguncy.FormatHelper.format(cellType.formatTooltipStr, value);
                        return result ? result.text : value;
                    }
                }
            };
            this.onDependenceCellValueChanged(function () {
                _this._vue.min = _this.calcNumber(cellType.min);
                _this._vue.max = _this.calcNumber(cellType.max);
                _this._vue.step = _this.calcNumber(cellType.step);
            });
            this._vue = new Vue(option);
            _super.prototype.onPageLoaded.call(this);
        };
        SliderCellType.prototype.SetMinValue = function (value) {
            this._vue.min = Number(value);
        };
        SliderCellType.prototype.SetMaxValue = function (value) {
            this._vue.max = Number(value);
        };
        SliderCellType.prototype.GetSelectedRange = function () {
            var value = this._vue.value;
            if (value instanceof Array) {
                return {
                    StartValue: value[0],
                    EndValue: value[1]
                };
            }
            return {};
        };
        return SliderCellType;
    }(ElementCellTypes.InputCellTypeBase));
    ElementCellTypes.SliderCellType = SliderCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.SliderCellType, ElementUI", ElementCellTypes.SliderCellType);
