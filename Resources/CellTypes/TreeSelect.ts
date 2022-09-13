/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface ITreeNode {
        value: any;
        label: any;
        children: ITreeNode[];
    }

    interface TreeSettings {
        indent:number;
        highlightCurrent:number;
        defaultExpandAll:number;
        expandOnClickNode:number;
        autoExpandParent:number;
        accordion:number;
        showCheckBox:number;
    }

    interface ITreeSelectCellTypeParam {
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

    export class TreeSelectCellType extends InputCellTypeBase<ITreeSelectCellTypeParam> {
        public setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }

        public onLoad() {
            this.addCustomClass("el-select-custom");
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const cellType = this.cellType;

            let options = [];

            if (!cellType.useBinding && cellType.options) {
                options = cellType.options;
            }

            const self = this;

            const {CssClassName} = this.CellElement;
            const popperClass = CssClassName ? `${CssClassName}-popper` : "";

            const option = {
                template: `
                    <el-tree-select
                        v-model="value"
                        :data="options"
                        :placeholder="placeholder"
                        :disabled = "disabled"
                        :clearable= "clearable"
                        :collapse-tags = "collapseTags"
                        collapse-tags-tooltip
                        :filterable = "filterable"
                        :multiple = "multiple"
                        :multiple-limit = "multipleLimit"
                        :check-strictly = "checkStrictly"
                        :loading="loading"
                        popper-class="${popperClass}"
                        :indent="indent"
                        :highlightCurrent="highlightCurrent"
                        :defaultExpandAll="defaultExpandAll"
                        :expandOnClickNode="expandOnClickNode"
                        :autoExpandParent="autoExpandParent"
                        :accordion="accordion"
                        :show-checkbox="showCheckbox"
                        default-first-option
                        ref="elTreeSelect"
                        @change="handleChange"
                    />`,
                data() {
                    return {
                        options,
                        value: null,
                        disabled: cellType.IsDisabled,
                        placeholder: cellType.placeholder,
                        clearable: cellType.clearable,
                        collapseTags: cellType.collapseTags,
                        filterable: cellType.filterable,
                        multiple: cellType.multiple,
                        indent: cellType.TreeSettings.indent,
                        highlightCurrent: cellType.TreeSettings.highlightCurrent,
                        defaultExpandAll: cellType.TreeSettings.defaultExpandAll,
                        expandOnClickNode: cellType.TreeSettings.expandOnClickNode,
                        autoExpandParent: cellType.TreeSettings.autoExpandParent,
                        accordion: cellType.TreeSettings.accordion,
                        showCheckbox: cellType.TreeSettings.showCheckBox,
                        multipleLimit: cellType.multipleLimit,
                        checkStrictly: cellType.checkStrictly,
                        loading: false,
                    }
                },
                methods: {
                    handleChange() {
                        self.commitValue();
                        self.validate();
                    },
                    getValue() {
                        if (cellType.multiple && Array.isArray(this.value)) {
                            return this.value.join(",");
                        }
                        return this.value;
                    },
                    setValue(value) {
                        if (self.isEmpty(value)) {
                            this.value = null;
                            return;
                        }

                        if (cellType.multiple) {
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
                            this.value = values;
                        } else {
                            const flatOptions = TreeHelper.flat(this.options);

                            // 这里认为字符串数字与数字等价，双等号不能去掉
                            // eslint-disable-next-line
                            const option = flatOptions.find(o => o.value == value);
                            this.value = option?.value ?? null;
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
                                    (<any>i).label = self.format((<any>i).label);
                                }
                            });
                            this.options = options;
                        } else {
                            this.options = [];
                        }
                    }
                },
            }

            this.createVueApp(option);

            if (cellType.useBinding) {
                self.ReloadBindingItems();
            }

            super.onPageLoaded(info);
        }

        public ReloadBindingItems() {
            const cellType = this.cellType;
            if (cellType.useBinding) {
                SupportDataSourceCellType.refreshData(this, cellType.bindingOptions,
                    data => this.setDataSource(TreeHelper.build(data)));
            }
        }

        public preReload() {
            const cellType = <ITreeSelectCellTypeParam>this.CellElement.CellType;

            this.clearBindingDataSourceValueCache(cellType.bindingOptions, <Forguncy.Plugin.queryDataOption>{
                distinct: true
            });
        }

        public reload() {
            if (this.cellType.useBinding) {
                this.ReloadBindingItems();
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
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TreeSelectCellType, ElementUI", ElementCellTypes.TreeSelectCellType);