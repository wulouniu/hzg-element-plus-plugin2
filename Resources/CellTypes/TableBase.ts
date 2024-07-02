/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    export interface CheckBoxSettings {
        Label: string;
        showIndeterminate: boolean;
    }
    export interface ImageSettings {
        fit: "fill" | "contain" | "cover" | "none" | "scale-down";
        height: number;
        showPreviewWhenClick; bool;
    }
    export enum ProgressStatus {
        none,
        success,
        exception,
        warning,
    }
    export interface ProgressSettings {
        strokeWidth: number;
        status: ProgressStatus;
        color: "Accent 1";
        showText: boolean;
        textInside: boolean;
    }
    export interface RateSettings {
        max: number;
    }
    export interface TagItem {
        label: string;
        color: string;
        border: string;
        background: string;
        itemSpace: number;
        cursor: string;
        onClick: () => void;
    }
    export interface TagSettings {
        ClickCommand: Forguncy.Plugin.ICustomCommandObject;
        ColorList: { color: string }[];
        separator: ",|/|>";
        size: "large" | "default" | "small";
        effect: "dark" | "light" | "plain";
        itemSpace: number;
        distinct: boolean;
        hit: boolean;
    }
    export interface ICellTypeColumn {
        cellType: "default" | "checkBox" | "image" | "progress" | "rate" | "tag";
        cellTypeSettings: any;
    }

    function isEmpty(v: any) {
        return v === null || v === undefined || v === "";
    }
    export const TableCheckBoxCellType = {
        name: "fgcEl-table-checkBox",
        template: `
<el-checkbox disabled
             class="fgc-el-table-checkBox"
             :style="this.getStyle()"
             :label="this.getLabel()"
             :indeterminate='this.getCheckBoxCellIndeterminate()'
             :model-value='this.getCheckBoxCellChecked()'/>`,
        props: {
            settings: Object,
            data: Object,
            style: Object,
        },
        methods: {
            getCheckBoxCellChecked() {
                const value = this.data.value;
                if (isEmpty(value)) {
                    return "";
                }
                return !!value;
            },
            getCheckBoxCellIndeterminate() {
                const value = this.data.value;
                if (!this.settings.showIndeterminate) {
                    return false;
                }
                return isEmpty(value);
            },
            getLabel() {
                return (<any>Forguncy.Plugin).LocalizationResourceHelper.getApplicationResource(this.settings.Label);
            },
            getStyle() {
                if (this.style) {
                    var colStyle = TableStyleHelper.createStyle(this.style) ?? {};
                    colStyle.backgroundColor = undefined;
                    return colStyle;
                }
                return {};
            }
        }
    };

    export const TableImageCellType = {
        name: "fgcEl-table-image",
        template: `
<el-image
    :style="{
        display: 'flex',
        flex: 1,
        height: this.getHeight()
    }"
    :preview-teleported="true"
    :hide-on-click-modal = "true"
    :close-on-press-escape="true"
    :preview-src-list="this.getImageCellSrcList()"
    :fit='settings.fit'
    :src='this.getImageCellSrc()'>
        <template #error>
            <div class="image-slot" style="width:16px;height:16px;margin:auto">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" ><path fill="currentColor" d="M160 160v704h704V160zm-32-64h768a32 32 0 0 1 32 32v768a32 32 0 0 1-32 32H128a32 32 0 0 1-32-32V128a32 32 0 0 1 32-32"></path><path fill="currentColor" d="M384 288q64 0 64 64t-64 64q-64 0-64-64t64-64M185.408 876.992l-50.816-38.912L350.72 556.032a96 96 0 0 1 134.592-17.856l1.856 1.472 122.88 99.136a32 32 0 0 0 44.992-4.864l216-269.888 49.92 39.936-215.808 269.824-.256.32a96 96 0 0 1-135.04 14.464l-122.88-99.072-.64-.512a32 32 0 0 0-44.8 5.952z"></path></svg>
            </div>
        </template>
</el-image>`,
        props: {
            settings: Object,
            data: Object,
        },
        methods: {
            getImageCellSrc() {
                const value = this.data.value;
                if (isEmpty(value)) {
                    return null;
                }
                let src = "";
                ElementCellTypeBase.getIcon(value, (result) => {
                    src = result.icon;
                });
                return src;
            },
            getImageCellSrcList() {
                if (!this.settings.showPreviewWhenClick) {
                    return undefined;
                }
                let src = "";
                const value = this.data.value;
                ElementCellTypeBase.getIcon(value, (result) => {
                    src = result.icon;
                });
                if (src) {
                    return [src];
                }
                return [];
            },
            getHeight() {
                if (this.settings.height) {
                    return this.settings.height + "px";
                }
                else {
                    return "100%";
                }
            }
        }
    };

    export const TableProgressCellType = {
        name: "fgcEl-table-progress",
        template: `

<el-progress class="fgc-el-table-progress"
             :style = "this.getStyle()"
             :status= "this.getSatus()"
             :color= "this.getColor()"
             :stroke-width= "settings.strokeWidth"
             :text-inside= "!!settings.textInside && !!settings.showText"
             :show-text= "!!settings.showText"
             :percentage='this.getProgressCellPercentage()'/>`,
        props: {
            settings: Object,
            data: Object,
            style: Object,
        },
        methods: {
            getProgressCellPercentage() {
                const value = this.data.value
                const numberValue = Number(value);
                return isNaN(numberValue) ? value : numberValue;
            },
            getSatus() {
                return this.settings.status === ProgressStatus.none ? undefined : ProgressStatus[this.settings.status];
            },
            getColor() {
                return this.settings.status === ProgressStatus.none ? Forguncy.ConvertToCssColor(this.settings.color) : undefined;
            },
            getStyle() {
                let resultStyle = <any>{
                    width: "100%"
                }
                if (this.style) {
                    const colStyle = TableStyleHelper.createStyle(this.style);
                    colStyle.backgroundColor = undefined;
                    if (colStyle) {
                        resultStyle = { ...resultStyle, ...colStyle };
                    }
                }
                return resultStyle;
            }
        }
    };

    export const TableRateCellType = {
        name: "fgcEl-table-rate",
        template: `
<el-rate :max= settings.max
         disabled
         :model-value='this.getRateCellValue()'/>`,
        props: {
            settings: Object,
            data: Object,
        },
        methods: {
            getRateCellValue() {
                const value = this.data.value;
                const max = this.settings.max;
                return Math.min(value, max);
            },
        }
    };

    export const TableTagCellType = {
        name: "fgcEl-table-tag",
        template: `
<div :style="this.getContainerStyle()" class="fgc-tag-container">
    <el-tag
        v-for="item in this.getTagCellItems()"
        :key="item.key"
        :size="settings.size"
        :effect="settings.effect"
        :hit = "settings.hit"
        disableTransitions
        :color="item.background"
        :style="{marginRight:item.itemSpace+'px',cursor:item.cursor, borderColor:item.border, color: item.color}"
        @click="item.onClick"
        >
                {{ item.label }}
    </el-tag>
</div>`,
        props: {
            settings: Object,
            data: Object,
        },
        methods: {
            getTagCellItems() {
                const settings = this.settings;
                const value = this.data.value;
                if (value || value === 0) {
                    let strItems = (value + "").split(settings.separator).filter(i => i !== "");
                    if (settings.distinct) {
                        strItems = this.tagCellDistinct(strItems);
                    }
                    const colorList = settings.ColorList;
                    return strItems.map((value, index, array) => <TagItem>{
                        key: settings.distinct ? value : index,
                        label: value,
                        background: this.getTagItemBackground(colorList[index % colorList.length].color, settings.effect),
                        color: this.getTagItemColor(colorList[index % colorList.length].color, settings.effect),
                        border: this.getTagItemBorder(colorList[index % colorList.length].color, settings.effect, settings.hit),
                        itemSpace: index !== array.length - 1 ? settings.itemSpace : 0,
                        cursor: settings.ClickCommand?.Commands?.length ? "pointer" : "",
                        onClick: () => {
                            if (settings.ClickCommand?.Commands?.length) {
                                if (this.settings.onTagClick) {
                                    this.settings.onTagClick(value);
                                }
                                this.$emit('tag-click', settings, value);
                            }
                        }
                    });
                }
                else {
                    return [];
                }
            },
            tagCellDistinct(arr): any[] {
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
            },
            getTagItemBorder(color: string, effect: string, hit: boolean) {
                color = Forguncy.ConvertToCssColor(color);
                if (hit) {
                    return color;
                }
                switch (effect) {
                    case "dark":
                        return color;
                    case "light":
                        return Forguncy.ColorHelper.UpdateTint(color, 0.8, 255);
                    case "plain":
                        return Forguncy.ColorHelper.UpdateTint(color, 0.6, 255);
                    default:
                }
            },
            getTagItemColor(color: string, effect: string) {
                color = Forguncy.ConvertToCssColor(color);
                switch (effect) {
                    case "dark":
                        return "#fff";
                    case "light":
                        return color;
                    case "plain":
                        return color;
                    default:
                }
            },
            getTagItemBackground(color: string, effect: string) {
                color = Forguncy.ConvertToCssColor(color);
                switch (effect) {
                    case "dark":
                        return color;
                    case "light":
                        return Forguncy.ColorHelper.UpdateTint(color, 0.9, 255);
                    case "plain":
                        return "#fff";
                    default:
                }
            },
            getContainerStyle() {
                return {
                    display: "inline-flex"
                }
            }
        }
    };

    export class TableCellTypeHelper {
        public static getCellTypeSlot(columns: ICellTypeColumn[]) {
            let slot = "";
            slot += this.getCheckboxTemplate();
            slot += this.getImageTemplate();
            slot += this.getProgressTemplate();
            slot += this.getRateTemplate();
            slot += this.getTagTemplate();
            return slot;
        }

        public static getCellRenderer(item: ICellTypeColumn, cellType: ElementCellTypeBase) {
            let component;
            if (item.cellType === "checkBox") {
                component = TableCheckBoxCellType;
            }
            else if (item.cellType === "image") {
                component = TableImageCellType;
            }
            else if (item.cellType === "progress") {
                component = TableProgressCellType;
            }
            else if (item.cellType === "rate") {
                component = TableRateCellType;
            }
            else if (item.cellType === "tag") {
                component = TableTagCellType;
                item.cellTypeSettings.onTagClick = (value) => {
                    if (item.cellTypeSettings.ClickCommand?.Commands?.length) {
                        const initValue = {};
                        initValue[item.cellTypeSettings.ClickCommand.ParamProperties["itemName"]] = value;
                        cellType.executeCustomCommandObject(item.cellTypeSettings.ClickCommand, initValue);
                    }
                }
            }
            if (component) {
                return (data) => {
                    return Vue.h(component, {
                        settings: item.cellTypeSettings,
                        data: { value: data.cellData }
                    });
                }
            }
        }

        static getCheckboxTemplate() {
            return `
<fgcEl-table-checkBox v-if="item.cellType == 'checkBox'"
    :settings = "item.cellTypeSettings"
    :style = "item.colStyle"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getImageTemplate() {
            return `
<fgcEl-table-image v-if="item.cellType == 'image'"
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getProgressTemplate() {
            return `
<fgcEl-table-progress  v-if="item.cellType == 'progress'"
    :style = "item.colStyle"
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getRateTemplate() {
            return `
<fgcEl-table-rate v-if="item.cellType == 'rate'"
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getTagTemplate() {
            return `
<fgcEl-table-tag v-if="item.cellType == 'tag'"
    @tag-click= "tagItemClick"
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
    }

    export class TableStyleHelper {
        public static getAlignment(align: ForguncyCellHorizontalAlignment) {
            if (align === ForguncyCellHorizontalAlignment.Center) {
                return "center";
            }
            else if (align === ForguncyCellHorizontalAlignment.Right) {
                return "right";
            }
            else {
                return "left";
            }
        }
        public static createStyle(colStyle: any): CSSProperties {
            const style = <CSSProperties>{};
            if (colStyle.FontSize && colStyle.FontSize > 0) {
                style.fontSize = colStyle.FontSize + "px";
            }
            if (colStyle.BackgroundStr) {
                style.backgroundColor = Forguncy.ConvertToCssColor(colStyle.BackgroundStr);
            }
            if (colStyle.FontFamily) {
                style.fontFamily = colStyle.FontFamily;
            }
            if (colStyle.FontWeight === "Bold") {
                style.fontWeight = "bold";
            }
            if (colStyle.ForegroundStr) {
                style.color = Forguncy.ConvertToCssColor(colStyle.ForegroundStr);
            }
            const textDecoration = [];
            if (colStyle.Strikethrough) {
                textDecoration.push("line-through");
            }
            if (colStyle.Underline) {
                textDecoration.push("underline");
            }
            if (textDecoration.length) {
                style.textDecoration = textDecoration.join(" ");
            }
            if (colStyle.FontStyle === "Italic") {
                style.fontStyle = "italic";
            }
            return style;
        }
    }
    export enum ForguncyCellHorizontalAlignment {
        Left,
        Center,
        Right,
        General
    }
}
