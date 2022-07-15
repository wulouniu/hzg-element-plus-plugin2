/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface ITableCellTypeParam {
        RowClickCommand: Forguncy.Plugin.ICustomCommandObject;
        RowDoubleClickCommand: Forguncy.Plugin.ICustomCommandObject;
        bindingOptions: any;
        bindingColumns: IColumn[];
        autoGenerateColumnsByDataSource: boolean;
        columns: IColumn[];
        stripe: boolean;
        border: boolean;
        size: string;
        fit: boolean;
        showHeader: boolean;
        highlightCurrentRow: boolean;
        emptyText: string;
        showSummary: boolean;
        sumText: string;
        showIndexColumn: boolean;
        showSelectColumn: boolean;
        showActionButtons: boolean;
        actionButtons: IActionButton[];

    }
    interface IActionButton {
        Name: string;
        icon: string;
        styleType: string;
        shape: string;
        Commands: Forguncy.Plugin.ICustomCommandObject;
        plain: boolean;
        iconOnly: boolean;
    }
    interface IColumn {
        key: string;
        dataColumnName: string;
        label: string;
        width: string;
        minWidth: string;
        freezeColumn: string;
        resizable: boolean;
        formatStr: string;
        showOverflowTooltip: boolean;
        align: string;
        headerAlign: string;
    }

    export class TableCellType extends ElementCellTypeBase {
        public setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;
            const cellType = <ITableCellTypeParam>this.CellElement.CellType;
            const columnCache = {};
            if (cellType.autoGenerateColumnsByDataSource) {
                cellType.columns = cellType.bindingColumns;
            }
            cellType.columns.forEach(c => columnCache[c.key] = c);
            const option = {
                el: "#" + this.uId,
                template: `
<el-table :data="tableData"
:stripe="stripe"
:border="border"
:fit="fit"
:show-header="showHeader"
:highlight-current-row="highlightCurrentRow"
:empty-text="emptyText"
:show-summary="showSummary"
:sum-text="sumText"
@row-click="handleRowClick"
@row-dblclick="handleDoubleRowClick"
:size="size" style="width: 100%">
  <template v-if="showIndexColumn">
       <el-table-column type="index"></el-table-column>
  </template>
  <template v-if="showSelectColumn">
       <el-table-column type="selection"></el-table-column>
  </template>
  <template v-for="(item,index) in columns">
      <el-table-column
        :column-key="item.key"
        :prop="item.dataColumnName"
        :show-overflow-tooltip="item.showOverflowTooltip"
        :width="item.width"
        :minWidth="item.minWidth"
        :fix="item.freezeColumn"
        :resizable="item.resizable"
        :align="item.align"
        :formatter="handleFormatter"
        :headerAlign="item.headerAlign"
        :label="item.label">
      </el-table-column>
  </template>
  <template v-if="showActionButtons" >
       <el-table-column label="操作" width="200">
             <template #default="scope">
                <template v-for="(item,index) in actionButtons">
                    <el-button @click="handleActionClick(scope.row, item)" :icon="item.icon" :type="item.styleType" :plain="item.plain">
                         <template v-if="!item.iconOnly">{{item.Name}}</template>
                    </el-button>
                </template>
             </template>
       </el-table-column>
  </template>
</el-table>`,
                data() {
                    return {
                        tableData: undefined,
                        columns: cellType.columns,
                        border: cellType.border,
                        emptyText: cellType.emptyText,
                        fit: cellType.fit,
                        highlightCurrentRow: cellType.highlightCurrentRow,
                        showHeader: cellType.showHeader,
                        showIndexColumn: cellType.showIndexColumn,
                        showSelectColumn: cellType.showSelectColumn,
                        showActionButtons: cellType.showActionButtons,
                        actionButtons: cellType.actionButtons,
                        showSummary: cellType.showSummary,
                        size: cellType.size,
                        stripe: cellType.stripe,
                        sumText: cellType.sumText,
                    };
                },
                methods: {
                    setOptions(options) {
                        this.tableData = options;
                    },
                    handleFormatter(row, column, cellValue, index) {
                        if (column.columnKey && columnCache[column.columnKey] && columnCache[column.columnKey]?.formatStr) {
                            const result = Forguncy.FormatHelper.format(columnCache[column.columnKey]?.formatStr, cellValue);
                            if (result) {
                                return result.text;
                            }
                        }
                        return cellValue;
                    },
                    handleRowClick(row) {
                        this.handleClick(row, cellType.RowClickCommand);
                    },
                    handleActionClick(row, actionButton: IActionButton) {
                        const commands = actionButton.Commands;
                        const initParam = {};
                        initParam[commands.ParamProperties["dataRow"]] = row;
                        self.executeCustomCommandObject(commands, initParam);
                    },
                    handleDoubleRowClick(row) {
                        this.handleClick(row, cellType.RowDoubleClickCommand, "doubleClick");
                    },
                    handleClick(row, commands: Forguncy.Plugin.ICustomCommandObject, eventType: string) {
                        if (commands) {
                            const initParam = {};
                            initParam[commands.ParamProperties["dataRow"]] = row;
                            self.executeCustomCommandObject(commands, initParam, eventType);
                        }
                    }
                }
            };
            this.createVueApp(option);

            SupportDataSourceCellType.refreshData(this, cellType.bindingOptions, dataSource => this.setDataSource(dataSource));
            super.onPageLoaded(info);
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TableCellType, ElementUI", ElementCellTypes.TableCellType);