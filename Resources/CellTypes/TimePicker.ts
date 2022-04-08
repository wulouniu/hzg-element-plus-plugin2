/// <reference path = "Base.ts" />
namespace ElementCellTypes {

    interface ITimePickerCellTypeParam {
        placeholder: string;
        prefixIcon: Icon;
        ReadOnly: boolean;
        IsDisabled: boolean;
        editable: boolean;
        clearable: boolean;
        StartTime: number;
        EndTime: number;
        step: number;
        mode: string;
        isRange: boolean;
        rangeSeparator: string;
        startPlaceholder: string;
        endPlaceholder: string;
    }

    export class TimePickerCellType extends InputCellTypeBase {

        public onPageLoaded() {
            const self = this;
            const cellType = <ITimePickerCellTypeParam>this.CellElement.CellType;

            const rangeTemplate = `
:is-range="true"
:range-separator="rangeSeparator"
:start-placeholder="startPlaceholder"
:end-placeholder="endPlaceholder"
`;

            const pickerTemplate = `
<el-time-picker v-model="input"
:picker-options="pickerOptions"
:clearable="clearable"
:disabled="disabled"
:editable="editable"
:placeholder="placeholder"
:prefix-icon="prefixIcon"
:readonly="readOnly"
${cellType.isRange ? rangeTemplate : ""}
@change="handleChange">
</el-time-picker>`;

            const selectTemplate = `
<el-time-select v-model="input"
:picker-options="pickerOptions"
:clearable="clearable"
:disabled="disabled"
:editable="editable"
:step="step"
:placeholder="placeholder"
:prefix-icon="prefixIcon"
:readonly="readOnly"
@change="handleChange">
</el-time-select>`;

            const isSelect = cellType.mode === "select";

            const useTemplate = isSelect ? selectTemplate : pickerTemplate;

            this.addCustomClass(isSelect ? "el-time-select-custom" : "el-time-picker-custom");

            const option = {
                el: "#" + this.uId,
                template: useTemplate,
                data() {
                    return {
                        input: null,
                        clearable: this.boolConvertor(cellType.clearable),
                        disabled: cellType.IsDisabled,
                        editable: this.boolConvertor(cellType.editable),
                        readOnly: undefined,
                        placeholder: cellType.placeholder,
                        prefixIcon: "",
                        rangeSeparator: cellType.rangeSeparator,
                        startPlaceholder: cellType.startPlaceholder,
                        endPlaceholder: cellType.endPlaceholder,
                        step: this.getSelectTime(cellType.step),
                        pickerOptions: this.getPickerOptions(),
                    };
                },
                methods: {
                    handleChange() {
                        self.commitValue();
                    },
                    convertDateToOADate(value: Date) {
                        const date = Forguncy.ConvertOADateToDate(0);

                        date.setHours(value.getHours());
                        date.setMinutes(value.getMinutes());
                        date.setSeconds(value.getSeconds());

                        return Forguncy.ConvertDateToOADate(date);
                    },
                    getValue() {
                        if (!this.input) {
                            return null;
                        }
                        if (cellType.isRange) {
                            return this.input.map(this.convertDateToOADate).join(",");
                        }
                        const inputIsDate = this.input instanceof Date;

                        return this.convertDateToOADate(inputIsDate ? this.input : new Date(`1970/1/1 ${this.input}`));
                    },
                    setValue(value) {
                        const convertValueToInput = () => {
                            if (!value) {
                                return null;
                            }
                            if (cellType.mode === "select") {
                                return this.getSelectTime(value);
                            }
                            if (typeof value === "number") {
                                return Forguncy.ConvertOADateToDate(value);
                            }
                            if (typeof value === "string") {
                                const converTimeToDateOptions = { year: 1970, month: 0, day: 1 };

                                if (cellType.isRange) {
                                    return value.split(",").map((item) => DateUtil.ConverTimeToDate(item, converTimeToDateOptions));
                                }

                                return DateUtil.ConverTimeToDate(value, converTimeToDateOptions);
                            }
                            return value;
                        };

                        this.input = convertValueToInput();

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
                    getSelectableRange() {
                        const startTime = this.numberToTime(cellType.StartTime ? cellType.StartTime : 0);
                        const endTime = this.numberToTime(cellType.EndTime);
                        return startTime + "-" + endTime;
                    },
                    getSelectTime(value) {
                        return this.numberToTime(value ? value : 0).substr(0, 5);
                    },
                    numberToTime(value) {
                        return Forguncy.ConvertOADateToDate(value).toLocaleTimeString('en-GB');
                    },
                    boolConvertor(value) {
                        return value ? true : false;
                    },
                    getPickerOptions() {
                        return cellType.mode === "select" ? {
                            start: this.getSelectTime(cellType.StartTime),
                            end: this.getSelectTime(cellType.EndTime)
                        } :
                            {
                                selectableRange: this.getSelectableRange(),
                                format: 'HH:mm:ss'
                            };
                    }
                },
                mounted() {
                    self.fontDom = $("input", `#${self.uId}`);
                    self.setFontToDom();
                }
            };

            this.vue = Vue.createApp(option);

            super.onPageLoaded();

            super.getIconComponent(cellType.prefixIcon, icon => this.vue.prefixIcon = icon);
        }

        public GetSelectedRange() {
            const { input: value } = this.vue;

            const [startDaTe, endDate]: Date[] = value instanceof Array ? value : [];


            return {
                StartValue: Forguncy.ConvertDateToOADate(startDaTe) - Math.floor(Forguncy.ConvertDateToOADate(startDaTe)),
                EndValue: Forguncy.ConvertDateToOADate(endDate) - Math.floor(Forguncy.ConvertDateToOADate(endDate)),
            };
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TimePickerCellType, ElementUI", ElementCellTypes.TimePickerCellType);