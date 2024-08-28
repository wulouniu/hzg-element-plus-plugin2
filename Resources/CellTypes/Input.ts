/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface IInputCellTypeParam extends IInputCellTypeBaseParam {
        type: "text" | "password" | "textarea";
        maxlength?: object;
        showWordLimit: boolean;
        placeholder: string;
        clearable: boolean;
        IsDisabled: boolean;
        prefixIcon: Icon;
        suffixIcon: Icon;
        ReadOnly: boolean;
        resize: string;
        IsSelectAllOnFocus: boolean;
    }

    export class InputCellType extends InputCellTypeBase<IInputCellTypeParam> {
        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;

            this.addCustomClass("el-input-custom");
            const cellType = this.cellType;
            const option = {
                template: `
<el-input v-model="input"
:type="type" :maxlength="maxlength" :show-word-limit="showWordLimit" :readonly="readonly"
:placeholder="placeholder" :clearable="clearable" :showPassword="showPassword" :resize="resize"
ref="elInput"
:disabled="disabled" :suffixIcon="suffixIcon" :prefixIcon="prefixIcon"
@blur="handleBlur"
@focus="handleFocus"
@change="handleChange">
</el-input>
`,

                data() {
                    return {
                        input: null,
                        type: cellType.type === "password" ? "text" : cellType.type,
                        maxlength: undefined,
                        showWordLimit: cellType.showWordLimit,
                        placeholder: undefined,
                        clearable: cellType.clearable,
                        showPassword: cellType.type === "password",
                        disabled: cellType.IsDisabled,
                        prefixIcon: "",
                        suffixIcon: "",
                        readonly: undefined,
                        resize: cellType.resize,
                    };
                },
                methods: {
                    handleBlur() {
                        self.validate();
                    },
                    handleFocus() {
                        if (self.cellType.IsSelectAllOnFocus) {
                            self.Select();
                        }
                    },
                    handleChange() {
                        self.commitValue();
                    },
                    getValue() {
                        return this.input;
                    },
                    setValue(value) {
                        this.input = value;
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    setReadOnly(value) {
                        this.readonly = value;
                    },
                },
                mounted() {
                    const refs = this.$refs?.elInput?.$refs;
                    const input = refs?.input ?? refs?.textarea;

                    if (input) {
                        const inputJqel = $(input);

                        self.fontDom = inputJqel;
                        if (cellType.type !== "textarea") {
                            Forguncy.FocusMoveHelper.AllowMoveFocusByEnterKey(inputJqel, false);
                        } else {
                            const containerHeight = self.getContainer().height();
                            if (containerHeight) {
                                inputJqel.css("height", containerHeight + "px");
                            }
                        }
                    }
                }
            };

            this.createVueApp(option);

            this.watchOnFormulaResultChanged(cellType.maxlength, value => {
                this.vue.maxlength = this.getMaxLength(value);
            });
            this.watchOnFormulaResultChanged(cellType.placeholder, value => {
                this.vue.placeholder = value?.toString();
            });

            super.onPageLoaded(info);

            super.getIconComponent(cellType.prefixIcon, icon => this.vue.prefixIcon = icon);
            super.getIconComponent(cellType.suffixIcon, icon => this.vue.suffixIcon = icon);
        }

        onWindowResized() {
            if (!this.vue) {
                return;
            }
            const refs = this.vue.$refs?.elInput?.$refs;
            const input = refs?.input ?? refs?.textarea;

            if (input) {
                const inputJqel = $(input);

                if (this.vue.type === "textarea") {
                    const containerHeight = this.getContainer().height();
                    if (containerHeight) {
                        inputJqel.css("height", containerHeight + "px");
                    }
                }
            }
        }

        public getMaxLength(value: any) {
            value = Number(value);
            if (isNaN(value) || value < 1) {
                return null;
            }
            return value;
        }

        public setFocus() {
            this.Focus();
        }

        public hasFocus() {
            const dom = $(this.vue.$refs.elInput.input);
            return dom.length && document.activeElement === dom[0];
        }

        public Focus() {
            this.vue.$refs.elInput.focus();
        }
        public Select() {
            this.vue.$refs.elInput.select();
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.InputCellType, ElementUI", ElementCellTypes.InputCellType);
