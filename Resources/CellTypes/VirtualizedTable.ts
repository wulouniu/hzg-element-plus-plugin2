/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface IColumnDataModel {
        Label: string;
        DataColumnName: string;
        FormatStr: string;
        Width: number;
        MinWidth: number;
        Align: "left" | "center" | "right";
        Fixed: "none" | "left" | "right";
        HeaderAlign: "left" | "center" | "right";
    }

    interface IColumn {
        key: string;
        width?: number;
        fixed?: "left" | "right",
        dataKey?: string;
        title?: string;
        headerCellRenderer?: () => any;
        cellRenderer?: (data: { rowIndex: number }) => any;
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
    }

    interface IExtraColumnSettings {
        Align: "left" | "center" | "right",
        Fixed: "none" | "left" | "right",
        HeaderAlign: "left" | "center" | "right",
        Label: string,
        Width: number,
    }

    interface OperationColumnSettings extends IExtraColumnSettings {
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
        OperationColumnSettings: {
            Align: "left" | "center" | "right",
            Fixed: "none" | "left" | "right",
            HeaderAlign: "left" | "center" | "right",
            Label: string,
            Width: number,
            ActionButtons: any;
        },
    }

    const isEmpty = (v: unknown) => {
        return v === null || v === undefined || v === "";
    }

    const SelectionCell = Vue.defineComponent({
        template: `<div class="fgc-virtualized-table-selection-cell">
                    <el-checkbox size="large" />
                   </div>`,
    });

    const CenterHeaderCell = Vue.defineComponent({
        template: "<div class='fgc-virtualized-table-center-header-cell'>{{label}}</div>",
        props: {
            label: String
        }
    })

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
          @click="handleActionClick(item)" />
      <el-image v-else
                class="el-icon"
                fit="contain"
                :src="item.Icon.props.src"
                :title="item.Name"
                :style="getOperateIconStyle(item)"
                @click="handleActionClick(scope.row, item)" />
    </template>
    <el-button v-else-if="item.Type === 'button'"
               class="fgc-el-table-opr-button"
               :round="item.Shape === 'round'"
               :circle="item.Shape === 'circle'"
               @click="handleActionClick(item)"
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
                    console.log(icon, result);
                    const item = this.innerData[i];
                    item.Icon = icon;
                    item.IsIconSvg = result.isSvg;
                    item.StyleType = Forguncy.ConvertToCssColor(item.StyleType);
                });
            }
        },
        watch: {
            innerData(a) {
            }
        },
        methods: {
            handleActionClick(aaa) {
                console.log(aaa);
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

        get isTreeTable() {
            return this.cellType.DataType === "treeTable";
        }

        public setDataSource(dataSource) {
            this.vue.isLoading = false;
            return this.vue.setData(dataSource);
        }

        onWindowResized() {
            console.log("onWindowResized");
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            console.log("cellType", this.cellType);
            const self = this;
            let isLoading = false;

            if ((this.isTreeTable && this.cellType.BindingTreeTableOptions != null) || this.cellType.BindingTableOptions !== null) {
                isLoading = true;
            }

            const columns: IColumn[] = this.cellType.Columns.map(item => {
                return {
                    key: item.DataColumnName,
                    dataKey: item.DataColumnName,
                    title: item.Label,
                }
            });

            this.cellType.OperationColumnSettings.ActionButtons.forEach((button: IActionButton) => {
                button.StyleType = Forguncy.ConvertToCssColor(button.StyleType);
            });

            if (this.cellType.ShowLineNumberColumn) {
                columns.unshift({
                    key: 'fgc-el-line-number',
                    cellRenderer: ({rowIndex}) => {
                        return rowIndex + 1;
                    }
                });
            }

            if (this.cellType.ShowSelectionColumn) {
                columns.unshift({
                    key: 'fgc-el-selection',
                    width: 200,
                    cellRenderer: () => Vue.h(SelectionCell)
                });
            }

            if (this.cellType.ShowOperationColumn) {
                const operationColumn: IColumn = {
                    key: 'fgc-el-operations',
                    width: 200,
                    headerCellRenderer: () => {
                        return Vue.h(CenterHeaderCell, {
                            label: this.cellType.OperationColumnSettings.Label
                        });
                    },
                    cellRenderer: ({rowIndex}) => {
                        return Vue.h(ActionButtonsCell, {
                            data: this.cellType.OperationColumnSettings.ActionButtons,
                            getIconComponent: self.getIconComponent.bind(self)
                        });
                    }
                };

                if (this.cellType.OperationColumnSettings.Fixed !== "none") {
                    operationColumn.fixed = this.cellType.OperationColumnSettings.Fixed;
                }

                columns.push(operationColumn);
            }

            const option = {
                el: "#" + this.uId,
                template: `
  <el-auto-resizer>
    <template #default="{ height, width }">
      <el-table-v2
          :columns="columns"
          :data="data"
          :width="width"
          :height="height"
          :expand-column-key="expandColumnKey"
          border
          fixed
      >
        <template #empty>
          <div>
            <el-empty :image-size="200" v-if="!isLoading"/>
            <div v-if="isLoading">
              loading....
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
                        actionButtons: self.cellType.OperationColumnSettings.ActionButtons
                    };
                },
                mounted() {
                    this.resize();
                },
                computed: {
                    expandColumnKey() {
                        return columns[0].key;
                    }
                },
                methods: {
                    setData(data) {
                        this.data = data;
                    },
                    resize() {
                        const containerWidth = self.getContainer().width() - (self.cellType.ShowSelectionColumn ? 48 : 0);
                        const averageWidth = Math.floor(containerWidth / (this.columns.length - (self.cellType.ShowSelectionColumn ? 1 : 0)));
                        const newColumns = [];

                        if (self.cellType.ShowSelectionColumn) {
                            newColumns.push({
                                ...this.columns[0], minWidth: 62
                            });
                        }
                        const startIndex = self.cellType.ShowSelectionColumn ? 1 : 0;
                        for (let i = startIndex; i < this.columns.length; i++) {
                            let width = this.columns[i].width ?? averageWidth;
                            if (i == this.columns.length - 1) {

                                // width = containerWidth - ((this.columns.length - 1) * averageWidth);
                                width = 300
                                console.log(width);
                            }
                            newColumns.push({...this.columns[i], width});
                        }

                        console.log("newColumns", newColumns);
                        this.columns = Object.freeze(newColumns);
                    }
                }
            };
            this.createVueApp(option);

            this.queryElTable();

            super.onPageLoaded(info);
        }

        public async

        queryElTable() {
            if (this.cellType.DataType === "table") {
                this.getBindingDataSourceValue(this.cellType.BindingTableOptions, null, dataSource => {
                    this.setDataSource(dataSource);
                });
            } else {
                this.getBindingDataSourceValue(this.cellType.BindingTreeTableOptions, null, dataSource => {
                    console.log(this.listToTree(dataSource));
                    this.setDataSource(this.listToTree(dataSource));
                });
            }
        }

        listToTree(dataSource) {
            const map: Map<unknown, number> = new Map();
            const treeData = [];
            const cloneDataSource = [...dataSource];

            for (let i = 0; i < cloneDataSource.length; i += 1) {
                map.set(cloneDataSource[i].value, i);
                cloneDataSource[i].children = [];
                cloneDataSource[i].id = cloneDataSource[i].value;
            }

            for (let i = 0; i < cloneDataSource.length; i += 1) {
                const node = cloneDataSource[i];

                if (node.parentValue && map.has(node.parentValue)) {
                    const parent = cloneDataSource[map.get(node.parentValue)!];
                    parent.children.push(node);
                } else {
                    treeData.push(node);
                }
            }
            console.log(treeData);
            return treeData;
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.VirtualizedTableCellType, ElementUI", ElementCellTypes.VirtualizedTableCellType);