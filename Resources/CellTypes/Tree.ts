/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface ITreeCellTypeParam {
        emptyText: string;
        isMultiSelection: boolean;
        isCheckedByCheckbox: boolean;
        isDefaultExpandAll: boolean;
        isClickCanExpandNode: boolean;
        isOnlyExpandOneLevel: boolean;
        isHighlightCurrent: boolean;
        isCheckStrictly: boolean;
        isDraggable: boolean;
        selectCommand: Forguncy.Plugin.ICustomCommandObject;
        multiSelectCommand: Forguncy.Plugin.ICustomCommandObject;
        clickCommand: Forguncy.Plugin.ICustomCommandObject;
        dragCommand: Forguncy.Plugin.ICustomCommandObject;
        isTreeNodeFromDb: boolean;
        configTreeNodeOptions: ITreeCellTypeNode[];
        bindingDataSource: any;
    }

    interface ITreeCellTypeNode extends ITreeNodeBase {
        label: string;
        icon?: Icon;
        svgIcon?: string;
        iconSrc?: string;
        children: ITreeCellTypeNode[];
    }

    export class TreeCellType extends ElementCellTypeBase<ITreeCellTypeParam> {
        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;
            const cellTypeParam: ITreeCellTypeParam = this.cellType;

            let options: any[] = [];
            if (!cellTypeParam.isTreeNodeFromDb && cellTypeParam.configTreeNodeOptions) {
                options = cellTypeParam.configTreeNodeOptions;
            }
            const nodeSlot = this.getCustomSlotByPath(SlotPath.treeNode);
            const vueOption = {
                template: `
<el-scrollbar>
    <el-tree
        ref="treeRef"
        :data="options"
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
        @check="handleCurrentChange"
        @node-drop="handleNodeDrop">
        <template #default="scope">
            ${nodeSlot || self.getDefaultTreeNodeSlot()}
        </template>
    </el-tree>
</el-scrollbar>`,
                data() {
                    return {
                        emptyText: '', // 在绑定模式下，数据加载时异步的，如果直接复制 emptyText，则会导致在加载到数据前树会先展示暂无数据，因此先赋值空，等获取到数据再对其赋值
                        isMultiSelection: cellTypeParam.isMultiSelection ?? false,
                        isCheckedByCheckbox: cellTypeParam.isCheckedByCheckbox ?? false,
                        isDefaultExpandAll: cellTypeParam.isDefaultExpandAll ?? false,
                        isClickCanExpandNode: cellTypeParam.isClickCanExpandNode ?? false,
                        isOnlyExpandOneLevel: cellTypeParam.isOnlyExpandOneLevel ?? false,
                        isHighlightCurrent: cellTypeParam.isHighlightCurrent ?? false,
                        isCheckStrictly: cellTypeParam.isCheckStrictly ?? false,
                        isDraggable: cellTypeParam.isDraggable ?? false,
                        options,
                        currentValue: null,
                    }
                },
                methods: {
                    reload() {
                        self.ReloadBinding();
                    },
                    handleNodeClick(nodeData: ITreeCellTypeNode, nodeObj: any): void {
                        self.commitValue();
                        this.executeClickCommand(nodeData, nodeObj.parent.data);
                    },
                    handleCurrentChange(nodeData: ITreeCellTypeNode, treeStatus: any): void {
                        self.commitValue();
                    },
                    handleNodeDrop(draggingObj: any, dropObj: any, dropType: any) {
                        this.executeDragCommand(draggingObj.data, dropObj.data, dropType);
                    },
                    executeClickCommand(node, pNode) {
                        const command = cellTypeParam.clickCommand;
                        if (!command) {
                            return;
                        }
                        const initValue = this.buildCommandParam(command, node, pNode);
                        self.executeCustomCommandObject(command, initValue, "click");
                    },
                    executeSelectCommand(node, pNode) {
                        const command = cellTypeParam.selectCommand;
                        if (!command) {
                            return;
                        }
                        const initValue = this.buildCommandParam(command, node, pNode);
                        self.executeCustomCommandObject(command, initValue, "select");
                    },
                    executeMultiSelectCommand(treeNodeInfos: any[]) {
                        const command = cellTypeParam.multiSelectCommand;
                        if (!command) {
                            return;
                        }

                        const initParam = this.buildMultiSelectCommandParam(command, treeNodeInfos);
                        self.executeCustomCommandObject(command, initParam, "select");
                    },
                    executeDragCommand(draggingNode, dropNode, type) {
                        const command = cellTypeParam.dragCommand;
                        if (!command) {
                            return;
                        }
                        const initValue = this.buildDragCommandParam(command, draggingNode, dropNode, type);
                        self.executeCustomCommandObject(command, initValue, "drag");
                    },
                    buildCommandParam(command: Forguncy.Plugin.ICustomCommandObject, node, pNode) {
                        const { value, label, parentValue} = command.ParamProperties;
                        const others = self.cellType?.bindingDataSource?.CustomColumns ?? [];
                        const initParam = {
                            [value]: node?.value,
                            [label]: node?.label,
                            [parentValue]: pNode?.value,
                        };
                        for (const othersKey of others) {
                            initParam[othersKey] = node[othersKey];
                        }
                        return initParam;
                    },
                    buildMultiSelectCommandParam(command: Forguncy.Plugin.ICustomCommandObject, treeNodeInfos: any[]) {
                        const { resultArray} = command.ParamProperties;
                        const resultArrayValue = [];
                        const others = self.cellType?.bindingDataSource?.CustomColumns ?? [];
                        for (const treeNodeInfo of treeNodeInfos) {
                            const item = {
                                "value": treeNodeInfo.cur.value,
                                "label": treeNodeInfo.cur.label,
                                "parentValue": treeNodeInfo.parent?.value,
                            };
                            for (const othersKey of others) {
                                item[othersKey] = treeNodeInfo.cur[othersKey];
                            }

                            resultArrayValue.push(item);
                        }
                        return {
                            [resultArray]: resultArrayValue,
                        };
                    },
                    buildDragCommandParam(command: Forguncy.Plugin.ICustomCommandObject, draggingNode, dropNode, type) {
                        const { draggingNodeValue, dropNodeValue, dragType, ...others } = command.ParamProperties;
                        // bugx-22177：确定，删除自定义属性
                        return {
                            [draggingNodeValue]: draggingNode?.value,
                            [dropNodeValue]: dropNode?.value,
                            [dragType]: type,
                        };
                    },
                    getValue() {
                        if (this.isMultiSelection) {
                            // 多选模式，返回所有选中的值
                            return this.$refs.treeRef.getCheckedNodes(false, false)?.map(p => p.value)?.join(',') || "";
                        }
                        return this.$refs.treeRef.getCurrentNode()?.value;
                    },
                    setValue(value) {
                        if (!value) {
                            if (!this.currentValue) {
                                // 第一次刷新时，不需要清空
                                return;
                            }
                            if (this.isMultiSelection) {
                                this.cleanSelection();
                                this.executeMultiSelectCommand([]);
                            }
                            this.executeSelectCommand(null, null);
                            return;
                        }
                        
                        // 设置值
                        this.currentValue = value;
                        if (this.isMultiSelection) {
                            // 查找合法值
                            const splited = value.split(',');
                            const treeNodeInfos = [];
                            const buildValidSelectedNodesRecursively = (
                                treeNodes: ITreeCellTypeNode[],
                                parentNode?: ITreeCellTypeNode) => {
                                if (!treeNodes || !treeNodes.length) {
                                    return;
                                }
                                for (const treeNode of treeNodes) {
                                    for (const selectedValue of splited) {
                                        if (treeNode.value == selectedValue) {
                                            treeNodeInfos.push({
                                                cur: treeNode,
                                                parent: parentNode
                                            });
                                        }
                                    }
                                    buildValidSelectedNodesRecursively(treeNode.children, treeNode);
                                }
                            }

                            buildValidSelectedNodesRecursively(this.options, null);
                            if (!treeNodeInfos.length) {
                                this.cleanSelection();
                                return;
                            }
                            // 多选模式，设置 checked nodes
                            self.SetSelectedNodes(false, treeNodeInfos.map(p => p.cur.value).join(','));
                            // 触发多选值变更命令
                            this.executeMultiSelectCommand(treeNodeInfos);
                        } else {
                            // 单选模式，设置 current node
                            self.SetCurrentNode(value);
                        }
                    },
                    setOptions(dataSource) {
                        if (self._dataSourceFirstLoaded === false) {
                            self._dataSourceFirstLoaded = true;
                            this.onFormulaResultChanged(self.cellType.emptyText, value => {
                                this.emptyText = value?.toString();
                            });
                        }
                        this.options = dataSource;
                        self.resolveIconRecursively(this.options, self);
                    },
                    findNodeByValueRecursively(treeNodes, value) {
                        if (!treeNodes) {
                            return null;
                        }
                        for (let node of treeNodes) {
                            if (node.value == value) {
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
                                if (child.value == value) {
                                    return node;
                                }
                            }

                            const result = this.findParentNodeRecursively(node.children, value);
                            if (result) {
                                return result;
                            }
                        }
                        return null;
                    },
                    cleanSelection() {
                        if (!this.options) {
                            return;
                        }
                        for (const treeNode of this.options) {
                            this.$refs.treeRef.setChecked(treeNode.value, false, true);
                        }
                    }
                }
            }

            this.createVueApp(vueOption);

            this.ReloadBinding();

            super.onPageLoaded(info);

            self.resolveIconRecursively(self.vue.options, self);
        }

        private getDefaultTreeNodeSlot(): string {
            return `<div class="custom-node" style="display: flex; align-items: center;">
              <el-icon v-if="scope.node.data.svgIcon" v-html="scope.node.data.svgIcon"></el-icon>
              <el-image v-if="scope.node.data.iconSrc" class="el-icon" fit="contain" :src="scope.node.data.iconSrc"></el-image>
              <span class="el-tree-node__label">&nbsp;{{scope.node.data.label}}</span>
            </div>`;
        }

        private setDataSource(dataSource) {
            return this.vue.setOptions(dataSource);
        }

        private setArrayDataSource(dataSource) {
            const treeNodes = TreeHelper.build(dataSource) ?? [];
            this.setDataSource(treeNodes);
        }

        private resolveIconRecursively(options: ITreeCellTypeNode[], cellType: TreeCellType): void {
            if (!options) {
                return;
            }

            for (const treeNode of options) {
                if (!treeNode || !treeNode.icon) {
                    continue;
                }

                cellType.getIcon(treeNode.icon, icon => {
                    if (icon.isSvg) {
                        treeNode.svgIcon = icon.icon;
                    } else {
                        treeNode.iconSrc = icon.icon;
                    }
                });

                if (treeNode.children) {
                    this.resolveIconRecursively(treeNode.children, cellType);
                }
            }
        }

        public reload() {
            if (!this.cellType.isTreeNodeFromDb) {
                return;
            }

            SupportDataSourceCellType.refreshData(this, this.cellType.bindingDataSource, dataSource => this.setArrayDataSource(dataSource));
        }

        public SetDataSourceByObjTree(dataSource: any[], valueProperty: string, labelProperty: string, iconProperty: string, childrenProperty: string): void {
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }

            const buildTreeNodesRecursively = (data): ITreeCellTypeNode[] => {
                if (!data) {
                    return [];
                }
                const result: ITreeCellTypeNode[] = [];
                data.forEach(item => {
                    const node: ITreeCellTypeNode = {
                        label: item[labelProperty],
                        value: item[valueProperty],
                        icon: item[iconProperty],
                        children: buildTreeNodesRecursively(item[childrenProperty]),
                    };
                    result.push(node);
                });
                return result;
            }

            this.setDataSource(buildTreeNodesRecursively(dataSource));
        }

        public SetDataSourceByIdPidTable(dataSource: any[], valueProperty: string, labelProperty: string, iconProperty: string, parentValue: string): void {
            if (typeof dataSource === "string") {
                dataSource = JSON.parse(dataSource);
            }

            const arrayNodes = dataSource.map(item => {
                return <IItem>{
                    ...item,
                    label: item[labelProperty],
                    value: item[valueProperty],
                    icon: item[iconProperty],
                    children: null,
                    parentValue: item[parentValue],
                };
            });

            this.setArrayDataSource(arrayNodes);
        }

        public GetSelectedNodes(isLeafOnly: boolean, isContainsHalf: boolean): any {
            const result = {
                Result: null
            };
            const selectedNodes: any[] = this.vue.$refs.treeRef.getCheckedNodes(isLeafOnly, isContainsHalf);
            if (selectedNodes) {
                result.Result = selectedNodes.map(p => p.value);
            }
            return result;
        }

        public SetSelectedNodes(isLeafOnly: boolean, selectedIndexes: string): void {
            if (!selectedIndexes) {
                return;
            }
            const selectedIndexArr = selectedIndexes.split(',');
            if (!selectedIndexArr) {
                return;
            }
            this.vue.$refs.treeRef.setCheckedKeys(selectedIndexArr, isLeafOnly);
        }

        public GetCurrentNode(): any {
            const result = {
                Result: null
            };
            const currentNode = this.vue.$refs.treeRef.getCurrentNode();
            if (currentNode) {
                result.Result = currentNode.value;
            }
            return result;
        }

        public SetCurrentNode(currentNodeValue: string): void {
            if (!currentNodeValue) {
                return;
            }
            this.vue.$refs.treeRef.setCurrentKey(currentNodeValue);
            const node = this.vue.findNodeByValueRecursively(this.vue.options, currentNodeValue);
            if (!node) {
                return;
            }
            const pNode = this.vue.findParentNodeRecursively(this.vue.options, currentNodeValue);
            this.vue.executeSelectCommand(node, pNode);
        }

        public GetHalfSelectedNodes(): any {
            const result = {
                Result: null
            };
            const halfSelectedNodes: any[] = this.vue.$refs.treeRef.getHalfCheckedNodes();
            if (halfSelectedNodes) {
                result.Result = halfSelectedNodes.map(p => p.value);
            }
            return result;
        }

        public SetNodeSelectedStatus(nodeValue: string, isSelected: boolean, isRecurseSubNodes: boolean): void {
            if (!nodeValue) {
                return;
            }
            this.vue.$refs.treeRef.setChecked(nodeValue, isSelected, isRecurseSubNodes);
        }

        public ReloadBinding() {
            if (!this.cellType.isTreeNodeFromDb) {
                return;
            }

            SupportDataSourceCellType.refreshData(this, this.cellType.bindingDataSource, dataSource => this.setArrayDataSource(dataSource));
        }

        _dataSourceFirstLoaded: boolean = false;
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TreeCellType, ElementUI", ElementCellTypes.TreeCellType);