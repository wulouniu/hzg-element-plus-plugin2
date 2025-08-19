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
        collapseTags: boolean;
    }

    export class SelectCellTypeBase<T extends ISelectCellTypeBaseParam> extends InputCellTypeBase<T> {

        protected _isDropDownOpened: boolean;
        protected _separator = ',';
        protected _listviewLabelMap: Map<string, any>;
        protected _listviewValueMap: Map<string, any>;
        protected _valueIsText: boolean;
        protected _isEditingInListview: boolean;

        public onListViewLoaded() {
            if (this.isInListView && !this.cellType.useBinding) {
                this.updateListviewValueTextCache(this.getSettedValueAndText());
            }
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {

            if (this.isInListView) {
                this.addCustomClass('el-listview');
                this.setDropDownAttributeInListView(this.getDropDownElement().get());
            }

            super.onPageLoaded(info);
        }

        protected updateListviewValueTextCache(data: INormalItem[]) {
            this._listviewLabelMap = new Map<string, any>();
            this._listviewValueMap = new Map<string, any>();
            data?.forEach(i => {
                this._listviewLabelMap.set(this.getKey(i.label), i.value);
                this._listviewValueMap.set(this.getKey(i.value), i.label);
            });
        }

        protected getKey(value: any) {
            return this.isEmpty(value) ? '' : value + '';
        }

        protected getSettedValueAndText(): INormalItem[] {
            throw "Need implementation";
        }

        public getTextByValue(value: any, context?: Forguncy.Plugin.ListViewContext, format?: string, formattedData?: any): string {
            if (this._valueIsText) {
                return value;
            }

            if (value instanceof Forguncy.Plugin.WrongParseResult) {
                return '';
            }

            let values = [value];
            if (this.cellType.multiple && typeof value === 'string') {
                values = value.split(this._separator);
            }

            let texts = values.map(v =>
                this.getOneTextByValue(v, context, format, this.cellType.multiple ? null : formattedData));
            if (this.shouldDisplayEmptyIfInvalid()) {
                texts = texts.filter(t => !this.isEmpty(t));
            }
            return texts.join(this._separator);
        }

        protected getOneTextByValue(value: any, context: Forguncy.Plugin.ListViewContext, format: string, formattedData: any): string {
            const key = this.getKey(value);
            let text = '';
            if (this._listviewValueMap) {
                if (this._listviewValueMap.has(key)) {
                    text = this._listviewValueMap.get(key);
                    if (this.isEmpty(text)) {
                        return '';
                    } else {
                        value = text;
                    }
                } else if (this.shouldDisplayEmptyIfInvalid()) {
                    return '';
                } else {
                    return value;
                }
            }

            text = super.getTextByValue(value, context, format, formattedData);
            if (this.isEmpty(text) && !this.isEmpty(value) && super.getValidationErrorInListView(value, context)) {
                if (this.shouldDisplayEmptyIfInvalid()) {
                    return '';
                } else {
                    return value;
                }
            }

            return text;
        }

        protected shouldDisplayEmptyIfInvalid() {
            return false;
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
            const key = this.getKey(text);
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
                if (this.isEmpty(v)) {
                    return false;
                } else if (this._listviewValueMap) {
                    return !this._listviewValueMap.has(this.getKey(v));
                } else {
                    return !!super.getValidationErrorInListView(v, context);
                }
            });
            if (isInvalid) {
                return error;
            }
        }

        public onEditEndInListView(context: Forguncy.Plugin.ListViewContext): void {
            this._isEditingInListview = false;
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
            super.onEditEndInListView(context);
        }

        public onEditStartInListView(context: Forguncy.Plugin.ListViewContext): void {
            this.openDropDown();
            super.onEditStartInListView(context);
            this._isEditingInListview = true;
        }

        public onDropDownOpen() {
            this._isDropDownOpened = true;
        }

        public onDropDownClose() {
            this._isDropDownOpened = false;

            if (this.isInListView && this._isEditingInListview && !this.cellType.collapseTags) {
                //不加setTimeout的话，Cascader在输入搜索+Enter选中时，不能选中值
                setTimeout(() => {
                    if (this._isEditingInListview) {
                        this.parentListView.endEdit();
                    }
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

        private _tagPaintHelper: SelectTagPaintHelper;
        private get tagPaintHelper() {
            if (!this._tagPaintHelper) {
                this._tagPaintHelper = new SelectTagPaintHelper(this,
                    this._separator, this.getTagForeColor(), this.cellType.collapseTags);
            }
            return this._tagPaintHelper;
        }

        protected getTagForeColor() {
            return 'rgb(144, 147, 153)';
        }

        private _iconWidth = 14;
        private _iconPadding = 12;
        private _hoverItem: TagItemPaintInfo;
        public paintInListView(ctx: CanvasRenderingContext2D, value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            const iconWidth = this.showDropDownIcon(context) ? this.getIconWidth() : 0;
            const textWidth = cellRect.width - iconWidth;

            if (textWidth > 0) {
                const textRect = { ...cellRect };
                textRect.width = textWidth;
                if (this.cellType.multiple) {
                    this.paintTags(ctx, value, textRect, cellStyle, context);
                } else {
                    super.paintInListView(ctx, value, textRect, cellStyle, context);
                }   
            }

            if (iconWidth > 0) {
                this.paintDropDownIcon(ctx, cellRect, context);
            }
        }

        private paintTags(ctx: CanvasRenderingContext2D, value: any, rect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            const tagPaintHelper = this.tagPaintHelper;
            const paintInfo = tagPaintHelper.getTagPaintInfo(value, rect, cellStyle, context);
            if (paintInfo.items.length === 0) {
                return;
            }

            try {
                ctx.save();

                ctx.rect(rect.x, rect.y, rect.width, rect.height);
                ctx.clip();

                cellStyle.vAlign = Forguncy.Plugin.ListviewVerticalAlign.center;
                cellStyle.showEllipsis = false;//showEllipsis为true时，如果显示不下，会设置整个cell的tooltip
                try {
                    this._valueIsText = true;
                    paintInfo.items.forEach((item, index) => {
                        tagPaintHelper.paintTagItem(ctx, context, item, item === this._hoverItem);
                        if (item.textRect) {
                            cellStyle.foreColor = item.color.foreColor;
                            cellStyle.hAlign = item.hAlign ?? Forguncy.Plugin.ListviewHorizontalAlign.center;
                            super.paintInListView(ctx, item.text, item.textRect, cellStyle, context);
                        }
                    });
                } finally {
                    this._valueIsText = false;
                }

            } catch (e) {
                console.error(e);
            }
            finally {
                ctx.restore();
            }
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

        public getAutoFitWidthInListView(value: any, text: string, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext): number {
            return this.getTextPartAutoWidth(value, text, cellStyle, context) +
                (this.showDropDownIcon(context) ? this.getIconWidth() : 0) +
                10;
        }

        public getAutoFitHeightInListView(value: any, text: string, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext): number {
            const height = this.tagPaintHelper.getAutoFitHeight(context.rowIndex);
            return Math.max(super.getAutoFitHeightInListView(value, text, cellStyle, context), height) + 10;
        }

        private getTextPartAutoWidth(value: any, text: string, cellStyle: Forguncy.Plugin.ListViewCellStyle, context?: any) {
            if (this.cellType.multiple) {
                const items = TagPaintHelperBase.getItems(text, this._separator, false);
                if (items.length === 0) {
                    return 0;
                }

                const tagPaintHelper = this.tagPaintHelper;
                const showIcon = tagPaintHelper.showIcon(context);
                let itemCount = 0;
                let width = 0;
                if (items.length > 1 && this.cellType.collapseTags) {
                    width += tagPaintHelper.getItemWidth(items[0], cellStyle, context, showIcon);
                    const countText = tagPaintHelper.getCountTagText(items.length);
                    width += tagPaintHelper.getItemWidth(countText, cellStyle, context, false);
                    itemCount = 2;
                } else {
                    items.forEach(item => {
                        width += tagPaintHelper.getItemWidth(item, cellStyle, context, showIcon);
                    });
                    itemCount = items.length;
                }
                width += tagPaintHelper.itemSpace * (itemCount - 1);
                return width;
            } else {
                return super.getAutoFitWidthInListView(value, text, cellStyle, context);
            }
        }

        public getHitTestTypeInListView(x: number, y: number, cellRect: Forguncy.Plugin.Rect, context: Forguncy.Plugin.ListViewContext): any {
            if (context.cellState.isInvisible) {
                return null;
            }

            if (!context.cellState.isDisabled &&
                !context.cellState.isReadOnly &&
                this.showDropDownIcon(context) &&
                x > cellRect.x + cellRect.width - this.getIconWidth()) {
                return <HitInfoObject>{
                    type: HitInfoType.DropDownButton
                };
            }

            let info = this.tagPaintHelper.getTagPaintInfoFromCache(context.rowIndex);
            if (info?.items) {
                for (const item of info.items) {
                    if (item.iconRect && this.isRectContains(item.iconRect, x, y)) {
                        return <HitInfoObject>{
                            type: HitInfoType.ItemDeleteButton,
                            item: item
                        };
                    }
                    if (item.tooltip && item.textRect && this.isRectContains(item.textRect, x, y)) {
                        return <HitInfoObject>{
                            type: HitInfoType.ItemText,
                            item: item
                        };
                    }
                }
            }
        }

        private isRectContains(rect: Forguncy.Plugin.Rect, x: number, y: number) {
            return rect &&
                rect.x <= x &&
                rect.x + rect.width > x &&
                rect.y <= y &&
                rect.y + rect.height > y
        }

        public onMouseMoveInListView(hitInfo: Forguncy.Plugin.ListViewHitTestInfo, context: Forguncy.Plugin.ListViewContext) {
            delete this._hoverItem;

            const hitInfoObj = <HitInfoObject>(hitInfo?.type);
            switch (hitInfoObj?.type) {
                case HitInfoType.DropDownButton:
                    context.cursor = 'pointer';
                    break;
                case HitInfoType.ItemDeleteButton:
                    context.cursor = 'pointer';
                    this._hoverItem = hitInfoObj.item;
                    if (hitInfoObj.item?.tooltip) {
                        context.tooltip = hitInfoObj.item.tooltip;
                    }
                    break;
                case HitInfoType.ItemText:
                    if (hitInfoObj.item?.tooltip) {
                        context.tooltip = hitInfoObj.item.tooltip;
                    }
                    break;
                default:
                    break;
            }

            super.onMouseMoveInListView(hitInfo, context);
        }

        public onMouseLeaveInListView(hitInfo: Forguncy.Plugin.ListViewHitTestInfo, context: Forguncy.Plugin.ListViewContext) {
            delete this._hoverItem;
            super.onMouseLeaveInListView(hitInfo, context);
        }

        public onClickInListView(hitInfo: Forguncy.Plugin.ListViewHitTestInfo, context: Forguncy.Plugin.ListViewContext) {
            super.onClickInListView(hitInfo, context);

            const hitInfoObj = <HitInfoObject>(hitInfo?.type);
            switch (hitInfoObj?.type) {
                case HitInfoType.DropDownButton:
                    this.parentListView.startEdit();
                    break;
                case HitInfoType.ItemDeleteButton:
                    this.deleteItem(hitInfoObj.item, context);
                    break;
                default:
                    break;
            }
        }

        private deleteItem(itemInfo: TagItemPaintInfo, context: Forguncy.Plugin.ListViewContext) {
            const tagInfo = this.tagPaintHelper.getTagPaintInfoFromCache(context.rowIndex);
            if (!tagInfo?.items) {
                return;
            }
            const items = tagInfo.items.filter(item => item !== itemInfo);
            if (items.length < tagInfo.items.length) {
                this.parentListView.startEdit();
                context.value = items.length === 0 ? null : items.map(item => item.value).join(',');
            }
        }

        public getCurrentItemInfo(rowIndex: number, itemIndex: number): object {
            let info = this.tagPaintHelper.getTagPaintInfoFromCache(rowIndex);
            return info?.items[itemIndex];
        }
    }

    interface HitInfoObject {
        type: HitInfoType;
        item?: TagItemPaintInfo;
    }

    const enum HitInfoType {
        DropDownButton,
        ItemDeleteButton,
        ItemText
    }

    class SelectTagPaintHelper extends TagPaintHelperBase {

        constructor(
            cellType: InputCellTypeBase,
            separator: string,
            public foreColor: string,
            public collapseTags: boolean
        ) {
            super(cellType, 9, 24, 6, separator, false, !collapseTags, true);
        }

        protected getTagColorInfo(index: number): TagColorInfo {
            const backColor = 'rgb(243.9, 244.2, 244.8)';
            return <TagColorInfo>{
                backColor: backColor,
                borderColor: backColor,
                foreColor: this.foreColor
            };
        }

        protected createTagItemPaintInfos(value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, showIcon: boolean) {
            if (this.collapseTags) {
                return this.createCollapseTagItemPaintInfos(value, cellRect, cellStyle, context, showIcon);
            } else {
                return super.createTagItemPaintInfos(value, cellRect, cellStyle, context, showIcon);
            }
        }

        private createCollapseTagItemPaintInfos(value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, showIcon: boolean) {
            let infos = this.convertValueToTagInfos(value, context);
            if (infos.length === 0) {
                return infos;
            }

            let maxTextWidth = cellRect.width - (showIcon ? (this.iconSize + this.iconMargin) : 0);
            let countTagWidth = 0;
            if (infos.length > 1) {
                const countText = this.getCountTagText(infos.length);
                countTagWidth = this.getItemWidthInfo(countText, cellStyle, context, false).itemWidth;
                maxTextWidth -= (countTagWidth + this.itemSpace);
                const firstItem = infos.splice(0, 1)[0];
                infos = [
                    firstItem,
                    <TagItemPaintInfo>{
                        value: infos.map(i => i.value).join(','),
                        tooltip: infos.map(i => i.text).join(','),
                        text: countText,
                        isCountTag: true
                    }];
            }
            infos[0].maxTextWidth = Math.max(0, maxTextWidth);
            this.updateTagItemPaintInfos(infos, cellRect, cellStyle, context, showIcon);
            return infos;
        }

        public getCountTagText(count: number) {
            return '+ ' + (count - 1);
        }

        protected offsetItems(infos: TagItemPaintInfo[], rowCount: number, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle) {
            if (this.collapseTags) {
                return;
            }

            const height = this.itemHeight * rowCount + this.itemSpace * (rowCount - 1);
            const offset = (cellRect.height - height) / 2 - 2;
            if (offset > 0) {
                infos.forEach(i => {
                    i.rect.y += offset;
                    i.textRect.y += offset;
                    if (i.iconRect) {
                        i.iconRect.y += offset;
                    }
                });
            }
        }
    }
}