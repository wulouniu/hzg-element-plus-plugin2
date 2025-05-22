/// <reference path = "SelectBase.ts" />
namespace ElementCellTypes {

    interface IfilterInServerOptions {
        defaultMaxOptionsCount: number;
        maxFilterResultCount: number;
        matchMethod: "contains" | "startWith";
        loadingText: string;
    }

    interface ISelectCellTypeParam extends ISelectCellTypeBaseParam {
        placeholder: string;
        IsDisabled: boolean;
        clearable: boolean;
        collapseTags: boolean;
        filterable: boolean;
        reserveKeyword: boolean;
        noMatchText: string;
        noDataText: string;
        filterInServer: boolean;
        filterInServerOptions: IfilterInServerOptions;
        AllowAddEmptyItem: boolean;
        EmptyItemLabel: string;
    }

    export class SelectCellType extends SelectCellTypeBase<ISelectCellTypeParam> {

        private _labelWithValueDict: Map<string, any> = new Map<string, any>();

        private _options: INormalItem[];
        private get staticOptions(): INormalItem[] {
            if (!this._options) {
                if (!this.cellType.useBinding && this.cellType.options) {
                    this._options = this.cellType.options.map(o => this.convertOption(o));
                } else {
                    this._options = [];
                }
            }

            return this._options;
        }

        constructor(...params: any[]) {
            super(...params);

            this.cellType.allowCreate = this.cellType.filterable && this.cellType.allowCreate;
        }

        public setDataSource(dataSource: any[], userAction: boolean) {
            if (userAction) {
                this.vue.value = null;
                this.commitValue();
            }
            const cloneDataSource = [...dataSource];
            if (this.cellType.AllowAddEmptyItem) {

                const label = this.getApplicationResource(this.cellType.EmptyItemLabel) ?? "";

                if (!label) {
                    this.vue.placeholder = this.isEmpty(this.cellType.placeholder) ? " " : this.cellType.placeholder;
                }

                /**
                 * Element Plus 不接受一个null,会报 warning
                 */
                cloneDataSource.unshift({ value: "", label });
            }
            return this.vue.setOptions(cloneDataSource);
        }

        public defaultQueryDataOption: Forguncy.Plugin.queryDataOption = {
            top: this.cellType.filterInServerOptions.defaultMaxOptionsCount,
            queryConditions: [],
            distinct: true
        };

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {

            const optionStr = this.getCustomSlotByPath(SlotPath.selectOption);
            const prefixStr = this.getCustomSlotByPath(SlotPath.selectPrefix);

            const self = this;

            const styleInfo = this._cellStyle ?? {};
            this.fontSelector = [".el-select__wrapper", ".el-select__placeholder"];
            const fontSize = styleInfo.FontSize && styleInfo.FontSize > 0 ? styleInfo.FontSize : "";

            const cellType = this.cellType;
            this.addCustomClass("el-select-custom");
            const options = this.staticOptions;
            let emptyValues = undefined;
            self._labelWithValueDict.clear();
            if (options.length > 0) {
                options.forEach(o => {
                    self._labelWithValueDict.set(o.value ?? "", o.label);
                });
                if (options.some(op => this.isEmpty(op.value))) {
                    emptyValues = [null, undefined];
                }
            }
            let remoteFilterBinding = '';
            if (cellType.useBinding && cellType.filterInServer) {
                remoteFilterBinding = ':remote-method="remoteMethod"';
            }
            const { CssClassName } = this.CellElement;
            let popperClass = CssClassName ? `${CssClassName}-popper` : "";
            if (self.isInListView) {
                popperClass += " " + this.uId;
            }
            const option = {
                template: `
<el-select
    v-model="value"
    :empty-values="emptyValues"
    :placeholder="placeholder"
    :disabled = "disabled"
    :clearable= "clearable"
    :collapse-tags = "collapseTags"
    :filterable = "filterable"
    :multiple = "multiple"
    :allow-create = "allowCreate"
    :reserve-keyword = "reserveKeyword"
    :multiple-limit = "multipleLimit"
    :no-match-text = "noMatchText"
    :no-data-text = "noDataText"
    :remote="filterInServer"
    popper-class="${popperClass}"
    ${remoteFilterBinding}
    :loading-text="loadingText"
    :loading="loading"
    
    default-first-option
    ref="elInput"
    @change="handleChange"
    @blur="handleBlur"
    @visible-change="handleDropdownOpen"
     style="height:100%;width:100%">
        <el-option
              style="font-size:${fontSize}px;"
              v-for="option in options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
        >
            ${optionStr}
        </el-option>
        ${prefixStr ? "<template #prefix>" + prefixStr + "</template>" : ""}
    </el-select>
`,
                data() {
                    return {
                        disabled: cellType.IsDisabled,
                        value: "",
                        options: options,
                        emptyValues: emptyValues,
                        placeholder: undefined,
                        clearable: cellType.clearable,
                        collapseTags: cellType.collapseTags,
                        filterable: cellType.filterable,
                        multiple: cellType.multiple,
                        allowCreate: cellType.allowCreate,
                        reserveKeyword: !!cellType.reserveKeyword,
                        multipleLimit: cellType.multipleLimit,
                        noMatchText: undefined,
                        noDataText: undefined,
                        loading: false,
                        filterInServer: cellType.filterInServer,
                        loadingText: undefined,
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
                            // Fix FORGUNCY-20241 Selector's dropdown pops up quickly and then closes when data validation failed
                            const hasErrorTooltip = $(".tooltip", self.getContainer().parent()).length;
                            if (!hasErrorTooltip) {
                                if (this.filterable) {
                                    this.filterable = false;
                                    self.validate();
                                    this.$nextTick(() => (this.filterable = true));
                                } else {
                                    self.validate();
                                }
                            }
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
                        if (cellType.multiple && this.value instanceof Array) {
                            return this.value.join(",");
                        }
                        return this.value;
                    },
                    setValue(value) {
                        this.setValueInternal(value, true);
                    },
                    setValueInternal(value, loadNotMathItems = false) {
                        if (!self.isEmpty(value)) {
                            let arrayValue;
                            if (cellType.multiple) {
                                if (value instanceof Array) {
                                    arrayValue = value;
                                }
                                else {
                                    arrayValue = (value + "").split(",");
                                }
                            }
                            else {
                                arrayValue = [value];
                            }

                            const notMatchItems = this.updateValueByItems(arrayValue);

                            if (cellType.multiple) {
                                this.value = arrayValue;
                            }
                            else {
                                this.value = arrayValue[0];
                            }
                            if (loadNotMathItems) {
                                this.queryNotMatchItemsFromServer(notMatchItems);
                            }
                        }
                        else {
                            this.value = "";
                        }
                    },
                    queryNotMatchItemsFromServer(notMatchItems: Array<any>) {
                        if (!notMatchItems || notMatchItems.length === 0) {
                            return;
                        }
                        if (cellType.filterInServer) {
                            const queryDataOption = <Forguncy.Plugin.queryDataOption>{
                                queryConditions: [],
                                relationType: Forguncy.Plugin.relationType.Or
                            };
                            for (const notMatchItem of notMatchItems) {
                                queryDataOption.queryConditions.push({
                                    columnName: "value",
                                    compareType: Forguncy.Plugin.compareType.EqualsTo,
                                    compareValue: notMatchItem
                                });
                            }
                            self.getBindingDataSourceValue(cellType.bindingOptions, queryDataOption, newOptions => {
                                if (newOptions && newOptions.length > 0) {
                                    for (const newOption of newOptions) {
                                        const originalOptions = [...this.options]
                                        // 在这里需要将newOption push到options里面去是为了正常显示label
                                        this.options.push(newOption);
                                        // 等label渲染成功后，在还原options
                                        this.$nextTick(_ => {
                                            this.options = originalOptions;
                                        });
                                    }
                                }
                                this.setValueInternal(this.value);
                            });
                        }
                    },
                    updateValueByItems(arrayValue) {
                        const notMatchItems = [];
                        if (this.options) {
                            for (let i = 0; i < arrayValue.length; i++) {
                                const value = arrayValue[i];
                                if (!value && value !== 0) {
                                    continue;
                                }
                                let match = false;

                                const setValue = (value) => {
                                    arrayValue[i] = value;
                                    match = true;
                                }

                                for (const option of this.options) {
                                    if (option.value === value) {
                                        setValue(option.value);
                                        break;
                                    }
                                }

                                if (!match) {
                                    for (const option of this.options) {
                                        if (option.value?.toString() === value?.toString()) {
                                            setValue(option.value);
                                            break;
                                        }
                                    }
                                }

                                if (!match) {
                                    for (const option of this.options) {
                                        if (option.value == value) {
                                            setValue(option.value);
                                            break;
                                        }
                                    }
                                }

                                if (!match) {
                                    notMatchItems.push(value);
                                }
                            }
                        }
                        return notMatchItems;
                    },
                    remoteMethod(query: any) {
                        let queryDataOption = self.defaultQueryDataOption;
                        if (query) {
                            queryDataOption = <Forguncy.Plugin.queryDataOption>{
                                queryConditions: [{
                                    columnName: "label",
                                    compareType: cellType.filterInServerOptions.matchMethod === "startWith" ?
                                        Forguncy.Plugin.compareType.BeginsWith : Forguncy.Plugin.compareType.Contains,
                                    compareValue: query + ""
                                }],
                                distinct: true,
                                top: cellType.filterInServerOptions.maxFilterResultCount
                            };
                        }
                        this.loading = true;
                        SupportDataSourceCellType.refreshDataWithOption(self, cellType.bindingOptions, dataSource => {
                            self.setDataSource(dataSource, false);
                            this.loading = false;
                        }, queryDataOption, false);
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    setOptions(options) {
                        if (options) {
                            this.options = options.map(o => {
                                const newOption = self.convertOption(o);
                                self._labelWithValueDict.set(o.value ?? "", newOption.label);
                                return newOption;
                            });
                        } else {
                            this.options = [];
                        }

                        if (this.options.some(op => self.isEmpty(op.value))) {
                            this.emptyValues = [null, undefined];
                        }
                        else {
                            this.emptyValues = undefined;
                        }
                    }
                },
                mounted() {
                    const input = $("input", $(this.$el));
                    if (input.length > 0) {
                        self.fontDom = input;
                        self.setFontToDom();
                    }
                }
            };

            this.createVueApp(option);

            if (cellType.useBinding) {
                if (cellType.filterable && cellType.filterInServer) {
                    SupportDataSourceCellType.refreshDataWithOption(this, cellType.bindingOptions, (dataSource, userAction) => {
                        this.setDataSource(dataSource, userAction);
                        this.vue.setValue(this.vue.getValue());
                    }, this.defaultQueryDataOption);
                } else {
                    self.ReloadBindingItems();
                }
            }

            const setPlaceholder = value => {
                this.vue.placeholder = this.isEmpty(value) ? " " : value.toString();
            };
            const setNoDataText = value => {
                this.vue.noDataText = this.isEmpty(value) ? " " : value.toString();
            };
            const setNoMatchText = value => {
                this.vue.noMatchText = this.isEmpty(value) ? " " : value.toString();
            };
            const setLoadingText = value => {
                this.vue.loadingText = this.isEmpty(value) ? " " : value.toString();
            };
            if (this.isInListView) {
                setPlaceholder(this.evaluateFormula(cellType.placeholder));
                setNoDataText(this.evaluateFormula(cellType.noDataText));
                setNoMatchText(this.evaluateFormula(cellType.noMatchText));
                setLoadingText(this.evaluateFormula(cellType.filterInServerOptions.loadingText));
            } else {
                this.watchOnFormulaResultChanged(cellType.placeholder, setPlaceholder);
                this.watchOnFormulaResultChanged(cellType.noDataText, setNoDataText);
                this.watchOnFormulaResultChanged(cellType.noMatchText, setNoMatchText);
                this.watchOnFormulaResultChanged(cellType.filterInServerOptions.loadingText, setLoadingText);
            }

            super.onPageLoaded(info);
        }

        private convertOption(item: INormalItem) {
            return <INormalItem>{
                ...item,
                value: item.value ?? "",
                label: this.format(this.getApplicationResource(item.label))
            };
        }
        private getSelectedText() {
            const { value } = this.vue;
            if (Array.isArray(value)) {
                return value.map(v => this._labelWithValueDict.has(v) ? this._labelWithValueDict.get(v) : v).join(",");
            } else {
                return this._labelWithValueDict.has(value) ? this._labelWithValueDict.get(value) : value;
            }
        }

        public ReloadBindingItems() {
            const cellType = <ISelectCellTypeParam>this.CellElement.CellType;
            SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, (dataSource, userAction) => {
                this.setDataSource(dataSource, userAction);
                this.vue.setValue(this.vue.getValue());
            }, <Forguncy.Plugin.queryDataOption>{
                distinct: true
            });
        }

        public preReload() {
            this.clearBindingDataSourceValueCache(this.cellType.bindingOptions, <Forguncy.Plugin.queryDataOption>{
                distinct: true
            });

            super.preReload();
        }

        public reload() {
            if (this.vue) {
                if (this.cellType.filterable && this.cellType.filterInServer) {
                    SupportDataSourceCellType.refreshDataWithOption(this, this.cellType.bindingOptions, (dataSource, userAction) => this.setDataSource(dataSource, userAction), this.defaultQueryDataOption, false, false);
                    return;
                }
                if (this.cellType.useBinding) {
                    this.ReloadBindingItems();
                }
            }

            super.reload();
        }

        protected getSettedValueAndText(): INormalItem[] {
            return this.staticOptions;
        }

        public getTextByValue(value: any, context?: Forguncy.Plugin.ListViewContext, format?: string, formattedData?: { value: any }): string {
            if (this._valueIsText) {
                return value;
            }

            if (this.isEmpty(value) && this.cellType.AllowAddEmptyItem) {
                return this.cellType.EmptyItemLabel ?? '';
            }

            return super.getTextByValue(value, context, format, formattedData);
        }

        public getValueByText(text: any, context?: Forguncy.Plugin.ListViewContext): any {
            if (this.isEmpty(text) ||
                (this.cellType.AllowAddEmptyItem && text === this.cellType.EmptyItemLabel)) {
                return null;
            }

            return super.getValueByText(text, context);
        }

        protected showDropDownIcon(context: Forguncy.Plugin.ListViewContext) {
            return super.showDropDownIcon(context) && !(this.cellType.filterable && this.cellType.filterInServer);
        }

        public closeDropDown() {
            if (this._isDropDownOpened) {
                this.vue.$refs.elInput.toggleMenu();
            }
        }

        public openDropDown() {
            if (!this._isDropDownOpened) {
                this.vue.$refs.elInput.toggleMenu();
            }
        }

        //RunTimeMethod
        public SetDataSourceByStringArray(dataSource: string[]) {
            if (!dataSource) {
                dataSource = [];
            }
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }
            const objSource = dataSource.map(i => <any>{
                "value": i,
                "label": i,
            });
            this.setDataSource(objSource, false);
        }

        //RunTimeMethod
        public SetDataSourceByObjArray(dataSource: any[], valueProperty: string, labelProperty: string) {
            if (!dataSource) {
                dataSource = [];
            }
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }
            if (!labelProperty) {
                labelProperty = valueProperty;
            }
            const objSource = dataSource.map(i => ({
                ...i,
                "value": i[valueProperty],
                "label": i[labelProperty],
            }));
            this.setDataSource(objSource, false);
        }

        //RunTimeMethod
        public Focus() {
            this.vue.$refs.elInput.focus();
        }

        public setFocus() {
            this.Focus();
        }

        public hasFocus() {
            const dom = $(".el-input__inner", this.vueContainer);
            return dom.length && document.activeElement === dom[0];
        }

        //RunTimeMethod
        public GetSelectedText() {
            return {
                SelectedText: this.getSelectedText()
            };
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.SelectCellType, ElementUI", ElementCellTypes.SelectCellType);
