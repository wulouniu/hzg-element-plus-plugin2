/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface INavMenuCellTypeParam {
        mode: string;
        useBinding: boolean;
        options: IMenuNode[];
        bindingOptions: any;
        backgroundColor: string;
        textColor: string;
        activeTextColor: string;
        SelectCommand: Forguncy.Plugin.ICustomCommandObject;
        ClickCommand: Forguncy.Plugin.ICustomCommandObject;
        collapse: boolean;
        uniqueOpened: boolean;
        collapseTransition: boolean;
        menuTrigger: "hover" | "click";
        DefaultExpansion: "expand" | "collapse";
        HideBorder: boolean;
    }

    interface ITreeNode extends ITreeNodeBase {
        index: string;
    }
    interface IMenuNode extends ITreeNode {
        icon: Icon;
        svgIcon: string;
        iconSrc: string;
        label: string;
        notification: string;
        notice: any;
        expend: string;
        children: IMenuNode[];
    }

    const { Page } = Forguncy;

    const scrollTopData: { [name: string]: number } = {};

    export class NavMenuCellType extends ElementCellTypeBase<INavMenuCellTypeParam> {

        private _badgeDic = {};

        private _pageName = this.IsInMasterPage ? Page.getMasterPageName() : Page.getPageName();

        private _scrollBarDataKey = `${this._pageName}_${this.ID}`;

        private _firstRender = true;

        public setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }

        public generateIndex(options, parentIndex = null) {
            return options.map((option, index) => {
                const key = parentIndex !== null ? `${parentIndex}-${index}` : index.toString();

                if (option?.children?.length) {
                    option.children = this.generateIndex(option.children, key);
                }
                return { ...option, index: key };
            });
        }

        private translateMenuTitle(nodes: IMenuNode[]) {

            for (let node of nodes) {

                node.label = this.getApplicationResource(node.label);
                if (node.children?.length) {
                    this.translateMenuTitle(node.children);
                }
            }
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {

            this.addCustomClass("el-menu-custom");
            const self = this;

            const cellType = this.cellType;
            const { CssClassName } = this.CellElement;

            let options = [];
            let flatOptions = [];

            const openeds: Set<string> = new Set();

            let defaultOpeneds = [];

            const isVertical = cellType.mode === "vertical";

            if (!cellType.useBinding && cellType.options) {

                this.translateMenuTitle(cellType.options);
                const permission = this.getUIPermission(Forguncy.Plugin.UIPermissionScope.Visible);
                options = this.filterOptionsByPermission(cellType.options, permission?.Children);
                options = this.generateIndex(options);
                flatOptions = TreeHelper.flat(options);

                if (isVertical) {
                    defaultOpeneds = this.getDefaultOpeneds(options);
                    defaultOpeneds.forEach((index) => openeds.add(index));
                }
            }

            this.addCustomClass(cellType.mode + "-menu");

            if (cellType.HideBorder) {
                this.addCustomClass("fgc-el-menu-hide-border")
            }

            let intervalTimer = null;

            let timeoutTimer = null;

            const clearTimers = () => {
                clearInterval(intervalTimer);
                clearInterval(timeoutTimer);
            };

            const subMenuPopperClass = CssClassName ? `${CssClassName}-popper` : "";

            const contentStr = this.getCustomSlotByPath(SlotPath.menuItemContent);

            const menuItemOption = {
                name: "menu-item",
                template: `
                    <el-menu-item :index="item.index" :key="item.value">
                        ${contentStr || self.getDefaultMenuItemSlot()}
                    </el-menu-item>
                `,
                props: {
                    item: Object,
                    collapse: Boolean
                },
            };

            const subMenuOption = {
                name: "sub-menu",
                template: `
                    <el-sub-menu :index="item.index" :key="item.value" popper-class="${subMenuPopperClass}" @click.stop="handleClick(item.index)">
                        <template #title>
                           <el-icon  v-if="item.svgIcon" v-html="item.svgIcon" />
                           <el-image v-if="item.iconSrc" class="el-icon" fit="contain" :src="item.iconSrc" />
                           <span class="fgc-el-menu-transparent">{{item.label}}</span>
                           <el-badge :value="item.notice" class="fgc-menu-badge-item" />
                        </template>
                    
                        <template v-for="subItem in item.children">
                            <template v-if="subItem.display != false">
                                <sub-menu  v-if="subItem && subItem.children && subItem.children.length" :item="subItem" @handleClick="handleClick" />
                                <menu-item v-else :item="subItem"/>
                            </template>
                        </template>
                    
                    </el-sub-menu>
                `,
                props: {
                    item: Object
                },
                components: {
                    "menu-item": menuItemOption,
                },
                methods: {
                    handleClick(index) {
                        this.$emit("handleClick", index);
                    }
                }
            };

            const option = {
                template: `
<el-scrollbar>
    <el-menu
        v-if="options.length"
        ref="menu"
        :mode="mode"
        :background-color="backgroundColor"
        :text-color="textColor"
        :active-text-color="activeTextColor"
        :default-openeds="defaultOpeneds"
        :default-active="defaultActive"
        :unique-opened="uniqueOpened"
        :collapse="collapse"
        :collapse-transition="collapseTransition"
        :menu-trigger="menuTrigger"
        :ellipsis="false"
        @select="handleSelect"
        @open="handleOpen"
        @close="handleClose"
    >
        <template v-for="item in options" >
            <template v-if="item.display != false">
                <sub-menu v-if="item && item.children && item.children.length" :item="item" @handleClick="handleClick" />
                <menu-item v-else :item="item" :collapse="collapse"/>
            </template>
        </template>
    </el-menu>
</el-scrollbar>
`,
                components: {
                    "sub-menu": subMenuOption,
                    "menu-item": menuItemOption,
                },
                data() {
                    return {
                        defaultActive: null,
                        selectedValue: null,
                        selectedKey: null,
                        options,
                        hideOptionValues: new Set(),
                        mode: cellType.mode,
                        collapse: isVertical && !!cellType.collapse,
                        uniqueOpened: cellType.uniqueOpened || cellType.mode === "horizontal",
                        menuTrigger: cellType.menuTrigger,
                        collapseTransition: !!cellType.collapseTransition,
                        backgroundColor: Forguncy.ConvertToCssColor(cellType.backgroundColor) ?? "transparent",
                        textColor: Forguncy.ConvertToCssColor(cellType.textColor),
                        activeTextColor: Forguncy.ConvertToCssColor(cellType.activeTextColor),
                        defaultOpeneds: defaultOpeneds,
                        openeds,
                        flatOptions
                    };
                },
                mounted() {
                    this.elMenuOnRendered();
                },
                watch: {
                    options: {
                        deep: true,
                        handler: function () {
                            this.flatOptions = TreeHelper.flat(this.options);
                        }
                    },
                    hideOptionValues: {
                        deep: true,
                        handler: function () {
                            this.updateShownOrHiddenItems(this.options);
                        }
                    }
                },
                methods: {
                    enableAnimation() {
                        document.documentElement.style.setProperty('--el-transition-duration', "0.3s");
                    },
                    disableAnimation() {
                        document.documentElement.style.setProperty('--el-transition-duration', "0s");
                    },
                    updateShownOrHiddenItems(options) {
                        for (let i = 0; i < this.options.length; i++) {
                            const option = options[i];

                            if (!option) {
                                continue;
                            }

                            if (this.hideOptionValues.has(option.value?.toString())) {
                                option.display = false;
                            } else {
                                option.display = true;
                                this.updateShownOrHiddenItems(option.children ?? []);
                            }
                        }
                        return options;
                    },
                    elMenuOnRendered() {
                        if (!this.$refs.menu) {
                            return;
                        }
                        const scrollTop = () => {
                            const scrollBarElement = this.getScrollBarElement();
                            if (scrollBarElement) {
                                scrollBarElement.scrollTop(scrollTopData[self._scrollBarDataKey]);
                                clearTimers();
                            }
                        };

                        if (!isVertical) {
                            $(".el-menu", self.vueContainer)[0].style.setProperty('--el-menu-item-height', (self.vueContainer.height() - 3) + "px");
                        }

                        clearTimers();

                        timeoutTimer = setTimeout(clearTimers, 2000);

                        intervalTimer = setInterval(scrollTop, 50);
                    },
                    getScrollBarElement() {
                        return $(".el-scrollbar__wrap", $(this.$el));
                    },
                    setScrollTopValue() {
                        scrollTopData[self._scrollBarDataKey] = this.getScrollBarElement()?.scrollTop();
                    },
                    handleSelect(key: string) {
                        this.setScrollTopValue();
                        this.handleSelectInternal(key);
                    },
                    getNodeAndParentNode(index) {
                        let node;
                        let pNode;
                        const pNodeIndex = index.substring(0, index.lastIndexOf("-"));
                        this.flatOptions.forEach((option: IMenuNode) => {
                            if (option.index === index) {
                                node = option;
                                return;
                            }
                            if (option.index === pNodeIndex) {
                                pNode = option;
                            }
                        });

                        return { node, pNode };
                    },
                    handleClick(index) {
                        const { node, pNode } = this.getNodeAndParentNode(index);
                        this.execClickCommand(node, pNode)
                    },
                    getClickCommandAndSelectCommandInitParams(command: Forguncy.Plugin.ICustomCommandObject, node, pNode) {
                        const { value, label, parentId } = command.ParamProperties;

                        const initParam = {
                            [value]: node?.value,
                            [label]: node?.label,
                            [parentId]: pNode?.value,
                        };

                        if (cellType.useBinding) {
                            for (const othersKey of cellType.bindingOptions.CustomColumns) {
                                initParam[othersKey] = node[othersKey];
                            }
                        }

                        return initParam;
                    },
                    execClickCommand(node, pNode) {
                        const command = cellType.ClickCommand;
                        if (command) {
                            self.executeCustomCommandObject(command, this.getClickCommandAndSelectCommandInitParams(command, node, pNode), "click");
                        }
                    },
                    handleSelectInternal(key: string, preventCommandExecution = false) {
                        this.selectedKey = key;
                        const { node, pNode } = this.getNodeAndParentNode(key);

                        this.selectedValue = node?.value;
                        self.commitValue();

                        if (preventCommandExecution) {
                            return;
                        }
                        const command = cellType.SelectCommand;

                        if (command) {
                            self.executeCustomCommandObject(command, this.getClickCommandAndSelectCommandInitParams(command, node, pNode), "select");
                        }

                        this.execClickCommand(node, pNode);
                    },
                    handleOpen(index) {
                        this.openeds.add(index);
                    },
                    handleClose(index) {
                        this.openeds.delete(index);
                    },
                    openMenuItem(index) {
                        this.handleOpen(index);
                        this.$refs.menu.open(index);
                    },
                    closeMenuItem(index) {
                        this.handleClose(index);
                        this.$refs.menu.close(index);

                    },
                    getNodeKey(value: string) {
                        return this.flatOptions?.find(option => option.value === value)?.index;
                    },
                    getValue() {
                        return this.selectedValue;
                    },
                    setValue(value) {
                        const key = this.getNodeKey(value);
                        if (key) {
                            this.handleSelectInternal(key, true);
                        }
                        this.defaultActive = key;
                    },
                    setOptions(options) {

                        const optionsTree = self.generateIndex(options ? TreeHelper.build(options) : []);
                        this.updateShownOrHiddenItems(optionsTree)

                        const isExpand = !cellType.uniqueOpened && cellType.DefaultExpansion === "expand" && isVertical;
                        self.translateMenuTitle(optionsTree);
                        const flatOptions = <ITreeNode[]>TreeHelper.flat(optionsTree);

                        const { _firstRender } = self;

                        if (_firstRender) {
                            self._firstRender = false;

                            if (isExpand) {
                                const defaultOpeneds = [];

                                flatOptions.forEach((option) => {
                                    if (option?.children?.length) {
                                        defaultOpeneds.push(option.index);
                                    }
                                });
                                this.defaultOpeneds = defaultOpeneds;
                                defaultOpeneds.forEach((index) => this.openeds.add(index));
                            }
                        }

                        if (isVertical) {
                            this.disableAnimation();
                        }

                        this.options = optionsTree;
                        this.flatOptions = flatOptions;


                        if (isVertical) {
                            this.$nextTick(() => {
                                this.elMenuOnRendered();

                                $(".el-sub-menu__icon-arrow,.el-sub-menu__title", self.vueContainer)
                                    .unbind("click", this.enableAnimation)
                                    .bind("click", this.enableAnimation);

                                // 不是首次渲染,并且是全部展开，比如 “重新加载绑定数据”，需要手动将每一项展开
                                if (!_firstRender && isExpand) {
                                    flatOptions.forEach((option) => option?.children?.length && this.$refs?.menu.open(option.index));
                                    setTimeout(this.enableAnimation, 1000)
                                } else {
                                    this.$nextTick(this.enableAnimation);
                                }
                            });
                        }
                        NavMenuCellType.recalcIcon(this.options, self);
                    },
                    setCollapse(collapse) {
                        this.enableAnimation();
                        if (collapse) {
                            if (cellType.collapseTransition) {
                                const openeds = this.options.filter(option => this.openeds.has(option.index));

                                const timeout = openeds.length ? 300 : 0;

                                openeds.forEach(({ index }) => this.closeMenuItem(index));

                                setTimeout(() => {
                                    $(".fgc-el-menu-transparent", self.vueContainer).css("opacity", "0");
                                    this.collapse = true;
                                }, timeout);

                            } else {
                                this.collapse = true;
                            }
                        } else {
                            this.collapse = false;
                        }
                    }
                },
                beforeDestroy() {
                    clearTimers();
                }
            };

            this.createVueApp(option);

            if (cellType.useBinding) {
                SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, dataSource => this.setDataSource(dataSource));
            }
            else {
                NavMenuCellType.recalcNotice(this.vue.options, this);
            }

            super.onPageLoaded(info);

            NavMenuCellType.recalcIcon(this.vue.options, this);

        }

        private filterOptionsByPermission(options: IMenuNode[], permissions: Forguncy.Plugin.SubUIPermission[]): IMenuNode[] {
            if (!permissions) {
                return options;
            }
            return options.filter((option, index) => {
                if (permissions[index]) {
                    const hasPermission = this.checkPermission(permissions[index]);
                    if (hasPermission) {
                        option.children = this.filterOptionsByPermission(option.children, permissions[index].Children);
                    }
                    return hasPermission;
                }
                return true;
            });
        }

        private checkPermission(permission: Forguncy.Plugin.SubUIPermission): boolean { 
            const permissionMode = this.getPermissionMode();
            switch (permissionMode) {
                case Forguncy.PermissionMode.Role:
                    return this.checkRoleAuthority(permission.AllowRoles);
                case Forguncy.PermissionMode.PermissionGroup:
                    return this.checkPermissionGroupsAuthority(permission.AllowPermissionGroups);
                default:
                    return false;
            }
        }

        private getDefaultMenuItemSlot() {
            return `
            <el-icon  v-if="item.svgIcon" v-html="item.svgIcon" />
            <el-image v-if="item.iconSrc" class="el-icon" fit="contain" :src="item.iconSrc" />
            <el-badge v-if="collapse" :value="item.notice" class="fgc-menu-badge-item" />
            <template #title>
                <span class="fgc-el-menu-transparent">{{item.label}}</span>
                <el-badge v-if="!collapse" :value="item.notice" class="fgc-menu-badge-item" />
            </template>`;
        }

        public SetDataSourceByObjTree(dataSource: any[], valueProperty, labelProperty, childrenProperty, iconProperty) {
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }

            const flatItems = [];

            const flat = (data, parentValue) => {
                data.forEach(item => {
                    const newItem = {
                        label: item[labelProperty ?? valueProperty],
                        value: item[valueProperty],
                        icon: item[iconProperty],
                        parentValue: parentValue,
                    };
                    flatItems.push(newItem);
                    if (item[childrenProperty]) {
                        flat(item[childrenProperty], newItem.value);
                    }
                });
            }

            flat(dataSource, null);
            this.setDataSource(flatItems);
        }

        public SetDataSourceByIdPidTable(dataSource: any[], valueProperty, labelProperty, parentValue, iconProperty) {
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }
            const items = dataSource.map(i => <IItem>{
                ...i,
                value: i[valueProperty],
                label: i[labelProperty ?? valueProperty],
                icon: i[iconProperty],
                parentValue: i[parentValue],
            });
            this.setDataSource(items);
        }

        public ReloadBindingItems() {
            const cellType = this.cellType;
            if (cellType.useBinding) {
                SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, dataSource => {
                    this.setDataSource(dataSource);
                    Object.keys(this._badgeDic).forEach(key => {
                        this.SetBadge(key, this._badgeDic[key]);
                    });
                });
            }
        }
        static recalcNotice(option: IMenuNode[], cellType: NavMenuCellType) {
            const nodes = TreeHelper.flat(option);
            for (const node of nodes) {
                const menuNode = <IMenuNode>node;
                if (menuNode && menuNode.notification) {
                    cellType.watchOnFormulaResultChanged(menuNode.notification, value => {
                        if (value) {
                            menuNode.notice = value + "";
                        }
                        else {
                            menuNode.notice = "";
                        }
                    });
                }
            }
        }
        static recalcIcon(option: IMenuNode[], cellType: NavMenuCellType) {
            const nodes = TreeHelper.flat(option);
            for (const node of nodes) {
                const menuNode = <IMenuNode>node;
                if (menuNode && menuNode.icon) {
                    cellType.getIcon(menuNode.icon, icon => {
                        if (icon.isSvg) {
                            menuNode.svgIcon = icon.icon;
                        }
                        else {
                            menuNode.iconSrc = icon.icon;
                        }
                    });
                }
            }
        }
        getDefaultOpeneds(option: IMenuNode[], baseIndex = "", result = []) {

            for (let i = 0; i < option?.length; i++) {

                const item = option[i];

                if (item?.children) {

                    if (item.expend) {
                        result.push(baseIndex + i);
                    }

                    this.getDefaultOpeneds(item.children, `${baseIndex}${i}-`, result);
                }
            }

            return result;
        }

        static getNodePath(key: string, options: IMenuNode[]) {
            if (!key) {
                return null;
            }
            const keys = key.split("-");

            let node = options.find(option => option.index === keys[0]);
            let index = keys[0];
            const nodes = [node];

            for (let i = 1; i < keys.length; i++) {
                index += "-" + keys[i];
                node = node.children.find(option => option.index === index);
                nodes.push(node);
            }
            return nodes;
        }

        //RunTime Method
        public GetSelectPath(type: string) {
            const nullValue = {
                PathArray: null
            };
            let key = this.vue.selectedKey;
            if (!key) {
                const value = this.getValueFromDataModel();
                if (this.vue) {
                    key = this.vue.getNodeKey(value);
                }
                if (!key) {
                    return nullValue;
                }
            }
            const nodes = NavMenuCellType.getNodePath(key, this.vue.options);
            if (nodes) {
                if (type === "valuePath") {
                    return {
                        PathArray: nodes.map(i => i.value)
                    };
                }
                else {
                    return {
                        PathArray: nodes.map(i => i.label)
                    };
                }
            }
            return nullValue;
        }
        public reload() {
            this.ReloadBindingItems();
        }
        // RunTimeMethod
        public SetCollapse(collapse) {
            this.vue.setCollapse(collapse);
        }
        // RunTimeMethod
        public HideItems(items) {
            if (!items) {
                return;
            }

            items.split(',').forEach(item => this.vue.hideOptionValues.add(item.toString()));
        }

        public ShowItems(items) {
            if (!items) {
                return;
            }

            items.split(',').forEach(item => this.vue.hideOptionValues.delete(item.toString()));
        }

        // RunTimeMethod
        public SetBadge(itemValue, badgeValue) {
            this._badgeDic[itemValue] = badgeValue;
            this.SetBadgeInternal(this.vue.options, itemValue, badgeValue);
        }

        SetBadgeInternal(options: IMenuNode[], itemValue, badgeValue) {
            if (!options) {
                return;
            }
            for (let i = options.length - 1; i >= 0; i--) {
                const option = options[i];

                // eslint-disable-next-line
                if (option.value == itemValue) {
                    option.notice = badgeValue?.toString();
                }

                this.SetBadgeInternal(option.children, itemValue, badgeValue);
            }
        }
    }
    export class CellHelper {
        static setValueToCell(context: Forguncy.FormulaCalcContext, cellLocationFormula: any, value: any): void {
            if (!cellLocationFormula) {
                return;
            }
            const cellLocation = Forguncy.Helper.getCellLocation(cellLocationFormula, context);
            const cell = Forguncy.Page.getCellByLocation(cellLocation);
            if (cell) {
                cell.setValue(value);
            }
            else {
                Forguncy.CommandHelper.setVariableValue(cellLocationFormula, value);
            }
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.NavMenuCellType, ElementUI", ElementCellTypes.NavMenuCellType);
