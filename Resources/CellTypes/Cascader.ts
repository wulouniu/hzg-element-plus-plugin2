/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    enum ExpendTrigger {
        Click,
        Hover
    }

    interface ICascaderCellTypeParam {
        useBinding: boolean;
        options: any;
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

    export class CascaderCellType extends InputCellTypeBase {
        public setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }

        public onPageLoaded() {
            const nodeStr = this.getCustomSlotByPath(SlotPath.cascaderNode);
            const self = this;
            const cellType = <ICascaderCellTypeParam>this.CellElement.CellType;
            let options = [];
            if (!cellType.useBinding && cellType.options) {
                options = cellType.options;
            }
            this.addCustomClass("el-cascader-custom");

            const emitPath = cellType.emitPath && !cellType.multiple;

            const valueIsArrayStructure = emitPath || cellType.multiple;

            const option = {
                el: "#" + this.uId,
                template: `
<el-cascader
v-model="cascaderValue"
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
ref="elInput"
@change="handleChange"
@visible-change="handleVisibleChange"
style="height:100%;width:100%"
>
    ${nodeStr ? "<template #default='{ node, data }'>" + nodeStr + "</template>" : ""}
</el-cascader>
`,
                data() {
                    return {
                        disabled: cellType.IsDisabled,
                        cascaderValue: null,
                        props: {
                            expandTrigger: cellType.expandTrigger === ExpendTrigger.Click ? "click" : "hover",
                            multiple: cellType.multiple,
                            emitPath: !!emitPath,
                            checkStrictly: cellType.checkStrictly
                        },
                        options: options,
                        tagType: cellType.tagType,
                        placeholder: cellType.placeholder,
                        clearable: cellType.clearable,
                        showAllLevels: cellType.showAllLevels ? true : false,
                        collapseTags: cellType.collapseTags,
                        separator: cellType.separator,
                        filterable: cellType.filterable
                    };
                },
                methods: {
                    handleChange() {
                        self.commitValue();
                    },
                    handleVisibleChange(val) {
                        self.dropDownShowing = val;
                        if (!val) {
                            $("input", self.vueContainer)[0].focus();
                        }
                    },
                    getValue() {
                        const value = this.cascaderValue;

                        if (value instanceof Array) {
                            return value.join(",");
                        }
                        return value;
                    },
                    setValue(value) {
                        if (self.isEmpty(value)) {
                            return;
                        }
                        const valueIsString = typeof (value) === "string";
                        const stringValue = valueIsString ? value : value.toString();

                        if (valueIsArrayStructure) {
                            this.cascaderValue = valueIsString ? value.split(",") : [stringValue];
                        } else {
                            this.cascaderValue = stringValue;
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
            this.vue = Vue.createApp(option);

            self.ReloadBindingItems();

            super.onPageLoaded();
        }

        public ReloadBindingItems() {
            const cellType = <ICascaderCellTypeParam>this.CellElement.CellType;
            if (cellType.useBinding) {
                SupportDataSourceCellType.refreshData(this, cellType.bindingOptions,
                    data => this.setDataSource(TreeHelper.build(data.map(item => ({ ...item, value: item.value?.toString() })))));
            }
        }
        public reload() {
            this.ReloadBindingItems();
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

        dropDownShowing: boolean;
        public shouldValidateWhenFocusout() {
            return !this.dropDownShowing;
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.CascaderCellType, ElementUI", ElementCellTypes.CascaderCellType);