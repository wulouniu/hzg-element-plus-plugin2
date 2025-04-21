/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    export interface INormalItem {
        value: any;
        label: any;
    }

    export interface ISelectCellTypeBaseParam extends IInputCellTypeBaseParam {
        useBinding: boolean;
        options: INormalItem[];
        bindingOptions: any;
        multiple: boolean;
        multipleLimit: number;
        allowCreate: boolean;
        AllowAddEmptyItem: boolean;
        EmptyItemLabel: string;
    }

    const ValueColumnName = "value";
    const LabelColumnName = "label";
    const separator = ',';

    export class SelectCellTypeBase<T extends ISelectCellTypeBaseParam> extends InputCellTypeBase<T> {

        protected _isDropDownOpened: boolean;
        protected _cachedValueAndText: INormalItem[];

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

        private get cachedValueAndText(): INormalItem[] {
            return this.cellType.useBinding ? this._cachedValueAndText : this.cellType.options;
        }

        public getTextByValue(value: any, context?: Forguncy.Plugin.ListviewContext): string {
            if (value instanceof Forguncy.Plugin.WrongParseResult) {
                return '';
            }

            if (this.isEmpty(value) && this.cellType.AllowAddEmptyItem) {
                return this.cellType.EmptyItemLabel ?? '';
            }

            let values = [value];
            if (this.cellType.multiple && typeof value === 'string') {
                values = value.split(separator);
            }

            const texts = values.map(v => {
                const item = this.cachedValueAndText?.find(pair => pair[ValueColumnName] == v);
                let text = '';
                if (item) {
                    text = item[LabelColumnName] ?? '';
                } else if (this.cellType.allowCreate) {
                    text = v;
                }
                return super.getTextByValue(text, context);
            });
            return texts.join(separator);
        }

        public getValueByText(text: any, context?: Forguncy.Plugin.ListviewContext): any {
            if (this.isEmpty(text) ||
                (this.cellType.AllowAddEmptyItem && text === this.cellType.EmptyItemLabel)) {
                return null;
            }

            let texts = [text];
            if (this.cellType.multiple && typeof text === 'string') {
                texts = text.split(separator);
            }

            let cantParse = false;
            const values = texts.map(t => {
                const pair = this.cachedValueAndText?.find(pair => pair[LabelColumnName] == t);
                if (!pair) {
                    if (this.cellType.allowCreate) {
                        return t;
                    } else {
                        cantParse = true;
                        return null;
                    }
                }
                return pair[ValueColumnName];
            });

            if (cantParse) {
                return new Forguncy.Plugin.WrongParseResult(text);
            }

            if (this.cellType.multiple) {
                return values.join(separator);
            } else {
                return values[0];
            }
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
                values = value.split(separator);
            }
            const isInvalid = values.some(v => {
                const item = this.cachedValueAndText?.find(pair => pair[ValueColumnName] == v);
                return !item;
            });
            if (isInvalid) {
                return error;
            }
        }

        public onEditEndInListview(): void {
            this.closeDropDown();
            this._isDropDownOpened = false;
            super.onEditEndInListview();
        }

        public onEditStartInListview(): void {
            this.openDropDown();
            this._isDropDownOpened = true;
            super.onEditStartInListview();
        }

        private _cachedValue: any;
        public onDropDownOpen() {
            this._isDropDownOpened = true;

            if (this.isInListview) {
                this._cachedValue = this.getValueFromElement();
            }
        }

        public onDropDownClose() {
            this._isDropDownOpened = false;

            if (this.isInListview) {
                const value = this.getValueFromElement();
                if (value != this._cachedValue) {
                    this.listview.endEdit();
                }
            }
        }

        public getDropDownElement() {
            return $(`.el-popper.${this.uId}`);
        }

        public closeDropDown() {
            if (this._isDropDownOpened) {
                //toggleMenu可能有动画，比较慢，两列select，一列打开dropdown，点击另一列，dropdown会在屏幕左上角闪一下
                //this.vue.$refs.elInput.toggleMenu();
                this.getDropDownElement().css('display', 'none');
            }
        }

        public openDropDown() {
            if (!this._isDropDownOpened) {
                this.vue.$refs.elInput.toggleMenu();
            }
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
        public paintInListview(ctx: CanvasRenderingContext2D, value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: any, context: Forguncy.Plugin.ListviewContext) {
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
            context.imageHelper.paintSvg(url, "#a8abb2", ctx, iconRect, context);
        }

        public getAutoFitWidth(value: any, text: string, cellStyle: any, zoomFactor: number, context?: any): number {
            return super.getAutoFitWidth(value, text, cellStyle, zoomFactor, context) +
                (this.showDropDownIcon(context) ? this.getIconWidth() : 0) +
                10;
        }

        public isReservedLocationInListview(x: number, y: number, cellRect: Forguncy.Plugin.Rect): boolean {
            return true;
        }

        public onMouseMoveInListview(hitInfo: Forguncy.Plugin.IHitTestCellTypeHitInfo, context: Forguncy.Plugin.ListviewContext) {
            if (!context.cellState.isInvisible &&
                !context.cellState.isReadOnly &&
                !context.cellState.isDisabled) {
                context.cursor = 'pointer';
            }
            super.onMouseMoveInListview(hitInfo, context);
        }

        public onClickInListview(hitInfo: Forguncy.Plugin.IHitTestCellTypeHitInfo, context: Forguncy.Plugin.ListviewContext) {
            super.onClickInListview(hitInfo, context);
            if (!context.cellState.isInvisible &&
                !context.cellState.isReadOnly &&
                !context.cellState.isDisabled) {
                this.listview.startEdit();
            }
        }
    }
}