/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface ITableCellTypeParam {
        ElTableName: string;
        CellClickCommand: Forguncy.Plugin.ICustomCommandObject;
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
        emptyText: string;
        showSummary: boolean;
        sumText: string;
        showIndexColumn: boolean;
        showSelectColumn: boolean;
        showActionButtons: boolean;
        actionButtons: IActionButton[];
        operationColumnName: string;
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
        showCondition: string;
        UIPermissions: Forguncy.Plugin.UIPermission[];
    }
    interface IColumn extends IColumnBase {
        sortable: boolean;
        dataColumnName: string;
    }
    interface IColumnBase {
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
        hide: boolean;
        colfixed: boolean;
        margin: boolean;
        isClick: boolean;
        type: string;
        imgType: string;
        tagType: string;
        UIPermissions: Forguncy.Plugin.UIPermission[];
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

            //如果开启自动列，那么就用绑定数据源的列配置，否则就合并定义列和数据源列
            if (cellType.autoGenerateColumnsByDataSource) {
                cellType.columns = cellType.bindingColumns;
            } else if (cellType.bindingColumns.length > 0) {
                cellType.columns = cellType.bindingColumns.map(el => {
                    var findcolumns = cellType.columns.find(item => { return item.dataColumnName == el.dataColumnName })
                    if (findcolumns) {
                        return findcolumns;
                    } else {
                        return el;
                    }
                });
            }

            const option = {
                el: "#" + this.uId,
                template: `
<el-table
ref="elTable"
:data="tableData"
:stripe="stripe"
:border="border"
:fit="fit"
:show-header="showHeader"
:highlight-current-row="highlightCurrentRow"
:empty-text="emptyText"
:show-summary="showSummary"
:sum-text="sumText"
:summary-method="formatSummary"
:span-method="columnMethod"
height="100%"
@cell-click="handleCellClick"
@row-click="handleRowClick"
@row-dblclick="handleDoubleRowClick"
@current-change="handleCurrentRowChange"
@sort-change="handleSortChange"
@selection-change="handleSelectionChange"
:size="size" style="width: 100%;">
  <template v-if="showIndexColumn">
       <el-table-column fixed="left" type="index" align="center"></el-table-column>
  </template>
  <template v-if="showSelectColumn">
       <el-table-column type="selection"></el-table-column>
  </template>
  <template :key="item.key" v-for="(item,index) in columns">
      <el-table-column
        v-if="getcolumnVisible(item)"
        :sortable="item.sortable?(json?true:'custom'): false"
        :column-key="item.key"
        :prop="item.dataColumnName"
        :show-overflow-tooltip="!!item.showOverflowTooltip"
        :width="item.width"
        :minWidth="item.minWidth"
        :resizable="!!item.resizable"
        :align="item.align"
        :formatter="handleFormatter"
        :filters="!!item.filter ? filters[item.dataColumnName] : undefined"
        :filter-method="!!item.filter ? columnFilter : undefined"
        :filter-multiple="!!item.filter && !!item.multipleFilter"
        :headerAlign="item.headerAlign"
        :label="item.label"
        :fixed="item.colfixed=='false'?false:item.colfixed"
        >
        <template #default="scope">${columnSlot}</template>
      </el-table-column>
  </template>
  <template v-if="showActionButtons">
       <el-table-column fixed="right" :label="operationColumnName" :width="operationColumnWidth" headerAlign="center" align="right">
             <template #default="scope">
                <template v-for="(item,index) in actionButtons">
                    <template v-if="item.type === 'icon' && item.icon && shouldShowButton(scope.row,item)">
                        <el-icon
                            v-if="item.isIconSvg"
                            v-html="item.icon.props.icon"
                            :title="item.Name"
                            :style="getOperateIconStyle(item)"
                            @click.stop="handleActionClick(scope.row, item)" />
                        <el-image v-else
                            class="el-icon"
                            fit="contain"
                            :src="item.icon.props.src"
                            :title="item.Name"
                            :style="getOperateIconStyle(item)"
                            @click.stop="handleActionClick(scope.row, item)" />
                    </template>
                    <el-button v-else-if="item.type === 'button'  && shouldShowButton(scope.row,item)"
                        class="fgc-el-table-opr-button"
                        :round="item.shape === 'round'"
                        :circle="item.shape === 'circle'"
                        @click.stop="handleActionClick(scope.row, item)"
                        :icon="item.icon" bg text
                        :style="getOperationButtonStyle(item)"
                        :disabled="getDisabled(item,2)"
                    >
                        {{ item.Name }}
                    </el-button>
                    <el-link v-else
                        :underline="false"
                        class="fgc-el-table-opr-link"
                        :style="getOperationLinkStyle(item)"
                        @click.stop="handleActionClick(scope.row, item)"
                        v-if="shouldShowButton(scope.row,item)"
                        :disabled="getDisabled(item,2)"
                    >{{ item.Name }}</el-link>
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
                        emptyText: cellType.emptyText,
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
                        sumText: cellType.sumText,
                        operationColumnName: cellType.operationColumnName,
                        operationColumnWidth: cellType.operationColumnWidth ?? 200,
                        filters: {},
                        json: cellType.bindingColumns.length == 0
                    };
                },
                methods: {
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
                        if (column.columnKey && this.columnCache[column.columnKey] && this.columnCache[column.columnKey]?.formatStr) {
                            const result = Forguncy.FormatHelper.format(this.columnCache[column.columnKey]?.formatStr, cellValue);
                            if (result) {
                                return result.text;
                            }
                        }
                        return cellValue;
                    },
                    handleCellClick(row: any, column: any, cell: HTMLTableCellElement, event: Event) {

                        //判断是否是有效列，如果是选择列之类的就跳过
                        if (column.columnKey) {
                            var c = this.columns.find(el => el.key == column.columnKey);
                            if (c.isClick) {
                                this.handleCellCommand(row, column.property, cellType.CellClickCommand);
                            }
                        }
                        

                    },
                    handleRowClick(row) {
                        this.handleRowCommand(row, cellType.RowClickCommand);
                    },
                    handleActionClick(row, actionButton: IActionButton) {
                        var authority = true;
                        var up = actionButton.UIPermissions.find(x => { return x.Scope == 2 });

                        if (up) {
                            authority = up.AllowRoles && self.checkAuthority(2);
                        }

                        if (authority) {
                            const commands = actionButton.Commands;
                            if (commands) {
                                const initParam = {};
                                initParam[commands.ParamProperties["dataRow"]] = row;
                                self.executeCustomCommandObject(commands, initParam);
                            }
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
                    handleCellCommand(row, column, commands: Forguncy.Plugin.ICustomCommandObject, eventType: string) {
                        if (commands) {
                            const initParam = {};
                            initParam[commands.ParamProperties["dataRow"]] = row;
                            initParam[commands.ParamProperties["column"]] = column;
                            initParam[commands.ParamProperties["value"]] = row[column];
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
                    getOperationLinkStyle(button: IActionButton) {
                        const noFill = self.isEmpty(button.styleType);
                        return {
                            margin: '3px 10px',
                            userSelect: 'none',
                            color: noFill ? "#606266" : button.styleType
                        };
                    },
                    handleSortChange(data) {
                        const { column, prop, order } = data;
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
                        return row[property] === value;
                    },
                    formatSummary({ columns, data }) {
                        const summary = [];
                        columns.forEach((column, index: number) => {
                            if (index === 0) {
                                summary[index] = cellType.sumText;
                            } else {
                                const values: any[] = data.map(x => x[column.property]);
                                const columnSetting = this.columns.find(x => x.label === column.label);
                                if (self.isEmpty(columnSetting?.formatStr) && values.every(x => typeof x === "number" || self.isEmpty(x))) {
                                    const total = values.reduce((x, y) => self.isEmpty(y) ? x : x + y, 0);
                                    summary[index] = (isNaN(total) || total === 0) ? null : total;
                                }
                            }
                        });
                        return summary;
                    },
                    getDisabled(item: any, scope: Forguncy.Plugin.UIPermissionScope) {
                        var authority = item.UIPermissions ?? true;
                        var up = item.UIPermissions?.find(x => { return x.Scope == 2 });
                        if (up) {
                            let isEnabled = !!(up && up.Enabled);
                            if (isEnabled) {
                                authority = self.checkRoleAuthority(up.AllowRoles);
                            }
                        }
                        return !authority;
                    },
                    getcolumnVisible(item: IColumn) {
                        // 查看是否设置了JS显示条件
                        if (item.hide) {
                            return false;
                        } else {
                            var authority = item.UIPermissions ?? true;
                            var up = item.UIPermissions?.find(x => { return x.Scope == 1 });
                            if (up) {
                                let isEnabled = !!(up && up.Enabled);
                                if (isEnabled) {
                                    authority = self.checkRoleAuthority(up.AllowRoles);
                                }
                            }

                            return authority;
                        }

                    },
                    shouldShowButton(row, item: IActionButton) {
                        var authority = item.UIPermissions ?? true;
                        var up = item.UIPermissions?.find(x => { return x.Scope == 1 });
                        if (up) {
                            let isEnabled = !!(up && up.Enabled);
                            if (isEnabled) {
                                authority = self.checkRoleAuthority(up.AllowRoles);
                            }
                        }

                        if (authority) {
                            // 查看是否设置了JS显示条件
                            var str = item.showCondition;
                            if (!str) {
                                return true;
                            }
                            // 如果设置了JS显示条件，尝试安全地评估这个条件
                            try {

                                const func = new Function('item', `return ${str};`);
                                authority = !!func(row);
                            } catch (error) {
                                authority = false;
                            }
                        }

                        console.log(item.Name, row['异常信息']);
                        return authority;
                    },
                    columnMethod({ row, column, rowIndex, columnIndex }) {
                        // 如果开启自动合并列，则执行逻辑
                        if (column.columnKey && this.columns.find(x => x.key == column.columnKey).margin) {
                            if (rowIndex === 0 || this.tableData[rowIndex - 1][column.property] !== row[column.property]) {
                                // 当前行是第一行或当前行的值与上一行的值不同，开始新的合并
                                let rowspan = 1;
                                for (let i = rowIndex + 1; i < this.tableData.length; i++) {
                                    if (this.tableData[i][column.property] === row[column.property]) {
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
                }
            };
            this.createVueApp(option);

            this.onDependenceCellValueChanged(() => {
                this.queryElTable();
            });

            if (!this.IsElTablePaging()) {
                this.queryElTable();
            }

            super.onPageLoaded(info);
        }

        //用于重新定义列数据渲染方式
        public getCustomSlotByPath(slotPath: SlotPath): string {
            let slot = super.getCustomSlotByPath(slotPath);
            if (!slot) {
                slot = "";
                const cellType = <ITableCellTypeParam>this.CellElement.CellType;
                for (var i = 0; i < cellType.columns.length; i++) {
                    const column = cellType.columns[i];
                    if (column.type == "Tag") {
                        slot += `<div class="tagflex" style="justify-content:center;cursor:${column.isClick ? "pointer" : "auto"}; " v-if='scope.column.property=="${column.dataColumnName}" && scope.row[scope.column.property]!=null'> <el-tag v-for="(item, index) in (scope.row[scope.column.property]!=null ? scope.row[scope.column.property].toString().split(',') : [])" :key="index" size="${cellType.size}" style="margin:3px;" type="${column.tagType}">{{item.trim()}}</el-tag></div>`;


                    } else if (column.type == "Img") {
                        const baseUrl = Forguncy.Helper.SpecialPath.getBaseUrl() + "Upload/";
                        var size = "18px";
                        switch (cellType.size) {
                            case "small":
                                size = "18px";
                                break;
                            case "default":
                                size = "22px";
                                break;
                            case "large":
                                size = "24px";
                                break;
                            default:
                                size = "22px";
                                break;
                        }
                        slot += `
                        <div v-if='scope.column.property=="${column.dataColumnName}" && scope.row[scope.column.property]!=null' style="display:flex;justify-content: center;cursor-pointer:${column.isClick ? "pointer" : "auto"};">
                        <el-image
                        style="width: ${size}; height: ${size};border-radius:3px;" :src="scope.row[scope.column.property] ? '${baseUrl}' + scope.row[scope.column.property] + '?imageSize=1' : ''" fit="${column.imgType}" lazy><template #error><div style="width: 18px; height: 18px"></div></template>
                        </el-image>
                        </div>`;
                    } else {
                        slot += ``
                    }
                }
            }

            return slot;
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
            return allElPagerCells.some(({ cellType }) => cellType.cellType.ElementTableName === tableCellType.ElTableName);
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
                        if (!this.isEmpty(column.formatStr)) {
                            const result = Forguncy.FormatHelper.format(column.formatStr, ca);
                            if (result) {
                                text = result.text;
                            }
                        }
                        return { text, value: ca };
                    });
            });
        }

        // RunTimeMethods
        SetJsonDataSource(json) {
            const cellType = <ITableCellTypeParam>this.CellElement.CellType;
            let data = this.evaluateFormula(json);
            if (typeof data === "string") {
                data = JSON.parse(data);
            }
            if (Array.isArray(data) && data.length > 0) {
                const sample = data[0];
                if (this.isPlainObject(sample)) {

                    //这里修改为：如果开启自动列，则按照源逻辑，把数据源的列直接填充，如果关闭自动列，则使用自定义+数据源相结合的方式；
                    if (cellType.autoGenerateColumnsByDataSource) {
                        this.vue.columns = Object.keys(sample).map((columnName, index) => {
                            return {
                                key: columnName + index,
                                label: columnName,
                                dataColumnName: columnName,
                                headerAlign: "center",
                                align: "center",
                                resizable: true
                            };
                        })
                    } else {
                        this.vue.columns = Object.keys(sample).map((columnName, index) => {
                            var findcolumn = this.vue.columns.find((item) => { return columnName == item.dataColumnName })
                            if (findcolumn) {
                                return findcolumn
                            } else {
                                return {
                                    key: columnName + index,
                                    label: columnName,
                                    dataColumnName: columnName,
                                    headerAlign: "center",
                                    align: "center",
                                    resizable: true
                                };
                            }

                        });
                    }

                }
            }
            this.setDataSource(data);
            this.SetColumnFilters(data);
        }
        SetTableColumnSetting(name: string, columnSetting: IColumnBase) {
            const index = this.vue.columns.findIndex(x => x.dataColumnName === name);
            if (index !== -1) {
                columnSetting.key = this.vue.GetUniqueKey(columnSetting.key);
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
        GetSourceData() {
            return {
                SourceData: this.vue.tableData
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