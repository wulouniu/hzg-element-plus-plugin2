/// <reference path = "Base.ts" />
namespace ElementCellTypes {

    interface IInputNumberCellTypeParam extends IInputCellTypeBaseParam {
        min?: any;
        max?: any;
        step: any;
        stepStrictly: boolean;
        precision: number;
        IsDisabled: boolean;
        controlsPosition: boolean;
        placeholder: string;
        controls: boolean;
        IsSelectAllOnFocus: boolean;
    }

    export class InputNumberCellType extends InputCellTypeBase<IInputNumberCellTypeParam> {

        public inputValue;

        public setValueToElement(jelement: JQuery, value: any) {

            if (value === null) {
                return this.vue?.setValue(undefined);
            }

            return super.setValueToElement(jelement, value);
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;
            const cellType = this.cellType;

            this.addCustomClass("el-input-number-custom");
            if (cellType.controlsPosition) {
                this.addCustomClass("el-input-number-custom-right");
            }

            const option = {
                template: `
<el-input-number v-model="input"
 :min="min" :max="max" :step="step" :step-strictly="stepStrictly" :precision="precision" :disabled="disabled"
:controls-position="controlsPosition" :placeholder="placeholder" :controls="controls"
@blur="blurHandler"
@focus="focusHandler"
@change="changedHandler"
ref="elInput"
>
</el-input-number>
`,
                data() {
                    return {
                        input: undefined,
                        min: undefined,
                        max: undefined,
                        step: undefined,
                        stepStrictly: cellType.stepStrictly,
                        precision: cellType.precision,
                        disabled: cellType.IsDisabled,
                        controlsPosition: cellType.controlsPosition === true ? "right" : "",
                        placeholder: undefined,
                        controls: cellType.controls ? true : false,
                    };
                },
                methods: {
                    getValue() {
                        return this.input;
                    },
                    setValue(value) {
                        if (value !== null && value !== undefined && value !== "") {
                            this.input = Number(value);
                        }
                        else {
                            this.input = undefined;
                        }
                        if (self.isEmpty(self.inputValue)) {
                            self.inputValue = this.input;
                        }
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    blurHandler() {
                        self.validate();
                        if (this.input === null) {
                            self.commitValue();
                        }
                    },
                    focusHandler() {
                        if (self.cellType.IsSelectAllOnFocus) {
                            $("input", self.vueContainer).select();
                        }
                    },
                    changedHandler() {
                        if (!this.stepStrictly) {
                            self.commitValue();
                            return;
                        }

                        // 这只能用双等，不要用三等
                        if (window.BigNumber(this.input).mod(window.BigNumber(this.step)) == 0) {
                            self.commitValue();
                        }
                    }
                },
                mounted() {
                    const inputJqel = $("input", self.vueContainer);
                    self.fontDom = inputJqel;

                    inputJqel.on("input", () => {
                        self.inputValue = inputJqel.val();
                    });

                    inputJqel.on("blur", () => {
                        if (self.inputValue === "") {
                            this.input = undefined;
                        }
                    });

                    Forguncy.FocusMoveHelper.AllowMoveFocusByEnterKey(inputJqel, false);
                },
            };

            this.createVueApp(option);

            this.evaluateFormulaWithChangeCallback(cellType.min, value => {
                this.vue.min = this.toNumber(value);
            });
            this.evaluateFormulaWithChangeCallback(cellType.max, value => {
                this.vue.max = this.toNumber(value);
            });
            this.evaluateFormulaWithChangeCallback(cellType.step, value => {
                this.vue.step = this.toNumber(value);
            });
            this.evaluateFormulaWithChangeCallback(cellType.placeholder, value => {
                this.vue.placeholder = value?.toString();
            });
            super.onPageLoaded(info);
        }
        public SetMinValue(value) {
            this.vue.min = this.toNumber(value);
        }
        public SetMaxValue(value) {
            this.vue.max = this.toNumber(value);
        }
        public SetStep(value) {
            this.vue.step = this.toNumber(value);
        }
        public Focus() {
            this.vue.$refs.elInput.focus();
        }

        public setFocus() {
            this.Focus();
        }

        public hasFocus() {
            const dom = $(this.vue.$refs.elInput.input);
            return dom.length && document.activeElement === dom[0];
        }
    }

}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.InputNumberCellType, ElementUI", ElementCellTypes.InputNumberCellType);