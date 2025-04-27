/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    export interface INormalItem {
        value: any;
        label: any;
        parentValue: any;
    }

    export interface ISelectCellTypeBaseParam extends IInputCellTypeBaseParam {
        useBinding: boolean;
        options: INormalItem[];
        bindingOptions: any;
        multiple: boolean;
        multipleLimit: number;
        allowCreate: boolean;
    }

    const dropDownButton = "dropDownButton";

    export class SelectCellTypeBase<T extends ISelectCellTypeBaseParam> extends InputCellTypeBase<T> {

        protected _isDropDownOpened: boolean;
        protected _cachedValueAndText: INormalItem[];
        protected _settedValueAndText: INormalItem[];
        protected _separator = ',';

        public getListviewOptions(): Forguncy.Plugin.ListviewOptions {
            return {
                allowEdit: true,
                allowEnterEditModeInListview: true,
                acceptsTextInput: true,
                isValueAndTextDifferent: true,
            };
        }

        public onListviewLoaded() {
            this.cacheValueAndTextForListview();
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {

            this.setDropDownAttribute(this.getDropDownElement().get());

            super.onPageLoaded(info);
        }

        private cacheValueAndTextForListview() {
            if (this.isInListview && this.cellType.useBinding) {
                this.getBindingDataSourceValue(this.cellType.bindingOptions, <Forguncy.Plugin.queryDataOption>{
                    distinct: true,
                    ignoreParamInListview: true
                }, (data: any[]) => {
                    this._cachedValueAndText = <any>(data ?? []);
                    this.listview.refresh();
                }, true);
            }
        }

        public preReload() {
            if (this.isInListview) {
                this.clearBindingDataSourceValueCache(this.cellType.bindingOptions, <Forguncy.Plugin.queryDataOption>{
                    distinct: true,
                    ignoreParamInListview: true
                });
            }
        }

        public reload() {
            this.cacheValueAndTextForListview();
        }

        protected get cachedValueAndText(): INormalItem[] {
            if (this.cellType.useBinding) {
                return this._cachedValueAndText;
            } else {
                if (!this._settedValueAndText) {
                    this._settedValueAndText = this.getSettedValueAndText();
                }
                return this._settedValueAndText;
            }
        }

        protected getSettedValueAndText(): INormalItem[] {
            throw "Need implementation";
        }

        public getTextByValue(value: any, context?: Forguncy.Plugin.ListviewContext, format?: string, formatForeColor?: { value: any }): string {
            if (this.isEmpty(value) || value instanceof Forguncy.Plugin.WrongParseResult) {
                return '';
            }

            let values = [value];
            if (this.cellType.multiple && typeof value === 'string') {
                values = value.split(this._separator);
            }

            const texts = values.map(v => {
                const text = this.getOneTextByValue(v, context);
                return super.getTextByValue(text, context, format, formatForeColor);
            });
            return texts.join(this._separator);
        }

        protected getOneTextByValue(value: any, context?: Forguncy.Plugin.ListviewContext): string {
            const item = this.cachedValueAndText?.find(pair => pair.value == value);
            let text = '';
            if (item) {
                text = item.label ?? '';
            } else if (this.cellType.allowCreate) {
                text = value;
            }
            return text;
        }

        public getValueByText(text: any, context?: Forguncy.Plugin.ListviewContext): any {
            if (this.isEmpty(text)) {
                return null;
            }

            let texts = [text];
            if (this.cellType.multiple && typeof text === 'string') {
                texts = text.split(this._separator);
            }

            let values: any[];
            try {
                values = texts.map(t => this.getOneValueByText(t, context));
            } catch {
                return new Forguncy.Plugin.WrongParseResult(text);
            }

            if (this.cellType.multiple) {
                return values.join(this._separator);
            } else {
                return values[0];
            }
        }

        protected getOneValueByText(text: any, context?: Forguncy.Plugin.ListviewContext): string {
            const pair = this.cachedValueAndText?.find(pair => pair.label == text);
            if (!pair) {
                if (this.cellType.allowCreate) {
                    return text;
                } else {
                    throw 'cant Parse';
                }
            }
            return pair.value;
        }

        public validateValueInListview(value: any, context?: Forguncy.Plugin.ListviewContext): string {
            const error = this.getPluginResource("Select_ValueNotInList");
            if (value instanceof Forguncy.Plugin.WrongParseResult) {
                return error;
            }

            if (this.isEmpty(value) || this.cellType.allowCreate) {
                return null;
            }

            let values = [value];
            if (this.cellType.multiple && typeof value === 'string') {
                values = value.split(this._separator);
            }
            const isInvalid = values.some(v => {
                const item = this.cachedValueAndText?.find(pair => pair.value == v);
                return !item;
            });
            if (isInvalid) {
                return error;
            }
        }

        public onEditEndInListview(): void {
            //关闭动画，不然有时候在退出编辑状态时，dropdown会在屏幕左上角闪一下
            document.documentElement.style.setProperty('--el-transition-duration', "0s");
            try {
                this.closeDropDown();
                this._isDropDownOpened = false;
            } finally {
                setTimeout(() => {
                    document.documentElement.style.setProperty('--el-transition-duration', "0.3s");
                });
            }
            super.onEditEndInListview();
        }

        public onEditStartInListview(): void {
            this.openDropDown();
            super.onEditStartInListview();
        }

        public onDropDownOpen() {
            this._isDropDownOpened = true;
        }

        public onDropDownClose() {
            this._isDropDownOpened = false;

            if (this.isInListview) {
                //不加setTimeout的话，Cascader在输入搜索+Enter选中时，不能选中值
                setTimeout(() => {
                    this.listview.endEdit();
                });
            }
        }

        public getDropDownElement() {
            return $(`.el-popper.${this.uId}`);
        }

        public closeDropDown() {
            throw "Need implementation";
        }

        public openDropDown() {
            throw "Need implementation";
        }

        public isReservedKeyInListview(event: KeyboardEvent): boolean {
            if (super.isReservedKeyInListview(event)) {
                return true;
            }

            return event.code === 'ArrowDown' ||
                event.code === 'ArrowUp' ||
                event.code === 'ArrowLeft' ||
                event.code === 'ArrowRight' ||
                (this._isDropDownOpened && event.code === 'Enter');
        }

        private _iconWidth = 14;
        private _iconPadding = 12;
        public paintInListview(ctx: CanvasRenderingContext2D, value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListviewStyle, context: Forguncy.Plugin.ListviewContext) {
            if (!this.showDropDownIcon(context)) {
                super.paintInListview(ctx, value, cellRect, cellStyle, context);
                return;
            }

            const textWidth = cellRect.width - this.getIconWidth();
            if (textWidth > 0) {
                const textRect = <Forguncy.Plugin.Rect>{
                    x: cellRect.x,
                    y: cellRect.y,
                    width: textWidth,
                    height: cellRect.height
                };
                super.paintInListview(ctx, value, textRect, cellStyle, context);
            }
            this.paintDropDownIcon(ctx, cellRect, context);
        }

        private showDropDownIcon(context: Forguncy.Plugin.ListviewContext) {
            return !context.cellState.isReadOnly;
        }

        private getIconWidth() {
            return this._iconWidth + this._iconPadding * 2;
        }

        private paintDropDownIcon(ctx: CanvasRenderingContext2D, cellRect: Forguncy.Plugin.Rect, context: Forguncy.Plugin.ListviewContext) {
            const url = Forguncy.Helper.SpecialPath.getPluginRootPath("2CCB2F02-D923-491E-94E4-72C9BD8C5ABE") +
                "Resources/images/arrow-down.svg";
            const iconRect = <Forguncy.Plugin.Rect>{
                x: cellRect.x + cellRect.width - this._iconWidth - this._iconPadding,
                y: cellRect.y,
                width: this._iconWidth,
                height: cellRect.height
            };
            context.drawingHelper.paintSvg(url, "#a8abb2", ctx, iconRect, context);
        }

        public getAutoFitWidth(value: any, text: string, cellStyle: Forguncy.Plugin.ListviewStyle, zoomFactor: number, context?: any): number {
            return super.getAutoFitWidth(value, text, cellStyle, zoomFactor, context) +
                (this.showDropDownIcon(context) ? this.getIconWidth() : 0) +
                10;
        }

        public getHitTestTypeInListview(x: number, y: number, cellRect: Forguncy.Plugin.Rect, context: Forguncy.Plugin.ListviewContext): string {
            if (context.cellState.isInvisible ||
                context.cellState.isReadOnly ||
                context.cellState.isDisabled) {
                return null;
            }

            if (this.showDropDownIcon(context) && x > cellRect.x + cellRect.width - this.getIconWidth()) {
                return dropDownButton;
            }

            return null;
        }

        public onMouseMoveInListview(hitInfo: Forguncy.Plugin.IHitTestCellTypeHitInfo, context: Forguncy.Plugin.ListviewContext) {
            if (hitInfo?.type === dropDownButton) {
                context.cursor = 'pointer';
            }
            super.onMouseMoveInListview(hitInfo, context);
        }

        public onClickInListview(hitInfo: Forguncy.Plugin.IHitTestCellTypeHitInfo, context: Forguncy.Plugin.ListviewContext) {
            super.onClickInListview(hitInfo, context);
            if (hitInfo?.type === dropDownButton) {
                this.listview.startEdit();
            }
        }
    }
}