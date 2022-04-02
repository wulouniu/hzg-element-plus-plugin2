/// <reference path = "Base.ts" />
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
var ElementCellTypes;
(function (ElementCellTypes) {
    var DatePickerCellType = /** @class */ (function (_super) {
        __extends(DatePickerCellType, _super);
        function DatePickerCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        DatePickerCellType.prototype.onPageLoaded = function () {
            var self = this;
            this.addCustomClass("el-input-custom");
            var cellType = this.CellElement.CellType;
            var rangeTemplate = "\n:is-range=\"true\"\n:range-separator=\"rangeSeparator\"\n:start-placeholder=\"startPlaceholder\"\n:end-placeholder=\"endPlaceholder\"\n";
            var isRange = cellType.type.indexOf("range") !== -1;
            var template = "\n<el-date-picker v-model=\"input\"\n:type=\"type\"\n:clearable=\"clearable\"\n:disabled=\"disabled\"\n:editable=\"editable\"\n:placeholder=\"placeholder\"\n:readonly=\"readOnly\"\n:format=\"format\"\n:prefix-icon=\"prefixIcon\"\n:picker-options=\"pickerOptions\"\n".concat(cellType.type.indexOf("range") !== -1 ? rangeTemplate : "", "\n@change=\"handleChange\">\n</el-date-picker>\n");
            var compent2 = {
                el: "#" + this.uId,
                template: template,
                data: function () {
                    return {
                        input: null,
                        type: cellType.type,
                        clearable: this.boolConvertor(cellType.clearable),
                        disabled: undefined,
                        editable: this.boolConvertor(cellType.editable),
                        format: this.getformat(),
                        placeholder: cellType.placeholder,
                        prefixIcon: cellType.prefixIcon,
                        readOnly: undefined,
                        rangeSeparator: cellType.rangeSeparator,
                        startPlaceholder: cellType.startPlaceholder,
                        endPlaceholder: cellType.endPlaceholder,
                        pickerOptions: this.getPickerOptions()
                    };
                },
                methods: {
                    handleChange: function () {
                        self.commitValue();
                    },
                    getValue: function () {
                        if (!this.input) {
                            return null;
                        }
                        if (this.input.length) {
                            return this.input.map(Forguncy.ConvertDateToOADate).join(",");
                        }
                        return Forguncy.ConvertDateToOADate(this.input);
                    },
                    setValue: function (value) {
                        var covertValueToInput = function () {
                            if (!value) {
                                return null;
                            }
                            if (typeof value === "number") {
                                return Forguncy.ConvertOADateToDate(value);
                            }
                            if (typeof value === "string") {
                                if (isRange) {
                                    var callbackfn = function (item) { return DateUtil.ConvertToDate(item); };
                                    return value.split(",").map(callbackfn);
                                }
                                var numerValue = Number(value);
                                return isNaN(numerValue) ?
                                    new Date(value) :
                                    Forguncy.ConvertOADateToDate(numerValue);
                            }
                            return value;
                        };
                        this.input = covertValueToInput();
                    },
                    disable: function () {
                        this.disabled = true;
                    },
                    enable: function () {
                        this.disabled = false;
                    },
                    setReadOnly: function (value) {
                        this.readOnly = value;
                    },
                    boolConvertor: function (value) {
                        return value ? true : false;
                    },
                    getPickerOptions: function () {
                        return {
                            firstDayOfWeek: cellType.firstDayOfWeek + 0
                        };
                    },
                    getformat: function () {
                        var _a, _b;
                        if (!((_b = (_a = cellType === null || cellType === void 0 ? void 0 : cellType.format) === null || _a === void 0 ? void 0 : _a.trim()) === null || _b === void 0 ? void 0 : _b.length)) {
                            if (cellType.type === "week") {
                                return cellType.DefautWeekFormat;
                            }
                            return "";
                        }
                        return cellType.format;
                    },
                    isInvalidDate: function (value) {
                        if (!(value instanceof Date)) {
                            return true;
                        }
                        return isNaN(value.getTime());
                    }
                },
                mounted: function () {
                    var input = $('input', this.$el).add(".el-range-separator", this.$el).add(".el-input__icon", this.$el);
                    if (input) {
                        self.fontDom = $(input);
                        self.setFontToDom();
                    }
                },
                watch: {
                    input: function (value) {
                        var isInvalidDate = this.isInvalidDate;
                        var getLegalValue = function () {
                            if (!value) {
                                return null;
                            }
                            if (!isRange) {
                                return isInvalidDate(value) ? null : value;
                            }
                            if (!(value instanceof Array)) {
                                return [];
                            }
                            if (isInvalidDate(value[0]) || isInvalidDate(value[1])) {
                                return [];
                            }
                            return value;
                        };
                        var legalValue = getLegalValue();
                        if (legalValue !== value) {
                            this.input = legalValue;
                        }
                    }
                }
            };
            this._vue = new Vue(compent2);
            _super.prototype.onPageLoaded.call(this);
        };
        DatePickerCellType.prototype.convertDate = function (startDaTe, endDate) {
            if (!startDaTe || !endDate) {
                return;
            }
            var cellType = this.CellElement.CellType;
            var setDay = function () {
                var maxDay = new Date(endDate.getFullYear(), endDate.getMonth(), 0).getDate();
                startDaTe.setDate(1);
                endDate.setDate(maxDay);
            };
            var setHours = function () {
                startDaTe.setHours(0, 0, 0, 0);
                endDate.setHours(23, 59, 59, 999);
            };
            var setMilliSeconds = function () {
                startDaTe.setMilliseconds(0);
                endDate.setMilliseconds(999);
            };
            if (cellType.type === "datetimerange") {
                setMilliSeconds();
            }
            else if (cellType.type === "daterange") {
                setHours();
            }
            else if (cellType.type === "monthrange") {
                setDay();
                setHours();
            }
        };
        DatePickerCellType.prototype.GetSelectedRange = function () {
            var value = this._vue.input;
            var _a = value || [], startDaTe = _a[0], endDate = _a[1];
            startDaTe = new Date(startDaTe.valueOf());
            endDate = new Date(endDate.valueOf());
            this.convertDate(startDaTe, endDate);
            return {
                StartValue: startDaTe,
                EndValue: endDate,
            };
        };
        return DatePickerCellType;
    }(ElementCellTypes.InputCellTypeBase));
    ElementCellTypes.DatePickerCellType = DatePickerCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.DatePickerCellType, ElementUI", ElementCellTypes.DatePickerCellType);
