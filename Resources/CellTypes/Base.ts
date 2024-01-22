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

    export class ElementCellTypeBase<T = object> extends Forguncy.Plugin.CellTypeBase {
        protected uId;
        public vue;
        private _vueApp;
        private _fontDom;
        private _fontSelector: string | string[];
        private _styleContainerIdSet: Set<string> = new Set<string>();
        public vueContainer: JQuery;
        public cellType: T = <any>this.CellElement.CellType;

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
                colorpicker: {
                    confirm: this.localizationResourceProxy["colorpicker.confirm"],
                    clear: this.localizationResourceProxy["colorpicker.clear"]
                },
                datepicker: {
                    now: this.localizationResourceProxy["datepicker.now"],
                    today: this.localizationResourceProxy["datepicker.today"],
                    cancel: this.localizationResourceProxy["datepicker.cancel"],
                    clear: this.localizationResourceProxy["datepicker.clear"],
                    confirm: this.localizationResourceProxy["datepicker.confirm"],
                    selectDate: this.localizationResourceProxy["datepicker.selectDate"],
                    selectTime: this.localizationResourceProxy["datepicker.selectTime"],
                    startDate: this.localizationResourceProxy["datepicker.startDate"],
                    startTime: this.localizationResourceProxy["datepicker.startTime"],
                    endDate: this.localizationResourceProxy["datepicker.endDate"],
                    endTime: this.localizationResourceProxy["datepicker.endTime"],
                    prevYear: this.localizationResourceProxy["datepicker.prevYear"],
                    nextYear: this.localizationResourceProxy["datepicker.nextYear"],
                    prevMonth: this.localizationResourceProxy["datepicker.prevMonth"],
                    nextMonth: this.localizationResourceProxy["datepicker.nextMonth"],
                    year: this.localizationResourceProxy["datepicker.year"],
                    month1: this.localizationResourceProxy["datepicker.month1"],
                    month2: this.localizationResourceProxy["datepicker.month2"],
                    month3: this.localizationResourceProxy["datepicker.month3"],
                    month4: this.localizationResourceProxy["datepicker.month4"],
                    month5: this.localizationResourceProxy["datepicker.month5"],
                    month6: this.localizationResourceProxy["datepicker.month6"],
                    month7: this.localizationResourceProxy["datepicker.month7"],
                    month8: this.localizationResourceProxy["datepicker.month8"],
                    month9: this.localizationResourceProxy["datepicker.month9"],
                    month10: this.localizationResourceProxy["datepicker.month10"],
                    month11: this.localizationResourceProxy["datepicker.month11"],
                    month12: this.localizationResourceProxy["datepicker.month12"],
                    week: this.localizationResourceProxy["datepicker.week"],
                    weeks: {
                        sun: this.localizationResourceProxy["datepicker.weeks.sun"],
                        mon: this.localizationResourceProxy["datepicker.weeks.mon"],
                        tue: this.localizationResourceProxy["datepicker.weeks.tue"],
                        wed: this.localizationResourceProxy["datepicker.weeks.wed"],
                        thu: this.localizationResourceProxy["datepicker.weeks.thu"],
                        fri: this.localizationResourceProxy["datepicker.weeks.fri"],
                        sat: this.localizationResourceProxy["datepicker.weeks.sat"],
                    },
                    months: {
                        jan: this.localizationResourceProxy["datepicker.months.jan"],
                        feb: this.localizationResourceProxy["datepicker.months.feb"],
                        mar: this.localizationResourceProxy["datepicker.months.mar"],
                        apr: this.localizationResourceProxy["datepicker.months.apr"],
                        may: this.localizationResourceProxy["datepicker.months.may"],
                        jun: this.localizationResourceProxy["datepicker.months.jun"],
                        jul: this.localizationResourceProxy["datepicker.months.jul"],
                        aug: this.localizationResourceProxy["datepicker.months.aug"],
                        sep: this.localizationResourceProxy["datepicker.months.sep"],
                        oct: this.localizationResourceProxy["datepicker.months.oct"],
                        nov: this.localizationResourceProxy["datepicker.months.nov"],
                        dec: this.localizationResourceProxy["datepicker.months.dec"],
                    }
                },
                select: {
                    loading: this.localizationResourceProxy["select.loading"],
                    noMatch: this.localizationResourceProxy["select.noMatch"],
                    noData: this.localizationResourceProxy["select.noData"],
                    placeholder: this.localizationResourceProxy["select.placeholder"],
                },
                cascader: {
                    noMatch: this.localizationResourceProxy["cascader.noMatch"],
                    loading: this.localizationResourceProxy["cascader.loading"],
                    placeholder: this.localizationResourceProxy["cascader.placeholder"],
                    noData: this.localizationResourceProxy["cascader.noData"],
                },
                pagination: {
                    goto: this.localizationResourceProxy["pagination.goto"],
                    pagesize: this.localizationResourceProxy["pagination.pagesize"],
                    total: this.localizationResourceProxy["pagination.total"],
                    pageClassifier: this.localizationResourceProxy["pagination.pageClassifier"],
                    deprecationWarning: this.localizationResourceProxy["pagination.deprecationWarning"],
                },
                messagebox: {
                    title: this.localizationResourceProxy["messagebox.title"],
                    confirm: this.localizationResourceProxy["messagebox.confirm"],
                    cancel: this.localizationResourceProxy["messagebox.cancel"],
                    error: this.localizationResourceProxy["messagebox.error"],
                },
                upload: {
                    deleteTip: this.localizationResourceProxy["upload.deleteTip"],
                    delete: this.localizationResourceProxy["upload.delete"],
                    preview: this.localizationResourceProxy["upload.preview"],
                    continue: this.localizationResourceProxy["upload.continue"],
                },
                table: {
                    emptyText: this.localizationResourceProxy["table.emptyText"],
                    confirmFilter: this.localizationResourceProxy["table.confirmFilter"],
                    resetFilter: this.localizationResourceProxy["table.resetFilter"],
                    clearFilter: this.localizationResourceProxy["table.clearFilter"],
                    sumText: this.localizationResourceProxy["table.sumText"],
                },
                tree: {
                    emptyText: this.localizationResourceProxy["tree.emptyText"],
                },
                transfer: {
                    noMatch: this.localizationResourceProxy["transfer.noMatch"],
                    noData: this.localizationResourceProxy["transfer.noData"],
                    titles: this.localizationResourceProxy["transfer.titles"],
                    filterPlaceholder: this.localizationResourceProxy["transfer.filterPlaceholder"],
                    noCheckedFormat: this.localizationResourceProxy["transfer.noCheckedFormat"],
                    hasCheckedFormat: this.localizationResourceProxy["transfer.hasCheckedFormat"],
                },
                image: {
                    error: this.localizationResourceProxy["image.error"],
                },
                pageHeader: {
                    title: this.localizationResourceProxy["pageHeader.title"],
                },
                popconfirm: {
                    confirmButtonText: this.localizationResourceProxy["popconfirm.confirmButtonText"],
                    cancelButtonText: this.localizationResourceProxy["popconfirm.cancelButtonText"],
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
                };
            } else {
                option.beforeCreate = function () {
                    self.vue = this;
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

        public destroy() {
            this._vueApp?.unmount();
            this._fontDom = null;
            this.fontSelector = null;
            this._styleContainerIdSet.forEach(eid => document.getElementById(eid)?.remove());
            super.destroy();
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
            if (icon) {
                if (typeof (icon) === "string") {
                    let src = <string>icon;

                    if (this.isAttachment(src)) {
                        src = Forguncy.Helper.SpecialPath.getUploadImageFolderPathInServer() + encodeURIComponent(src);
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

        public isAttachment(src: string): boolean {
            if (typeof src !== "string") {
                return false;
            }
            src = src.toLowerCase();
            if (src.indexOf("http") === 0) {
                return false;
            }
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
            this.setTabIndexToElement();
            super.onPageLoaded(info);
        }
        public setValueToElement(jElement: JQuery, value: any) {
            super.setValueToElement(jElement, value);
            this._inputTextCache = this.getValueFromElement()?.toString();
        }
        private setTabIndexToElement() {
            if (!this.cellType) {
                return;
            }
            if (this.shouldEnableTabIndex()) {
                const inputCellType = <any>this.cellType as IInputCellTypeBaseParam;
                $('button, input, a, textarea', `#${this.ID}`).attr("tabindex", inputCellType.DisableTabOrder ? -1 : inputCellType.TabIndex);
            }
        }
    }

    export class SupportDataSourceCellType {

        public static refreshData(cellType: ElementCellTypeBase, bindingDataSourceModel, callBack, options: Forguncy.Plugin.queryDataOption = null) {
            this.refreshDataWithOption(cellType, bindingDataSourceModel, callBack, options);
        }

        public static refreshDataWithOption(cellType: ElementCellTypeBase, bindingDataSourceModel, callBack, options: Forguncy.Plugin.queryDataOption, watchOnDependenceChange: boolean = true, userAction = false) {
            cellType.getBindingDataSourceValue(bindingDataSourceModel, options, (dataSource, userAction) => {
                callBack(dataSource, userAction);
            }, true);
        }
    }
}
