/// <reference path = "SelectBase.ts" />
namespace ElementCellTypes {
    interface ITreeNode extends INormalItem {
        children: ITreeNode[];
    }

    interface TreeSettings {
        indent: number;
        highlightCurrent: number;
        defaultExpandAll: number;
        expandOnClickNode: number;
        accordion: number;
        showCheckBox: number;
    }

    interface ITreeSelectCellTypeParam extends ISelectCellTypeBaseParam {
        useBinding: boolean;
        options: ITreeNode[];
        bindingOptions: any;
        placeholder: string;
        IsDisabled: boolean;
        clearable: boolean;
        collapseTags: boolean;
        filterable: boolean;
        multiple: boolean;
        multipleLimit: number;
        checkStrictly: boolean;
        TreeSettings: TreeSettings
    }

    export class TreeSelectCellType extends SelectCellTypeBase<ITreeSelectCellTypeParam> {
        private _value: any;
        private _hasSetOptions: boolean;
        private _mutationObserver: MutationObserver;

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

        public setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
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
            const cellType = this.cellType;

            this.addCustomClass("el-select-custom");

            const self = this;

            const { CssClassName } = this.CellElement;
            let popperClass = CssClassName ? `${CssClassName}-popper` : `${this.ID}-popper`;
            if (self.isInListView) {
                popperClass += " " + this.uId;
            }

            this.fontSelector = [".el-select__wrapper"];

            const option = {
                template: `
                    <el-tree-select
                        v-model="value"
                        :data="options"
                        :placeholder="placeholder"
                        :no-match-text = "noMatchText"
                        :disabled = "disabled"
                        :clearable= "clearable"
                        :collapse-tags = "collapseTags"
                        :filterable = "filterable"
                        :multiple = "multiple"
                        :multiple-limit = "multipleLimit"
                        :check-strictly = "checkStrictly"
                        :indent="indent"
                        :highlightCurrent="highlightCurrent"
                        :defaultExpandAll="defaultExpandAll"
                        :default-expanded-keys="defaultExpandedKeys"
                        :expandOnClickNode="expandOnClickNode"
                        :accordion="accordion"
                        :show-checkbox="showCheckbox"
                        collapse-tags-tooltip
                        popper-class="${popperClass}"
                        default-first-option
                        ref="elTreeSelect"
                        @change="handleChange"
                        @blur="handleBlur"
                        @visible-change="handleDropdownOpen"
                    />`,
                data() {
                    // element's bug: multipleLimit cannot work properly while show checkbox.
                    // https://github.com/element-plus/element-plus/issues/11952
                    const multipleLimit = cellType.TreeSettings.showCheckBox ? 0 : cellType.multipleLimit;
                    return {
                        defaultExpandedKeys: [],
                        options: self.staticOptions,
                        value: null,
                        disabled: cellType.IsDisabled,
                        placeholder: undefined,
                        clearable: cellType.clearable,
                        collapseTags: cellType.collapseTags,
                        filterable: cellType.filterable,
                        multiple: cellType.multiple,
                        indent: cellType.TreeSettings.indent,
                        highlightCurrent: cellType.TreeSettings.highlightCurrent,
                        defaultExpandAll: cellType.TreeSettings.defaultExpandAll,
                        expandOnClickNode: !!cellType.TreeSettings.expandOnClickNode,
                        accordion: cellType.TreeSettings.accordion,
                        showCheckbox: cellType.TreeSettings.showCheckBox,
                        multipleLimit,
                        checkStrictly: cellType.checkStrictly,
                        noMatchText: self.getPluginResource("noMatch")
                    }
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
                        if (cellType.multiple && Array.isArray(this.value)) {
                            return this.value.join(",");
                        }
                        return this.value;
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

                        if (cellType.multiple) {
                            const stringValues: string[] = value.toString().split(",");

                            const flatOptions = TreeHelper.flat(this.options);
                            const orderedValues: any[] = [];
                            
                            // 按照stringValues的顺序来构建结果数组，保持原始顺序
                            stringValues.forEach(stringValue => {
                                const option = flatOptions.find(o => o.value?.toString() === stringValue);
                                if (option) {
                                    orderedValues.push(option.value);
                                }
                            });
                            
                            this.value = orderedValues;
                        } else {
                            const flatOptions = TreeHelper.flat(this.options);

                            // 这里认为字符串数字与数字等价，双等号不能去掉
                            // eslint-disable-next-line
                            const option = flatOptions.find(o => o.value == value);
                            this.value = option?.value ?? value ?? null;
                            this.defaultExpandedKeys = this.value ? [this.value] : [];
                        }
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
                }
            }

            this.createVueApp(option);

            if (cellType.useBinding) {
                self.ReloadBindingItems();
            }

            const setPlaceholder = value => {
                this.vue.placeholder = this.isEmpty(value) ? " " : value.toString();
            };
            if (this.isInListView) {
                setPlaceholder(this.evaluateFormula(cellType.placeholder));
            } else {
                this.watchOnFormulaResultChanged(cellType.placeholder, setPlaceholder);
            }

            super.onPageLoaded(info);

            if (this.isInListView) {
                this.setupMutationObserver();
            }
        }

        private setupMutationObserver(): void {
            if (this._mutationObserver) {
                this._mutationObserver.disconnect();
            }

            //fix bug FORGUNCY-29051 [ELTreeSelectorInListview] Collapsed items cannot be deleted
            //在表格里，popup都需要调一下setDropDownAttributeInListView方法加一个属性，不然点击时会让单元格退出编辑状态
            //没有找到拿到collapse Tag 的tooltip的相关方法，因此监听popup的父窗口，给每一个新加popup设置属性
            setTimeout(() => {
                const dropDownElement = this.getDropDownElement().get(0);
                if (dropDownElement?.parentElement) {
                    this._mutationObserver = new MutationObserver((mutations) => {
                        const addedElements: HTMLElement[] = [];
                        for (const mutation of mutations) {
                            if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                                for (let i = 0; i < mutation.addedNodes.length; i++) {
                                    const node = mutation.addedNodes[i];
                                    if (node.nodeType === Node.ELEMENT_NODE && 
                                        node instanceof Element &&
                                        node.classList.contains('el-popper')) {
                                        addedElements.push(node as HTMLElement);
                                    }
                                }
                            }
                        }
                        
                        if (addedElements.length > 0) {
                            this.setDropDownAttributeInListView(addedElements);
                        }
                    });
                    
                    this._mutationObserver.observe(dropDownElement.parentElement, {
                        childList: true,
                        subtree: false
                    });
                }
            }, 0);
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
            this.clearBindingDataSourceValueCache(this.cellType.bindingOptions, <Forguncy.Plugin.queryDataOption>{
                distinct: true
            });

            super.preReload();
        }

        public reload() {
            if (this.vue && this.cellType.useBinding) {
                this.ReloadBindingItems();
            }

            super.reload();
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

        protected getSettedValueAndText(): INormalItem[] {
            return <INormalItem[]><any>TreeHelper.flat(this.staticOptions);
        }

        public closeDropDown() {
            if (this._isDropDownOpened) {
                this.vue.$refs.elTreeSelect.blur();
            }
        }

        public openDropDown() {
            if (!this._isDropDownOpened) {
                $(".el-select__input", this.vueContainer).click(); // 模拟点击
            }
        }

        public setFocus() {
            this.vue.$refs.elTreeSelect.focus();
        }

        protected shouldDisplayEmptyIfInvalid() {
            return this.cellType.multiple;
        }

        public onDestroyInListView(context: Forguncy.Plugin.ListViewContext): void {
            if (this._mutationObserver) {
                this._mutationObserver.disconnect();
                this._mutationObserver = null;
            }
            super.onDestroyInListView(context);
        }

        public destroy(): void {
            if (this._mutationObserver) {
                this._mutationObserver.disconnect();
                this._mutationObserver = null;
            }
            super.destroy();
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TreeSelectCellType, ElementUI", ElementCellTypes.TreeSelectCellType);
