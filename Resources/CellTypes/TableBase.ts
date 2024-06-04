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
        dataColumnName: string;
        label: string;
        // 历史遗留问题，虚拟表格是大写，表格是小写
        Label: string;
        // 历史遗留问题，虚拟表格是大写，表格是小写
        DataColumnName: string;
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
             :label="settings.Label ?? ''"
             :indeterminate='this.getCheckBoxCellIndeterminate()'
             :model-value='this.getCheckBoxCellChecked()'/>`,
        props: {
            settings: Object,
            data: Object,
        },
        methods: {
            getCheckBoxCellChecked() {
                const value = this.data.value;
                if (isEmpty(value)) {
                    return undefined;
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
        }
    };

    export const TableImageCellType = {
        name: "fgcEl-table-image",
        template: `
<el-image
    :style="{
        display: 'flex',
        height: this.getHeight()
    }"
    :preview-teleported="true"
    :hide-on-click-modal = "true"
    :close-on-press-escape="true"
    :preview-src-list="this.getImageCellSrcList()"
    :fit='settings.fit'
    :src='this.getImageCellSrc()'/>`,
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

<el-progress style = "width:100%"
             :status= "this.getSatus()"
             :color= "this.getColor()"
             :stroke-width= "settings.strokeWidth"
             :text-inside= "settings.textInside"
             :show-text= "settings.showText"
             :percentage='this.getProgressCellPercentage()'/>`,
        props: {
            settings: Object,
            data: Object,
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
<div class="fgc-tag-container">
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
            }
        }
    };

    export class TableCellTypeHelper {
        static getVifString(column: ICellTypeColumn) {
            return `v-if='scope.column.property=="${column.dataColumnName ?? column.DataColumnName}" && scope.column.label=="${column.label ?? column.Label}"'`;
        }

        public static getCellTypeSlot(columns: ICellTypeColumn[]) {
            let slot = "";
            for (var i = 0; i < columns.length; i++) {
                const column = columns[i];
                if (column.cellType === "checkBox") {
                    slot += this.getCheckboxTemplate(column);
                }
                else if (column.cellType === "image") {
                    slot += this.getImageTemplate(column);
                }
                else if (column.cellType === "progress") {
                    slot += this.getProgressTemplate(column);
                }
                else if (column.cellType === "rate") {
                    slot += this.getRateTemplate(column);
                }
                else if (column.cellType === "tag") {
                    slot += this.getTagTemplate(column);
                }
            }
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

        static getCheckboxTemplate(column: ICellTypeColumn) {
            return `
<fgcEl-table-checkBox ${this.getVifString(column)}
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getImageTemplate(column: ICellTypeColumn) {
            return `
<fgcEl-table-image ${this.getVifString(column)}
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getProgressTemplate(column: ICellTypeColumn) {
            return `
<fgcEl-table-progress ${this.getVifString(column)}
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getRateTemplate(column: ICellTypeColumn) {
            const settings = <RateSettings>column.cellTypeSettings;
            return `
<fgcEl-table-rate ${this.getVifString(column)}
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
        static getTagTemplate(column: ICellTypeColumn) {
            return `
<fgcEl-table-tag ${this.getVifString(column)}
    @tag-click= "tagItemClick"
    :settings = "item.cellTypeSettings"
    :data = "{ value: scope.row[scope.column.property]}"
/>`;
        }
    }
}
