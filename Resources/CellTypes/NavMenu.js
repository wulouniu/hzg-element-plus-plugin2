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
    var Page = Forguncy.Page;
    var scrollTopData = {};
    var NavMenuCellType = /** @class */ (function (_super) {
        __extends(NavMenuCellType, _super);
        function NavMenuCellType() {
            var _this = _super !== null && _super.apply(this, arguments) || this;
            _this._pageName = _this.IsInMasterPage ? Page.getMasterPageName() : Page.getPageName();
            _this._scrollBarDataKey = "".concat(_this._pageName, "_").concat(_this.ID);
            return _this;
        }
        NavMenuCellType.prototype.setDataSource = function (dataSource) {
            return this._vue.setOptions(dataSource);
        };
        NavMenuCellType.prototype.onPageLoaded = function () {
            var _this = this;
            var self = this;
            var cellType = this.CellElement.CellType;
            var CssClassName = this.CellElement.CssClassName;
            var options = [];
            var defaultOpeneds = [];
            if (!cellType.useBinding && cellType.options) {
                options = cellType.options;
                NavMenuCellType.recalcNotice(options, this);
                if (cellType.mode === "vertical") {
                    defaultOpeneds = this.getDefaultOpeneds(cellType.options);
                }
            }
            this.addCustomClass(cellType.mode + "-menu");
            var menuitem = {
                name: "menu-item",
                template: "<el-menu-item :index=\"index.toString()\" :key=\"item.value\">\n                                <i :class=\"item.icon\"></i>\n                                <el-badge :value=\"item.notice\" class=\"item\">\n                                    <span>{{item.label}}</span>\n                                </el-badge>\n                            </el-menu-item>",
                props: {
                    index: String,
                    item: Object,
                },
            };
            var intervalTimer = null;
            var timeoutTimer = null;
            var clearTimers = function () {
                clearInterval(intervalTimer);
                clearInterval(timeoutTimer);
            };
            var scrollbarComponent = cellType.mode === "horizontal" ? "div" : "el-scrollbar";
            var popperClassTemplateString = CssClassName ? "popper-class=\"".concat(CssClassName, "-popper\"") : "";
            var compent2 = {
                el: "#" + this.uId,
                components: {
                    submenu: {
                        name: "submenu",
                        template: "\n                                 <el-submenu :index=\"index.toString()\" :key=\"item.value\" ref=\"submenu\" ".concat(popperClassTemplateString, ">\n                                        <template slot=\"title\">\n                                            <i :class=\"item.icon\"></i>\n                                            <span>{{item.label}}</span>\n                                            <el-badge :value=\"item.notice\" class=\"menu-badge-item\" />\n                                        </template>\n                                        <template v-for=\"(subItem,subIndex) in item.children\">\n                                            <template v-if=\"subItem && subItem.children && subItem.children.length\">\n                                                <submenu :index=\"index+'-'+subIndex\" :item=\"subItem\" />\n                                            </template>\n                                            <template v-else>\n                                                <menu-item :index=\"index+'-'+subIndex\" :item=\"subItem\" />\n                                            </template>\n                                        </template>\n                                 </el-submenu>\n                        "),
                        props: {
                            index: String,
                            item: Object,
                        },
                        components: {
                            "menu-item": menuitem,
                        },
                        mounted: function () {
                            /**
                              It is preliminarily determined to be a bug in element ui.

                              Issues have been raised on github, the following is a temporary solution
                             */
                            this.$refs.submenu.$parent = this.$refs.submenu.$parent.$parent;
                        }
                    },
                    "menu-item": menuitem,
                },
                template: "\n                            <div style=\"height: 100%;overflow: hidden;\">\n                                 <".concat(scrollbarComponent, " wrapClass=\"scrollar_container\" class=\"menu-scrollar\">\n                                    <el-menu\n                                        class=\"el-menu-demo\"\n                                        :mode=\"mode\"\n                                        :background-color=\"backgroundColor\"\n                                        :text-color=\"textColor\"\n                                        :active-text-color=\"activeTextColor\"\n                                        :default-openeds=\"defaultOpeneds\"\n                                        :default-active=\"defaultActive\"\n                                        :unique-opened=\"uniqueOpened\"\n                                        :collapse=\"collapse\"\n                                        :collapse-transition=\"collapseTransition\"\n                                        :menu-trigger=\"menuTrigger\"\n                                        ref=\"menu\"\n                                        @select=\"handleSelect\"\n                                        @open=\"handleOpen\"\n                                    >\n                                        <template v-for=\"(item,index) in options\">\n                                            <template  v-if=\"item && item.children && item.children.length\">\n                                                <submenu :index=\"index.toString()\" :item=\"item\" />                                  \n                                            </template>\n                                            <template v-else>\n                                                <menu-item :index=\"index.toString()\" :item=\"item\" />\n                                            </template>\n                                        </template>\n                                    </el-menu>\n                                </").concat(scrollbarComponent, ">\n                            </div>"),
                data: function () {
                    return {
                        defaultActive: null,
                        selectedValue: null,
                        selectedKey: null,
                        options: options,
                        mode: cellType.mode,
                        collapse: cellType.collapse,
                        uniqueOpened: cellType.uniqueOpened,
                        menuTrigger: cellType.menuTrigger,
                        collapseTransition: !!cellType.collapseTransition,
                        backgroundColor: Forguncy.ConvertToCssColor(cellType.backgroundColor),
                        textColor: Forguncy.ConvertToCssColor(cellType.textColor),
                        activeTextColor: Forguncy.ConvertToCssColor(cellType.activeTextColor),
                        defaultOpeneds: defaultOpeneds
                    };
                },
                mounted: function () {
                    var _this = this;
                    var scrollTop = function () {
                        var scrollBarElement = _this.getScrollBarElement();
                        if (scrollBarElement) {
                            scrollBarElement.scrollTop(scrollTopData[self._scrollBarDataKey]);
                            clearTimers();
                        }
                    };
                    timeoutTimer = setTimeout(clearTimers, 2000);
                    intervalTimer = setInterval(scrollTop, 50);
                },
                methods: {
                    getScrollBarElement: function () {
                        return $(".el-scrollbar__wrap", $(this.$el));
                    },
                    setScrollTopValue: function () {
                        var _a;
                        scrollTopData[self._scrollBarDataKey] = (_a = this.getScrollBarElement()) === null || _a === void 0 ? void 0 : _a.scrollTop();
                    },
                    handleSelect: function (key) {
                        this.setScrollTopValue();
                        this.handleSelectInternal(key);
                    },
                    handleSelectInternal: function (key, preventCommandExecution) {
                        if (preventCommandExecution === void 0) { preventCommandExecution = false; }
                        this.selectedKey = key;
                        var options = this.options;
                        var nodes = NavMenuCellType.getNodePath(key, options);
                        var node = nodes[nodes.length - 1];
                        this.selectedValue = node === null || node === void 0 ? void 0 : node.value;
                        self.commitValue();
                        if (preventCommandExecution) {
                            return;
                        }
                        var commands = cellType.SelectCommand;
                        var initValue = {};
                        initValue[commands.ParamProperties["value"]] = node === null || node === void 0 ? void 0 : node.value;
                        initValue[commands.ParamProperties["label"]] = node === null || node === void 0 ? void 0 : node.label;
                        self.executeCustomCommandObject(commands, initValue, "select");
                    },
                    handleOpen: function (index) {
                        var _this = this;
                        defaultOpeneds = defaultOpeneds === null || defaultOpeneds === void 0 ? void 0 : defaultOpeneds.filter(function (key) {
                            if (key.substr(0, key.lastIndexOf("-")) === index) {
                                _this.$refs.menu.open(key);
                                return false;
                            }
                            return true;
                        });
                    },
                    getNodeKey: function (value, data, index) {
                        if (data === void 0) { data = this.options; }
                        if (index === void 0) { index = ""; }
                        for (var i = 0; i < (data === null || data === void 0 ? void 0 : data.length); i++) {
                            var item = data[i];
                            if (item === null || item === void 0 ? void 0 : item.children) {
                                var result = this.getNodeKey(value, item === null || item === void 0 ? void 0 : item.children, "".concat(index).concat(i, "-"));
                                if (result) {
                                    return result;
                                }
                                continue;
                            }
                            if (item.value === value) {
                                return index + i;
                            }
                        }
                    },
                    getValue: function () {
                        return this.selectedValue;
                    },
                    setValue: function (value) {
                        var key = this.getNodeKey(value);
                        if (key) {
                            this.handleSelectInternal(key, true);
                        }
                        this.defaultActive = key;
                    },
                    setOptions: function (options) {
                        this.options = options ? TreeHelper.build(options) : [];
                    },
                    refreshNotice: function () {
                        NavMenuCellType.recalcNotice(this.options, self);
                    }
                },
                beforeDestroy: function () {
                    clearTimers();
                }
            };
            this._vue = new Vue(compent2);
            if (cellType.useBinding) {
                ElementCellTypes.SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, function (dataSource) { return _this.setDataSource(dataSource); });
            }
            this.onDependenceCellValueChanged(function () {
                _this._vue.refreshNotice();
            });
            _super.prototype.onPageLoaded.call(this);
        };
        NavMenuCellType.prototype.ReloadBindingItems = function () {
            var _this = this;
            var cellType = this.CellElement.CellType;
            if (cellType.useBinding) {
                ElementCellTypes.SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, function (dataSource) { return _this.setDataSource(dataSource); });
            }
        };
        NavMenuCellType.recalcNotice = function (option, cellType) {
            var nodes = TreeHelper.flat(option);
            for (var _i = 0, nodes_1 = nodes; _i < nodes_1.length; _i++) {
                var node = nodes_1[_i];
                var menuNode = node;
                if (menuNode && menuNode.notification) {
                    var result = cellType.evaluateFormula(menuNode.notification);
                    if (result) {
                        menuNode.notice = result + "";
                    }
                    else {
                        menuNode.notice = "";
                    }
                }
            }
        };
        NavMenuCellType.prototype.getDefaultOpeneds = function (option, baseIndex, result) {
            if (baseIndex === void 0) { baseIndex = ""; }
            if (result === void 0) { result = []; }
            for (var i = 0; i < (option === null || option === void 0 ? void 0 : option.length); i++) {
                var item = option[i];
                if (item === null || item === void 0 ? void 0 : item.children) {
                    if (item.expend) {
                        result.push(baseIndex + i);
                    }
                    this.getDefaultOpeneds(item.children, "".concat(baseIndex).concat(i, "-"), result);
                }
            }
            return result;
        };
        NavMenuCellType.getNodePath = function (key, options) {
            if (!key) {
                return null;
            }
            var keys = key.split("-");
            var node = options[Number(keys[0])];
            var nodes = [node];
            for (var i = 1; i < keys.length; i++) {
                node = node.children[Number(keys[i])];
                nodes.push(node);
            }
            return nodes;
        };
        //RunTime Method
        NavMenuCellType.prototype.GetSelectPath = function (type) {
            var nullValue = {
                PathArray: null
            };
            var key = this._vue.selectedKey;
            if (!key) {
                var value = this.getValueFromDataModel();
                if (this._vue) {
                    key = this._vue.getNodeKey(value);
                }
                if (!key) {
                    return nullValue;
                }
            }
            var nodes = NavMenuCellType.getNodePath(key, this._vue.options);
            if (nodes) {
                if (type === "valuePath") {
                    return {
                        PathArray: nodes.map(function (i) { return i.value; })
                    };
                }
                else {
                    return {
                        PathArray: nodes.map(function (i) { return i.label; })
                    };
                }
            }
            return nullValue;
        };
        NavMenuCellType.prototype.reload = function () {
            this.ReloadBindingItems();
        };
        NavMenuCellType.prototype.SetCollapse = function (collapse) {
            this._vue.collapse = collapse;
        };
        return NavMenuCellType;
    }(ElementCellTypes.ElementCellTypeBase));
    ElementCellTypes.NavMenuCellType = NavMenuCellType;
    var CellHelper = /** @class */ (function () {
        function CellHelper() {
        }
        CellHelper.setValueToCell = function (context, cellLocationFormula, value) {
            if (!cellLocationFormula) {
                return;
            }
            var cellLocation = Forguncy.Helper.getCellLocation(cellLocationFormula, context);
            var cell = Forguncy.Page.getCellByLocation(cellLocation);
            if (cell) {
                cell.setValue(value);
            }
            else {
                Forguncy.CommandHelper.setVariableValue(cellLocationFormula, value);
            }
        };
        return CellHelper;
    }());
    ElementCellTypes.CellHelper = CellHelper;
})(ElementCellTypes || (ElementCellTypes = {}));
Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.NavMenuCellType, ElementUI", ElementCellTypes.NavMenuCellType);
