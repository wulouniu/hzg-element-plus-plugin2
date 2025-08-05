/// <reference path = "Base.ts" />
/// <reference path = "TableBase.ts" />
namespace ElementCellTypes {
    interface ITableCellTypeParam {
        ElTableName: string;
        RowClickCommand: Forguncy.Plugin.ICustomCommandObject;
        RowDoubleClickCommand: Forguncy.Plugin.ICustomCommandObject;
        CurrentRowChangedCommand: Forguncy.Plugin.ICustomCommandObject;
        SelectionChangedCommand: Forguncy.Plugin.ICustomCommandObject;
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
        showSummary: boolean;
        sumText: string;
        showIndexColumn: boolean;
        showSelectColumn: boolean;
        showActionButtons: boolean;
        actionButtons: IActionButton[];
        operationColumnWidth: number;
    }
    interface IActionButton {
        type: string;
        Name: string;
        icon: Icon;
        isIconSvg: boolean;
        styleType: string;
        shape: string;
        Commands: Forguncy.Plugin.ICustomCommandObject;
        iconWidth: number;
        iconHeight: number;
        hide: boolean;
    }

    interface IColumn extends IColumnBase {
        sortable: boolean;
        dataColumnName: string;
    }
    interface IColumnBase extends ICellTypeColumn {
        key: string;
        label: string;
        width: string;
        minWidth: string;
        resizable: boolean;
        formatStr: string;
        showOverflowTooltip: boolean;
        align: string;
        headerAlign: string;
        filter: boolean;
        multipleFilter: boolean;
        autoMerge: boolean;
        autoMergeBasedColumnName: string;
        hide: boolean;
        colStyle: Forguncy.Plugin.ForguncyStyleInfo;
        colHeaderStyle: Forguncy.Plugin.ForguncyStyleInfo;
    }

    export interface ListViewValue {
        DebugTokenType: DebugTokenType;
        Columns: ColumnHeader[];
        Records: any[][];
    }

    export interface ColumnHeader {
        Name: string;
    }

    export enum DebugTokenType {
        Normal = 1,
        NormalWidget = 2,
        ListViewValue = 4,
        LayoutContainerItem = 8,
        ListViewWidget = 16,
        NormalWidgetSite = 32,
        LayoutItemSite = 64
    }

    export class TableCellType extends ElementCellTypeBase {

        public pager: any;

        private _orderParam: Forguncy.Plugin.IOrderBySqlParam;

        public setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;
            const columnSlot = this.getCustomSlotByPath(SlotPath.tableColumnContent);
            const cellType = <ITableCellTypeParam>this.CellElement.CellType;

            const uiPermission = this.getUIPermission(Forguncy.Plugin.UIPermissionScope.Visible);
            const permissionDic = {};
            if (!this.isDesignerPreview && uiPermission?.Children) {
                for (var i = 0; i < uiPermission.Children.length; i++) {
                    var permission = uiPermission.Children[i];
                    permissionDic[permission.Name] = permission
                }
            }

            if (cellType.autoGenerateColumnsByDataSource) {
                if (this.isDesignerPreview) {
                    cellType.columns = <IColumn[]>this.designerPreviewCustomArgs[1];
                }
                else {
                    cellType.columns = cellType.bindingColumns;
                }
            }
            cellType.columns.forEach(c => {
                if (permissionDic[c.label]) {
                    c.hide = !this.checkPermission(permissionDic[c.label]);
                }
                c.label = this.getApplicationResource(c.label);
            });
            cellType.actionButtons.forEach(b => {
                if (permissionDic[b.Name]) {
                    b.hide = !this.checkPermission(permissionDic[b.Name]);
                }
                b.Name = this.getApplicationResource(b.Name);
            });
            cellType.actionButtons = cellType.actionButtons.filter(i => !i.hide);
            cellType.showActionButtons = cellType.showActionButtons && !!cellType.actionButtons.length;
            cellType.columns = cellType.columns.filter(i => !i.hide);
            const operationColumnName = this.getPluginResource("TableCellType_Operations");
            const option = {
                el: "#" + this.uId,
                template: `
<el-table
ref="elTable"
:data="tableData"
:stripe="stripe"
:border="border"
:cell-style="getCellStyle"
:header-cell-style="getHeaderCellStyle"
:fit="fit"
:show-header="showHeader"
:highlight-current-row="highlightCurrentRow"
:show-summary="showSummary"
:sum-text="sumText"
:summary-method="formatSummary"
:span-method="spanMethod"
:cell-class-name="getCellClassName"
height="100%"
@row-click="handleRowClick"
@row-dblclick="handleDoubleRowClick"
@current-change="handleCurrentRowChange"
@sort-change="handleSortChange"
@selection-change="handleSelectionChange"
:size="size" style="width: 100%;">
  <template v-if="showIndexColumn">
       <el-table-column type="index"></el-table-column>
  </template>
  <template v-if="showSelectColumn">
       <el-table-column type="selection"></el-table-column>
  </template>
  <template :key="item.key" v-for="(item,index) in columns">
      <el-table-column
        :sortable="item.sortable ? 'custom' : false"
        :column-key="item.key"
        :prop="item.dataColumnName"
        :show-overflow-tooltip="!!item.showOverflowTooltip"
        :width="item.width"
        :minWidth="item.minWidth"
        :resizable="!!item.resizable"
        :align="getAlignment(item.colStyle.horizontalAlignment)"
        :formatter="handleFormatter"
        :filters="!!item.filter ? filters[item.dataColumnName] : undefined"
        :filter-method="!!item.filter ? columnFilter : undefined"
        :filter-multiple="!!item.filter && !!item.multipleFilter"
        :headerAlign="getAlignment(item.colHeaderStyle.horizontalAlignment)"
        :label="item.label"
        :fixed="item.colfixed=='false'?false:item.colfixed"
        >
        <template #default="scope">${columnSlot}</template>
      </el-table-column>
  </template>
  <template v-if="showActionButtons">
       <el-table-column fixed="right" :label="operationColumnName" :width="operationColumnWidth" headerAlign="center">
             <template #default="scope">
                <template v-for="(item,index) in actionButtons">
                    <template v-if = "!item.hide">
                        <template v-if="item.type === 'icon' && item.icon">
                            <el-icon
                                v-if="item.isIconSvg"
                                v-html="item.icon.props.icon"
                                :title="item.Name"
                                :style="getOperateIconStyle(item)"
                                @click="handleActionClick(scope.row, item)" />
                            <el-image v-else
                                class="el-icon"
                                fit="contain"
                                :src="item.icon.props ? item.icon.props.src : null"
                                :title="item.Name"
                                :style="getOperateIconStyle(item)"
                                @click="handleActionClick(scope.row, item)" />
                        </template> 
                        <el-button v-else-if="item.type === 'button'"
                            :size="getOperationButtonSize(item)"
                            class="fgc-el-table-opr-button"
                            :round="item.shape === 'round'"
                            :circle="item.shape === 'circle'"
                            @click="handleActionClick(scope.row, item)"
                            :icon="item.icon" bg text
                            :style="getOperationButtonStyle(item)"
                        >
                            {{ item.Name }}
                        </el-button>
                        <el-link v-else
                            :underline="false"
                            class="fgc-el-table-opr-link"
                            :style="getOperationLinkStyle(item)"
                            @click="handleActionClick(scope.row, item)"
                        >{{ item.Name }}</el-link>
                        </template>
                   </template>
             </template>
       </el-table-column>
  </template>
</el-table>`,
                data() {
                    return {
                        tableData: undefined,
                        columns: cellType.columns,
                        border: !!cellType.border,
                        fit: !!cellType.fit,
                        highlightCurrentRow: !!cellType.highlightCurrentRow,
                        showHeader: !!cellType.showHeader,
                        showIndexColumn: !!cellType.showIndexColumn,
                        showSelectColumn: !!cellType.showSelectColumn,
                        showActionButtons: !!cellType.showActionButtons,
                        actionButtons: cellType.actionButtons,
                        showSummary: !!cellType.showSummary,
                        size: cellType.size,
                        stripe: !!cellType.stripe,
                        sumText: undefined,
                        operationColumnName,
                        operationColumnWidth: cellType.operationColumnWidth ?? 200,
                        filters: {}
                    };
                },
                methods: {
                    getCellClassName(obj) {
                        return `fgc-auto-test-c${obj.columnIndex}`;
                    },
                    GetUniqueKey(key: string): string {
                        if (this.columns.some(x => x.key === key)) {
                            return this.GetUniqueKey(key + "0");
                        }
                        return key;
                    },
                    setOptions(options) {
                        this.tableData = options;
                    },
                    handleFormatter(row, column, cellValue, index) {
                        if (column.columnKey && this.columnCache[column.columnKey] && this.columnCache[column.columnKey]?.colStyle?.formatString) {
                            const result = Forguncy.FormatHelper.format(this.columnCache[column.columnKey]?.colStyle?.formatString, cellValue);
                            if (result) {
                                return result.text;
                            }
                        }
                        if (cellValue === true) {
                            return "true";
                        }
                        if (cellValue === false) {
                            return "false";
                        }
                        return cellValue;
                    },
                    handleRowClick(row) {
                        this.handleRowCommand(row, cellType.RowClickCommand);
                    },
                    handleActionClick(row, actionButton: IActionButton) {
                        const commands = actionButton.Commands;
                        if (commands) {
                            const initParam = {};
                            initParam[commands.ParamProperties["dataRow"]] = row;
                            self.executeCustomCommandObject(commands, initParam);
                        }
                    },
                    handleDoubleRowClick(row) {
                        this.handleRowCommand(row, cellType.RowDoubleClickCommand, "doubleClick");
                    },
                    handleCurrentRowChange(currentRow) {
                        this.handleRowCommand(currentRow, cellType.CurrentRowChangedCommand);
                    },
                    handleRowCommand(row, commands: Forguncy.Plugin.ICustomCommandObject, eventType: string) {
                        if (commands) {
                            if (row === null || row === undefined) {
                                row = {};
                            }
                            const initParam = {};
                            initParam[commands.ParamProperties["dataRow"]] = row;
                            if (!self.isEmpty(cellType.bindingOptions)) {
                                this.columns.forEach((x: IColumn, index: number) => {
                                    initParam[x.dataColumnName + index] = row[x.dataColumnName];
                                });
                            }
                            self.executeCustomCommandObject(commands, initParam, eventType);
                        }
                    },
                    handleSelectionChange(selection) {
                        if (cellType.SelectionChangedCommand) {
                            const commands = cellType.SelectionChangedCommand;
                            const initParam = {};
                            initParam[commands.ParamProperties["selection"]] = selection;
                            self.executeCustomCommandObject(commands, initParam);
                        }
                    },
                    getOperateIconStyle(button: IActionButton) {
                        return {
                            cursor: "pointer",
                            margin: "3px 10px",
                            verticalAlign: "middle",
                            width: button.iconWidth + 'px',
                            height: button.iconHeight + 'px'
                        };
                    },
                    getOperationButtonStyle(button: IActionButton) {
                        const noFill = self.isEmpty(button.styleType);
                        return {
                            margin: '3px 10px',
                            backgroundColor: button.styleType,
                            color: noFill ? '#606266' : '#fff',
                            border: noFill ? '1px solid #dcdfe6' : `1px solid ${button.styleType}`
                        };
                    },
                    getOperationButtonSize(button: IActionButton) {
                        const sizeMap = {
                            large: "default",
                            default: "default",
                            small: "small"
                        };
                        return sizeMap[this.size];
                    },
                    getOperationLinkStyle(button: IActionButton) {
                        const noFill = self.isEmpty(button.styleType);
                        const fontSizeMap = {
                            large: "14px",
                            default: "14px",
                            small: "12px"
                        };
                        return {
                            margin: '3px 10px',
                            userSelect: 'none',
                            color: noFill ? "#606266" : button.styleType,
                            fontSize: fontSizeMap[this.size]
                        };
                    },
                    handleSortChange(data) {
                        const { column, order } = data;
                        if (column === null || order === null) {
                            self._orderParam = null;
                        } else {
                            self._orderParam = {
                                ColumnName: column.property,
                                Order: order === "ascending" ? Forguncy.Plugin.SqlOrder.ASC : Forguncy.Plugin.SqlOrder.DESC
                            };
                        }
                        self.queryElTable();
                    },
                    columnFilter(value, row, column) {
                        const property = column['property'];
                        const rowValue = row[property];
                        if (self.isEmpty(rowValue) && self.isEmpty(value)) {
                            return true;
                        }
                        return rowValue === value;
                    },
                    formatSummary({ columns, data }) {
                        const summary = [];
                        columns.forEach((column, index: number) => {
                            if (index === 0) {
                                summary[index] = this.sumText;
                            } else {
                                const values: any[] = data.map(x => x[column.property]);
                                const columnSetting = this.columns.find(x => x.label === column.label);
                                if ((<any>Forguncy.FormatHelper)?.isDateOrTimeFormat((<IColumn>columnSetting)?.colStyle?.formatString)) {
                                    summary[index] = undefined;
                                }
                                else if (values.every(x => typeof x === "number" || self.isEmpty(x))) {
                                    const total = values.reduce((x, y) => self.isEmpty(y) ? x : x + Number(y), 0);
                                    summary[index] = (isNaN(total) || total === 0) ? null : Forguncy.FormatHelper.format(columnSetting?.colStyle?.formatString, total).text;
                                }
                            }
                        });
                        return summary;
                    },
                    spanMethod({ row, column, rowIndex, columnIndex }) {
                        // 如果开启自动合并列，则执行逻辑
                        const dataColumn = this.columns.find(x => x.key == column.columnKey);
                        if (dataColumn && dataColumn.autoMerge) {
                            if (rowIndex === 0 || this.tableData[rowIndex - 1][column.property] !== row[column.property] || !self.isBaseColumnMerge(dataColumn, rowIndex, [column.label])) {
                                // 当前行是第一行或当前行的值与上一行的值不同，开始新的合并
                                let rowspan = 1;
                                for (let i = rowIndex + 1; i < this.tableData.length; i++) {
                                    if (this.tableData[i][column.property] === row[column.property]) {
                                        if (!self.isBaseColumnMerge(dataColumn, i, [column.label])) {
                                            break;
                                        }
                                        rowspan++;
                                    } else {
                                        break;
                                    }
                                }
                                return [rowspan, 1];
                            } else {
                                // 当前行的值与上一行的值相同，不显示当前单元格（因为它已经被合并到上一行了）
                                return [0, 0];
                            }
                        }
                        return [1, 1];
                    },
                    tagItemClick(settings, item) {
                        if (settings.ClickCommand?.Commands?.length) {
                            const initValue = {};
                            initValue[settings.ClickCommand.ParamProperties["itemName"]] = item;
                            self.executeCustomCommandObject(settings.ClickCommand, initValue);
                        }
                    },
                    getCellStyle(args: { row, column, rowIndex, columnIndex }): CSSProperties {
                        const columnData = this.getColumn(args.column);
                        if (columnData?.colStyle) {
                            return TableStyleHelper.createStyle(columnData.colStyle);
                        }
                    },
                    getHeaderCellStyle(args: { row, column, rowIndex, columnIndex }): CSSProperties {
                        const columnData = this.getColumn(args.column);
                        if (columnData?.colHeaderStyle) {
                            return TableStyleHelper.createStyle(columnData.colHeaderStyle);
                        }
                    },
                    getAlignment(align: Forguncy.Plugin.CellHorizontalAlignment): string {
                        return TableStyleHelper.getAlignment(align);
                    },
                    getColumn(column) {
                        return this.columns.find(i => i.key === column.columnKey);
                    }
                },
                created() {
                    this.actionButtons.forEach((button: IActionButton) => {
                        self.getIconComponent(button.icon, (icon, result: IconResult) => {
                            button.icon = icon;
                            button.isIconSvg = result.isSvg;
                        });
                        button.styleType = Forguncy.ConvertToCssColor(button.styleType);
                    });
                },
                computed: {
                    columnCache({ columns }) {
                        const result = {};
                        columns.forEach((x: IColumnBase) => {
                            result[x.key] = x;
                        });
                        return result;
                    }
                },
                components: {
                    "fgcEl-table-checkBox": TableCheckBoxCellType,
                    "fgcEl-table-image": TableImageCellType,
                    "fgcEl-table-progress": TableProgressCellType,
                    "fgcEl-table-rate": TableRateCellType,
                    "fgcEl-table-tag": TableTagCellType
                },
            };

            this.createVueApp(option);

            this.onDependenceCellValueChanged(() => {
                this.queryElTable();
            });

            if (this.isDesignerPreview || !this.IsElTablePaging()) {
                this.queryElTable();
            }
            this.watchOnFormulaResultChanged(cellType.sumText, value => {
                this.vue.sumText = value?.toString();
            });
            super.onPageLoaded(info);
        }

        public isBaseColumnMerge(dataColumn: IColumnBase, rowIndex: number, visitedColumns: string[]) {
            if (!dataColumn.autoMerge) {
                return true;
            }
            const basedColumnName = dataColumn.autoMergeBasedColumnName;
            const basedColumn = this.vue.columns.find(x => x.label == basedColumnName);
            if (basedColumn && basedColumn.autoMerge && !visitedColumns.includes(basedColumnName)) {
                if (this.vue.tableData[rowIndex - 1][basedColumn.dataColumnName] !== this.vue.tableData[rowIndex][basedColumn.dataColumnName]) {
                    return false;
                }
                if (basedColumn.autoMergeBasedColumnName) {
                    return this.isBaseColumnMerge(basedColumn.autoMergeBasedColumnName, rowIndex, [...visitedColumns, basedColumnName]);
                }
                return true;
            }
            return true;
        }

        private checkPermission(permission: Forguncy.Plugin.SubUIPermission): boolean {
            const permissionMode = this.getPermissionMode();
            switch (permissionMode) {
                case Forguncy.PermissionMode.Role:
                    return this.checkRoleAuthority(permission.AllowRoles);
                case Forguncy.PermissionMode.PermissionGroup:
                    return this.checkPermissionGroupsAuthority(permission.AllowPermissionGroups);
                default:
                    return false;
            }
        }

        public getCustomSlotByPath(slotPath: SlotPath): string {
            let slot = super.getCustomSlotByPath(slotPath);
            if (this.isEmpty(slot)) {
                slot = "";
            }
            const cellType = <ITableCellTypeParam>this.CellElement.CellType;
            slot += TableCellTypeHelper.getCellTypeSlot(cellType.columns);
            return slot;
        }

        public getCheckboxTemplate(column: IColumn) {
            const settings = <CheckBoxSettings>column.cellTypeSettings;
            return `
<el-checkbox v-if='scope.column.property=="${column.dataColumnName}" && scope.column.label=="${column.label}"' 
             disabled
             label="${settings.Label ?? ""}"
             ${settings.showIndeterminate ? ":indeterminate='this.getIndeterminate(scope.row[scope.column.property])'" : ""}
             :model-value='this.getChecked(scope.row[scope.column.property])'/>`;
        }
        public getImageTemplate(column: IColumn) {
            const settings = <ImageSettings>column.cellTypeSettings;
            let styleStr = "";
            if (settings.height) {
                styleStr = `style='display:flex;height:${settings.height}px'`
            }
            let previewStr = "";
            if (settings.showPreviewWhenClick) {
                previewStr = `:preview-teleported="true"
:preview-src-list="this.getImageSrcList(scope.row[scope.column.property])"`
            }
            return `
<el-image v-if='scope.column.property=="${column.dataColumnName}" && scope.column.label=="${column.label}"'
            ${styleStr} ${previewStr}
            fit='${settings.fit ?? "contain"}'
            :src='this.getImageSrc(scope.row[scope.column.property])'/>`;
        }
        public getProgressTemplate(column: IColumn) {
            const settings = <ProgressSettings>column.cellTypeSettings;
            const status = settings.status === ProgressStatus.none ? null : ProgressStatus[settings.status];
            const color = settings.status === ProgressStatus.none ? Forguncy.ConvertToCssColor(settings.color) : null;
            const statusStr = status == null ? "" : "status='" + status + "'";
            const colorStr = color == null ? "" : "color='" + color + "'";
            return `
<el-progress v-if='scope.column.property=="${column.dataColumnName}" && scope.column.label=="${column.label}"'
             ${statusStr} ${colorStr}
             :stroke-width="${settings.strokeWidth}"
             :text-inside="${!!settings.textInside}"
             :show-text="${!!settings.showText}"
             :percentage='this.getPercentage(scope.row[scope.column.property])'/>`;
        }

        public getRateTemplate(column: IColumn) {
            const settings = <RateSettings>column.cellTypeSettings;
            return `
<el-rate v-if='scope.column.property=="${column.dataColumnName}" && scope.column.label=="${column.label}"'
             :max="${settings.max}"
             disabled
             :model-value='this.getRateValue(scope.row[scope.column.property],${settings.max})'/>`;
        }
        public getTagTemplate(column: IColumn) {
            const settings = <TagSettings>column.cellTypeSettings;
            return `
<div class="fgc-tag-container" v-if='scope.column.property=="${column.dataColumnName}" && scope.column.label=="${column.label}"'>
    <el-tag
        v-for="item in this.getTagItems(scope.row[scope.column.property],scope.column.property,scope.column.label)"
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
        reload() {
            this.queryElTable();
        }

        public IsElTablePaging(): boolean {
            const tableCellType = <ITableCellTypeParam>this.CellElement.CellType;
            if (this.isEmpty(tableCellType.ElTableName)) {
                return false;
            }
            const allCells = Forguncy.ForguncyData.pageInfo.pageElementManager.cells.getAllCells([this.runTimePageName]);
            const allElPagerCells = allCells?.filter(cell => cell.cellType instanceof PaginationCellType);
            return allElPagerCells.some(({ cellType }) => cellType.cellType.AttachElementTable && cellType.cellType.ElementTableName === tableCellType.ElTableName);
        }

        private queryElTableTotalRecords(): Promise<any> {
            const tableCellType = <ITableCellTypeParam>this.CellElement.CellType;
            return new Promise(resolve => {
                const option = <Forguncy.Plugin.queryDataOption>{ queryValueType: Forguncy.Plugin.TableValueType.Count };
                this.getBindingDataSourceValue(tableCellType.bindingOptions, option, total => {
                    resolve(total);
                });
            });
        }

        public async queryElTable() {
            if (this.isDesignerPreview) {
                this.setDataSource(this.designerPreviewCustomArgs[0]);
                return;
            }
            const tableCellType = <ITableCellTypeParam>this.CellElement.CellType;
            const query = <Forguncy.Plugin.queryDataOption>{};
            if (this._orderParam) {
                query.sort = true;
                query.orderBySqlParams = [{ ColumnName: this._orderParam.ColumnName, Order: this._orderParam.Order }];
            }
            if (this.pager) {
                query.top = this.pager.pageSize;
                query.offset = this.pager.pageSize * (this.pager.currentPage - 1);
                query.pagerMode = true;

                const total = await this.queryElTableTotalRecords();
                this.pager.total = total;
            }

            this.getBindingDataSourceValue(tableCellType.bindingOptions, query, dataSource => {
                this.setDataSource(dataSource);
                this.SetColumnFilters(dataSource);
            });
        }

        public SetColumnFilters(dataSource: any[]) {
            this.vue.filters = {};
            this.vue.columns.forEach((column: IColumn) => {
                const columnName = column.dataColumnName;
                const categories = dataSource.map(row => row[columnName]);

                this.vue.filters[columnName] = categories
                    .filter((ca, index) => {
                        return categories.indexOf(ca) === index;
                    })
                    .map(ca => {
                        let text = ca;
                        if (!this.isEmpty(column.colStyle?.formatString)) {
                            const result = Forguncy.FormatHelper.format(column.colStyle.formatString, ca);
                            if (result) {
                                text = result.text;
                            }
                        }
                        return { text, value: ca };
                    });
            });
        }

        public override getDebugValue() {
            const iColumns = this.isEmpty(this.vue.columns) ? [] : this.vue.columns;
            const columns: ColumnHeader[] = iColumns.map((c: IColumn) => ({ Name: c.label }));
            const tableData = this.isEmpty(this.vue.tableData) ? [] : this.vue.tableData;
            const records = tableData.map(row => {
                const result = [];
                for (let { Name } of columns) {
                    result.push(row[Name])
                }
                return result;
            });
            return <ListViewValue>{
                DebugTokenType: DebugTokenType.ListViewValue,
                Columns: columns,
                Records: records
            };
        }

        // RunTimeMethods
        SetJsonDataSource(json, columnsObj) {
            const columns = <IColumn[]>columnsObj?.$values;
            const columnDic = {};
            if (columns) {
                for (var i = 0; i < columns.length; i++) {
                    columnDic[columns[i].dataColumnName] = columns[i];
                }
            }

            const cellType = <ITableCellTypeParam>this.CellElement.CellType;
            let data = this.evaluateFormula(json);
            if (typeof data === "string") {
                data = JSON.parse(data);
            }
            if (Array.isArray(data) && data.length > 0 && cellType.autoGenerateColumnsByDataSource) {
                const sample = data[0];
                if (this.isPlainObject(sample)) {
                    this.vue.columns = Object.keys(sample).map((columnName, index) => {
                        if (columnDic[columnName]) {
                            return {
                                key: columnName + index,
                                ...columnDic[columnName]
                            }
                        }
                        return {
                            key: columnName + index,
                            label: columnName,
                            dataColumnName: columnName,
                            colStyle: {
                                horizontalAlignment: Forguncy.Plugin.CellHorizontalAlignment.Left
                            },
                            colHeaderStyle: {
                                horizontalAlignment: Forguncy.Plugin.CellHorizontalAlignment.Center
                            },
                            resizable: true
                        };
                    }).filter(i => !i.hide && (!i.allowRoles || this.checkRoleAuthority(i.allowRoles)));
                }
            }
            this.setDataSource(data);
            this.SetColumnFilters(data);
        }

        SetTableColumnSetting(name: string, columnSetting: IColumnBase) {
            const index = this.vue.columns.findIndex(x => x.dataColumnName === name);
            if (index !== -1) {
                columnSetting.key = this.vue.GetUniqueKey(columnSetting.key);
                columnSetting.label = this.getApplicationResource(columnSetting.label);
                this.vue.columns[index] = { ...this.vue.columns[index], ...columnSetting };
            }
        }

        ClearSelection() {
            this.vue.$refs["elTable"].clearSelection();
        }
        SetCurrentRow(rowIndex: string) {
            if (this.isEmpty(rowIndex)) {
                this.vue.$refs["elTable"].setCurrentRow();
                return;
            }
            const index = Number(this.evaluateFormula(rowIndex));
            if (!isNaN(index) && index > 0 && this.vue.tableData.length >= index) {
                this.vue.$refs["elTable"].setCurrentRow(this.vue.tableData[index - 1]);
            }
        }
        GetSelectedRow() {
            return {
                SelectedRow: this.vue.$refs["elTable"].getSelectionRows()
            };
        }
        ResetTable(clearSort: boolean, clearFilter: boolean) {
            if (clearSort) {
                if (this._orderParam !== null) {
                    this.vue.$refs["elTable"].clearSort();
                    this._orderParam = null;
                }
            }
            if (clearFilter) {
                this.vue.$refs["elTable"].clearFilter();
            }

            this.queryElTable();
        }
    }

}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TableCellType, ElementUI", ElementCellTypes.TableCellType);
