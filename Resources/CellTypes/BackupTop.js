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
    var LocationTypeEnum;
    (function (LocationTypeEnum) {
        LocationTypeEnum["FOR_WINDOW"] = "forWindow";
        LocationTypeEnum["CURRENT_CELL_LOCATION"] = "currenCellLocation";
    })(LocationTypeEnum || (LocationTypeEnum = {}));
    var BackupTopCellType = /** @class */ (function (_super) {
        __extends(BackupTopCellType, _super);
        function BackupTopCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        BackupTopCellType.prototype.onPageLoaded = function () {
            var _a;
            var cellType = this.CellElement.CellType;
            this.containerId = "".concat(this.uId, "-el-backuptop");
            var initData = {
                style: ""
            };
            if (cellType.LocationType === LocationTypeEnum.FOR_WINDOW) {
                // do nothing
            }
            else if (cellType.LocationType === LocationTypeEnum.CURRENT_CELL_LOCATION) {
                initData.style = "position: absolute;";
            }
            var option = {
                el: "#".concat(this.uId),
                template: "\n<el-backtop id=\"".concat(this.containerId, "\" :style=\"style\" :visibilityHeight=\"visibilityHeight\" :right=\"right\" :bottom=\"bottom\">\n    ").concat(((_a = this.CellElement) === null || _a === void 0 ? void 0 : _a.Value) ? this.CellElement.Value : "", "\n</el-backtop>"),
                data: function () {
                    var _a, _b;
                    return {
                        style: initData.style,
                        visibilityHeight: cellType.VisibilityHeight,
                        right: (_a = cellType.Right) !== null && _a !== void 0 ? _a : "auto",
                        bottom: (_b = cellType.Bottom) !== null && _b !== void 0 ? _b : "auto"
                    };
                },
                methods: {
                    setValue: function (value) {
                        // do nothing
                    },
                }
            };
            this._vue = new Vue(option);
            _super.prototype.onPageLoaded.call(this);
        };
        return BackupTopCellType;
    }(ElementCellTypes.ElementCellTypeBase));
    ElementCellTypes.BackupTopCellType = BackupTopCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.BackupTopCellType, ElementUI", ElementCellTypes.BackupTopCellType);
