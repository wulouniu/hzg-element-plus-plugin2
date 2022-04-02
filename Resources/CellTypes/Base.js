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
    var CultureEnum;
    (function (CultureEnum) {
        CultureEnum["CN"] = "ElementPlusLocaleZhCn";
        CultureEnum["EN"] = "ElementPlusLocaleEn";
        CultureEnum["KR"] = "ElementPlusLocaleKo";
        CultureEnum["JA"] = "ElementPlusLocaleJa";
    })(CultureEnum || (CultureEnum = {}));
    ElementCellTypes.iconComponent = Vue.defineComponent({
        template: "<el-icon v-html=\"icon\" />",
        props: {
            icon: String
        }
    });
    ElementCellTypes.imageComponent = Vue.defineComponent({
        template: "<el-image class=\"el-icon\" fit=\"contain\" :src=\"src\" />",
        props: {
            src: String
        }
    });
    var ElementCellTypeBase = /** @class */ (function (_super) {
        __extends(ElementCellTypeBase, _super);
        function ElementCellTypeBase() {
            var _this = _super !== null && _super.apply(this, arguments) || this;
            _this._cellStyle = {};
            return _this;
        }
        Object.defineProperty(ElementCellTypeBase.prototype, "vue", {
            get: function () {
                return this._vue;
            },
            set: function (vue) {
                vue.use(window.ElementPlus, {
                    locale: window[CultureEnum[Forguncy.RS.Culture]]
                });
                vue.mount("#".concat(this.uId));
                this._vue = vue._instance.proxy;
            },
            enumerable: false,
            configurable: true
        });
        Object.defineProperty(ElementCellTypeBase.prototype, "fontDom", {
            get: function () {
                return this._fontDom;
            },
            set: function (value) {
                this._fontDom = value;
                this.setFontToDom();
            },
            enumerable: false,
            configurable: true
        });
        ;
        ElementCellTypeBase.prototype.setFontStyle = function (styleInfo) {
            var currentStyleInfo = this._cellStyle;
            currentStyleInfo.FontFamily = styleInfo.FontFamily;
            currentStyleInfo.FontStyle = styleInfo.FontStyle;
            currentStyleInfo.FontSize = styleInfo.FontSize;
            currentStyleInfo.FontWeight = styleInfo.FontWeight;
            currentStyleInfo.Foreground = styleInfo.Foreground;
            currentStyleInfo.Strikethrough = styleInfo.Strikethrough;
            currentStyleInfo.Underline = styleInfo.Underline;
            this.setFontToDom();
        };
        ElementCellTypeBase.prototype.setFontToDom = function () {
            var _a;
            var fontDom = this.fontDom;
            if (fontDom) {
                var styleInfo = (_a = this._cellStyle) !== null && _a !== void 0 ? _a : {};
                fontDom.css("font-family", styleInfo.FontFamily ? styleInfo.FontFamily : "");
                fontDom.css("font-size", styleInfo.FontSize && styleInfo.FontSize > 0 ? styleInfo.FontSize : "");
                fontDom.css("font-style", styleInfo.FontStyle ? styleInfo.FontStyle.toLowerCase() : "");
                fontDom.css("font-weight", styleInfo.FontWeight ? styleInfo.FontWeight.toLowerCase() : "");
                var textDecoration = [];
                if (styleInfo.Underline) {
                    textDecoration.push("underline");
                }
                if (styleInfo.Strikethrough) {
                    textDecoration.push("line-through");
                }
                fontDom.css("text-decoration", textDecoration.join(" "));
                fontDom.css("color", styleInfo.Foreground ? Forguncy.ConvertToCssColor(styleInfo.Foreground) : "");
            }
        };
        ElementCellTypeBase.generateID = function (prefix) {
            if (prefix === void 0) { prefix = "fgc-el"; }
            return "".concat(prefix, "-").concat(new Date().getTime().toString(36), "-").concat(Math.random().toString(36).slice(2));
        };
        ElementCellTypeBase.prototype.createContent = function () {
            ElementTheme.updateCssAndAppend();
            this.uId = ElementCellTypeBase.generateID();
            var container = $("<div id ='" + this.uId + "'></div>")
                .css("width", "100%")
                .css("height", "100%");
            this._cellStyle = this.CellElement.StyleInfo;
            this.vueContainer = container;
            return container;
        };
        ElementCellTypeBase.prototype.addCustomClass = function (className) {
            this.getContainer().addClass(className);
        };
        ElementCellTypeBase.prototype.setValueToElement = function (jelement, value) {
            var _a;
            return (_a = this.vue) === null || _a === void 0 ? void 0 : _a.setValue(value);
        };
        ElementCellTypeBase.prototype.getValueFromElement = function () {
            var _a;
            return (_a = this.vue) === null || _a === void 0 ? void 0 : _a.getValue();
        };
        ElementCellTypeBase.prototype.disable = function () {
            var _a, _b;
            _super.prototype.disable.call(this);
            if (((_a = this.vue) === null || _a === void 0 ? void 0 : _a.disable) && !this.isEnabled) {
                return (_b = this.vue) === null || _b === void 0 ? void 0 : _b.disable();
            }
        };
        ElementCellTypeBase.prototype.enable = function () {
            var _a, _b;
            _super.prototype.enable.call(this);
            if (((_a = this.vue) === null || _a === void 0 ? void 0 : _a.enable) && this.isEnabled) {
                return (_b = this.vue) === null || _b === void 0 ? void 0 : _b.enable();
            }
        };
        ElementCellTypeBase.prototype.setReadOnly = function (value) {
            var _a, _b;
            _super.prototype.setReadOnly.call(this, value);
            if ((_a = this.vue) === null || _a === void 0 ? void 0 : _a.setReadOnly) {
                return (_b = this.vue) === null || _b === void 0 ? void 0 : _b.setReadOnly(value);
            }
        };
        ElementCellTypeBase.prototype.onPageLoaded = function () {
            this.setFontToDom();
            this.setReadOnly(this.isReadOnly());
            if (this.isEnabled) {
                this.enable();
            }
            else {
                this.disable();
            }
        };
        ElementCellTypeBase.prototype.calcNumber = function (value) {
            if (value === 0) {
                return value;
            }
            if (value) {
                if (typeof (value) === "string") {
                    value = this.evaluateFormula(value);
                }
                return Number(value);
            }
        };
        ElementCellTypeBase.prototype.destroy = function () {
            _super.prototype.destroy.call(this);
        };
        ElementCellTypeBase.prototype.getIconComponent = function (icon, callback) {
            this.getIcon(icon, function (result) {
                if (result.isSvg) {
                    callback(Vue.h(ElementCellTypes.iconComponent, { icon: result.icon }));
                }
                else {
                    callback(Vue.h(ElementCellTypes.imageComponent, { src: result.icon }));
                }
            });
        };
        ElementCellTypeBase.prototype.getIcon = function (icon, callback) {
            if (icon) {
                if (typeof (icon) === "string") {
                    var src_1 = icon;
                    if (ElementCellTypeBase.isAttachment(src_1)) {
                        src_1 = Forguncy.Helper.SpecialPath.getUploadImageFolderPathInServer() + src_1;
                    }
                    callback({
                        icon: src_1,
                        isSvg: false
                    });
                }
            }
            if (!(icon === null || icon === void 0 ? void 0 : icon.Name)) {
                return;
            }
            var src;
            if (icon.BuiltIn) {
                src = Forguncy.Helper.SpecialPath.getBuiltInImageFolderPath() + icon.Name;
            }
            else {
                src = Forguncy.Helper.SpecialPath.getImageEditorUploadImageFolderPath() + encodeURIComponent(icon.Name);
            }
            if (Forguncy.ImageDataHelper.IsSvg(src)) {
                $.get(src, function (data) {
                    var svg = $(data.documentElement);
                    Forguncy.ImageHelper.preHandleSvg(svg, icon.Color);
                    callback({
                        "icon": svg[0].outerHTML,
                        isSvg: true
                    });
                });
            }
            else {
                callback({
                    icon: src,
                    isSvg: false
                });
            }
        };
        ElementCellTypeBase.isAttachment = function (src) {
            if (typeof src !== "string") {
                return false;
            }
            src = src.toLowerCase();
            if (src.indexOf("http") === 0) {
                return false;
            }
            if (src.length < 37 || src[36] !== "_") {
                return false;
            }
            // FORGUNCY-5372 [VideoPlayer]External video set as the FilePreviewer cell, the video cannot play in runtime
            //if (src[src.length - 1] !== "|") {
            //    return false;
            //}
            // ---------------------
            return true;
        };
        return ElementCellTypeBase;
    }(Forguncy.Plugin.CellTypeBase));
    ElementCellTypes.ElementCellTypeBase = ElementCellTypeBase;
    var InputCellTypeBaseParam = /** @class */ (function () {
        function InputCellTypeBaseParam() {
        }
        return InputCellTypeBaseParam;
    }());
    ElementCellTypes.InputCellTypeBaseParam = InputCellTypeBaseParam;
    var InputCellTypeBase = /** @class */ (function (_super) {
        __extends(InputCellTypeBase, _super);
        function InputCellTypeBase() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        InputCellTypeBase.prototype.getDefaultValue = function () {
            var defaultValue = this.CellElement.CellType.DefaultValue;
            if ((defaultValue + "")[0] !== "=") {
                return undefined;
            }
            return {
                Value: defaultValue
            };
        };
        return InputCellTypeBase;
    }(ElementCellTypeBase));
    ElementCellTypes.InputCellTypeBase = InputCellTypeBase;
    var SupportDataSourceCellType = /** @class */ (function () {
        function SupportDataSourceCellType() {
        }
        SupportDataSourceCellType.refreshData = function (cellType, bindingDataSourceModel, callBack) {
            this.refreshDataWithOption(cellType, bindingDataSourceModel, callBack, null);
        };
        SupportDataSourceCellType.refreshDataWithOption = function (cellType, bindingDataSourceModel, callBack, options, watchOnDependenceChange) {
            var _this = this;
            if (watchOnDependenceChange === void 0) { watchOnDependenceChange = true; }
            cellType.getBindingDataSourceValue(bindingDataSourceModel, options, function (dataSource) {
                callBack(dataSource);
            });
            if (watchOnDependenceChange) {
                cellType.onDependenceCellValueChanged(function () {
                    _this.refreshDataWithOption(cellType, bindingDataSourceModel, callBack, options, false);
                });
            }
        };
        return SupportDataSourceCellType;
    }());
    ElementCellTypes.SupportDataSourceCellType = SupportDataSourceCellType;
})(ElementCellTypes || (ElementCellTypes = {}));
