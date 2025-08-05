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

        constructor(...params: any[]) {
            super(...params);

            this.cellType.textInside = this.cellType.textInside && this.cellType.type === ProgressType.line;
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
                    this.onStatusChange(this.status);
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

        //#region Support In Listview

        public onListViewLoaded() {
            if (this.isInListView) {
                this.onFormulaResultChanged(this.cellType.textFormula, (value) => {
                    this.parentListView.refresh();
                });
            }

            super.onListViewLoaded();
        }

        public getTextByValue(value: any, context?: Forguncy.Plugin.ListViewContext, format?: string, formattedData?: { value: any }): string {
            if (this.cellType.textFormula) {
                const text = this.evaluateFormula(this.cellType.textFormula, context);
                if (typeof text === 'object' || this.isEmpty(text)) {
                    return '';
                } else {
                    return text + '';
                }
            } else {
                const numberValue = Number(value);
                const result = isNaN(numberValue) ? value : numberValue;
                return result + "%";
            }
        }

        public getContentWidth(value: any, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            if (this.cellType.showText) {
                const text = this.getTextByValue(value, context);
                return this.getTextWidth(text, cellStyle, context);
            } else {
                return 0;
            }
        }

        public getAutoFitWidthInListView(value: any, text: string, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext): number {
            const width = super.getAutoFitWidthInListView(value, text, cellStyle, context);
            if (this.cellType.type !== ProgressType.line || this.cellType.textInside) {
                return Math.max(100, width);
            } else {
                return width + 100;
            }
        }

        public paintInListView(ctx: CanvasRenderingContext2D, value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            const painter = ProgressBasePainter.getPainter(this.cellType, this, ctx, value, cellRect, cellStyle, context);
            painter.paint();

            if (painter.shouldDisplayText()) {
                painter.updateStyle();
                super.paintInListView(ctx, value, painter.getTextRect(), cellStyle, context);
            }
        }

        //#endregion

        //#region RunTimeMethod

        public SetBackgroundColor(color: string) {
            this.vue.status = null;
            this.vue.color = Forguncy.ConvertToCssColor(color);
        }

        public SetStatus(status: ProgressStatus) {
            const newStatus = status === ProgressStatus.none ? null : ProgressStatus[status];

            this.vue.color = newStatus ? undefined : Forguncy.ConvertToCssColor(this.cellType.color);

            this.vue.status = newStatus;
        }
        //#endregion
    }

    class ProgressBasePainter {

        public value: number;
        constructor(public metaData: IProgressCellTypeParam,
            public cellType: ProgressCellType,
            public ctx: CanvasRenderingContext2D,
            value: number,
            public cellRect: Forguncy.Plugin.Rect,
            public cellStyle: Forguncy.Plugin.ListViewCellStyle,
            public context: Forguncy.Plugin.ListViewContext) {

            this.value = this.getValidValue(value);
        }

        public static getPainter(metaData: IProgressCellTypeParam,
            cellType: ProgressCellType,
            ctx: CanvasRenderingContext2D,
            value: number,
            cellRect: Forguncy.Plugin.Rect,
            cellStyle: Forguncy.Plugin.ListViewCellStyle,
            context: Forguncy.Plugin.ListViewContext) {
            switch (metaData.type) {
                case ProgressType.line:
                    return new LineProgressPainter(metaData, cellType, ctx, value, cellRect, cellStyle, context);
                case ProgressType.circle:
                    return new CircleProgressPainter(metaData, cellType, ctx, value, cellRect, cellStyle, context);
                case ProgressType.dashboard:
                    return new DashboardProgressPainter(metaData, cellType, ctx, value, cellRect, cellStyle, context);
            }
        }

        private _textWidth: number;
        protected get textWidth(): number {
            if (this._textWidth === undefined) {
                this._textWidth = this.cellType.getContentWidth(this.value, this.cellStyle, this.context) + 10;
            }
            return this._textWidth;
        }

        private getValidValue(value: any): number {
            const numberValue = Number(value);
            if (isNaN(numberValue)) {
                return 0;
            }

            return Math.max(0, Math.min(100, numberValue));
        }

        protected getIconSvgName(): string {
            switch (this.metaData.status) {
                case ProgressStatus.success:
                    return "circleCheck";
                case ProgressStatus.exception:
                    return "close";
                case ProgressStatus.warning:
                    return "warning";
                default:
                    return null;
            }
        }

        protected getBackColor(): string {
            return '#ebeef5';
        }

        protected getFillColor(): string {
            switch (this.metaData.status) {
                case ProgressStatus.success:
                    return "#67C23A";
                case ProgressStatus.exception:
                    return "#F56C6C";
                case ProgressStatus.warning:
                    return "#E6A23C";
                default:
                    return Forguncy.ConvertToCssColor(this.metaData.color);
            }
        }

        public shouldDisplayText(): boolean {
            return this.metaData.showText &&
                (this.metaData.status === ProgressStatus.none || this.metaData.textInside);
        }

        public getTextRect(): Forguncy.Plugin.Rect {
            return null;
        }

        public updateStyle(): void {
            //do nothing.
        }

        public paint(): void {
            this.paintProgress();

            if (this.metaData.status !== ProgressStatus.none &&
                this.metaData.showText) {
                this.paintIcon();
            }
        }

        protected paintProgress(): void {
            throw "Need implementation";
        }

        protected paintIcon(): void {
            const iconRect = this.getIconRect();
            if (!iconRect) {
                return;
            }

            const url = Forguncy.Helper.SpecialPath.getPluginRootPath("2CCB2F02-D923-491E-94E4-72C9BD8C5ABE") +
                "Resources/images/" + this.getIconSvgName() + ".svg";
            this.context.drawingHelper.paintSvg(url, this.getFillColor(), this.ctx, iconRect, this.context);
        }

        protected getIconRect(): Forguncy.Plugin.Rect {
            return null;
        }
    }

    class LineProgressPainter extends ProgressBasePainter {
        private _padding = 2;
        private _textMinWidth = 50;

        private _lineWidth: number;
        private get lineWidth(): number {
            if (this._lineWidth === undefined) {
                this._lineWidth = this.cellRect.width - this._padding * 2;
                if (this.metaData.showText && !this.metaData.textInside) {
                    const rightWidth = this.metaData.status !== ProgressStatus.none ? this.getIconWidth() : this.textWidth;
                    this._lineWidth -= Math.max(this._textMinWidth, rightWidth);
                    this._lineWidth = Math.max(0, this._lineWidth);
                }
            }
            return this._lineWidth;
        }

        private _fillWidth: number;
        private get fillWidth(): number {
            if (this._fillWidth === undefined) {
                this._fillWidth = this.lineWidth * this.value / 100;
            }
            return this._fillWidth;
        }

        protected paintProgress(): void {
            if (this.lineWidth <= 0) {
                return;
            }

            try {
                this.ctx.save();

                this.ctx.rect(this.cellRect.x, this.cellRect.y, this.cellRect.width, this.cellRect.height);
                this.ctx.clip();

                const x = this.cellRect.x + this._padding;
                const h = this.metaData.strokeWidth;
                const y = this.cellRect.y + (this.cellRect.height - h) / 2;

                if (this.value < 100) {
                    // 绘制背景
                    this.ctx.beginPath();
                    (<any>this.ctx).roundRect(x, y, this.lineWidth, h, 100);
                    this.ctx.clip();
                    this.ctx.fillStyle = this.getBackColor();
                    this.ctx.fill();
                    this.ctx.closePath();
                }

                if (this.value > 0) {
                    this.ctx.beginPath();
                    (<any>this.ctx).roundRect(x, y, this.fillWidth, h, 100);
                    this.ctx.fillStyle = this.getFillColor();
                    this.ctx.fill();
                    this.ctx.closePath();
                }
            } catch (e) {
                console.error(e);
            }
            finally {
                this.ctx.restore();
            }
        }

        protected getIconRect(): Forguncy.Plugin.Rect {
            if (this.metaData.textInside) {
                return null;
            }

            const iconWidth = this.getIconWidth();
            return <Forguncy.Plugin.Rect>{
                x: this.cellRect.x + this.lineWidth + this._padding * 2,
                y: this.cellRect.y + (this.cellRect.height - iconWidth) / 2,
                width: iconWidth,
                height: iconWidth
            };
        }

        private getIconWidth() {
            return 12 + this.metaData.strokeWidth * 0.4;
        }

        public getTextRect(): Forguncy.Plugin.Rect {
            if (this.metaData.textInside) {
                const rect = { ...this.cellRect };
                rect.height = this.metaData.strokeWidth;
                rect.y = this.cellRect.y + (this.cellRect.height - this.metaData.strokeWidth) / 2;
                if (this.textWidth < this.fillWidth) {
                    rect.width = this.fillWidth;
                }
                return rect;
            } else {
                return <Forguncy.Plugin.Rect>{
                    x: this.cellRect.x + this.lineWidth + this._padding * 2,
                    y: this.cellRect.y,
                    width: this.cellRect.width - (this.lineWidth + this._padding),
                    height: this.cellRect.height
                };
            }
        }

        public updateStyle(): void {
            if (this.metaData.textInside && this.textWidth < this.lineWidth) {
                this.cellStyle.hAlign = 2;
            } else {
                this.cellStyle.hAlign = 0;
            }
            super.updateStyle();
        }
    }

    class CircleProgressPainter extends ProgressBasePainter {

        private _radius: number;
        private get radius(): number {
            if (this._radius === undefined) {
                this._radius = (Math.min(this.cellRect.width, this.cellRect.height) - this.metaData.strokeWidth) / 2 - 2;
            }
            return this._radius;
        }

        protected getStartAngle() {
            return -Math.PI / 2;
        }

        protected getEndAngle() {
            return -Math.PI / 2 + 2 * Math.PI;
        }

        protected paintProgress(): void {
            try {
                this.ctx.save();

                this.ctx.rect(this.cellRect.x, this.cellRect.y, this.cellRect.width, this.cellRect.height);
                this.ctx.clip();

                const centerX = this.cellRect.x + (this.cellRect.width / 2);
                const centerY = this.cellRect.y + (this.cellRect.height / 2);
                const startAngle = this.getStartAngle();
                const endAngle = this.getEndAngle();

                this.ctx.lineWidth = this.metaData.strokeWidth;
                this.ctx.lineCap = 'round';

                if (this.value < 100) {
                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, this.radius, startAngle, endAngle);
                    this.ctx.strokeStyle = this.getBackColor();
                    this.ctx.stroke();
                    this.ctx.closePath();
                }

                if (this.value > 0) {
                    const fillEndAngle = startAngle + ((endAngle - startAngle) * this.value / 100);
                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, this.radius, startAngle, fillEndAngle);
                    this.ctx.strokeStyle = this.getFillColor();
                    this.ctx.stroke();
                    this.ctx.closePath();
                }
            } catch (e) {
                console.error(e);
            }
            finally {
                this.ctx.restore();
            }
        }

        protected getIconRect(): Forguncy.Plugin.Rect {
            const iconWidth = 2 + (this.radius * 2) / 100 * 11.111111;
            return <Forguncy.Plugin.Rect>{
                x: this.cellRect.x + (this.cellRect.width - iconWidth) / 2,
                y: this.cellRect.y + (this.cellRect.height - iconWidth) / 2,
                width: iconWidth,
                height: iconWidth
            };
        }

        public getTextRect(): Forguncy.Plugin.Rect {
            return this.cellRect;
        }

        public updateStyle(): void {
            this.cellStyle.hAlign = 1;
            this.cellStyle.vAlign = 1;
            super.updateStyle();
        }
    }

    class DashboardProgressPainter extends CircleProgressPainter {

        protected getStartAngle() {
            return -Math.PI * 0.75 - Math.PI / 2;
        }

        protected getEndAngle() {
            return Math.PI * 0.75 - Math.PI / 2;
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.ProgressCellType, ElementUI", ElementCellTypes.ProgressCellType);
