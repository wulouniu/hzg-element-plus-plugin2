/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    export interface CheckBoxSettings {
        size: "large" | "default" | "small";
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
    export class TableCellTypeHelper {
        static getVifString(column: ICellTypeColumn) {
            return `v-if='scope.column.property=="${column.dataColumnName ?? column.DataColumnName}" && scope.column.label=="${column.label ?? column.Label}"'`;
        }

        public static getCellTypeHelpMethod(cellType: ElementCellTypeBase, columns: ICellTypeColumn[]) {
            return {
                getCheckBoxCellChecked(value) {
                    if (cellType.isEmpty(value)) {
                        return undefined;
                    }
                    return !!value;
                },
                getCheckBoxCellIndeterminate(value) {
                    return cellType.isEmpty(value);
                },
                getImageCellSrc(value) {
                    if (cellType.isEmpty(value)) {
                        return null;
                    }
                    let src = "";
                    cellType.getIcon(value, (result) => {
                        src = result.icon;
                    });
                    return src;
                },
                getImageCellSrcList(value) {
                    let src = "";
                    cellType.getIcon(value, (result) => {
                        src = result.icon;
                    });
                    if (src) {
                        return [src];
                    }
                    return [];
                },
                getProgressCellPercentage(value) {
                    const numberValue = Number(value);
                    return isNaN(numberValue) ? value : numberValue;
                },
                getRateCellValue(value, max) {
                    return Math.min(value, max);
                },
                getTagCellItems(value, dataColumnName: string, label: string) {
                    const column = columns.find(x => (x.label ?? x.Label) === label && (x.dataColumnName ?? x.DataColumnName) === dataColumnName);
                    if (!column) {
                        return [];
                    }
                    const settings = <TagSettings>column.cellTypeSettings;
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
                                    const initValue = {};
                                    initValue[settings.ClickCommand.ParamProperties["itemName"]] = value;
                                    cellType.executeCustomCommandObject(settings.ClickCommand, initValue);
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
            };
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

        static getCheckboxTemplate(column: ICellTypeColumn) {
            const settings = <CheckBoxSettings>column.cellTypeSettings;
            return `
<el-checkbox ${this.getVifString(column)}
             disabled
             label="${settings.Label ?? ""}"
             ${settings.showIndeterminate ? ":indeterminate='this.getCheckBoxCellIndeterminate(scope.row[scope.column.property])'" : ""}
             :model-value='this.getCheckBoxCellChecked(scope.row[scope.column.property])'/>`;
        }
        static getImageTemplate(column: ICellTypeColumn) {
            const settings = <ImageSettings>column.cellTypeSettings;
            let styleStr = "";
            if (settings.height) {
                styleStr = `style='display:flex;height:${settings.height}px'`
            }
            let previewStr = "";
            if (settings.showPreviewWhenClick) {
                previewStr = `:preview-teleported="true" :hide-on-click-modal = "true" close-on-press-escape="true"
:preview-src-list="this.getImageCellSrcList(scope.row[scope.column.property])"`
            }
            return `
<el-image ${this.getVifString(column)}
            ${styleStr} ${previewStr}
            fit='${settings.fit ?? "contain"}'
            :src='this.getImageCellSrc(scope.row[scope.column.property])'/>`;
        }
        static getProgressTemplate(column: ICellTypeColumn) {
            const settings = <ProgressSettings>column.cellTypeSettings;
            const status = settings.status === ProgressStatus.none ? null : ProgressStatus[settings.status];
            const color = settings.status === ProgressStatus.none ? Forguncy.ConvertToCssColor(settings.color) : null;
            const statusStr = status == null ? "" : "status='" + status + "'";
            const colorStr = color == null ? "" : "color='" + color + "'";
            return `
<el-progress ${this.getVifString(column)}
             ${statusStr} ${colorStr}
             :stroke-width="${settings.strokeWidth}"
             :text-inside="${!!settings.textInside}"
             :show-text="${!!settings.showText}"
             :percentage='this.getProgressCellPercentage(scope.row[scope.column.property])'/>`;
        }
        static getRateTemplate(column: ICellTypeColumn) {
            const settings = <RateSettings>column.cellTypeSettings;
            return `
<el-rate ${this.getVifString(column)}
             :max="${settings.max}"
             disabled
             :model-value='this.getRateCellValue(scope.row[scope.column.property],${settings.max})'/>`;
        }
        static getTagTemplate(column: ICellTypeColumn) {
            const settings = <TagSettings>column.cellTypeSettings;
            return `
<div class="fgc-tag-container" ${this.getVifString(column)}>
    <el-tag
        v-for="item in this.getTagCellItems(scope.row[scope.column.property],scope.column.property,scope.column.label ?? column.Label)"
        :key="item.key"
        size="${settings.size ?? "default"}"
        effect="${settings.effect ?? "light"}"
        ${settings.hit ? "hit" : null}
        disableTransitions
        :color="item.background"
        :style="{marginRight:item.itemSpace+'px',cursor:item.cursor, borderColor:item.border, color: item.color}"
        @click="item.onClick"
        >
                {{ item.label }}
    </el-tag>
</div>`;
        }
    }
}
