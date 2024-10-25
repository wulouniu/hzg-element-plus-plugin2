/// <reference path = "Base.ts" />
namespace ElementCellTypes {
    interface IPaginationCellTypeParam {
        PagingChangeCommands: Forguncy.Plugin.ICustomCommandObject;
        ListviewName: string;
        pageSize: number;
        pagerCount: number;
        layout: PageLayout[];
        pageSizes: PageSize[];
        prevText: string;
        nextText: string;
        small: boolean;
        background: boolean;
        hideOnSinglePage: boolean;
        ElementTableName?: string;
        AttachElementTable: boolean;
    }

    interface PageLayout {
        layoutItem: string;
    }
    interface PageSize {
        value: number;
    }
    interface IPaginationCommand {
        CommandList: object[];
        valueParamName: string;
    }

    export class PaginationCellType extends ElementCellTypeBase<IPaginationCellTypeParam> {
        _listview: Forguncy.ListView;
        _elementTable: TableCellType | VirtualizedTableCellType;
        _pagingChangedCallBack: Function;
        public createContent() {
            const cellType = this.cellType;
            if (cellType.ListviewName) {
                Forguncy.ForguncyData.initListviewPaginationInfo(this.runTimePageName, cellType.ListviewName, cellType.pageSize);
            }

            return super.createContent();
        }

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const self = this;
            this.addCustomClass("el-pagination-custom");
            const cellType = this.cellType;
            if (cellType.AttachElementTable) {
                this._elementTable = PaginationCellType.getElementTableCellTypeByName(cellType.ElementTableName, this.runTimePageName);
            } else if (cellType.ListviewName) {
                this._listview = Forguncy.Page.getListViews(true)
                    .filter(i => i.getName() === cellType.ListviewName && i.getRunTimePageName() === this.runTimePageName)[0];
            }
            const listview = this._listview;
            const elementTable = this._elementTable;
            const option = {
                template: `
<div class="fgc-pagination" style="height: 100%;">
<el-pagination
    :small="small"
    :background="background"
    :page-size="pageSize"
    :total=total
    :pager-count="pagerCount"
    :layout="layout"
    :page-sizes="pageSizes"
    :prev-text="prevText"
    :next-text="nextText"
    :disabled="disabled"
    :hide-on-single-page="hideOnSinglePage"
    v-model:currentPage="currentPage"

    @size-change="onSizeChanged"
    @current-change="onCurrentChanged"
    style="height: 100%;"
  >
  </el-pagination>
</div>`,
                data() {
                    return {
                        small: cellType.small,
                        background: cellType.background,
                        pageSize: Number(cellType.pageSize),
                        total: 100,
                        pagerCount: cellType.pagerCount,
                        layout: cellType.layout.map(i => i.layoutItem).join(","),
                        pageSizes: cellType.pageSizes.map(i => i.value),
                        prevText: undefined,
                        nextText: undefined,
                        disabled: undefined,
                        currentPage: 1,
                        hideOnSinglePage: cellType.hideOnSinglePage,
                    };
                },
                methods: {
                    onSizeChanged(size) {
                        this.pageSize = size;
                        this.currentPage = 1;
                        this.updateSize();
                        this.executeCommand();
                    },
                    onCurrentChanged() {
                        this.updatePage();
                        this.executeCommand();
                    },
                    executeCommand() {
                        if (cellType.PagingChangeCommands?.Commands?.length) {
                            const commands = cellType.PagingChangeCommands;
                            const initParam = {};
                            initParam[commands.ParamProperties["pageSize"]] = this.pageSize;
                            initParam[commands.ParamProperties["currentPage"]] = this.currentPage;
                            initParam[commands.ParamProperties["total"]] = this.total;
                            self.executeCustomCommandObject(commands, initParam, "CurrentPageChangeCommands_" + self.ID);
                        }
                    },
                    setValue(value) {
                        let pageIndex = Math.max(1, Number(value));
                        if (Number.isNaN(pageIndex)) {
                            pageIndex = 1;
                        }
                        if (pageIndex !== this.currentPage) {
                            this.currentPage = pageIndex;
                            this.updatePage();
                        }
                    },
                    getValue() {
                        return this.currentPage;
                    },
                    updateSize() {
                        if (elementTable) {
                            self.queryElTable();
                        } else if (listview) {
                            listview.usePaginationDisplay(this.pageSize);
                        }
                    },
                    updatePage() {
                        if (elementTable) {
                            self.queryElTable();
                        } else if (listview) {
                            listview.goToSpecifiedPage(this.currentPage);
                        }
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    calcJumpInputWidth() {
                        const pageCount = Math.ceil(this.total / this.pageSize);

                        $(".el-pagination__jump .el-input__wrapper", self.vueContainer)
                            .add(".el-pagination__jump input", self.vueContainer)
                            .add(".el-pagination__jump .el-input", self.vueContainer)
                            .css("width", `${(Math.max(pageCount.toString().length, 5.6)) * 10}px`);
                    }
                },
                watch: {
                    pageSize(value) {
                        if (typeof value !== "number") {
                            const numerValue = Number(value);
                            this.value = isNaN(numerValue) ? null : numerValue;
                        }

                        this.calcJumpInputWidth();
                    },
                    total() {
                        this.calcJumpInputWidth();
                    },
                    currentPage() {
                        self.commitValue();
                    }
                }
            };
            this.createVueApp(option);

            this.watchOnFormulaResultChanged(cellType.prevText, value => {
                this.vue.prevText = value?.toString();
            });
            this.watchOnFormulaResultChanged(cellType.nextText, value => {
                this.vue.nextText = value?.toString();
            });

            if (elementTable) {
                elementTable.pager = this.vue;
                this.queryElTable();
            } else if (listview) {
                const currentInfo = listview.getPaginationInfo();
                this.vue.total = currentInfo?.TotalRowCount;
                this.vue.currentPage = currentInfo ? currentInfo.PageIndex : 1;
                this.vue.pageSize = currentInfo?.MaxRowCountOfOnePage ?? this.vue.pageSize;

                this._pagingChangedCallBack = (data: any, info: Forguncy.PageingInfoChangedEventArg) => {
                    this.vue.total = info.TotalRowCount;
                    this.vue.currentPage = info.CurrentPageIndex;
                    this.vue.pageSize = info.MaxRowCountOfOnePage;
                };
                listview.bind(Forguncy.ListViewEvents.PageingInfoChanged, this._pagingChangedCallBack);
            }
            super.onPageLoaded(info);
        }

        destroy() {
            super.destroy();
            if (this._listview) {
                this._listview.unbind(Forguncy.ListViewEvents.PageingInfoChanged, this._pagingChangedCallBack);
            }
        }

        public static getElementTableCellTypeByName(elTableName: string, pageName: string): TableCellType | VirtualizedTableCellType {
            if (elTableName === null || elTableName === undefined || elTableName === "") {
                return null;
            }
            const allCells = Forguncy.ForguncyData.pageInfo.pageElementManager.cells.getAllCells([pageName]);
            const allElTableCells = allCells?.filter(cell => cell.cellType instanceof TableCellType || cell.cellType instanceof VirtualizedTableCellType);

            return allElTableCells.find(({ cellType }) => {
                if (cellType instanceof VirtualizedTableCellType) {
                    return cellType.cellType.TableName === elTableName;
                } else {
                    return cellType.cellType.ElTableName === elTableName;
                }
            })?.cellType;
        }

        public queryElTable() {
            this._elementTable.queryElTable();
        }

        public override getDebugValue() {
            if (this.vue.pageSize > 0) {
                const count = Math.ceil(this.vue.total / this.vue.pageSize);
                const current = this.vue.currentPage;
                return {
                    [this.getPluginResource("CellValue")]: super.getDebugValue(),
                    [this.getPluginResource("PagingInfo")]: `${current}/${count}`
                };
            }
            
            return super.getDebugValue();
        }

        // RunTimeMethods
        SetPageSize(pageSize) {
            pageSize = Number(pageSize);
            this.vue.pageSize = pageSize;
            this.vue.updateSize();
        }
        SetCurrentPageIndex(index) {
            index = Number(index);
            this.vue.currentPage = index;
            this.vue.updatePage();
        }
        SetTotal(total) {
            total = Number(total);
            this.vue.total = total;
            this.vue.updateSize();
        }
        ExecuteCommand() {
            this.vue.executeCommand();
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.CellTypes.PaginationCellType, ElementUI", ElementCellTypes.PaginationCellType);
