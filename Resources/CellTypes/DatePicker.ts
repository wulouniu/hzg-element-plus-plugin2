/// <reference path = "Base.ts" />

namespace ElementCellTypes {


    interface IDatePickerCellTypeParam extends IInputCellTypeBaseParam {
        ReadOnly: boolean;
        IsDisabled: boolean;
        editable: boolean;
        clearable: boolean;
        placeholder: string;
        type: string;
        format: string;
        prefixIcon: Icon;
        firstDayOfWeek: number;
        rangeSeparator: string;
        startPlaceholder: string;
        endPlaceholder: string;
        DefaultValue: string;
        DefautWeekFormat: string;
    }

    export class DatePickerCellType extends InputCellTypeBase<IDatePickerCellTypeParam> {
        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {

            const separaterStr = this.getCustomSlotByPath(SlotPath.datePickerRangeSeparater);
            const cellStr = this.getCustomSlotByPath(SlotPath.datePickerCell);

            const self = this;
            this.addCustomClass("el-date-picker-custom");
            const cellType = this.cellType;

            const rangeTemplate = `
:is-range="true"
:start-placeholder="startPlaceholder"
:end-placeholder="endPlaceholder"
`;

            const isRange = cellType.type.indexOf("range") !== -1;

            const { CssClassName } = this.CellElement;
            const popperClass = CssClassName ? `${CssClassName}-popper` : "";

            const template = `
<el-date-picker v-model="input"
:type="type"
:clearable="clearable"
:disabled="disabled"
:editable="editable"
:placeholder="placeholder"
:readonly="readOnly"
:format="format"
:prefix-icon="prefixIcon"
popper-class="${popperClass}"
:picker-options="pickerOptions"
${cellType.type.indexOf("range") !== -1 ? rangeTemplate : ""}
@change="handleChange"
@blur="handleBlur"
>
    <template #range-separator v-if="type.indexOf('range') !== -1">
        {{rangeSeparator}}
    </template>
    <template #default="cell">
        ${cellStr}
    </template>
</el-date-picker>
`;
            const option = {
                template: template,
                data() {
                    return {
                        input: null,
                        type: cellType.type,
                        clearable: this.boolConvertor(cellType.clearable),
                        disabled: cellType.IsDisabled,
                        editable: this.boolConvertor(cellType.editable),
                        format: this.getformat(),
                        placeholder: undefined,
                        prefixIcon: "",
                        readOnly: undefined,
                        rangeSeparator: separaterStr,
                        startPlaceholder: undefined,
                        endPlaceholder: undefined,
                        pickerOptions: this.getPickerOptions()
                    };
                },
                methods: {
                    handleChange() {
                        self.commitValue();
                        self.validate();
                    },
                    handleBlur() {
                        self.validate();
                    },
                    getValue() {
                        if (!this.input) {
                            return null;
                        }
                        if (isRange) {
                            return this.input.map((item) => Forguncy.ConvertDateToOADate(new Date(item.valueOf()))).join(",");
                        }
                        return Forguncy.ConvertDateToOADate(this.input);
                    },
                    setValue(value) {
                        const covertValueToInput = () => {
                            if (!value) {
                                return null;
                            }
                            if (typeof value === "number") {
                                return Forguncy.ConvertOADateToDate(value);
                            }
                            if (typeof value === "string") {
                                if (isRange) {
                                    const callbackfn = (item) => DateUtil.ConvertToDate(item);
                                    return value.split(",").map(callbackfn);
                                }

                                const numerValue = Number(value);
                                return isNaN(numerValue) ?
                                    new Date(value) :
                                    Forguncy.ConvertOADateToDate(numerValue);
                            }

                            return value;
                        };

                        this.input = this.getLegalValue(covertValueToInput());
                    },
                    getLegalValue(value) {
                        const { isInvalidDate } = this;

                        if (!value) {
                            return null;
                        }

                        if (!isRange) {
                            return isInvalidDate(value) ? null : value;
                        }

                        if (!(value instanceof Array) || value.length !== 2) {
                            return [];
                        }


                        if (isInvalidDate(value[0]) || isInvalidDate(value[1])) {
                            return [];
                        }

                        return value;
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    setReadOnly(value) {
                        this.readOnly = value;
                    },
                    boolConvertor(value) {
                        return value ? true : false;
                    },
                    getPickerOptions() {
                        return {
                            firstDayOfWeek: cellType.firstDayOfWeek + 0
                        };
                    },
                    getformat() {
                        let format;

                        if (!cellType?.format?.trim()?.length && cellType.type === "week") {
                            format = cellType.DefautWeekFormat;
                            
                            if (cellType.firstDayOfWeek === 1) {
                                format = format?.replace("yyyy", "GGGG");
                            }
                            else {// 如果不是周一做为周起始日，那么就用非ISO来计算
                                format = format?.replace("yyyy", "gggg");
                                format = format?.replace("WW", "ww");
                            }
                        } else {
                            format = cellType?.format;
                        }

                        return format?.replace("yyyy", "YYYY").replace("dd", "DD");
                    },
                    isInvalidDate(value: unknown) {
                        if (!(value instanceof Date)) {
                            return true;
                        }
                        return isNaN(value.getTime());
                    }
                },
                created() {
                    ElementUtils.Dayjs.toggleLocale({ weekStart: cellType.firstDayOfWeek });
                },
                mounted() {
                    self.fontDom = $('input', self.vueContainer)
                        .add(".el-date-editor", self.vueContainer);
                },

            };

            this.createVueApp(option);

            this.watchOnFormulaResultChanged(cellType.placeholder, value => {
                this.vue.placeholder = value?.toString();
            });
            this.watchOnFormulaResultChanged(cellType.startPlaceholder, value => {
                this.vue.startPlaceholder = value?.toString();
            });
            this.watchOnFormulaResultChanged(cellType.endPlaceholder, value => {
                this.vue.endPlaceholder = value?.toString();
            });
            if (!separaterStr) {
                this.watchOnFormulaResultChanged(cellType.rangeSeparator, value => {
                    this.vue.rangeSeparator = value?.toString();
                });
            }

            super.onPageLoaded(info);
            super.getIconComponent(cellType.prefixIcon, icon => this.vue.prefixIcon = icon);
        }

        public GetSelectedRange() {
            const { input: value } = this.vue;

            const [startDate, endDate]: Date[] = value || [];

            return {
                StartValue: startDate,
                EndValue: endDate,
            };
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.DatePickerCellType, ElementUI", ElementCellTypes.DatePickerCellType);
