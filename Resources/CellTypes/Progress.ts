/// <reference path = "Base.ts" />

namespace ElementCellTypes {

    enum ProgressType {
        line,
        circle,
        dashboard,
    }

    enum ProgressStatus {
        none,
        success,
        exception,
        warning,
    }

    interface IProgressCellTypeParam {
        color: string;
        percentage: number;
        textInside: boolean;
        showText: boolean;
        textFormula: string;
        type: ProgressType;
        status: ProgressStatus;
        strokeWidth: number;
    }

    export class ProgressCellType extends ElementCellTypeBase<IProgressCellTypeParam> {
        private _sizeObserver: ResizeObserver;

        // 自定义显示文本变更后需要还原的值
        private _originalTextFormulaValueToRestore: number;

        // 是否正在更改自定义显示文本
        private _textFormulaChanging: boolean = false;

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const cellType = this.cellType;
            const self = this;
            const containerId = `${this.uId}`;

            const alignItems = cellType.type === ProgressType.line ? "" : "align-items:center";
            const option = {
                template: `<div class="fgc-el-progress" style="${alignItems};">
                              <el-progress
                                  :percentage="percentage"
                                  :stroke-width="strokeWidth"
                                  :width="width"
                                  :type="type"
                                  :text-inside="textInside"
                                  :status="status"
                                  :color="color"
                                  :show-text="showText"
                                  :format="format"
                              />
                        </div>
                          `,
                data() {
                    return {
                        percentage: 0,
                        strokeWidth: cellType.strokeWidth,
                        width: 126,
                        showText: !!cellType.showText,
                        textInside: !!cellType.textInside && cellType.type === ProgressType.line,
                        type: ProgressType[cellType.type],
                        status: cellType.status === ProgressStatus.none ? null : ProgressStatus[cellType.status],
                        color: cellType.status === ProgressStatus.none ? Forguncy.ConvertToCssColor(cellType.color) : undefined,
                    };
                },
                mounted() {
                    self.fontDom = $(".el-progress__text,.el-progress-bar__innerText", self.getContainer()).find("span");
                    this.calculateHeight();
                    if ("ResizeObserver" in window) {
                        const container: HTMLElement = document.getElementById(containerId);
                        self._sizeObserver = new ResizeObserver(this.calculateHeight);
                        self._sizeObserver.observe(container);
                    }
                },
                beforeDestroy() {
                    self._sizeObserver?.disconnect();
                },
                methods: {
                    calculateHeight() {
                        const container: HTMLElement = document.getElementById(containerId);

                        if (!container) {
                            return;
                        }

                        const { offsetHeight: height, offsetWidth: width } = container;

                        if (this.type !== ProgressType[ProgressType.line]) {
                            this.width = Math.min(width, height);
                        }
                    },
                    getValue() {
                        // 如果正在处于自定义文本变更的时候，就返回变更后需要还原的值，否则从vue上取最新的值
                        return self._textFormulaChanging ? self._originalTextFormulaValueToRestore : this.percentage;
                    },
                    setValue(value) {
                        const numberValue = Number(value);
                        const result = isNaN(numberValue) ? value : numberValue;

                        if (self._textFormulaChanging) {
                            self._originalTextFormulaValueToRestore = this.percentage;
                        } else {
                            this.percentage = result;
                        }
                    },
                    format(percentage) {
                        if (cellType.textFormula) {
                            return self.evaluateFormula(cellType.textFormula);
                        }
                        return percentage + "%";
                    }
                }
            };
            this.createVueApp(option);

            this.watchOnFormulaResultChanged(cellType.textFormula, () => {
                this._originalTextFormulaValueToRestore = this.vue.percentage;
                this.vue.percentage = this.vue.percentage + 0.1;
                this._textFormulaChanging = true;

                this.vue.$nextTick(() => {
                    this.vue.percentage = self._originalTextFormulaValueToRestore;
                    this._textFormulaChanging = false;
                });
            }, false);

            super.onPageLoaded(info);
        }
        protected clickable(): boolean {
            return false;
        }

        public SetBackgroundColor(color: string) {
            this.vue.status = null;
            this.vue.color = Forguncy.ConvertToCssColor(color);
        }

        public SetStatus(status: ProgressStatus) {
            const newStatus = status === ProgressStatus.none ? null : ProgressStatus[status];

            if (newStatus) {
                this.vue.color = undefined;
            }

            this.vue.status = newStatus;
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.ProgressCellType, ElementUI", ElementCellTypes.ProgressCellType);
