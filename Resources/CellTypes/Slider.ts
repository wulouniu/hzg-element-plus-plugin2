/// <reference path = "Base.ts" />
namespace ElementCellTypes {

    interface ISliderCellTypeParam {
        min: any;
        max: any;
        step: any;
        layout: "horizontal" | "vertical";
        formatTooltipStr: string;
        IsDisabled: boolean;
        showInput: boolean;
        showInputControls: boolean;
        showStops: boolean;
        showTooltip: boolean;
        range: boolean;
        Marks: { Value: any, Label: any }[];
    }

    export class SliderCellType extends InputCellTypeBase {

        public onPageLoaded() {
            const cellType = <ISliderCellTypeParam>this.CellElement.CellType;

            const self = this;

            const isVertical = cellType.layout === "vertical";

            const marks = cellType.Marks.reduce((obj, item) => (obj[item.Value] = item.Label, obj), {});

            if (isVertical) {
                this.getContainer().css("box-sizing", "content-box");
            }

            if (0 in marks) {
                if (isVertical) {
                    this.getContainer().css("padding-top", "20px");
                } else {
                    this.vueContainer.css("padding-left", "20px")
                }
            }
            
            if (100 in marks) {
                if (isVertical) {
                    this.getContainer().css("padding-bottom", "20px");
                }
            }

            const option = {
                el: "#" + this.uId,
                template: `<div id="${this.uId}-el-slider" :class="['fgc-slider', 'hasMarks',{ 'is-vertical': vertical }]">
                               <el-slider
                                   v-model="value" :min="min" :max="max" :disabled="disabled" :showTooltip="showTooltip"
                                   :step="step" :show-input="showInput" :show-input-controls="showInputControls"
                                   :show-stops="showStops" :range="range" :vertical="vertical" :height="height"
                                   :formatTooltip="formatTooltip" :marks="marks"
                                   @change="handleChange"
                               />
                            </div> 
                          `,
                data() {
                    return {
                        value: null,
                        height: null,
                        min: self.calcNumber(cellType.min),
                        max: self.calcNumber(cellType.max),
                        disabled: undefined,
                        step: self.calcNumber(cellType.step),
                        showTooltip: !!cellType.showTooltip,
                        showInput: cellType.showInput,
                        showInputControls: !!cellType.showInputControls,
                        showStops: cellType.showStops,
                        range: cellType.range,
                        vertical: isVertical,
                        marks
                    };
                },
                mounted() {
                    if (this.vertical) {

                        const element = document.getElementById(`${self.uId}-el-slider`);

                        const height = (element.offsetHeight - 24) - (this.showInput ? 58 : 0);

                        this.height = `${height}px`;
                    }
                },
                methods: {
                    getValue() {
                        return this.value;
                    },
                    setValue(value) {
                        if (value === null || value === "" || value === undefined) {
                            this.value = undefined;
                        }
                        else if (typeof value === "number") {
                            this.value = value;
                        } else if (typeof value === "string") {
                            this.value = value.indexOf(',') !== -1 ?
                                value.split(",").map(i => Number(i)) :
                                Number(value);
                        }
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    handleChange() {
                        self.commitValue();
                    },
                    formatTooltip(value) {
                        if (cellType.formatTooltipStr) {
                            self.setContextVariableValue("Value", value);
                            try {
                                return self.evaluateFormula(cellType.formatTooltipStr);
                            }
                            finally {
                                self.clearContextVariableValue("Value");
                            }
                        }
                        return value;
                    }
                }
            };
            this.onDependenceCellValueChanged(() => {
                if (this.isFormula(cellType.min)) {
                    this.vue.min = this.calcNumber(cellType.min);
                }
                if (this.isFormula(cellType.max)) {
                    this.vue.max = this.calcNumber(cellType.max);
                }
                if (this.isFormula(cellType.step)) {
                    this.vue.step = this.calcNumber(cellType.step);
                }
            });
            this.vue = Vue.createApp(option);
            super.onPageLoaded();
        }

        public SetMinValue(value) {
            this.vue.min = Number(value);
        }
        public SetMaxValue(value) {
            this.vue.max = Number(value);
        }

        public GetSelectedRange() {
            const value = this.vue.value;
            if (value instanceof Array) {
                return {
                    StartValue: value[0],
                    EndValue: value[1]
                };
            }
            return {};
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.SliderCellType, ElementUI", ElementCellTypes.SliderCellType);