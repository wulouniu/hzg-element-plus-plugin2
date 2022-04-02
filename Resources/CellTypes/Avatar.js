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
    var AvatarShape;
    (function (AvatarShape) {
        AvatarShape[AvatarShape["circle"] = 0] = "circle";
        AvatarShape[AvatarShape["square"] = 1] = "square";
    })(AvatarShape || (AvatarShape = {}));
    var AvatarFit;
    (function (AvatarFit) {
        AvatarFit[AvatarFit["fill"] = 0] = "fill";
        AvatarFit[AvatarFit["contain"] = 1] = "contain";
        AvatarFit[AvatarFit["cover"] = 2] = "cover";
        AvatarFit[AvatarFit["none"] = 3] = "none";
        AvatarFit[AvatarFit["scale-down"] = 4] = "scale-down";
    })(AvatarFit || (AvatarFit = {}));
    var AvatarCellType = /** @class */ (function (_super) {
        __extends(AvatarCellType, _super);
        function AvatarCellType() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        AvatarCellType.prototype.onPageLoaded = function () {
            var _this = this;
            var cellType = this.CellElement.CellType;
            var self = this;
            this.containerId = "".concat(this.uId, "-el-avatar");
            var badge = this.evaluateFormula(cellType.badge);
            var option = {
                el: "#" + this.uId,
                template: "\n<div id=\"".concat(this.containerId, "\" style=\"width: 100%;height: 100%;\">\n    <el-badge :value=\"badge\" :class=\"badgeClass\">\n        <el-avatar\n            class=\"fgc-avatar-container\"\n            :src=\"src\"\n            :icon=\"icon\"\n            :fit=\"fit\"\n            :text=\"text\"\n            :shape=\"shape\"\n            :size=\"size\">{{text}}\n        </el-avatar>\n    </el-badge>\n</div>"),
                data: function () {
                    return {
                        icon: cellType.icon,
                        src: cellType.src,
                        fit: AvatarFit[cellType.fit],
                        shape: AvatarShape[cellType.shape],
                        size: null,
                        badge: badge,
                        text: undefined,
                        badgeClass: cellType.shape === AvatarShape.circle ? "avatarCircle" : undefined,
                    };
                },
                mounted: function () {
                    var element = document.getElementById(self.containerId);
                    this.size = Math.min(element.offsetWidth, element.offsetHeight);
                    var hasCommandList = cellType.CommandList && cellType.CommandList.length;
                    var avatarElement = $(".fgc-avatar-container", this.$el);
                    if (hasCommandList) {
                        avatarElement.css("cursor", "pointer");
                        avatarElement.click(function () { return (self.executeCommand(cellType.CommandList)); });
                    }
                },
                methods: {
                    getValue: function () {
                        return this.src;
                    },
                    setValue: function (value) {
                        if (!value) {
                            this.src = undefined;
                            this.text = undefined;
                            return;
                        }
                        if (cellType.showSystemAvatar) {
                            this.src = Forguncy.Helper.SpecialPath.getBaseUrl() + "Account/UserImage?getDefault=false&userName=" + value;
                            this.text = value;
                            return;
                        }
                        if (value && FileHelper.IsAttachment(value)) {
                            value = FileHelper.GetUploadImageSrc(value);
                        }
                        else if (value) {
                            var lowCase = (value + "").toLowerCase();
                            if (lowCase.indexOf("http://") !== 0 && lowCase.indexOf("https://") !== 0) {
                                this.text = value;
                            }
                        }
                        this.src = value;
                    }
                }
            };
            this._vue = new Vue(option);
            this.onDependenceCellValueChanged(function () {
                _this._vue.badge = _this.evaluateFormula(cellType.badge);
            });
            this.getContainer().css("overflow", "");
            _super.prototype.onPageLoaded.call(this);
        };
        AvatarCellType.prototype.onWindowResized = function () {
            if (this.containerId && this._vue) {
                var element = document.getElementById(this.containerId);
                this._vue.size = Math.min(element.offsetWidth, element.offsetHeight);
            }
        };
        AvatarCellType.prototype.clickable = function () {
            var cellType = this.CellElement.CellType;
            return cellType.CommandList && cellType.CommandList.length > 0;
        };
        return AvatarCellType;
    }(ElementCellTypes.ElementCellTypeBase));
    ElementCellTypes.AvatarCellType = AvatarCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.AvatarCellType, ElementUI", ElementCellTypes.AvatarCellType);
