/// <reference path = "Base.ts" />
/// <reference path = "TableBase.ts" />
namespace ElementCellTypes {
    interface IColumnDataModel extends ICellTypeColumn {
        Label: string;
        DataColumnName: string;
        FormatStr?: string;
        Width?: number;
        Align: "left" | "center" | "right";
        Fixed: "none" | "left" | "right";
        HeaderAlign: "left" | "center" | "right";
        hide: boolean;
    }

    enum FixedDir {
        LEFT = 'left',
        RIGHT = 'right',
    }

    interface IColumn {
        key: string;
        width?: number;
        isWidthAutoCalculated?: boolean;
        formatStr?: string;
        align?: boolean | "center" | "right",
        fixed?: "left" | "right",
        dataKey?: string;
        originalDataKey?: string;
        title?: string;
        headerCellRenderer?: () => any;
        cellRenderer?: (data: { cellData: any; rowIndex: number, rowData: { fgc_checked: boolean } }) => any;
        fgc_checked?: boolean;
    }

    interface IActionButton {
        Type: string;
        Name: string;
        Icon: Icon;
        IsIconSvg: boolean;
        StyleType: string;
        Shape: string;
        Commands: Forguncy.Plugin.ICustomCommandObject;
        IconWidth: number;
        IconHeight: number;
        hide: boolean;
    }

    interface IExtraColumnSettings {
        Align: "left" | "center" | "right",
        Fixed: "none" | "left" | "right",
        HeaderAlign: "left" | "center" | "right",
        Label: string,
        Width: number,
    }

    interface IOperationColumnSettings extends IExtraColumnSettings {
        ActionButtons: IActionButton[];
    }

    interface IVirtualizedTableCellTypeParam {
        TableName: string;
        DataType: "table" | "treeTable";
        BindingTableOptions: any,
        BindingTreeTableOptions: any,
        AutoGenerateColumnsByDataSource: boolean,
        Columns: IColumnDataModel[];
        ShowSelectionColumn: boolean;
        ShowOperationColumn: boolean;
        ShowLineNumberColumn: boolean;
        SelectColumnSettings: IExtraColumnSettings;
        LineNumberColumnSetting: IExtraColumnSettings;
        OperationColumnSettings: IOperationColumnSettings,
        HeaderAlign: "left" | "center" | "right";
        RowClickCommand: Forguncy.Plugin.ICustomCommandObject;
        RowDoubleClickCommand: Forguncy.Plugin.ICustomCommandObject;
        SelectionChangedCommand: Forguncy.Plugin.ICustomCommandObject;
        DefaultExpansion: "expandAll" | "expandToSpecifiedLevel" | "collapseAll";
        ExpandToSpecifiedLevel: number;
    }

    const parseAlign = (align: IExtraColumnSettings["Align"]): IColumn["align"] => {
        return align == "left" ? false : align;
    }

    const parseFixed = (fixed: IExtraColumnSettings["Fixed"]) => {
        if (fixed === "none") {
            return null;
        }

        if (fixed === "left") {
            return FixedDir.LEFT;
        }

        if (fixed === "right") {
            return FixedDir.RIGHT;
        }
    }

    const isEmpty = (v: unknown) => {
        return v === null || v === undefined || v === "";
    }

    const SelectionCell = Vue.defineComponent({
        template: `<div :class='classNames'> 
                    <el-checkbox size="large" :onChange="onChange" v-model="value" :indeterminate="indeterminate" @click.stop/>
                   </div>`,
        props: {
            value: Boolean,
            indeterminate: Boolean,
            align: String,
            onChange: Function
        },
        computed: {
            classNames(): string {
                const extendClassMap = {
                    "left": "fgc-virtualized-table-selection-cell-left",
                    "center": "fgc-virtualized-table-selection-cell-center",
                    "right": "fgc-virtualized-table-selection-cell-right"
                }
                return "fgc-virtualized-table-selection-cell " + extendClassMap[this.align];
            }
        }
    });

    const HeaderCell = Vue.defineComponent({
        template: "<div :class='classNames'>{{label}}</div>",
        props: {
            label: String,
            align: String
        },
        computed: {
            classNames() {
                const extendClassMap = {
                    "left": "fgc-virtualized-table-left-header-cell",
                    "center": "fgc-virtualized-table-center-header-cell",
                    "right": "fgc-virtualized-table-right-header-cell"
                }
                return "fgc-virtualized-table-header-cell " + extendClassMap[this.align];
            }
        }
    });

    const ActionButtonsCell = Vue.defineComponent({
        template: `
<div style="display: flex;align-items: center">
  <template v-for="(item,index) in innerData">
    <template v-if="item.Type === 'icon' && item.Icon">
      <el-icon
          v-if="item.IsIconSvg"
          v-html="item.Icon.props.icon"
          :title="item.Name"
          :style="getOperateIconStyle(item)"
          @click.stop="handleActionClick(item)" />
      <el-image v-else
                class="el-icon"
                fit="contain"
                :src="item.Icon.props.src"
                :title="item.Name"
                :style="getOperateIconStyle(item)"
                @click.stop="handleActionClick(scope.row, item)" />
    </template>
    <el-button v-else-if="item.Type === 'button'"
               class="fgc-el-table-opr-button"
               :round="item.Shape === 'round'"
               :circle="item.Shape === 'circle'"
               @click.stop="handleActionClick(item)"
               :icon="item.Icon" bg text
               :style="getOperationButtonStyle(item)"
    >
      {{ item.Name }}
    </el-button>
    <el-link v-else
             :underline="false"
             class="fgc-el-table-opr-link"
             :style="getOperationLinkStyle(item)"
             @click="handleActionClick(item)"
    >{{ item.Name }}</el-link>
  </template>
</div>
        `,
        props: {
            data: Object,
            rowData: Object,
            executeCustomCommandObject: Function,
            getIconComponent: Function
        },
        data() {
            return {
                innerData: [],
            }
        },
        mounted() {
            this.innerData = this.$props.data.map(item => {
                return {
                    ...item,
                    Icon: null,
                }
            });

            for (let i = 0; i < this.innerData.length; i++) {
                this.$props.getIconComponent(this.$props.data[i].Icon, (icon, result: IconResult) => {
                    const item = this.innerData[i];
                    item.Icon = icon;
                    item.IsIconSvg = result.isSvg;
                    item.StyleType = Forguncy.ConvertToCssColor(item.StyleType);
                });
            }
        },
        methods: {
            handleActionClick(item) {
                if (item.Commands) {
                    const commands = item.Commands;
                    const initParam = {};
                    initParam[commands.ParamProperties["dataRow"]] = this.rowData;
                    this.executeCustomCommandObject(commands, initParam);
                }
            },
            getOperateIconStyle(button: IActionButton) {
                return {
                    cursor: "pointer",
                    margin: "3px 10px",
                    verticalAlign: "middle",
                    width: button.IconWidth + 'px',
                    height: button.IconHeight + 'px'
                };
            },
            getOperationButtonStyle(button: IActionButton) {
                const noFill = isEmpty(button.StyleType);
                return {
                    margin: '3px 10px',
                    backgroundColor: button.StyleType,
                    color: noFill ? '#606266' : '#fff',
                    border: noFill ? '1px solid #dcdfe6' : `1px solid ${button.StyleType}`
                };
            },
            getOperationLinkStyle(button: IActionButton) {
                const noFill = isEmpty(button.StyleType);
                return {
                    margin: '3px 10px',
                    userSelect: 'none',
                    color: noFill ? "#606266" : button.StyleType
                };
            }
        }
    })

    export class VirtualizedTableCellType extends ElementCellTypeBase<IVirtualizedTableCellTypeParam> {

        public pager: any;

        private jsonDataSource: any[] = null;

        private originalDataSource: any[] = [];

        public override getDebugValue() {
            const iColumns = this.isEmpty(this.vue.columns) ? [] : this.vue.columns;
            const columns: ColumnHeader[] = iColumns.map((c: IColumn) => ({ Name: c.title }));
            const tableData = this.isEmpty(this.vue.data) ? [] : this.vue.data;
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

        get isTreeTable() {
            return this.cellType.DataType === "treeTable";
        }

        public setDataSource(dataSource, calcExpandRowKeys = false) {
            this.vue.isLoading = false;
            return this.vue.setData(dataSource, calcExpandRowKeys);
        }

        public convertColumnDataModelToColumn(item: IColumnDataModel): IColumn {
            return <IColumn>{
                key: item.Label,
                dataKey: item.Label,
                originalDataKey: item.DataColumnName,
                title: item.Label,
                width: item.Width,
                align: item.Align === "left" ? false : item.Align,
                fixed: parseFixed(item.Fixed),
                formatStr: item.FormatStr,
                headerCellRenderer: () => {
                    return Vue.h(HeaderCell, {
                        label: this.getApplicationResource(item.Label),
                        align: item.HeaderAlign
                    });
                },
                cellRenderer: TableCellTypeHelper.getCellRenderer(item, this)
            };
        }

        public formatValue(formatStr: string, cellValue: any) {
            if (!formatStr) {
                return cellValue;
            }
            const result = Forguncy.FormatHelper.format(formatStr, cellValue);
            if (result) {
                return result.text;
            }
            return cellValue;
        }

        public onWindowResized() {
            this.vue?.calculateColumnLayout();
        }

        private getColumns(items: IColumnDataModel[]) {
            const columns: IColumn[] = items.map(this.convertColumnDataModelToColumn.bind(this));

            const newColumns: IColumn[] = [];

            // 行号列
            if (this.cellType.ShowLineNumberColumn) {
                newColumns.push({
                    key: 'fgc-el-line-number',
                    width: this.cellType.LineNumberColumnSetting.Width,
                    align: parseAlign(this.cellType.LineNumberColumnSetting.Align),
                    fixed: parseFixed(this.cellType.LineNumberColumnSetting.Fixed),
                    cellRenderer: ({ rowIndex }) => rowIndex + 1,
                    headerCellRenderer: () => {
                        return Vue.h(HeaderCell, {
                            label: this.getApplicationResource(this.cellType.LineNumberColumnSetting.Label),
                            align: this.cellType.LineNumberColumnSetting.HeaderAlign
                        });
                    },
                });
            }

            // 选择列
            if (this.cellType.ShowSelectionColumn && !this.isTreeTable) {
                newColumns.push({
                    key: 'fgc-el-selection',
                    width: this.cellType.SelectColumnSettings.Width,
                    align: parseAlign(this.cellType.SelectColumnSettings.Align),
                    fixed: parseFixed(this.cellType.SelectColumnSettings.Fixed),
                    cellRenderer: (data) => {
                        const onChange = (value) => {
                            data.rowData.fgc_checked = value;
                            if (this.cellType.SelectionChangedCommand) {
                                const commands = this.cellType.SelectionChangedCommand;
                                const initParam = {};
                                initParam[commands.ParamProperties["selection"]] = this.vue.data.filter(i => i.fgc_checked).map(this.vue.convertRowData);
                                this.executeCustomCommandObject(commands, initParam);
                            }
                        };

                        return Vue.h(SelectionCell, {
                            align: this.cellType.SelectColumnSettings.Align,
                            onChange: onChange,
                            intermediate: false,
                            value: !!data.rowData.fgc_checked
                        });
                    },
                    headerCellRenderer: () => {
                        const allSelected = this.vue.data.length && this.vue.data.every((row) => row.fgc_checked)
                        const containsChecked = this.vue.data.some((row) => row.fgc_checked)

                        const onChange = (value) => {
                            if (this.isTreeTable) {
                                Forguncy.TreeHelper.flattenTree<{
                                    fgc_checked: boolean,
                                    children: any[]
                                }>(this.vue.data, "children").map(item => (item.fgc_checked = value));
                            } else {
                                this.vue.data.map(item => (item.fgc_checked = value));
                            }

                            if (this.cellType.SelectionChangedCommand) {
                                const commands = this.cellType.SelectionChangedCommand;
                                const initParam = {};
                                initParam[commands.ParamProperties["selection"]] = this.vue.data.filter(i => i.fgc_checked);
                                this.executeCustomCommandObject(commands, initParam);
                            }
                        }
                        return Vue.h(SelectionCell, {
                            align: this.cellType.SelectColumnSettings.HeaderAlign,
                            onChange: onChange,
                            value: !!allSelected,
                            indeterminate: containsChecked && !allSelected
                        });
                    },
                });
            }

            newColumns.push(...columns);

            if (this.cellType.ShowOperationColumn) {
                const operationColumn: IColumn = {
                    key: 'fgc-el-operations',
                    width: this.cellType.OperationColumnSettings.Width,
                    align: parseAlign(this.cellType.OperationColumnSettings.Align),
                    fixed: parseFixed(this.cellType.OperationColumnSettings.Fixed),
                    headerCellRenderer: () => {
                        return Vue.h(HeaderCell, {
                            label: this.getApplicationResource(this.cellType.OperationColumnSettings.Label),
                            align: this.cellType.OperationColumnSettings.HeaderAlign
                        });
                    },
                    cellRenderer: (data) => {
                        return Vue.h(ActionButtonsCell, {
                            data: this.cellType.OperationColumnSettings.ActionButtons,
                            rowData: data.rowData,
                            executeCustomCommandObject: this.executeCustomCommandObject.bind(this),
                            getIconComponent: this.getIconComponent.bind(this)
                        });
                    }
                };

                if (this.cellType.OperationColumnSettings.Fixed !== "none") {
                    operationColumn.fixed = this.cellType.OperationColumnSettings.Fixed;
                }

                newColumns.push(operationColumn);
            }
            return newColumns;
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

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;
            let isLoading = false;

            const uiPermission = this.getUIPermission(Forguncy.Plugin.UIPermissionScope.Visible);
            const permissionDic = {};
            if (!this.isDesignerPreview && uiPermission?.Children) {
                for (var i = 0; i < uiPermission.Children.length; i++) {
                    var permission = uiPermission.Children[i];
                    permissionDic[permission.Name] = permission;
                }
            }

            if (this.isTreeTable) {
                if (this.cellType.BindingTreeTableOptions) {
                    isLoading = true;
                }
            } else if (this.cellType.BindingTableOptions) {
                isLoading = true;
            }
            if (this.isDesignerPreview) {
                const designerColumns = <IColumnDataModel[]>this.designerPreviewCustomArgs[1];
                if (designerColumns && designerColumns.length) {
                    this.cellType.Columns = designerColumns;
                }
            }

            this.cellType.Columns.forEach(c => {
                if (permissionDic[c.Label]) {
                    c.hide = !this.checkPermission(permissionDic[c.Label]);
                }
            });
            this.cellType.Columns = this.cellType.Columns.filter(i => !i.hide);

            this.cellType.OperationColumnSettings.ActionButtons.forEach((button: IActionButton) => {
                if (permissionDic[button.Name]) {
                    button.hide = !this.checkPermission(permissionDic[button.Name]);
                }

                button.StyleType = Forguncy.ConvertToCssColor(button.StyleType);
                button.Name = this.getApplicationResource(button.Name);
            });

            this.cellType.OperationColumnSettings.ActionButtons = this.cellType.OperationColumnSettings.ActionButtons.filter(i => !i.hide);
            this.cellType.ShowOperationColumn = this.cellType.ShowOperationColumn && !!this.cellType.OperationColumnSettings.ActionButtons.length;

            const columns: IColumn[] = this.getColumns(this.cellType.Columns);

            const option = {
                el: "#" + this.uId,
                template: `
  <el-auto-resizer>
    <template #default="{ height, width }">
      <el-table-v2
          row-key="fgc_row_key"
          :columns="columns"
          :data="data"
          :width="width"
          :height="height"
          :expand-column-key="expandColumnKey"
          :row-event-handlers="rowEventHandlers"
          v-model:expanded-row-keys="expandedRowKeys"
          border
          fixed
      >
    <template #overlay v-if="isLoading">
      <div
        class="el-loading-mask"
        style="display: flex; align-items: center; justify-content: center"
      >
        <el-icon class="is-loading" color="var(--el-color-primary)" :size="26">
            <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-v-ea893728=""><path fill="currentColor" d="M512 64a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V96a32 32 0 0 1 32-32zm0 640a32 32 0 0 1 32 32v192a32 32 0 1 1-64 0V736a32 32 0 0 1 32-32zm448-192a32 32 0 0 1-32 32H736a32 32 0 1 1 0-64h192a32 32 0 0 1 32 32zm-640 0a32 32 0 0 1-32 32H96a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32zM195.2 195.2a32 32 0 0 1 45.248 0L376.32 331.008a32 32 0 0 1-45.248 45.248L195.2 240.448a32 32 0 0 1 0-45.248zm452.544 452.544a32 32 0 0 1 45.248 0L828.8 783.552a32 32 0 0 1-45.248 45.248L647.744 692.992a32 32 0 0 1 0-45.248zM828.8 195.264a32 32 0 0 1 0 45.184L692.992 376.32a32 32 0 0 1-45.248-45.248l135.808-135.808a32 32 0 0 1 45.248 0zm-452.544 452.48a32 32 0 0 1 0 45.248L240.448 828.8a32 32 0 0 1-45.248-45.248l135.808-135.808a32 32 0 0 1 45.248 0z"></path></svg>
        </el-icon>
      </div>
    </template>
        <template #empty>
          <div>
            <el-empty :image-size="200" v-if="!isLoading"/>
            <div v-if="isLoading">
            </div>
          </div>
        </template>
      </el-table-v2>
    </template>
  </el-auto-resizer>`,
                data() {
                    return {
                        isLoading,
                        columns,
                        data: [],
                        expandedRowKeys: [],
                        actionButtons: self.cellType.OperationColumnSettings.ActionButtons,
                        rowEventHandlers: {
                            onClick: (e) => {
                                const { target } = e.event;
                                if (target.tagName === "svg" || target.parentElement.tagName === "svg") {
                                    return;
                                }
                                this.handleRowCommand(this.convertRowData(e.rowData), self.cellType.RowClickCommand, "click");
                            },
                            onDblclick: (e) => {
                                const { target } = e.event;
                                if (target.tagName === "svg" || target.parentElement.tagName === "svg") {
                                    return;
                                }
                                this.handleRowCommand(this.convertRowData(e.rowData), self.cellType.RowDoubleClickCommand, "dblclick");
                            },
                        }
                    };
                },
                mounted() {
                    this.calculateColumnLayout();
                },
                computed: {
                    expandColumnKey() {
                        if (self.isTreeTable && this.columns.length) {
                            return this.columns[0].key;
                        }
                        return null;
                    }
                },
                methods: {
                    convertRowData(item) {
                        const data = { ...item };
                        delete data.fgc_row_key;
                        delete data.fgc_checked;
                        this.columns.forEach((column) => {
                            data[column.title ?? column.key] = item[column.key];
                        });
                        return data;
                    },
                    handleRowCommand(row, commands: Forguncy.Plugin.ICustomCommandObject, eventType: string) {
                        if (commands) {
                            if (row === null || row === undefined) {
                                row = {};
                            }
                            const initParam = {};
                            initParam[commands.ParamProperties["dataRow"]] = row;
                            self.executeCustomCommandObject(commands, initParam, eventType);
                        }
                    },
                    setData(data, calcExpandRowKeys) {
                        self.originalDataSource = data;
                        const formatMap = new Map<string, string>();

                        this.columns.forEach(i => {
                            if (i.formatStr?.toString().length) {
                                formatMap.set(i.title, i.formatStr);
                            }
                        })

                        const expandedRowKeys = [];
                        const loop = (items: any[], level: number = 1) => {
                            return items.map((i, index) => {
                                const cloneItem = {
                                    "fgc_row_key": index,
                                    ...i,
                                };

                                if (calcExpandRowKeys && self.isTreeTable) {
                                    if (self.cellType.DefaultExpansion === "expandAll" || (self.cellType.DefaultExpansion === "expandToSpecifiedLevel" && level < self.cellType.ExpandToSpecifiedLevel)) {
                                        expandedRowKeys.push(cloneItem.fgc_row_key);
                                    }
                                }

                                this.columns.forEach(i => {
                                    cloneItem[i.dataKey] = self.formatValue(i.formatStr, cloneItem[i.originalDataKey ?? i.dataKey]);
                                })

                                if (i?.children?.length) {
                                    cloneItem.children = loop(i.children, level + 1);
                                }

                                return cloneItem;
                            })
                        }

                        if (calcExpandRowKeys && self.isTreeTable) {
                            this.expandedRowKeys = expandedRowKeys;
                        }

                        this.data = loop(data);
                    },
                    calculateColumnLayout() {
                        let availableWidth = self.getContainer().width() - 6; // need check after upgrading
                        const columns = [...this.columns] as IColumn[];

                        const needCalcColumns: IColumn[] = [];

                        columns.forEach(c => {
                            if (!isEmpty(c.width) && !c.isWidthAutoCalculated) {
                                availableWidth -= c.width;
                            } else {
                                needCalcColumns.push(c);
                            }
                        });

                        const averageWidth = Math.floor(availableWidth / needCalcColumns.length);

                        needCalcColumns.forEach((c, index) => {
                            let width = averageWidth;

                            if (index == needCalcColumns.length - 1) {
                                width = availableWidth - ((needCalcColumns.length - 1) * averageWidth);
                            }

                            c.isWidthAutoCalculated = true;
                            c.width = Math.max(width, 100)
                        })

                        this.columns = columns;
                    },
                }
            };
            this.createVueApp(option);

            this.onDependenceCellValueChanged(() => {
                this.queryElTable();
            });

            if (this.isDesignerPreview || !this.IsElTablePaging()) {
                this.queryElTable();
            }

            super.onPageLoaded(info);
        }

        reload() {
            this.queryElTable();
        }

        private getSubPropertyValue(obj, subProperties: string[]) {
            for (const prop of subProperties) {
                if (obj[prop] !== undefined) {
                    return obj[prop];
                }
            }
            return undefined;
        }

        private buildTree(dataSource: any[], valueProperty: string[], childrenProperty: string[]) {
            if (!dataSource) {
                return undefined;
            }
            if (!dataSource?.map) {
                return [];
            }
            return dataSource.map(i => <any>{
                fgc_row_key: this.getSubPropertyValue(i, valueProperty),
                ...i,
                children: this.buildTree(this.getSubPropertyValue(i, childrenProperty), valueProperty, childrenProperty),
            });
        }

        public IsElTablePaging(): boolean {
            if (this.isEmpty(this.cellType.TableName)) {
                return false;
            }
            const allCells = Forguncy.ForguncyData.pageInfo.pageElementManager.cells.getAllCells([this.runTimePageName]);
            const allElPagerCells = allCells?.filter(cell => cell.cellType instanceof PaginationCellType);
            return allElPagerCells.some(({ cellType }) => cellType.cellType.AttachElementTable && cellType.cellType.ElementTableName === this.cellType.TableName);
        }

        ClearSelection() {
            if (this.isTreeTable) {
                Forguncy.TreeHelper.flattenTree<{
                    fgc_checked: boolean,
                    children: any[]
                }>(this.vue.data, "children").map(item => (item.fgc_checked = false));
            } else {
                this.vue.data.map(item => (item.fgc_checked = false));
            }

            if (this.cellType.SelectionChangedCommand) {
                const commands = this.cellType.SelectionChangedCommand;
                const initParam = {};
                initParam[commands.ParamProperties["selection"]] = this.vue.data.filter(i => i.fgc_checked);
                this.executeCustomCommandObject(commands, initParam);
            }
        }

        GetSelectedRow() {
            return {
                SelectedRow: this.vue.data.filter(i => i.fgc_checked)
            };
        }

        ResetTable() {
            this.jsonDataSource = null;
            this.queryElTable();
        }

        SetTableColumnSetting(name: string, columnSetting: IColumnDataModel) {
            const column = this.convertColumnDataModelToColumn(columnSetting);
            const index = this.vue.columns.findIndex(x => x.originalDataKey === name);
            if (index !== -1) {
                const originalColumn = this.vue.columns[index];

                const oldTitle = originalColumn.title;

                this.vue.columns[index] = {
                    ...this.vue.columns[index],
                    ...column,
                    isWidthAutoCalculated: !column.width,
                };

                this.vue.calculateColumnLayout();

                let newDataSource = this.originalDataSource;

                if (oldTitle !== this.vue.columns[index].title) {
                    const loop = (items: any[]) => {
                        return items.map(i => {
                            i[this.vue.columns[index].title] = i[oldTitle];
                            delete i[oldTitle];
                            if (i?.children?.length) {
                                i.children = loop(i.children);
                            }
                            return i;
                        })
                    }

                    newDataSource = loop(newDataSource);
                }

                this.setDataSource(newDataSource);
            }
        }

        SetJsonDataSource(dataSource: any, columnsObj) {
            const columns = <IColumnDataModel[]>columnsObj?.$values;
            const columnDic = {};
            if (columns) {
                for (var i = 0; i < columns.length; i++) {
                    columnDic[columns[i].DataColumnName] = columns[i];
                }
            }
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }

            this.AutoGenerateColumn(dataSource, columnDic, []);

            if (this.pager != null) {
                this.pager.total = dataSource.length;
            }
            this.jsonDataSource = dataSource;
            this.queryElTable();
        }

        AutoGenerateColumn(dataSource, columnDic, ignoreColumns: string[]) {
            if (Array.isArray(dataSource) && dataSource.length > 0 && this.cellType.AutoGenerateColumnsByDataSource) {
                const sample = dataSource[0];
                if (this.isPlainObject(sample)) {
                    const data = Object.keys(sample).map((columnName, index) => {
                        if (columnDic[columnName]) {
                            return {
                                ...columnDic[columnName]
                            }
                        }
                        return {
                            Label: columnName,
                            DataColumnName: columnName,
                            Align: "left",
                            HeaderAlign: "left",
                            Fixed: "none",
                        }
                    }).filter(i => !i.hide && !ignoreColumns.includes(i.DataColumnName) && (!i.allowRoles || this.checkRoleAuthority(i.allowRoles)));;

                    this.vue.columns = this.getColumns(data as IColumnDataModel[]);
                    this.vue.calculateColumnLayout();
                }
            }
        }

        SetDataSourceByObjTree(dataSource: any[], valueProperty, childrenProperty, columnsObj) {
            const columns = <IColumnDataModel[]>columnsObj?.$values;
            const columnDic = {};
            if (columns) {
                for (var i = 0; i < columns.length; i++) {
                    columnDic[columns[i].DataColumnName] = columns[i];
                }
            }
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }
            if (childrenProperty) {
                childrenProperty = childrenProperty.split('|');
            }
            if (valueProperty) {
                valueProperty = valueProperty.split('|');
            }

            this.AutoGenerateColumn(dataSource, columnDic, childrenProperty);

            const source = this.buildTree(dataSource, valueProperty, childrenProperty);
            this.setDataSource(source, true);
        }

        SetDataSourceByIdPidTable(dataSource: any[], valueProperty, parentValue, columnsObj) {
            const columns = <IColumnDataModel[]>columnsObj?.$values;
            const columnDic = {};
            if (columns) {
                for (var i = 0; i < columns.length; i++) {
                    columnDic[columns[i].DataColumnName] = columns[i];
                }
            }
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }
            this.AutoGenerateColumn(dataSource, columnDic, [valueProperty, parentValue]);

            const data = dataSource.map(i => <IItem>{
                ...i,
                fgc_row_key: TreeHelper.getUid(i[valueProperty], i[parentValue]),
                value: i[valueProperty],
                parentValue: i[parentValue],
            });

            const tree = TreeHelper.build(data);
            this.setDataSource(tree, true);
        }

        private queryElTableTotalRecords(): Promise<any> {
            const tableCellType = <IVirtualizedTableCellTypeParam>this.cellType;
            const option = <Forguncy.Plugin.queryDataOption>{ queryValueType: Forguncy.Plugin.TableValueType.Count };

            return new Promise(resolve => {
                this.getBindingDataSourceValue(this.isTreeTable ? tableCellType.BindingTreeTableOptions : tableCellType.BindingTableOptions, option, resolve);
            });
        }

        async queryElTable() {
            if (this.isDesignerPreview) {
                const dataSource = <IItem[]>this.designerPreviewCustomArgs[0];
                if (dataSource) {
                    if (this.cellType.DataType === "table") {
                        this.setDataSource(dataSource);
                    } else {
                        const cloneDataSource = dataSource.map(i => ({ fgc_row_key: TreeHelper.getUid(i?.value, i?.parentValue), ...i }));
                        const tree = TreeHelper.build(cloneDataSource);
                        this.setDataSource(tree, true);
                    }
                }
                return;
            }
            let offset = 0;
            let top = 0;

            if (this.pager) {
                offset = this.pager.pageSize * (this.pager.currentPage - 1);
                top = this.pager.pageSize;
            }

            if (this.jsonDataSource != null) {
                if (!this.pager) {
                    this.setDataSource(this.jsonDataSource);
                } else {
                    this.setDataSource(this.jsonDataSource.slice(offset, Math.min(offset + top, this.jsonDataSource.length)));
                }
                return;
            }

            const query = <Forguncy.Plugin.queryDataOption>{};

            if (this.pager) {
                query.top = top;
                query.offset = offset;
                query.pagerMode = true;

                const total = await this.queryElTableTotalRecords();
                this.pager.total = total;
            }

            if (this.cellType.DataType === "table") {
                this.getBindingDataSourceValue(this.cellType.BindingTableOptions, query, dataSource => {
                    this.setDataSource(dataSource);
                });
            } else {
                this.getBindingDataSourceValue(this.cellType.BindingTreeTableOptions, query, dataSource => {

                    const cloneDataSource = dataSource.map(i => ({ fgc_row_key: TreeHelper.getUid(i?.value, i?.parentValue), ...i }));
                    const tree = TreeHelper.build(cloneDataSource);
                    this.setDataSource(tree, true);
                });
            }
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.VirtualizedTableCellType, ElementUI", ElementCellTypes.VirtualizedTableCellType);
