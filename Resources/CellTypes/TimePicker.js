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
    var TimePickerCellType = /** @class */ (function (_super) {
        __extends(TimePickerCellType, _super);
        function TimePickerCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        TimePickerCellType.prototype.onPageLoaded = function () {
            var self = this;
            var cellType = this.CellElement.CellType;
            this.addCustomClass("el-date-editor-custom");
            var rangeTemplate = "\n:is-range=\"true\"\n:range-separator=\"rangeSeparator\"\n:start-placeholder=\"startPlaceholder\"\n:end-placeholder=\"endPlaceholder\"\n";
            var pickerTemplate = "\n<el-time-picker v-model=\"input\"\n:picker-options=\"pickerOptions\"\n:clearable=\"clearable\"\n:disabled=\"disabled\"\n:editable=\"editable\"\n:placeholder=\"placeholder\"\n:prefix-icon=\"prefixIcon\"\n:readonly=\"readOnly\"\n".concat(cellType.isRange ? rangeTemplate : "", "\n@change=\"handleChange\">\n</el-time-picker>");
            var selectTemplate = "\n<el-time-select v-model=\"input\"\n:picker-options=\"pickerOptions\"\n:clearable=\"clearable\"\n:disabled=\"disabled\"\n:editable=\"editable\"\n:placeholder=\"placeholder\"\n:prefix-icon=\"prefixIcon\"\n:readonly=\"readOnly\"\n@change=\"handleChange\">\n</el-time-select>";
            var useTemplate = cellType.mode === "select" ? selectTemplate : pickerTemplate;
            var compent2 = {
                el: "#" + this.uId,
                template: useTemplate,
                data: function () {
                    return {
                        input: null,
                        clearable: this.boolConvertor(cellType.clearable),
                        disabled: undefined,
                        editable: this.boolConvertor(cellType.editable),
                        readOnly: undefined,
                        placeholder: cellType.placeholder,
                        prefixIcon: cellType.prefixIcon,
                        rangeSeparator: cellType.rangeSeparator,
                        startPlaceholder: cellType.startPlaceholder,
                        endPlaceholder: cellType.endPlaceholder,
                        pickerOptions: this.getPickerOptions(),
                    };
                },
                methods: {
                    handleChange: function () {
                        self.commitValue();
                    },
                    convertDateToOADate: function (value) {
                        var date = Forguncy.ConvertOADateToDate(0);
                        date.setHours(value.getHours());
                        date.setMinutes(value.getMinutes());
                        date.setSeconds(value.getSeconds());
                        return Forguncy.ConvertDateToOADate(date);
                    },
                    getValue: function () {
                        if (!this.input) {
                            return null;
                        }
                        if (cellType.isRange) {
                            return this.input.map(this.convertDateToOADate).join(",");
                        }
                        var inputIsDate = this.input instanceof Date;
                        return this.convertDateToOADate(inputIsDate ? this.input : new Date("1970/1/1 ".concat(this.input)));
                    },
                    setValue: function (value) {
                        var _this = this;
                        var convertValueToInput = function () {
                            if (!value) {
                                return null;
                            }
                            if (cellType.mode === "select") {
                                return _this.getSelectTime(value);
                            }
                            if (typeof value === "number") {
                                return Forguncy.ConvertOADateToDate(value);
                            }
                            if (typeof value === "string") {
                                var converTimeToDateOptions_1 = { year: 1970, month: 0, day: 1 };
                                if (cellType.isRange) {
                                    return value.split(",").map(function (item) { return DateUtil.ConverTimeToDate(item, converTimeToDateOptions_1); });
                                }
                                return DateUtil.ConverTimeToDate(value, converTimeToDateOptions_1);
                            }
                            return value;
                        };
                        this.input = convertValueToInput();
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
                    getSelectableRange: function () {
                        var startTime = this.numberToTime(cellType.StartTime ? cellType.StartTime : 0);
                        var endTime = this.numberToTime(cellType.EndTime);
                        return startTime + "-" + endTime;
                    },
                    getSelectTime: function (value) {
                        return this.numberToTime(value ? value : 0).substr(0, 5);
                    },
                    numberToTime: function (value) {
                        return Forguncy.ConvertOADateToDate(value).toLocaleTimeString('en-GB');
                    },
                    boolConvertor: function (value) {
                        return value ? true : false;
                    },
                    getPickerOptions: function () {
                        return cellType.mode === "select" ? {
                            start: this.getSelectTime(cellType.StartTime),
                            step: this.getSelectTime(cellType.step),
                            end: this.getSelectTime(cellType.EndTime)
                        } :
                            {
                                selectableRange: this.getSelectableRange(),
                                format: 'HH:mm:ss'
                            };
                    }
                },
                mounted: function () {
                    var _a, _b;
                    var input = (_b = (_a = this.$children[0]) === null || _a === void 0 ? void 0 : _a.$children[0]) === null || _b === void 0 ? void 0 : _b.getInput();
                    if (input) {
                        self.fontDom = $(input);
                        self.setFontToDom();
                    }
                }
            };
            this._vue = new Vue(compent2);
            _super.prototype.onPageLoaded.call(this);
        };
        TimePickerCellType.prototype.GetSelectedRange = function () {
            var value = this._vue.input;
            var _a = value instanceof Array ? value : [], startDaTe = _a[0], endDate = _a[1];
            return {
                StartValue: startDaTe,
                EndValue: endDate,
            };
        };
        return TimePickerCellType;
    }(ElementCellTypes.InputCellTypeBase));
    ElementCellTypes.TimePickerCellType = TimePickerCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TimePickerCellType, ElementUI", ElementCellTypes.TimePickerCellType);
