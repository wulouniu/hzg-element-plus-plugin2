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
    var TabHeaderCellType = /** @class */ (function (_super) {
        __extends(TabHeaderCellType, _super);
        function TabHeaderCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        TabHeaderCellType.prototype.onPageLoaded = function () {
            var cellType = this.CellElement.CellType;
            var self = this;
            var option = {
                el: "#" + this.uId,
                template: "<el-tabs v-model=\"activeName\" :type=\"type\" :stretch=\"stretch\" :tab-position=\"position\" @tab-click=\"ItemClick\">\n<template v-for=\"(tab,index) in tabs\">\n  <el-tab-pane :label=\"tab.label\" :name=\"tab.label\"></el-tab-pane>\n</template>\n</el-tabs>",
                data: function () {
                    return {
                        paths: [],
                        tabs: [],
                        tabNames: undefined,
                        activeName: "",
                        useDefaultIndex: true,
                        type: cellType.type === "default" ? undefined : cellType.type,
                        position: cellType.position,
                        stretch: cellType.stretch
                    };
                },
                methods: {
                    ItemClick: function (tab) {
                        var _a, _b;
                        if ((_b = (_a = cellType.ClickCommand) === null || _a === void 0 ? void 0 : _a.Commands) === null || _b === void 0 ? void 0 : _b.length) {
                            var initValue = {};
                            var index = this.tabs.map(function (i) { return i.label; }).indexOf(tab.label);
                            initValue[cellType.ClickCommand.ParamProperties["itemIndex"]] = index + 1;
                            initValue[cellType.ClickCommand.ParamProperties["itemText"]] = tab.label;
                            self.executeCustomCommandObject(cellType.ClickCommand, initValue);
                        }
                    },
                    getValue: function () {
                        return this.tabNames;
                    },
                    setValue: function (value) {
                        this.tabNames = value === null || value === void 0 ? void 0 : value.toString();
                        this.initPath();
                    },
                    initPath: function () {
                        var _a;
                        if (this.tabNames) {
                            var tabs = this.tabNames.split("/").filter(function (i) { return i; });
                            this.tabs = tabs.map(function (i) { return ({
                                label: i,
                            }); });
                            if (this.useDefaultIndex) {
                                this.useDefaultIndex = false;
                                this.activeName = (_a = this.tabs[(cellType.DefaultIndex - 1)]) === null || _a === void 0 ? void 0 : _a.label;
                            }
                        }
                        else {
                            this.tabs = [];
                        }
                    }
                }
            };
            this._vue = new Vue(option);
            _super.prototype.onPageLoaded.call(this);
        };
        TabHeaderCellType.prototype.getDefaultValue = function () {
            return {
                Value: this.CellElement.CellType.DefaultValue
            };
        };
        TabHeaderCellType.prototype.SetActive = function (index) {
            var _a;
            var tabIndex = Number(index);
            this._vue.activeName = (_a = this._vue.tabs[tabIndex - 1]) === null || _a === void 0 ? void 0 : _a.label;
        };
        return TabHeaderCellType;
    }(ElementCellTypes.ElementCellTypeBase));
    ElementCellTypes.TabHeaderCellType = TabHeaderCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TabHeader, ElementUI", ElementCellTypes.TabHeaderCellType);
