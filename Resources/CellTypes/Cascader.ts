/// <reference path = "SelectBase.ts" />
namespace ElementCellTypes {
    enum ExpendTrigger {
        Click,
        Hover
    }
    interface ITreeNode extends INormalItem {
        children: ITreeNode[];
    }

    interface ICascaderCellTypeParam extends ISelectCellTypeBaseParam {
        useBinding: boolean;
        options: ITreeNode[];
        bindingOptions: any;
        placeholder: string;
        IsDisabled: boolean;
        clearable: boolean;
        showAllLevels: boolean;
        collapseTags: boolean;
        separator: string;
        filterable: boolean;
        expandTrigger: ExpendTrigger;
        multiple: boolean;
        emitPath: boolean;
        checkStrictly: boolean;
        tagType: "success" | "info" | "warning" | "danger";
    }

    export class CascaderCellType extends SelectCellTypeBase<ICascaderCellTypeParam> {

        private _cachedValueAndText: INormalItem[];
        private _textSeparator: string;
        private _value: any;
        private _hasSetOptions: boolean;

        constructor(...params: any[]) {
            super(...params);

            if (this.cellType.multiple) {
                this.cellType.emitPath = false;
            }
        }

        public setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }

        private _options: ITreeNode[];
        private get staticOptions(): ITreeNode[] {
            if (!this._options) {
                if (!this.cellType.useBinding && this.cellType.options) {
                    this._options = this.cellType.options;
                    this.configTreeNodes(this._options);
                } else {
                    this._options = [];
                }
            }
            
            return this._options;
        }

        private configTreeNodes(nodes: ITreeNode[]): void {
            for (let node of nodes) {
                node.label = this.getApplicationResource(node.label);
                if (node.children) {
                    this.configTreeNodes(node.children);
                }
            }
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            this._hasSetOptions = !this.cellType.useBinding;
            const nodeStr = this.getCustomSlotByPath(SlotPath.cascaderNode);
            const self = this;
            const cellType = this.cellType;
            this.addCustomClass("el-cascader-custom");

            const valueIsArrayStructure = cellType.emitPath || cellType.multiple;

            const { CssClassName } = this.CellElement;
            let popperClass = CssClassName ? `${CssClassName}-popper` : "";
            if (self.isInListView) {
                popperClass += " " + this.uId;
            }

            const option = {
                template: `
<el-cascader
v-model="value"
:options="options"
:props="props"
:placeholder="placeholder"
:disabled = "disabled"
:clearable= "clearable"
:show-all-levels = "showAllLevels"
:collapse-tags = "collapseTags"
:separator = "separator"
:filterable = "filterable"
:tag-type="tagType"
popper-class="${popperClass}"
ref="elInput"
@change="handleChange"
@blur="handleBlur"
@visible-change="handleDropdownOpen"
>
    ${nodeStr ? "<template #default='{ node, data }'>" + nodeStr + "</template>" : ""}
</el-cascader>
`,
                data() {
                    return {
                        disabled: cellType.IsDisabled,
                        value: null,
                        props: {
                            expandTrigger: cellType.expandTrigger === ExpendTrigger.Click ? "click" : "hover",
                            multiple: cellType.multiple,
                            emitPath: !!cellType.emitPath,
                            checkStrictly: cellType.checkStrictly
                        },
                        options: self.staticOptions,
                        tagType: cellType.tagType,
                        placeholder: undefined,
                        clearable: cellType.clearable,
                        showAllLevels: !!cellType.showAllLevels,
                        collapseTags: cellType.collapseTags,
                        separator: undefined,
                        filterable: cellType.filterable
                    };
                },
                methods: {
                    handleChange() {
                        if (!self.isInListView) {
                            self.commitValue();
                            self.validate();
                        }
                    },
                    handleBlur() {
                        if (!self.isInListView) {
                            self.validate();
                        }
                    },
                    handleDropdownOpen(visible: boolean) {
                        if (visible) {
                            self.onDropDownOpen();
                        } else {
                            self.onDropDownClose();
                        }
                    },
                    getValue() {
                        const value = this.value;

                        if (value instanceof Array) {
                            return value.join(",");
                        }
                        return value;
                    },
                    setValue(value) {

                        if (!self._hasSetOptions && self.isInListView) {
                            self._value = value;
                            return;
                        }
                        delete self._value;

                        if (self.isEmpty(value)) {
                            this.value = null;
                            return;
                        }

                        if (valueIsArrayStructure) {
                            let values = [];

                            const stringValues: string[] = value.toString().split(",");

                            if (cellType.multiple) {
                                const flatOptions = TreeHelper.flat(this.options);
                                const options = flatOptions.filter(o => stringValues.includes(o.value?.toString()));
                                values = options.map(o => o.value);
                            } else {
                                stringValues.reduce((options: ITreeNodeBase[], cur) => {
                                    if (!Array.isArray(options) || !options.length) {
                                        return [];
                                    }
                                    // 此处比较需要忽略类型，使用双等号
                                    // eslint-disable-next-line
                                    const item = options.find(item => item.value == cur);
                                    if (!item) {
                                        return [];
                                    }
                                    values.push(item.value);
                                    return item.children;
                                }, this.options);
                            }

                            const set = new Set(values);

                            // fix FORGUNCY-22239 [FromCN] will scroll up when do select in Cascader dropdown
                            // 需要判断两个Set是否一致，只有不一致的时候才需要重新赋值，
                            // 否则的话，可能现有的值和要设置的值一样，但是数组项顺序不一样，这会导致UI重新渲染
                            if (!this.equalsSet(new Set(this.value), set)) {
                                this.value = Array.from(set);
                            }
                        } else {
                            const flatOptions = TreeHelper.flat(this.options);

                            // 这里认为字符串数字与数字等价，双等号不能去掉
                            // eslint-disable-next-line
                            const option = flatOptions.find(o => o.value == value);
                            this.value = option?.value ?? value ?? null;
                        }
                    },
                    equalsSet(a, b) {
                        if (a.size !== b.size) {
                            return false;
                        }
                        for (let i of a) {
                            if (!b.has(i)) {
                                return false;
                            }
                        }
                        return true;
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    setOptions(options) {
                        if (options) {
                            TreeHelper.flat(options).forEach(i => {
                                if ((<any>i)?.label) {
                                    (<any>i).label = self.format(self.getApplicationResource((<any>i).label));
                                }
                            });
                            this.options = options;
                        } else {
                            this.options = [];
                        }
                    }
                },
                mounted() {
                    self.fontDom = $("input", `#${self.uId}`);
                    self.setFontToDom();
                }
            };
            this.createVueApp(option);

            self.ReloadBindingItems();

            const setPlaceholder = value => {
                this.vue.placeholder = this.isEmpty(value) ? " " : value.toString();
            };
            const setSeparator = value => {
                this.vue.separator = this.isEmpty(value) ? " " : value.toString();
            };
            if (this.isInListView) {
                setPlaceholder(this.evaluateFormula(cellType.placeholder));
                setSeparator(this._textSeparator);
            } else {
                this.watchOnFormulaResultChanged(cellType.placeholder, setPlaceholder);
                this.watchOnFormulaResultChanged(cellType.separator, setSeparator);
            }

            super.onPageLoaded(info);
        }

        public ReloadBindingItems() {
            const cellType = this.cellType;
            if (this.vue && cellType.useBinding) {
                SupportDataSourceCellType.refreshData(this, cellType.bindingOptions,
                    data => {
                        this.setDataSource(TreeHelper.build(data));
                        this._hasSetOptions = true;
                        if (this._value !== undefined && this.vue && this.isInListView) {
                            this.vue.setValue(this._value);
                        }
                    });
            }
        }

        public preReload() {
            this.clearBindingDataSourceValueCache(this.cellType.bindingOptions, null);

            if (this.isInListView) {
                this.clearBindingDataSourceValueCache(this.cellType.bindingOptions, <Forguncy.Plugin.queryDataOption>{
                    distinct: true,
                    ignoreParamInListview: true
                });
            }

            this._listviewOptionsCache = null;

            super.preReload();
        }

        public reload() {
            this.cacheValueAndTextForListview();

            this.ReloadBindingItems();

            super.reload();
        }

        public onListViewLoaded() {
            this.cacheValueAndTextForListview();
            if (this.isInListView && !this.cellType.useBinding) {
                this._cachedValueAndText = (this.getSettedValueAndText() ?? []);
            }

            if (this.isInListView) {
                this.onFormulaResultChanged(this.cellType.separator, (value) => {
                    this._textSeparator = this.isEmpty(value) ? ' ' : (value + '');
                    if (this.vue) {
                        this.vue.separator = this._textSeparator;
                    }
                    this.parentListView.refresh();
                });
            }

            super.onListViewLoaded();
        }

        private cacheValueAndTextForListview() {
            if (this.isInListView && this.cellType.useBinding) {
                this.getBindingDataSourceValue(this.cellType.bindingOptions, <Forguncy.Plugin.queryDataOption>{
                    distinct: true,
                    ignoreParamInListview: true
                }, (data: any[]) => {
                    this._cachedValueAndText = (data ?? []);
                    this.updateListviewValueTextCache(data);
                    this.parentListView.refresh();
                }, true);
            }
        }

        protected getSettedValueAndText(): INormalItem[] {
            const options = this.staticOptions;
            TreeHelper.fillParentValue(<INode[]><any>options);
            return <INormalItem[]><any>TreeHelper.flat(options);
        }

        private _listviewOptionsCache: ITreeNode[];
        private get listviewOptionsCache(): ITreeNode[] {
            if (this.cellType.useBinding) {
                if (!this._listviewOptionsCache) {
                    this._listviewOptionsCache = TreeHelper.build(this._cachedValueAndText);
                }
                return this._listviewOptionsCache;
            } else {
                return this.staticOptions;
            }
        }

        public getTextByValue(value: any, context?: Forguncy.Plugin.ListViewContext, format?: string, formattedData?: { value: any }): string {
            if (this._valueIsText) {
                return value;
            }

            if (this.isEmpty(value)) {
                return '';
            }

            if (this.cellType.emitPath) {
                const nodes = this.getFullPathNodes(value);
                if (!nodes) {
                    return '';
                }
                if (this.cellType.showAllLevels) {
                    return nodes.map(n => n.label).join(this._textSeparator);
                } else {
                    return nodes[nodes.length - 1].label;
                }
            }

            return super.getTextByValue(value, context, format, formattedData);
        }

        protected getOneTextByValue(value: any, context: Forguncy.Plugin.ListViewContext, format: string, formattedData: any): string {
            if (this.cellType.showAllLevels) {
                return this.getFullPathNodes(value)
                    ?.map(n => n.label)
                    ?.join(this._textSeparator) ?? '';
            } else {
                return super.getOneTextByValue(value, context, format, formattedData);
            }
        }

        private getFullPathNodes(value: any, isText: boolean = false): INormalItem[] {
            const nodes: INormalItem[] = [];
            if ((!isText && this.cellType.emitPath) || (isText && this.cellType.showAllLevels)) {
                const values = (value + '').split(isText ? this._textSeparator : this._separator);
                let options = this.listviewOptionsCache;
                for (let i = 0; i < values.length; i++) {
                    if (!options) {
                        return null;
                    }
                    const item = isText ?
                        options.find(o => o.label == values[i]) :
                        options.find(o => o.value == values[i]);
                    if (!item) {
                        return null;
                    }
                    nodes.push(item);
                    options = item.children;
                }
            } else {
                let child = value;
                while (!this.isEmpty(child)) {
                    const item = isText ?
                        this._cachedValueAndText?.find(pair => pair.label == child) :
                        this._cachedValueAndText?.find(pair => pair.value == child);
                    if (!item) {
                        break;
                    }
                    nodes.unshift(item);
                    isText = false;
                    child = item.parentValue;
                }
            }
            return nodes;
        }

        protected getOneValueByText(text: any, context?: Forguncy.Plugin.ListViewContext): string {
            if (this.cellType.showAllLevels || this.cellType.emitPath) {
                const nodes = this.getFullPathNodes(text, true);
                if (!nodes) {
                    throw 'cant Parse';
                }
                if (this.cellType.emitPath) {
                    return nodes.map(n => n.value).join(this._separator);
                } else {
                    return nodes[nodes.length - 1].value;
                }
            }

            return super.getOneValueByText(text, context);
        }

        public getValidationErrorInListView(value: any, context?: Forguncy.Plugin.ListViewContext): string {
            if (this.cellType.emitPath &&
                !this.isEmpty(value) &&
                !(value instanceof Forguncy.Plugin.WrongParseResult)) {
                const nodes = this.getFullPathNodes(value);
                if (!nodes) {
                    return this.getPluginResource("Select_ValueNotInList");
                }
            }

            return super.getValidationErrorInListView(value, context);
        }

        public closeDropDown() {
            if (this._isDropDownOpened) {
                this.vue.$refs.elInput.togglePopperVisible(false);
            }
        }

        public openDropDown() {
            if (!this._isDropDownOpened) {
                this.vue.$refs.elInput.togglePopperVisible(true);
            }
        }

        public setFocus() {
            const dom = $(".el-input__inner", this.vueContainer);
            return dom.length && dom.focus();
        }

        protected shouldDisplayEmptyIfInvalid() {
            return true;
        }

        protected getTagForeColor() {
            switch (this.cellType.tagType) {
                case "success":
                    return "rgb(103, 194, 58)";
                case "warning":
                    return 'rgb(230, 162, 60)';
                case "danger":
                    return 'rgb(245, 108, 108)';
                default:
                    return super.getTagForeColor();
            }
        }

        public SetDataSourceByObjTree(dataSource: any[], valueProperty, labelProperty, childrenProperty) {
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }
            if (childrenProperty) {
                childrenProperty = childrenProperty.split('|');
            }
            if (valueProperty) {
                valueProperty = valueProperty.split('|');
            }
            labelProperty = labelProperty ? labelProperty.split('|') : valueProperty;

            const source = this.buildTree(dataSource, valueProperty, labelProperty, childrenProperty);
            this.setDataSource(source);
        }

        private buildTree(dataSource: any[], valueProperty: string[], labelProperty: string[], childrenProperty: string[]) {
            if (!dataSource) {
                return undefined;
            }
            return dataSource.map(i => <any>{
                value: this.getSubPropertyValue(i, valueProperty),
                label: this.getSubPropertyValue(i, labelProperty),
                children: this.buildTree(this.getSubPropertyValue(i, childrenProperty), valueProperty, labelProperty, childrenProperty),
            });
        }

        private getSubPropertyValue(obj, subProperties: string[]) {
            for (const prop of subProperties) {
                if (obj[prop] !== undefined) {
                    return obj[prop];
                }
            }
            return undefined;
        }

        public SetDataSourceByIdPidTable(dataSource: any[], valueProperty, labelProperty, parentValue) {
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }
            const treeObj = TreeHelper.build(dataSource.map(i => <IItem>{
                ...i,
                value: i[valueProperty],
                label: i[labelProperty],
                parentValue: i[parentValue],
            }));
            this.setDataSource(treeObj);
        }

        public GetCheckedNodes(leafOnly) {
            if (typeof (leafOnly) === "string") {
                leafOnly = !(leafOnly.toLowerCase() === "false" || leafOnly.toLowerCase() === "0");
            }
            else {
                leafOnly = !!leafOnly;
            }
            return {
                CheckedItems: this.vue.$refs.elInput.getCheckedNodes(leafOnly).map(i => <any>{
                    "value": i.value,
                    "label": i.label,
                })
            };
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.CascaderCellType, ElementUI", ElementCellTypes.CascaderCellType);
