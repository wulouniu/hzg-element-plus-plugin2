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
        protected _separator = ',';
        protected _listviewLabelMap: Map<string, any>;
        protected _listviewValueMap: Map<string, any>;

        public getListViewOptions(): Forguncy.Plugin.ListViewOptions {
            return {
                allowEdit: true,
                allowEnterEditMode: true,
                acceptsTextInput: true,
                isValueAndTextDifferent: true,
                textCacheInfo: this.useTextCacheInListview() ? {
                    bindingDataSourceModel: this.cellType.bindingOptions,
                    valueFieldName: 'value',
                    textFieldName: 'label',
                    valueSeparator: this.cellType.multiple ? ',' : null
                } : null
            };
        }

        protected useTextCacheInListview() {
            return this.isInListView && this.cellType.useBinding;
        }

        public onListViewLoaded() {
            if (this.isInListView && !this.cellType.useBinding) {
                this.updateListviewValueTextCache(this.getSettedValueAndText());
            }
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {

            if (this.isInListView) {
                this.addCustomClass('el-listview');
            }

            this.setDropDownAttributeInListView(this.getDropDownElement().get());

            super.onPageLoaded(info);
        }

        protected updateListviewValueTextCache(data: INormalItem[]) {
            this._listviewLabelMap = new Map<string, any>();
            this._listviewValueMap = new Map<string, any>();
            data?.forEach(i => {
                this._listviewLabelMap.set(i.label ?? '', i.value);
                this._listviewValueMap.set(i.value ?? '', i.label);
            });
        }

        protected getSettedValueAndText(): INormalItem[] {
            throw "Need implementation";
        }

        public getTextByValue(value: any, context?: Forguncy.Plugin.ListViewContext, format?: string, formattedData?: any): string {
            if (value instanceof Forguncy.Plugin.WrongParseResult) {
                return '';
            }

            let values = [value];
            if (this.cellType.multiple && typeof value === 'string') {
                values = value.split(this._separator);
            }

            const texts = values.map(v =>
                this.getOneTextByValue(v, context, format, this.cellType.multiple ? null : formattedData));
            return texts.join(this._separator);
        }

        protected getOneTextByValue(value: any, context: Forguncy.Plugin.ListViewContext, format: string, formattedData: any): string {
            const key = value ?? '';
            let text = '';
            if (this._listviewValueMap) {
                if (this._listviewValueMap.has(key)) {
                    text = this._listviewValueMap.get(key);
                }
                if (this.isEmpty(text)) {
                    return '';
                } else {
                    value = text;
                }
            }

            text = super.getTextByValue(value, context, format, formattedData);
            if (this.isEmpty(text) && !this.isEmpty(value) && super.getValidationErrorInListView(value, context)) {
                if (this.cellType.allowCreate) {
                    return value;
                } else {
                    return '';
                }
            }

            return text;
        }

        public getValueByText(text: any, context?: Forguncy.Plugin.ListViewContext): any {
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

        protected getOneValueByText(text: any, context?: Forguncy.Plugin.ListViewContext): string {
            const key = text ?? '';
            if (this._listviewLabelMap?.has(key)) {
                return this._listviewLabelMap.get(key);
            }

            const value = super.getValueByText(text, context);
            if (value instanceof Forguncy.Plugin.WrongParseResult) {
                if (this.cellType.allowCreate) {
                    return text;
                } else {
                    throw 'cant Parse';
                }
            }

            return value;
        }

        public getValidationErrorInListView(value: any, context?: Forguncy.Plugin.ListViewContext): string {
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
                if (this._listviewValueMap) {
                    return !this._listviewValueMap.has(v ?? '');
                } else {
                    return !!super.getValidationErrorInListView(v, context);
                }
            });
            if (isInvalid) {
                return error;
            }
        }

        public onEditEndInListView(): void {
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
            super.onEditEndInListView();
        }

        public onEditStartInListView(): void {
            this.openDropDown();
            super.onEditStartInListView();
        }

        public onDropDownOpen() {
            this._isDropDownOpened = true;
        }

        public onDropDownClose() {
            this._isDropDownOpened = false;

            if (this.isInListView) {
                //不加setTimeout的话，Cascader在输入搜索+Enter选中时，不能选中值
                setTimeout(() => {
                    this.listView.endEdit();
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

        public isReservedKeyInListView(event: KeyboardEvent): boolean {
            if (super.isReservedKeyInListView(event)) {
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
        public paintInListView(ctx: CanvasRenderingContext2D, value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            if (!this.showDropDownIcon(context)) {
                super.paintInListView(ctx, value, cellRect, cellStyle, context);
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
                super.paintInListView(ctx, value, textRect, cellStyle, context);
            }
            this.paintDropDownIcon(ctx, cellRect, context);
        }

        protected showDropDownIcon(context: Forguncy.Plugin.ListViewContext) {
            return !context.cellState.isReadOnly;
        }

        private getIconWidth() {
            return this._iconWidth + this._iconPadding * 2;
        }

        private paintDropDownIcon(ctx: CanvasRenderingContext2D, cellRect: Forguncy.Plugin.Rect, context: Forguncy.Plugin.ListViewContext) {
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

        public getAutoFitWidth(value: any, text: string, cellStyle: Forguncy.Plugin.ListViewCellStyle, context?: any): number {
            return super.getAutoFitWidth(value, text, cellStyle, context) +
                (this.showDropDownIcon(context) ? this.getIconWidth() : 0) +
                10;
        }

        public getHitTestTypeInListView(x: number, y: number, cellRect: Forguncy.Plugin.Rect, context: Forguncy.Plugin.ListViewContext): string {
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

        public onMouseMoveInListView(hitInfo: Forguncy.Plugin.ListViewHitTestInfo, context: Forguncy.Plugin.ListViewContext) {
            if (hitInfo?.type === dropDownButton) {
                context.cursor = 'pointer';
            }
            super.onMouseMoveInListView(hitInfo, context);
        }

        public onClickInListView(hitInfo: Forguncy.Plugin.ListViewHitTestInfo, context: Forguncy.Plugin.ListViewContext) {
            super.onClickInListView(hitInfo, context);
            if (hitInfo?.type === dropDownButton) {
                this.listView.startEdit();
            }
        }
    }
}