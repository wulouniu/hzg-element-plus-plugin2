/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface ITreeCellTypeParam {
        emptyText: string;
        isMultiSelection: boolean;
        isCheckedByCheckbox: boolean;
        isDefaultExpandAll: boolean;
        isClickCanExpandNode: boolean;
        isAutoExpandParent: boolean;
        isOnlyExpandOneLevel: boolean;
        isHighlightCurrent: boolean;
        isCheckStrictly: boolean;
        isDraggable: boolean;
        SelectCommand: Forguncy.Plugin.ICustomCommandObject;
        ClickCommand: Forguncy.Plugin.ICustomCommandObject;
        DragCommand: Forguncy.Plugin.ICustomCommandObject;
        isTreeNodeFromDb: boolean;
        configTreeNodeOptions: ITreeCellTypeNode[];
        bindingDataSource: any;
    }
    
    interface ITreeCellTypeNode extends ITreeNodeBase {
        index: number;
        label: string;
        icon: Icon;
        svcIcon: string;
        iconSrc: string;
        children: ITreeCellTypeNode[];
    }
    
    const defaultProps = {
        index: 'index',
        label: 'label',
        value: 'value',
        icon: 'icon',
        svcIcon: 'svcIcon',
        iconSrc: 'iconSrc',
        children: 'children',
    }

    export class TreeCellType extends ElementCellTypeBase<ITreeCellTypeParam> {
        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;
            const cellType: ITreeCellTypeParam = this.cellType;

            let options: any[] = [];
            if (!cellType.isTreeNodeFromDb && cellType.configTreeNodeOptions) {
                // 非绑定模式，展平树，添加唯一标识确保后期可以顺利遍历
                options = this.generateIndex(cellType.configTreeNodeOptions);
            }
            const vueOption = {
                template: `
<el-scrollbar>
    <el-tree
        :data="options"
        :props="defaultProps"
        :empty-text="emptyText"
        :show-checkbox="isMultiSelection"
        :check-on-click-node="isCheckedByCheckbox"
        :default-expand-all="isDefaultExpandAll"
        :expand-on-click-node="isClickCanExpandNode"
        :auto-expand-parent="isAutoExpandParent"
        :accordion="isOnlyExpandOneLevel"
        :highlight-current="isHighlightCurrent"
        :check-strictly="isCheckStrictly"
        :draggable="isDraggable"
        node-key="value"
        @node-click="handleNodeClick"
        @current-change="handleCurrentChange"
        @node-drop="handleNodeDrop">
        <template #default="scope">
            <div class="custom-node">
              <el-icon v-if="scope.node.svgIcon" v-html="scope.node.svgIcon"></el-icon>
              <el-image v-if="scope.node.iconSrc" class="el-icon" fit="contain" :src="scope.node.iconSrc"></el-image>
              <span>&nbsp; {{scope.node.label}}</span>
            </div>
        </template>
    </el-tree>
</el-scrollbar>`,
                data() {
                    return {
                        emptyText: cellType.emptyText,
                        isMultiSelection: cellType.isMultiSelection,
                        isCheckedByCheckbox: cellType.isCheckedByCheckbox,
                        isDefaultExpandAll: cellType.isDefaultExpandAll,
                        isClickCanExpandNode: cellType.isClickCanExpandNode,
                        isAutoExpandParent: cellType.isAutoExpandParent,
                        isOnlyExpandOneLevel: cellType.isOnlyExpandOneLevel,
                        isHighlightCurrent: cellType.isHighlightCurrent,
                        isCheckStrictly: cellType.isCheckStrictly,
                        isDraggable: cellType.isDraggable,
                        options,
                        selectedValue: null,
                    }
                },
                methods: {
                    handleNodeClick(nodeData: ITreeCellTypeNode, nodeObj: any): void {
                        this.executeClickCommand(nodeData, nodeObj.parent);
                    },
                    handleCurrentChange(nodeData: ITreeCellTypeNode, nodeObj: any): void {
                        this.executeSelectCommand(nodeData, nodeObj.parent, false);
                    },
                    handleNodeDrop(draggingObj: any, dropObj: any, dropType: any) {
                        this.executeDragCommand(draggingObj.data, dropObj.data, dropType);
                    },
                    executeClickCommand(node, pNode) {
                        const commands = cellType.ClickCommand;
                        const initValue = {};
                        if (commands?.ParamProperties) {
                            initValue[commands.ParamProperties["value"]] = node?.value;
                            initValue[commands.ParamProperties["label"]] = node?.label;
                            initValue[commands.ParamProperties["parentId"]] = pNode?.value;
                        }

                        self.executeCustomCommandObject(commands, initValue, "click");
                    },
                    executeSelectCommand(node, pNode, preventCommandExecution = false) {
                        this.selectedValue = node?.value;
                        self.commitValue();
                        if (preventCommandExecution) {
                            return;
                        }
                        
                        const commands = cellType.SelectCommand;
                        const initValue = {};
                        if (commands?.ParamProperties) {
                            initValue[commands.ParamProperties["value"]] = node?.value;
                            initValue[commands.ParamProperties["label"]] = node?.label;
                            initValue[commands.ParamProperties["parentId"]] = pNode?.value;
                        }

                        self.executeCustomCommandObject(commands, initValue, "select");
                        this.execClickCommand(node, pNode);
                    },
                    executeDragCommand(draggingNode, dropNode, type) {
                        const commands = cellType.DragCommand;
                        const initValue = {};
                        if (commands?.ParamProperties) {
                            initValue[commands.ParamProperties["draggingValue"]] = draggingNode?.value;
                            initValue[commands.ParamProperties["dropValue"]] = dropNode?.label;
                            initValue[commands.ParamProperties["type"]] = type;
                        }

                        self.executeCustomCommandObject(commands, initValue, "drag");
                    },
                    getValue() {
                        return this.selectedValue;
                    },
                    setValue(value) {
                        const node = this.findNodeByValueRecursively(this.options, value);
                        if (!node) {
                            return;
                        }
                        const pNode = this.findParentNodeRecursively(this.options, value);
                        this.executeSelectCommand(node, pNode, true);
                    },
                    setOptions(dataSource) {
                        this.options = dataSource ? TreeHelper.build(dataSource) : [];
                    },
                    findNodeByValueRecursively(treeNodes, value) {
                        if (!treeNodes) {
                            return null;
                        }
                        for (let node of treeNodes) {
                            if (node.value === value) {
                                return node;
                            }
                            
                            if (node.children) {
                                const result = this.findNodeByValueRecursively(node.children, value);
                                if (result) {
                                    return result;
                                }
                            }
                        }
                        
                        return null;
                    },
                    findParentNodeRecursively(treeNodes, value) {
                        if (!treeNodes) {
                            return null;
                        }
                        for (let node of treeNodes) {
                            if (!node.children) {
                                continue;
                            }
                            for (let child of node.children) {
                                if (child.value === value) {
                                    return node;
                                }
                            }
                            
                            const result = this.findParentNodeRecursively(node.children, value);
                            if (result) {
                                return result;
                            }
                        }
                        return null;
                    }
                }
            }

            this.createVueApp(vueOption);
            
            if (cellType.isTreeNodeFromDb) {
                SupportDataSourceCellType.refreshData(this, cellType.bindingDataSource, dataSource => this.setDataSource(dataSource));
            }
            
            super.onPageLoaded(info);
        }

        private setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }
        
        private generateIndex(options: any[], pId: any = null) {
            return options.map((option, index) => {
                const key = pId !== null ? `${pId}-${index}` : index.toString();

                if (option?.children?.length) {
                    option.children = this.generateIndex(option.children, key);
                }
                return { ...option, index: key };
            });
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TreeCellType, ElementUI", ElementCellTypes.TreeCellType);