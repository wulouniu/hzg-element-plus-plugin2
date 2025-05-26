namespace ElementCellTypes {
    export interface Icon {
        Name: string;
        BuiltIn?: boolean;
        UseCellTypeForeColor?: boolean;
        Color?: string;
    }
    export const iconComponent = Vue.defineComponent({
        template: `<el-icon v-html="icon" />`,
        props: {
            icon: String
        }
    });
    export const imageComponent = Vue.defineComponent({
        template: `<el-image class="el-icon" fit="contain" :src="src" />`,
        props: {
            src: String
        }
    });

    export const getBase64FromSvgElement = (svgStr: string) => {
        return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStr)));
    };

    const textWidthCache: {
        [key: string]: number;
    } = {};

    export class ElementCellTypeBase<T = object> extends Forguncy.Plugin.CellTypeBase {
        protected uId;
        public vue;
        private _vueApp;
        private _fontDom;
        private _fontSelector: string | string[];
        private _styleContainerIdSet: Set<string> = new Set<string>();
        public vueContainer: JQuery;
        public cellType: T = <any>this.CellElement.CellType;
        private _vueInstanceCreatedPromiseResolve: () => void;
        private _vueInstanceBeforeCreatePromise = new Promise<void>(resolve => (this._vueInstanceCreatedPromiseResolve = resolve));

        public get fontDom() {
            return this._fontDom;
        }

        public set fontDom(value) {
            this._fontDom = value;
            this.setFontToDom();
        }

        public get fontSelector() {
            return this._fontSelector;
        }

        public set fontSelector(value) {
            this._fontSelector = value;
            this.setFontStyleElement();
        }

        public getLocale() {

            return {
                datepicker: {
                    now: this.getPluginResource("datepicker.now"),
                    today: this.getPluginResource("datepicker.today"),
                    cancel: this.getPluginResource("cancel"),
                    clear: this.getPluginResource("datepicker.clear"),
                    confirm: this.getPluginResource("confirm"),
                    selectDate: this.getPluginResource("datepicker.selectDate"),
                    selectTime: this.getPluginResource("datepicker.selectTime"),
                    startDate: this.getPluginResource("datepicker.startDate"),
                    startTime: this.getPluginResource("datepicker.startTime"),
                    endDate: this.getPluginResource("datepicker.endDate"),
                    endTime: this.getPluginResource("datepicker.endTime"),
                    prevYear: this.getPluginResource("datepicker.prevYear"),
                    nextYear: this.getPluginResource("datepicker.nextYear"),
                    prevMonth: this.getPluginResource("datepicker.prevMonth"),
                    nextMonth: this.getPluginResource("datepicker.nextMonth"),
                    year: this.getPluginResource("datepicker.year"),
                    month1: this.getPluginResource("datepicker.month1"),
                    month2: this.getPluginResource("datepicker.month2"),
                    month3: this.getPluginResource("datepicker.month3"),
                    month4: this.getPluginResource("datepicker.month4"),
                    month5: this.getPluginResource("datepicker.month5"),
                    month6: this.getPluginResource("datepicker.month6"),
                    month7: this.getPluginResource("datepicker.month7"),
                    month8: this.getPluginResource("datepicker.month8"),
                    month9: this.getPluginResource("datepicker.month9"),
                    month10: this.getPluginResource("datepicker.month10"),
                    month11: this.getPluginResource("datepicker.month11"),
                    month12: this.getPluginResource("datepicker.month12"),
                    weeks: {
                        sun: this.getPluginResource("datepicker.weeks.sun"),
                        mon: this.getPluginResource("datepicker.weeks.mon"),
                        tue: this.getPluginResource("datepicker.weeks.tue"),
                        wed: this.getPluginResource("datepicker.weeks.wed"),
                        thu: this.getPluginResource("datepicker.weeks.thu"),
                        fri: this.getPluginResource("datepicker.weeks.fri"),
                        sat: this.getPluginResource("datepicker.weeks.sat"),
                    },
                    months: {
                        jan: this.getPluginResource("datepicker.months.jan"),
                        feb: this.getPluginResource("datepicker.months.feb"),
                        mar: this.getPluginResource("datepicker.months.mar"),
                        apr: this.getPluginResource("datepicker.months.apr"),
                        may: this.getPluginResource("datepicker.months.may"),
                        jun: this.getPluginResource("datepicker.months.jun"),
                        jul: this.getPluginResource("datepicker.months.jul"),
                        aug: this.getPluginResource("datepicker.months.aug"),
                        sep: this.getPluginResource("datepicker.months.sep"),
                        oct: this.getPluginResource("datepicker.months.oct"),
                        nov: this.getPluginResource("datepicker.months.nov"),
                        dec: this.getPluginResource("datepicker.months.dec"),
                    }
                },
                select: {
                    loading: this.getPluginResource("loading"),
                    noData: this.getPluginResource("noData")
                },
                cascader: {
                    noMatch: this.getPluginResource("noMatch"),
                    loading: this.getPluginResource("loading"),
                    noData: this.getPluginResource("noData"),
                },
                pagination: {
                    goto: this.getPluginResource("pagination.goto"),
                    pagesize: this.getPluginResource("pagination.pagesize"),
                    total: this.getPluginResource("pagination.total"),
                    pageClassifier: this.getPluginResource("pagination.pageClassifier")
                },
                messagebox: {
                    error: this.getPluginResource("messagebox.error"),
                },
                upload: {
                    deleteTip: this.getPluginResource("upload.deleteTip"),
                    delete: this.getPluginResource("upload.delete"),
                    preview: this.getPluginResource("upload.preview"),
                    continue: this.getPluginResource("upload.continue"),
                },
                table: {
                    emptyText: this.getPluginResource("noData"),
                    confirmFilter: this.getPluginResource("table.confirmFilter"),
                    resetFilter: this.getPluginResource("table.resetFilter"),
                    clearFilter: this.getPluginResource("table.clearFilter"),
                },
                transfer: {
                    noMatch: this.getPluginResource("noMatch"),
                    noData: this.getPluginResource("noData"),
                    noCheckedFormat: this.getPluginResource("transfer.noCheckedFormat"),
                    hasCheckedFormat: this.getPluginResource("transfer.hasCheckedFormat"),
                }
            }
        }


        public createVueApp(option: any) {
            const self = this;

            if (option.beforeCreate) {
                const beforeCreate = option.beforeCreate;

                option.beforeCreate = function () {
                    self.vue = this;
                    beforeCreate();
                    self._vueInstanceCreatedPromiseResolve();
                };
            } else {
                option.beforeCreate = function () {
                    self.vue = this;
                    self._vueInstanceCreatedPromiseResolve();
                };
            }

            const vueApp = Vue.createApp(option);
            vueApp.use(window.ElementPlus, {
                locale: {
                    name: Forguncy.RS.Culture,
                    el: this.getLocale()
                }
            });
            vueApp.mount(`#${this.uId}`);
            this._vueApp = vueApp;
        }

        public watchOnFormulaResultChanged(formula: any, callback: (value: any) => void, calcImmediately?: boolean) {
            this._vueInstanceBeforeCreatePromise.then(() => (this.onFormulaResultChanged(formula, callback, calcImmediately)));
        }

        protected _cellStyle: Forguncy.Plugin.StyleMetaData = {};
        public setFontStyle(styleInfo: Forguncy.Plugin.StyleMetaData) {
            const currentStyleInfo = this._cellStyle;
            currentStyleInfo.FontFamily = styleInfo.FontFamily;
            currentStyleInfo.FontStyle = styleInfo.FontStyle;
            currentStyleInfo.FontSize = styleInfo.FontSize;
            currentStyleInfo.FontWeight = styleInfo.FontWeight;
            currentStyleInfo.Foreground = styleInfo.Foreground;
            currentStyleInfo.Strikethrough = styleInfo.Strikethrough;
            currentStyleInfo.Underline = styleInfo.Underline;
            this.setFontToDom();
            this.setFontStyleElement();
        }

        protected getStyles() {
            const styleInfo = this._cellStyle ?? {};

            const styles = {
                "font-family": styleInfo.FontFamily ?? "",
                "font-size": styleInfo.FontSize && styleInfo.FontSize > 0 ? styleInfo.FontSize : "",
                "font-style": styleInfo.FontStyle ? styleInfo.FontStyle.toLowerCase() : "",
                "font-weight": styleInfo.FontWeight ? styleInfo.FontWeight.toLowerCase() : "",
            };
            const textDecoration = [];
            if (styleInfo.Underline) {
                textDecoration.push("underline");
            }
            if (styleInfo.Strikethrough) {
                textDecoration.push("line-through");
            }

            styles["text-decoration"] = textDecoration.join(" ");
            styles["color"] = styleInfo.Foreground ? Forguncy.ConvertToCssColor(styleInfo.Foreground) : "";

            return styles;
        }

        public getStyleContainerElement(prefix?: string) {
            const id = `${this.uId}-style-${prefix}`;
            this._styleContainerIdSet.add(id);

            const el = document.getElementById(id);
            if (el) {
                return el;
            }

            const style = document.createElement("style");
            style.type = "text/css";
            style.id = id;
            document.getElementsByTagName("head")[0].appendChild(style);

            return style;
        }

        protected setFontStyleElement() {
            if (!this._fontSelector) {
                return;
            }

            const styles = this.getStyles();

            let str = "";

            Object.keys(styles).forEach((key) => {
                let value = styles[key];
                if (!value) {
                    return;
                }
                if (key === "font-size") {
                    value += "px";
                }
                str += `${key}:${value} !important;`;
            });

            const selectorArray = typeof this._fontSelector === 'string' ? [this.fontSelector] : this.fontSelector;

            const selector = (<string[]>selectorArray).map(item => `.${this.uId} ${item}`).join(",");

            this.getStyleContainerElement("font").innerHTML = `${selector}{${str}}`;
        }

        protected setFontToDom() {
            this.fontDom?.css(this.getStyles());
        }

        public static generateID(prefix = "fgc-el") {
            return `${prefix}-${new Date().getTime().toString(36)}-${Math.random().toString(36).slice(2)}`;
        }

        public createContent() {
            ElementTheme.updateCssAndAppend();

            this.uId = ElementCellTypeBase.generateID();
            // 外边加一层Div，设置ID，否则在输入值是ValidateTooltip不消失
            const container = $(`<div id=${this.ID}><div id ="${this.uId}" class="${this.uId}" style='width:100%;height:100%'></div></div>`)
                .css("width", "100%")
                .css("height", "100%");

            this._cellStyle = this.CellElement.StyleInfo;
            this.vueContainer = container;
            return container;
        }

        public addCustomClass(className) {
            this.getContainer().addClass(className);
        }

        private loop() {
            return undefined;
        }

        public setValueToElement(jelement: JQuery, value: any) {
            return (this.vue?.setValue || this.loop)(value);
        }

        public getValueFromElement() {
            return (this.vue?.getValue || this.loop)();
        }
        public disable() {
            super.disable();
            this.onIsDisabledChanged();
        }

        public enable() {
            super.enable();
            this.onIsDisabledChanged();
        }

        private onIsDisabledChanged() {
            if (!this.vue) {
                return;
            }

            if (this.isDisabled()) {
                this.vue.disable?.();
            } else {
                this.vue.enable?.();
            }
        }

        public setReadOnly(value: boolean): void {
            super.setReadOnly(value);
            return (this.vue?.setReadOnly || this.loop)(this.isReadOnly());
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            this.setFontToDom();
            this.setReadOnly(info.isReadOnly);

            if (info.isDisabled) {
                this.disable();
            }
            else {
                this.enable();
            }
            if (this.vue?.setValue) {
                this.vue.setValue(info.value);
            }
        }
        public toNumber(value) {
            if (value === null || value === undefined || value === "") {
                return undefined;
            }
            const number = Number(value);
            if (isNaN(number)) {
                return undefined;
            }
            return number;
        }

        private _destroy() {
            this._vueApp?.unmount();
            this._fontDom = null;
            this.fontSelector = null;
            this._styleContainerIdSet.forEach(eid => document.getElementById(eid)?.remove());
        }

        public destroy() {
            this._destroy();
            super.destroy();
        }

        public onDestroyInListView(context: Forguncy.Plugin.ListViewContext) {
            this._destroy();
            super.onDestroyInListView(context);
        }

        public getIconComponent(icon: Icon, callback: Function) {
            this.getIcon(icon, (result) => {
                if (result.isSvg) {
                    callback(Vue.h(iconComponent, { icon: result.icon }), result);
                }
                else {
                    callback(Vue.h(imageComponent, { src: result.icon }), result);
                }
            });
        }
        public getIcon(icon: Icon, callback: (result: IconResult) => void): void {
            ElementCellTypeBase.getIcon(icon, callback);
        }

        public static getIcon(icon: Icon, callback: (result: IconResult) => void): void {
            if (icon) {
                if (typeof (icon) === "string") {
                    let src = <string>icon;

                    if (this.isAttachment(src)) {
                        // 文件支持folder，所以这里需要对路径以及文件名进行编码
                        src = this.convertToRealPath(src);
                        const splitFileName = src.split("/").map(item => encodeURIComponent(item));
                        src = splitFileName.join("/");
                        src = Forguncy.Helper.SpecialPath.getUploadImageFolderPathInServer() + src;
                    }
                    if (src.endsWith(".svg")) {
                        Forguncy.ImageHelper.requestSvg(src, (svgNode) => {
                            if (svgNode) {
                                const svg = $(svgNode);
                                Forguncy.ImageHelper.preHandleSvg(svg, null);
                                callback({
                                    "icon": svg[0].outerHTML,
                                    isSvg: true
                                });
                            }
                            else {
                                callback({
                                    icon: src,
                                    isSvg: false
                                });
                            }
                        });
                    }
                    else {
                        callback({
                            icon: src,
                            isSvg: false
                        });
                    }
                }
            }
            if (!icon?.Name) {
                return;
            }
            let src: string;
            if (icon.BuiltIn) {
                src = Forguncy.Helper.SpecialPath.getBuiltInImageFolderPath() + icon.Name;
            }
            else {
                src = Forguncy.Helper.SpecialPath.getImageEditorUploadImageFolderPath() + encodeURIComponent(icon.Name);
            }
            if (Forguncy.ImageDataHelper.IsSvg(src)) {
                Forguncy.ImageHelper.requestSvg(src, (svgNode) => {
                    const svg = $(svgNode);
                    Forguncy.ImageHelper.preHandleSvg(svg, icon.UseCellTypeForeColor ? "currentColor" : icon.Color);
                    callback({
                        "icon": svg[0].outerHTML,
                        isSvg: true
                    });
                });
            }
            else {
                callback({
                    icon: src,
                    isSvg: false
                });
            }
        }

        static isAttachment(src: string): boolean {
            if (typeof src !== "string") {
                return false;
            }
            src = src.toLowerCase();
            if (src.indexOf("http") === 0) {
                return false;
            }
            src = this.getFileName(src);
            if (src.length < 37 || src[36] !== "_") {
                return false;
            }
            // FORGUNCY-5372 [VideoPlayer]External video set as the FilePreviewer cell, the video cannot play in runtime
            //if (src[src.length - 1] !== "|") {
            //    return false;
            //}
            // ---------------------
            return true;
        }

        static convertToRealPath(path: string) {
            return path ? path.replace(/[\\/]/g, '/') : path;
        }

        static getFileName(path: string): string {
            if (path && typeof path === 'string') {
                const parts = this.convertToRealPath(path).split('/');
                return parts[parts.length - 1];
            }
            return path;
        }

        public isEmpty(v: any) {
            return v === null || v === undefined || v === "";
        }

        public refreshUI() {
            (this.vue?.$forceUpdate || this.loop)();
        }

        public isValidDate(date: any) {
            return date instanceof Date && !isNaN(date.getTime());
        }

        public getCustomSlotByPath(slotPath: SlotPath): string {
            const slot = this.getPropertyByPath((<any>window).FgcElement, slotPath.split("."));
            let slotStr = "";
            if (slot) {
                const classNames = this.CellElement.CssClassName?.split(" ") ?? [];
                for (const name of classNames) {
                    const selectSlotFunc = slot[name];
                    slotStr = selectSlotFunc ? selectSlotFunc() : "";
                    slotStr = typeof slotStr === "string" ? slotStr : "";
                    break;
                }
            }

            return slotStr;
        }

        public getPropertyByPath(target: any, pathes: Array<string>): any {
            let result = target ?? {};
            for (const item of pathes) {
                const property = result[item];
                if (property !== undefined) {
                    result = property;
                } else {
                    return null;
                }
            }
            return result;
        }

        public isPlainObject(obj: any): boolean {
            return Object.prototype.toString.call(obj) === "[object Object]";
        }

        public format(value: any) {
            if (this.CellElement?.StyleInfo?.Formatter) {
                const formatedResult = Forguncy.FormatHelper.format(this.CellElement.StyleInfo.Formatter, value);
                return formatedResult.text;
            }
            return value?.toString();
        }

        public getTextWidth(value: any, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            const key = value + "," + cellStyle.font;
            if (!textWidthCache[key]) {
                textWidthCache[key] = super.getAutoFitWidthInListView(value, value, cellStyle, context);
            }
            return textWidthCache[key];
        }
    }

    export enum SlotPath {
        selectPrefix = "SelectSlots.Prefix",
        selectOption = "SelectSlots.Option",
        datePickerRangeSeparater = "DatePickerSlots.RangeSeparater",
        datePickerCell = "DatePickerSlots.Cell",
        cascaderNode = "CascaderSlots.Node",
        calendarCell = "CalendarSlots.Cell",
        calendarHeader = "CalendarSlots.Header",
        menuItemContent = "MenuItemSlots.Content",
        backTopContent = "BackTopSlots.Content",
        tableColumnContent = "TableColumnSlots.Content",
        treeNode = "TreeNodeSlots.Node",
    }

    export interface IconResult {
        icon: string;
        isSvg: boolean;
    }

    export interface IInputCellTypeBaseParam {
        TabIndex: number;
        DisableTabOrder?: boolean;
    }

    export class InputCellTypeBase<T = object> extends ElementCellTypeBase<T> {
        private _inputTextCache: string;
        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            this._inputTextCache = this.getValueFromElement()?.toString();
            this.getContainer().keyup(() => {
                if (this._inputTextCache !== this.getValueFromElement()?.toString()) {
                    this.hideValidateTooltip();
                }
                this._inputTextCache = this.getValueFromElement()?.toString();
            });
            super.onPageLoaded(info);
        }
        public setValueToElement(jElement: JQuery, value: any) {
            super.setValueToElement(jElement, value);
            this._inputTextCache = this.getValueFromElement()?.toString();
        }
    }

    export class SupportDataSourceCellType {

        public static refreshData(cellType: ElementCellTypeBase, bindingDataSourceModel, callBack, options: Forguncy.Plugin.queryDataOption = null) {
            this.refreshDataWithOption(cellType, bindingDataSourceModel, callBack, options);
        }

        public static refreshDataWithOption(cellType: ElementCellTypeBase, bindingDataSourceModel, callBack, options: Forguncy.Plugin.queryDataOption, watchOnDependenceChange: boolean = true, userAction = false) {
            cellType.getBindingDataSourceValue(bindingDataSourceModel, options, (dataSource, userAction) => {
                callBack(dataSource, userAction);
            }, !cellType.isInListView);
        }
    }

    export class TagPaintHelper {
        private iconSize: number = 12;
        private iconMargin: number = 5;

        constructor(
            public cellType: InputCellTypeBase,
            public itemPadding: number,
            public itemHeight: number,
            public itemSpace: number,
            public tagColorInfos: TagColorInfo[],
            public separator: string,
            public distinctItems: boolean,
            public wrapItems: boolean,
            public allowDelete: boolean,
            public verticalCenter: boolean,
            public collapseTags: boolean
        ) {
            if (this.collapseTags) {
                this.wrapItems = false;
                this.verticalCenter = false;
            }
        }

        public static getItems(value: any, separator: string, distinct: boolean): any[] {
            if (value || value === 0) {
                let strItems = (value + "").split(separator).filter(i => i !== "");
                if (distinct) {
                    strItems = TagPaintHelper.distinct(strItems);
                }
                return strItems;
            }
            else {
                return [];
            }
        }

        private static distinct(arr): any[] {
            const result = [];
            const obj = {};
            for (const i of arr) {
                if (obj[i]) {
                    continue;
                }
                obj[i] = true;
                result.push(i);
            }
            return result;
        }

        public getItemWidth(item: any, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, showIcon: boolean) {
            return this.getItemWidthInfo(item, cellStyle, context, showIcon).itemWidth;
        }

        private _tagPaintInfoCache: {
            [row: string]: TagPaintInfo;
        } = {};
        public getTagPaintInfoFromCache(row: number): TagPaintInfo {
            return this._tagPaintInfoCache[row];
        }

        public getTagPaintInfo(value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext): TagPaintInfo {
            let info = this._tagPaintInfoCache[context.rowIndex];
            const showIcon = this.showIcon(context);
            const key = [value, cellStyle?.font, JSON.stringify(cellRect), showIcon].join(',');
            if (!info || info.key !== key) {
                info = this._tagPaintInfoCache[context.rowIndex] = <TagPaintInfo>{
                    value: value,
                    key: key,
                    items: this.collapseTags ?
                        this.createCollapseTagItemPaintInfos(value, cellRect, cellStyle, context, showIcon) :
                        this.createTagItemPaintInfos(value, cellRect, cellStyle, context, showIcon)
                };
            }
            return info;
        }

        public showIcon(context: Forguncy.Plugin.ListViewContext) {
            return this.allowDelete &&
                !context.cellState.isDisabled &&
                !context.cellState.isInvisible &&
                !context.cellState.isReadOnly;
        }

        private createTagItemPaintInfos(value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, showIcon: boolean) {
            const infos = this.convertValueToTagInfos(value, context);
            this.updateTagItemPaintInfos(infos, cellRect, cellStyle, context, showIcon);
            return infos;
        }

        private convertValueToTagInfos(value: any, context: Forguncy.Plugin.ListViewContext) {
            const items = TagPaintHelper.getItems(value, this.separator, this.distinctItems);
            return items.map((value, index) => {
                const text = this.cellType.getTextByValue(value, context);
                if (text === null || text === undefined || text === '') {
                    return null;
                } else {
                    return <TagItemPaintInfo>{
                        value: value,
                        text: text
                    };
                }
            }).filter(n => !!n);
        }

        private updateTagItemPaintInfos(infos: TagItemPaintInfo[], cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, showIcon: boolean) {
            const tagColorInfos = this.tagColorInfos;
            const padding = 2;//不画的太贴近cell边框
            const h = this.itemHeight;
            const startX = cellRect.x + padding;
            const endX = cellRect.x + cellRect.width - padding;
            let x = startX;
            let y = this.wrapItems ?
                (cellRect.y + padding) :
                (cellRect.y + (cellRect.height - h) / 2);
            let rowCount = 1;
            infos.forEach((info, index) => {
                const showItemIcon = showIcon && !info.isCountTag;
                info.color = tagColorInfos[index % tagColorInfos.length];
                let { itemWidth, textWidth } = this.getItemWidthInfo(info.text, cellStyle, context, showItemIcon);
                let widthNotEnough = false;
                if (info.maxTextWidth !== undefined && textWidth > info.maxTextWidth) {
                    widthNotEnough = true;
                    itemWidth -= (textWidth - info.maxTextWidth);
                    textWidth = info.maxTextWidth;
                }
                if (this.wrapItems && x > startX && x + itemWidth > endX) {
                    x = cellRect.x + padding;
                    y += h + this.itemSpace;
                    rowCount++;
                }
                const rect = <Forguncy.Plugin.Rect>{
                    x: x,
                    y: y,
                    width: itemWidth,
                    height: h
                };
                info.rect = rect;
                if (textWidth > 0) {
                    info.textRect = <Forguncy.Plugin.Rect>{
                        x: rect.x,
                        y: rect.y,
                        width: textWidth,
                        height: rect.height
                    };
                }
                if (showItemIcon) {
                    info.iconRect = <Forguncy.Plugin.Rect>{
                        x: rect.x + textWidth,
                        y: rect.y,
                        width: this.iconSize,
                        height: rect.height
                    };
                }
                if (widthNotEnough) {
                    info.hAlign = Forguncy.Plugin.ListviewHorizontalAlign.left;
                }
                x += itemWidth + this.itemSpace;
            });
            this.offsetItems(infos, rowCount, cellRect);
            return infos;
        }

        private createCollapseTagItemPaintInfos(value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, showIcon: boolean) {
            let infos = this.convertValueToTagInfos(value, context);
            if (infos.length === 0) {
                return infos;
            }

            let maxTextWidth = cellRect.width - (showIcon ? (this.iconSize + this.iconMargin) : 0);
            let countTagWidth = 0;
            if (infos.length > 1) {
                const countText = '+ ' + (infos.length - 1);
                countTagWidth = this.getItemWidthInfo(countText, cellStyle, context, false).itemWidth;
                maxTextWidth -= (countTagWidth + this.itemSpace);
                const firstItem = infos.splice(0, 1)[0];
                infos = [
                    firstItem,
                    <TagItemPaintInfo>{
                        value: infos.map(i => i.value).join(','),
                        text: countText,
                        isCountTag: true
                    }];
            }
            infos[0].maxTextWidth = Math.max(0, maxTextWidth);
            this.updateTagItemPaintInfos(infos, cellRect, cellStyle, context, showIcon);
            return infos;
        }

        private offsetItems(infos: TagItemPaintInfo[], rowCount: number, cellRect: Forguncy.Plugin.Rect) {
            if (!this.verticalCenter) {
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

        private getItemWidthInfo(item: any, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, showIcon: boolean): ItemWidthInfo {
            const textWidth = this.itemPadding +
                this.cellType.getTextWidth(item, cellStyle, context) +
                (showIcon ? this.iconMargin : this.itemPadding);
            let itemWidth = textWidth;
            if (showIcon) {
                itemWidth += this.iconSize + this.iconMargin;
            }
            return <ItemWidthInfo>{
                itemWidth: itemWidth,
                textWidth: textWidth
            };
        }

        public paintTagItem(ctx: CanvasRenderingContext2D, context: Forguncy.Plugin.ListViewContext, item: TagItemPaintInfo, isHover: boolean = false) {
            ctx.beginPath();
            (<any>ctx).roundRect(item.rect.x, item.rect.y, item.rect.width, item.rect.height, 4);
            ctx.strokeStyle = item.color.borderColor;
            ctx.stroke();

            ctx.fillStyle = item.color.backColor;
            ctx.fill();
            ctx.closePath();

            if (item.iconRect) {
                if (isHover) {
                    const centerX = item.iconRect.x + item.iconRect.width / 2;
                    const centerY = item.iconRect.y + item.iconRect.height / 2;
                    const radius = this.iconSize / 2+2;

                    ctx.beginPath();
                    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                    ctx.fillStyle = item.color.foreColor;
                    ctx.fill();   
                }

                const color = isHover ? "#ffffff" : item.color.foreColor;
                const url = Forguncy.Helper.SpecialPath.getPluginRootPath("2CCB2F02-D923-491E-94E4-72C9BD8C5ABE") +
                    "Resources/images/close3.svg";
                context.drawingHelper.paintSvg(url, color, ctx, item.iconRect, context);
            }
        }
    }

    export interface TagPaintInfo {
        value: any;
        key: any;
        items: TagItemPaintInfo[];
    }

    export interface TagItemPaintInfo {
        value: string;
        text: string;
        color: TagColorInfo;
        rect: Forguncy.Plugin.Rect;
        textRect?: Forguncy.Plugin.Rect;
        iconRect?: Forguncy.Plugin.Rect;
        isCountTag?: boolean;
        maxTextWidth?: number;
        hAlign?: Forguncy.Plugin.ListviewHorizontalAlign;
    }

    interface ItemWidthInfo {
        itemWidth: number;
        textWidth: number;
    }

    export interface TagColorInfo {
        foreColor: string;
        backColor: string;
        borderColor: string;
    }
}
