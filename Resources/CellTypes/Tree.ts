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
                this.configTreeNodeOptions(cellTypeParam.configTreeNodeOptions)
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
                        value: new Set(),
                        options,
                        isFromClick: false,
                        isDisabled: false,
                        isDraggableSource: cellTypeParam.isDraggable ?? false,
                    }
                },
                methods: {
                    reload() {
                        self.ReloadBinding();
                    },
                    handleNodeClick(nodeData: ITreeCellTypeNode, nodeObj: any): void {
                        this.executeClickCommand(nodeData, nodeObj.parent.data);
                        if (!this.isMultiSelection) {
                            // 单选模式不会触发 handleCurrentChange 事件，会导致 this.value 不被修改
                            // 因此需要额外处理一遍 value
                            this.value = new Set();
                            this.value.add(nodeData.value.toString());
                        }
                        this.isFromClick = true;
                        self.commitValue();
                    },
                    handleCurrentChange(nodeData: ITreeCellTypeNode, treeStatus: any): void {
                        let { checkedKeys, halfCheckedKeys } = treeStatus;

                        if (!this.isMultiSelection) {
                            checkedKeys = [nodeData.value];
                        }

                        if (!this.isCheckStrictly) {
                            const childValueSet = new Set<any>();
                            this.flatNodesRecursively(nodeData, childValueSet);
                            if (checkedKeys.includes(nodeData.value)) {
                                childValueSet.forEach((v) => this.value.add(v.toString()));
                            } else {
                                childValueSet.forEach((v) => this.value.delete(v.toString()));
                            }
                        } else {
                            if (!checkedKeys.includes(nodeData.value)) {
                                this.value.delete(nodeData.value.toString());
                            }
                        }

                        checkedKeys?.forEach((v) => this.value.add(v.toString()));
                        halfCheckedKeys?.forEach((v) => this.value.delete(v.toString()));

                        this.isFromClick = true;
                        self.commitValue();
                    },
                    flatNodesRecursively(nodeData: ITreeCellTypeNode, result: Set<any>): void {
                        if (!nodeData) {
                            return;
                        }

                        result.add(nodeData.value.toString());
                        if (nodeData.children) {
                            for (const child of nodeData.children) {
                                this.flatNodesRecursively(child, result);
                            }
                        }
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
                        const { value, label, parentValue } = command.ParamProperties;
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
                        const { resultArray } = command.ParamProperties;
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
                        if (!this.isMultiSelection) {
                            return Array.from(this.value)[0] ?? null;
                        }
                        return Array.from(this.value).join(",");
                    },
                    setValue(value) {
                        try {
                            if (!this.isMultiSelection) {
                                // 优先处理单选模式
                                if (!value) {
                                    this.cleanSelection();
                                } else {
                                    const splitArr = value.toString().split(',');
                                    let certainValue = "0";
                                    if (splitArr.length > 1) {
                                        // 说明传入了一个逗号分割的字符串，那么应该获取第一项
                                        certainValue = splitArr[0];
                                    } else {
                                        certainValue = value.toString();
                                    }

                                    if (!this.isFromClick) {
                                        self.SetCurrentNode(certainValue);
                                    }
                                    const node = this.$refs.treeRef.getCurrentNode();
                                    if (node) {
                                        const parentNode = this.findParentNodeRecursively(this.options, node.value);
                                        this.executeSelectCommand(node, parentNode);
                                    }
                                }
                                this.isFromClick = false;
                                return;
                            }

                            // 多选模式
                            if (!value) {
                                // 值不存在
                                this.cleanSelection();
                                if (this.isFromClick) {
                                    this.executeMultiSelectCommand([]);
                                }
                                this.isFromClick = false;
                                return;
                            }

                            // 多选模式且值存在
                            const treeNodeInfos = [];
                            if (!this.isFromClick) {
                                // 设置的值有可能和当前的值不一致，需要进行判断
                                const newValueSet = new Set();
                                const oldValueSet = new Set();
                                const compareSet = new Set(Array.from(this.value).map(toString));
                                const splitArr = value.toString().split(',');
                                splitArr.forEach((v) => {
                                    if (!compareSet.has(v)) {
                                        newValueSet.add(v);
                                    } else {
                                        oldValueSet.add(v);
                                    }
                                });
                                if (newValueSet.size) {
                                    // 查找合法值
                                    const newValueArr = Array.from(newValueSet);
                                    const checkedSet = new Set(newValueArr);
                                    this.buildValidSelectedNodesRecursively(this.options, treeNodeInfos, newValueArr, checkedSet);
                                    if (treeNodeInfos.length) {
                                        if (!self.ignoreOperateUI) {
                                            self.SetSelectedNodes(false, treeNodeInfos.map(p => p.cur.value).join(','));
                                        }
                                        treeNodeInfos.forEach(v => this.value.add(v.cur.value.toString()));
                                    } else {
                                        // 说明 新值 全部都不合法
                                        if (oldValueSet.size) {
                                            this.value = oldValueSet;
                                        } else {
                                            this.cleanSelection();
                                        }
                                    }
                                }
                            }

                            if (!treeNodeInfos.length) {
                                // 没有新值输入，则使用现有记录的值构建
                                const newValueArr = Array.from(this.value);
                                const checkedSet = new Set(newValueArr);
                                this.buildValidSelectedNodesRecursively(this.options, treeNodeInfos, newValueArr, checkedSet);
                            }

                            this.isFromClick = false;
                            // 触发多选值变更命令
                            this.executeMultiSelectCommand(treeNodeInfos);
                        } finally {
                            self.ignoreOperateUI = false;
                        }
                    },
                    buildValidSelectedNodesRecursively(
                        treeNodes: ITreeCellTypeNode[],
                        treeNodeInfos: any[],
                        newValueArr: any[],
                        checkedSet: Set<string>,
                        parentNode?: ITreeCellTypeNode): void {
                        if (!treeNodes || !treeNodes.length) {
                            return;
                        }
                        for (const treeNode of treeNodes) {
                            for (const selectedValue of newValueArr) {
                                if (treeNode.value == selectedValue) {
                                    treeNodeInfos.push({
                                        cur: treeNode,
                                        parent: parentNode
                                    });
                                    checkedSet.add(treeNode.value.toString());
                                }
                            }
                            if (!this.isCheckStrictly && parentNode && checkedSet.has(parentNode.value) && !checkedSet.has(treeNode.value.toString())) {
                                // 如果不允许选中每个节点，则勾选了父节点肯定要勾选子节点
                                treeNodeInfos.push({
                                    cur: treeNode,
                                    parent: parentNode
                                });
                                checkedSet.add(treeNode.value.toString());
                            }
                            this.buildValidSelectedNodesRecursively(treeNode.children, treeNodeInfos, newValueArr, checkedSet, treeNode);
                        }
                    },
                    setOptions(dataSource) {
                        if (self._dataSourceFirstLoaded === false) {
                            self._dataSourceFirstLoaded = true;
                            self.watchOnFormulaResultChanged(self.cellType.emptyText, value => {
                                this.emptyText = self.isEmpty(value) ? " " : value.toString();
                            });
                        }

                        this.options = dataSource;
                        self.resolveIconRecursively(this.options, self);
                        self.configTreeNodeOptions(this.options);
                        self.setCheckedKeys(false, Array.from(this.value).join(","));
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
                        this.value = new Set();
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

        private configTreeNodeOptions(nodes: ITreeCellTypeNode[]): void {

            for (let node of nodes) {
                node.label = this.getApplicationResource(node.label);

                if (node.children) {
                    this.configTreeNodeOptions(node.children);
                }
            }
        }

        private getDefaultTreeNodeSlot(): string {
            return `<div class="custom-node" style="display: flex; align-items: center;">
              <el-icon v-if="scope.node.data.svgIcon" v-html="scope.node.data.svgIcon"></el-icon>
              <el-image v-if="scope.node.data.iconSrc" class="el-icon" fit="contain" :src="scope.node.data.iconSrc"></el-image>
              <span class="el-tree-node__label">&nbsp;{{scope.node.data.label}}</span>
            </div>`;
        }

        private setDataSource(dataSource) {
            this.setCheckboxDisabledRecursively(dataSource);
            return this.vue.setOptions(dataSource);
        }

        private setArrayDataSource(dataSource) {
            const treeNodes = TreeHelper.build(dataSource, true) ?? [];
            this.setDataSource(treeNodes);
        }

        private resolveIconRecursively(options: ITreeCellTypeNode[], cellType: TreeCellType): void {
            if (!options) {
                return;
            }

            for (const treeNode of options) {
                if (treeNode && treeNode.icon) {
                    cellType.getIcon(treeNode.icon, icon => {
                        if (icon.isSvg) {
                            treeNode.svgIcon = icon.icon;
                        } else {
                            treeNode.iconSrc = icon.icon;
                        }
                    });
                }

                if (treeNode.children) {
                    this.resolveIconRecursively(treeNode.children, cellType);
                }
            }
        }

        private setCheckboxDisabledRecursively(options: ITreeCellTypeNode[]): void {
            if (!options) {
                return;
            }

            for (const treeNode of options) {
                if (treeNode) {
                    treeNode["disabled"] = this.vue.isDisabled;
                }

                if (treeNode.children) {
                    this.setCheckboxDisabledRecursively(treeNode.children);
                }
            }
        }

        public reload() {
            if (!this.cellType.isTreeNodeFromDb) {
                return;
            }
            if (this.isDesignerPreview) {
                this.setArrayDataSource(this.designerPreviewCustomArgs[0]);
            }
            else {
                SupportDataSourceCellType.refreshData(this, this.cellType.bindingDataSource, dataSource => this.setArrayDataSource(dataSource));
            }
        }

        public setCheckedKeys(isLeafOnly: boolean, selectedIndexes: string) {
            if (this.vue.isDisabled) {
                return;
            }
            if (!selectedIndexes) {
                this.vue.$refs.treeRef.setCheckedKeys([], isLeafOnly);
                return;
            }
            const selectedIndexArr = selectedIndexes.split(',');
            if (!selectedIndexArr) {
                return;
            }
            this.vue.$refs.treeRef.setCheckedKeys(selectedIndexArr, isLeafOnly);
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
                        ...item,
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
            this.setCheckedKeys(isLeafOnly, selectedIndexes);
            const values: string[] = this.vue.$refs.treeRef.getCheckedNodes(false, false).map(p => p.value);
            this.vue.value = new Set(values);
            this.ignoreOperateUI = true;
            this.commitValue();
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
            if (this.vue.isDisabled) {
                return;
            }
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

        private ignoreOperateUI: boolean = false;
        public SetNodeSelectedStatus(nodeValue: string, isSelected: boolean, isRecurseSubNodes: boolean): void {
            if (this.vue.isDisabled) {
                return;
            }
            if (!nodeValue) {
                return;
            }
            this.vue.$refs.treeRef.setChecked(nodeValue, isSelected, isRecurseSubNodes);
            const values: string[] = this.vue.$refs.treeRef.getCheckedNodes(false, false).map(p => p.value);
            this.vue.value = new Set(values);
            this.ignoreOperateUI = true;
            this.commitValue();
        }

        public ReloadBinding() {
            if (!this.cellType.isTreeNodeFromDb) {
                return;
            }
            if (this.isDesignerPreview) {
                this.setArrayDataSource(this.designerPreviewCustomArgs[0]);
            }
            else {
                SupportDataSourceCellType.refreshData(this, this.cellType.bindingDataSource, dataSource => this.setArrayDataSource(dataSource));
            }
        }

        public DisableAllCheckbox(isDisable: boolean): void {
            this.vue.isDisabled = isDisable;
            if (isDisable && this.vue.isDraggableSource) {
                // 禁用时需要把拖拽功能也禁用
                this.vue.isDraggable = false;
            } else if (!isDisable && this.vue.isDraggableSource) {
                this.vue.isDraggable = true;
            }
            const dataSource = this.vue.options;
            this.setDataSource(dataSource);
        }

        _dataSourceFirstLoaded: boolean = false;
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.TreeCellType, ElementUI", ElementCellTypes.TreeCellType);
