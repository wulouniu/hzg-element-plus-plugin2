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
        onWindowResized() {
            this.vue?.calculateHeight();
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const cellType = this.cellType;
            const self = this;
            const containerId = `${this.uId}`;

            if (cellType.status !== ProgressStatus.none) {
                cellType.color = undefined;
            }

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
                    this.calculateHeight();
                    this.onStatusChange(this.status);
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
                        return this.percentage;
                    },
                    setValue(value) {
                        const numberValue = Number(value);
                        this.percentage = isNaN(numberValue) ? value : numberValue;
                    },
                    format(percentage) {
                        if (cellType.textFormula) {
                            return self.evaluateFormula(cellType.textFormula);
                        }
                        return percentage + "%";
                    },
                    onStatusChange(newStatus) {
                        if (self.isEmpty(newStatus)) {
                            self.fontDom = $(".el-progress__text,.el-progress-bar__innerText", self.getContainer()).find("span");
                        }
                    }
                },
                watch: {
                    "status": {
                        handler(newVal, _) {
                            this.onStatusChange(newVal);
                        },
                        flush: 'post',
                    },
                }
            };
            this.createVueApp(option);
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

            this.vue.color = newStatus ? undefined : Forguncy.ConvertToCssColor(this.cellType.color);

            this.vue.status = newStatus;
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.ProgressCellType, ElementUI", ElementCellTypes.ProgressCellType);
