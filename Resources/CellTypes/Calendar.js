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
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
/// <reference path = "Base.ts" />
var ElementCellTypes;
(function (ElementCellTypes) {
    var Subscripts = ["#faad14", "#52c41a", "#ff4d4f"];
    var CalendarCellType = /** @class */ (function (_super) {
        __extends(CalendarCellType, _super);
        function CalendarCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        CalendarCellType.prototype.onPageLoaded = function () {
            var _this = this;
            var self = this;
            var cellType = this.CellElement.CellType;
            var template = "\n            <el-calendar v-model=\"value\" :first-day-of-week=\"firstDayOfWeek\">\n                <template slot=\"dateCell\" slot-scope=\"{date, data}\">\n                    <div class=\"calendar-container\" :style=\"calendarContainerStyle\" v-if=\"calendarContainerStyle\">\n                        <div class=\"calendar-date-container\">\n                            <div>{{ formatDay(data.day)}}</div>\n                        </div>\n                        <div class=\"calendar-schedul-container\">\n                            <el-scrollbar style=\"height:100%\">\n                                <div class=\"calendar-schedul-item\" v-for=\"option in getOptionsByDay(date)\">\n                                    <div :style=\"option.style\"></div>\n                                    <div :title=\"option.text\">{{option.text}}</div>\n                                </div>\n                            </el-scrollbar>\n                        </div>\n                    </div>\n                </template>\n            </el-calendar>\n";
            var options = {
                el: "#" + this.uId,
                template: template,
                data: function () {
                    return {
                        value: null,
                        options: [],
                        scheduleMap: {},
                        firstDayOfWeek: cellType.firstDayOfWeek,
                        calendarContainerStyle: null,
                    };
                },
                mounted: function () {
                    var height = Math.floor($(".el-calendar-day", this.$el).height());
                    this.calendarContainerStyle = "height:".concat(height, "px;");
                },
                methods: {
                    getValue: function () {
                        return Forguncy.ConvertDateToOADate(this.value);
                    },
                    setValue: function (value) {
                        this.value = Forguncy.ConvertOADateToDate(value);
                    },
                    formatDay: function (value) {
                        return value.split('-')[2];
                    },
                    getScheduleMapKeyByDate: function (date) {
                        return "Y".concat(date.getFullYear(), "M").concat(date.getMonth(), "D").concat(date.getDate());
                    },
                    clearScheduleMap: function () {
                        this.scheduleMap = {};
                    },
                    fillScheduleMap: function () {
                        var _this = this;
                        this.options.forEach(function (option) {
                            var _a, _b;
                            var isOADate = !isNaN(Number(option.date));
                            var date = isOADate ?
                                Forguncy.ConvertOADateToDate(option.date) :
                                new Date(option.date);
                            var key = _this.getScheduleMapKeyByDate(date);
                            var index = ((_a = _this.scheduleMap[key]) === null || _a === void 0 ? void 0 : _a.length) || 0;
                            var newOption = __assign(__assign({}, option), { style: "background-color: ".concat((_b = Subscripts[index]) !== null && _b !== void 0 ? _b : '#ff4d4f') });
                            if (_this.scheduleMap[key]) {
                                _this.scheduleMap[key].push(newOption);
                            }
                            else {
                                _this.scheduleMap[key] = [newOption];
                            }
                        });
                    },
                    getOptionsByDay: function (date) {
                        var key = this.getScheduleMapKeyByDate(date);
                        return (this.scheduleMap[key] || []);
                    }
                },
                watch: {
                    value: function (newValue, oldValue) {
                        if (newValue.getTime() !== (oldValue === null || oldValue === void 0 ? void 0 : oldValue.getTime())) {
                            self.commitValue();
                        }
                    },
                    options: function (newValue, oldValue) {
                        this.clearScheduleMap();
                        this.fillScheduleMap();
                    }
                }
            };
            this._vue = new Vue(options);
            this.getContainer()[0].querySelector(".el-calendar__body").querySelector("tbody").addEventListener('dblclick', function (event) {
                var _a;
                var initParam = {};
                initParam[cellType.DBClickCommand.ParamProperties["date"]] = (_a = self._vue) === null || _a === void 0 ? void 0 : _a.value;
                self.executeCustomCommandObject(cellType.DBClickCommand, initParam, "doubleClick");
            });
            ElementCellTypes.SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, function (dataSource) {
                _this._vue.options = dataSource;
            });
            _super.prototype.onPageLoaded.call(this);
        };
        CalendarCellType.prototype.reload = function () {
            var _this = this;
            var cellType = this.CellElement.CellType;
            ElementCellTypes.SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, function (dataSource) {
                _this._vue.options = dataSource;
            });
        };
        return CalendarCellType;
    }(ElementCellTypes.ElementCellTypeBase));
    ElementCellTypes.CalendarCellType = CalendarCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.CalendarCellType, ElementUI", ElementCellTypes.CalendarCellType);
