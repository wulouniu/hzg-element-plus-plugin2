/// <reference path = "Base.ts" />
namespace ElementCellTypes {

    interface ITagCellTypeParam {
        ClickCommand: Forguncy.Plugin.ICustomCommandObject;
        ColorList: { color: string }[];
        size: string;
        effect: string;
        itemSpace: number;
        hit: boolean;
        distinct: boolean;
        disableTransitions: boolean;
        separator: string;
        allowAdd: boolean;
        addButtonSettings: AddButtonSettings;
        padding: ILayoutThickness;
    }

    interface ILayoutThickness {
        Left: number;
        Right: number;
        Top: number;
        Bottom: number;
    }

    interface item {
        label: string;
        color: string;
        border: string;
        background: string;
        itemSpace: number;
        cursor: string;
    }
    interface AddButtonSettings {
        width: number;
        text: string;
        space: number;
        InputMaxLength: number;
        InputPlaceHolder: string;
    }

    const enum TagEffect {
        dark = "dark",
        light = "light",
        plain = "plain"
    }

    const enum TagSize {
        large = "large",
        default = "default",
        small = "small"
    }

    interface TagColorInfo {
        foreColor: string;
        backColor: string;
        borderColor: string;
    }

    const textWidthCache: {
        [key: string]: number;
    } = {};

    export class TagCellType extends InputCellTypeBase<ITagCellTypeParam> {

        public onPageLoaded(info: Forguncy.Plugin.CellTypeInfo) {
            const cellType = this.cellType;
            const self = this;
            const colorList = cellType.ColorList;
            let marginBottom = "";

            const { WordWrap, HorizontalAlignment } = this.CellElement.StyleInfo;

            if (WordWrap) {
                marginBottom = ",marginBottom:itemSpace+'px'";
            }

            this.fontSelector = [".el-tag__content", ".el-button-new-tag"];

            let html = '';

            for (let i = 0; i < colorList.length; i++) {
                const color = this.getColor(colorList[i % colorList.length].color);

                const isDark = this.cellType.effect === "dark";

                html += `#${this.uId} .fgc-tag-container-tag-${i}  svg {
                             color: ${color};
                         }
                         #${this.uId} .fgc-tag-container-tag-${i} svg:hover{
                             color: #fff;
                         }
                         #${this.uId} .fgc-tag-container-tag-${i} .el-icon:hover{
                             background-color: ${!isDark ? color : Forguncy.ColorHelper.UpdateTint(color, 30, 128)};
                         }
`;
            }

            this.getStyleContainerElement("tags").innerHTML = html;

            const horizontalAlignmentClass = "fgc-flex-justify-content-" + ["left", "center", "right"][HorizontalAlignment];

            const template = `
<el-scrollbar class="fgc-tag-scrollbar  ${horizontalAlignmentClass} ${WordWrap ? 'fgc-tag-word-wrap' : ''}">
    <div class="fgc-tag-container">
            <el-tag
                ref="tags"
                v-for="item in items"
                :key="item.key"
                :size="size"
                :effect="effect"
                :hit="hit"
                :closable="!disabled&&!readonly"
                :disableTransitions="disableTransitions"
                :class="item.class"
                @click="onClick"
                @close="onClose"
                :color="item.background"
                :style="{marginRight:item.itemSpace+'px'${marginBottom},cursor:item.cursor, borderColor:item.border, color: item.color}"
                >
                {{ item.label }}
             </el-tag>
            <el-input
                  :maxlength="maxlength"
                  :placeholder="placeholder" 
                  :size="addButtonSize"
                  class="el-input-new-tag"
                  v-if="inputVisible"
                  v-model="inputValue"
                  ref="saveTagInput"
                  @keyup.enter.native="handleInputConfirm"
                  @blur="handleInputConfirm"
                  :style="{display:!disabled&&!readonly&&allowAdd?'':'none', flexShrink:0,width:addButtonWidth+'px'${marginBottom}}"
                >
            </el-input>
            <el-button clickable="true" :size="addButtonSize" :style="{display:!disabled&&!readonly&&allowAdd?'':'none',flexShrink:0, width:addButtonWidth+'px'${marginBottom}}" v-else class="el-button-new-tag" @click="showInput">{{addButtonText}}</el-button>
    </div>
</el-scrollbar>
`;

            const option = {
                template,
                data() {
                    return {
                        maxlength: undefined,
                        placeholder: undefined,
                        items: [],
                        size: cellType.size === "mini" ? "small" : cellType.size,
                        effect: cellType.effect,
                        hit: !!cellType.hit,
                        disabled: false,
                        readonly: false,
                        itemSpace: cellType.itemSpace,
                        allowAdd: cellType.allowAdd,
                        disableTransitions: !!cellType.disableTransitions,
                        inputVisible: false,
                        addButtonWidth: cellType.addButtonSettings.width,
                        addButtonText: "",
                        addButtonSize: this.getAddButtonSize(cellType.size),
                        inputValue: ''
                    };
                },
                methods: {
                    getValue() {
                        return this.items ? this.items.map(i => i.label).join(cellType.separator) : null;
                    },
                    setValue(value) {
                        const hasAddButton = !this.readonly && !this.disabled && cellType.allowAdd;
                        const strItems = self.getItems(value);
                        this.items = strItems.map((value, index, array) => {
                            const colorIndex = index % colorList.length;
                            const colorTagInfo: TagColorInfo = self.tagColorInfo[colorIndex];
                            return <item>{
                                key: cellType.distinct ? value : index,
                                label: value,
                                class: `fgc-tag-container-tag-${colorIndex}`,
                                background: colorTagInfo.backColor,
                                color: colorTagInfo.foreColor,
                                border: colorTagInfo.borderColor,
                                itemSpace: index !== array.length - 1 ? cellType.itemSpace : (hasAddButton ? cellType.addButtonSettings.space : 0),
                                cursor: cellType.ClickCommand?.Commands?.length ? "pointer" : ""
                            };
                        });
                    },
                    onClick(event: PointerEvent) {
                        const index = this.getEventIndex(event);
                        if (index >= 0) {
                            self.onClick(this.items[index].label);
                        }
                    },
                    onClose(event: PointerEvent) {
                        const index = this.getEventIndex(event);
                        if (index >= 0) {
                            this.items.splice(index, 1);
                            self.commitValue();
                        }
                    },
                    getAddButtonSize(size) {
                        switch (size) {
                            case "large":
                                return "default";

                            default:
                                return "small";
                        }
                    },
                    getEventIndex(event: PointerEvent) {
                        const clickItem = $(<any>event.target, self.getContainer()).parents(".el-tag")[0];

                        const tags = $(".el-tag", self.getContainer());

                        for (let i = 0; i < tags.length; i++) {
                            const item = tags[i];
                            if (item === clickItem) {
                                return i;
                            }
                        }
                    },
                    showInput() {
                        this.inputVisible = true;
                        this.$nextTick(_ => {
                            this.$refs.saveTagInput.$refs.input.focus();
                        });
                    },

                    handleInputConfirm() {
                        const inputValue = this.inputValue;
                        if (inputValue) {
                            const currentValue = this.getValue();
                            this.setValue(currentValue ? currentValue + cellType.separator + inputValue : inputValue);
                            self.commitValue();
                        }
                        this.inputVisible = false;
                        this.inputValue = '';
                    },
                    disable() {
                        this.disabled = true;
                    },
                    enable() {
                        this.disabled = false;
                    },
                    setReadOnly(value) {
                        this.readonly = value;
                    },
                }
            };
            this.createVueApp(option);

            this.watchOnFormulaResultChanged(cellType.addButtonSettings.text, value => {
                this.vue.addButtonText = value?.toString() ?? "";
            });
            this.watchOnFormulaResultChanged(cellType.addButtonSettings.InputPlaceHolder, value => {
                this.vue.placeholder = value?.toString() ?? "";
            });
            this.watchOnFormulaResultChanged(cellType.addButtonSettings.InputMaxLength, value => {
                this.vue.maxlength = self.toNumber(value);
            });
            super.onPageLoaded(info);
        }

        public disable() {
            super.disable();
            this.refreshClickable();
        }

        public enable() {
            super.enable();
            this.refreshClickable();
        }

        public setReadOnly(value) {
            super.setReadOnly(value);
            this.refreshClickable();
        }

        refreshClickable() {
            this.getContainer()?.attr("clickable", this.clickable() ? true : "");
            this.getContainer()?.css("cursor", this.clickable() ? "default" : "");
        }

        protected clickable(): boolean {
            const cellType = this.cellType;
            return (!this.isReadOnly() && !this.isDisabled()) || (cellType?.ClickCommand?.Commands && cellType.ClickCommand.Commands.length > 0);
        }

        private _tagColorInfo: TagColorInfo[];
        private get tagColorInfo(): TagColorInfo[] {
            if (!this._tagColorInfo) {
                this._tagColorInfo = this.cellType.ColorList
                    .map(i => i.color)
                    .map(color => <TagColorInfo>{
                        backColor: this.getBackground(color),
                        foreColor: this.getColor(color),
                        borderColor: this.getBorder(color)
                    });
            }
            return this._tagColorInfo;
        }

        private getBorder(color) {
            color = Forguncy.ConvertToCssColor(color);
            if (this.cellType.hit) {
                return color;
            }
            switch (this.cellType.effect) {
                case TagEffect.dark:
                    return color;
                case TagEffect.light:
                    return Forguncy.ColorHelper.UpdateTint(color, 0.8, 255);
                case TagEffect.plain:
                    return Forguncy.ColorHelper.UpdateTint(color, 0.6, 255);
                default:
                    return null;
            }
        }

        private getColor(color) {
            color = Forguncy.ConvertToCssColor(color);
            switch (this.cellType.effect) {
                case TagEffect.dark:
                    return "#fff";
                case TagEffect.light:
                    return color;
                case TagEffect.plain:
                    return color;
                default:
                    return null;
            }
        }

        private getBackground(color) {
            color = Forguncy.ConvertToCssColor(color);
            switch (this.cellType.effect) {
                case TagEffect.dark:
                    return color;
                case TagEffect.light:
                    return Forguncy.ColorHelper.UpdateTint(color, 0.9, 255);
                case TagEffect.plain:
                    return "#fff";
                default:
                    return null;
            }
        }

        private getItems(value: any): any[] {
            if (value || value === 0) {
                let strItems = (value + "").split(this.cellType.separator).filter(i => i !== "");
                if (this.cellType.distinct) {
                    strItems = this.distinct(strItems);
                }
                return strItems;
            }
            else {
                return [];
            }
        }

        private distinct(arr): any[] {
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
        }

        private onClick(item: any) {
            const command = this.cellType.ClickCommand;
            if (command?.Commands?.length) {
                const initValue = {};
                initValue[command.ParamProperties["itemName"]] = item;
                this.executeCustomCommandObject(command, initValue);
            }
        }

        //#region Support In Listview

        private paddingLeft = (this.cellType.padding?.Left ?? 0) + 0;
        private paddingRight = Math.max(0, (this.cellType.padding?.Right ?? 0) - 0);
        private paddingTop = (this.cellType.padding?.Top ?? 0) + 0;
        private paddingBottom = Math.max(0, (this.cellType.padding?.Bottom ?? 0) - 0);

        private getTextWidth(value: any, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            const key = value + "," + cellStyle.font;
            if (!textWidthCache[key]) {
                textWidthCache[key] = this.getAutoFitWidth(value, value, cellStyle, context, true);
            }
            return textWidthCache[key];
        }

        private getItemWidth(item: any, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            return this.getTextWidth(item, cellStyle, context) + this.getItemPadding() * 2;
        }

        public getAutoFitWidth(value: any, text: string, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext, isItem?: boolean): number {
            if (isItem) {
                return super.getAutoFitWidth(value, text, cellStyle, context);
            } else {
                const items = this.getItems(value);
                if (items.length === 0) {
                    return 0;
                }
                let width = 0;
                items.forEach(item => {
                    width += this.getItemWidth(item, cellStyle, context)
                });
                width += this.cellType.itemSpace * (items.length - 1) + this.paddingLeft + this.paddingRight;
                return width;
            }
        }

        public getAutoFitHeight(value: any, text: string, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext): number {
            return this.getItemHeight() + this.paddingTop + this.paddingBottom;
        }

        public paintInListView(ctx: CanvasRenderingContext2D, value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            try {
                ctx.save();

                const rect = <Forguncy.Plugin.Rect>{
                    x: cellRect.x + this.paddingLeft,
                    y: cellRect.y + this.paddingTop,
                    width: cellRect.width - this.paddingLeft - this.paddingRight,
                    height: cellRect.height - this.paddingTop - this.paddingBottom
                }
                ctx.rect(cellRect.x, cellRect.y, cellRect.width, cellRect.height);
                ctx.clip();

                const paintInfo = this.getTagPaintInfo(value, rect, cellStyle, context);
                cellStyle.hAlign = 1;
                cellStyle.vAlign = 1;
                paintInfo.items.forEach((item, index) => {
                    this.paintTagItem(ctx, item.color, item.rect);
                    cellStyle.foreColor = item.color.foreColor;
                    super.paintInListView(ctx, item.value, item.rect, cellStyle, context);
                });
                
            } catch (e) {
                console.error(e);
            }
            finally {
                ctx.restore();
            }
        }

        private paintTagItem(ctx: CanvasRenderingContext2D, colorInfo: TagColorInfo, rect: Forguncy.Plugin.Rect) {
            ctx.beginPath();
            (<any>ctx).roundRect(rect.x, rect.y, rect.width, rect.height, 4);
            ctx.strokeStyle = colorInfo.borderColor;
            ctx.stroke();

            ctx.fillStyle = colorInfo.backColor;
            ctx.fill();
            ctx.closePath();
        }

        private _tagPaintInfoCache: {
            [row: string]: TagPaintInfo;
        } = {};
        private getTagPaintInfo(value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext): TagPaintInfo {
            let info = this._tagPaintInfoCache[context.rowIndex];
            const key = [value, cellStyle?.font, JSON.stringify(cellRect)].join(',');
            if (!info || info.key !== key) {
                info = this._tagPaintInfoCache[context.rowIndex] = <TagPaintInfo>{
                    value: value,
                    key: key,
                    items: this.createTagItemPaintInfos(value, cellRect, cellStyle, context)
                };
            }
            return info;
        }

        private createTagItemPaintInfos(value: any, cellRect: Forguncy.Plugin.Rect, cellStyle: Forguncy.Plugin.ListViewCellStyle, context: Forguncy.Plugin.ListViewContext) {
            const items = this.getItems(value);
            const tagColorInfos = this.tagColorInfo;
            const padding = 2;//不画的太贴近cell边框
            const itemPadding = this.getItemPadding();
            const h = this.getItemHeight();
            const startX = cellRect.x + padding;
            const endX = cellRect.x + cellRect.width - padding;
            let x = startX;
            let y = cellStyle.wordWrap ?
                (cellRect.y + padding) :
                (cellRect.y + (cellRect.height - h) / 2);
            return items.map((item, index) => {
                const colorInfo = tagColorInfos[index % tagColorInfos.length];
                const itemWidth = this.getItemWidth(item, cellStyle, context);
                if (cellStyle.wordWrap && x > startX && x + itemWidth > endX) {
                    x = cellRect.x + padding;
                    y += h + itemPadding;
                }
                const rect = <Forguncy.Plugin.Rect>{
                    x: x,
                    y: y,
                    width: itemWidth,
                    height: h
                };
                x += itemWidth + itemPadding;
                return <TagItemPaintInfo>{
                    value: item,
                    color: colorInfo,
                    rect: rect
                };
            });
        }

        public getHitTestTypeInListView(x: number, y: number, cellRect: Forguncy.Plugin.Rect, context: Forguncy.Plugin.ListViewContext): any {
            if (context.cellState.isInvisible ||
                context.cellState.isDisabled ||
                (this.cellType.ClickCommand?.Commands?.length ?? 0) === 0) {
                return null;
            }

            let info = this._tagPaintInfoCache[context.rowIndex];
            if (!info) {
                return null;
            }

            return info?.items?.find(i =>
                i.rect.x <= x &&
                i.rect.x + i.rect.width > x &&
                i.rect.y <= y &&
                i.rect.y + i.rect.height > y)?.value;
        }

        public onMouseMoveInListView(hitInfo: Forguncy.Plugin.ListViewHitTestInfo, context: Forguncy.Plugin.ListViewContext) {
            if (!this.isEmpty(hitInfo?.type)) {
                context.cursor = 'pointer';
            }
            super.onMouseMoveInListView(hitInfo, context);
        }

        public onClickInListView(hitInfo: Forguncy.Plugin.ListViewHitTestInfo, context: Forguncy.Plugin.ListViewContext) {
            super.onClickInListView(hitInfo, context);
            if (!this.isEmpty(hitInfo?.type)) {
                this.onClick(hitInfo.type);
            }
        }


        private getItemPadding() {
            switch (this.cellType.size) {
                case TagSize.large:
                    return 10;
                case TagSize.default:
                    return 8;
                case TagSize.small:
                    return 6;
            }
        }

        public getItemHeight() {
            switch (this.cellType.size) {
                case TagSize.large:
                    return 32;
                case TagSize.default:
                    return 24;
                case TagSize.small:
                    return 20;
            }
        }

        //#endregion
    }

    interface TagPaintInfo {
        value: any;
        key: any;
        items: TagItemPaintInfo[];
    }

    interface TagItemPaintInfo {
        value: string;
        color: TagColorInfo;
        rect: Forguncy.Plugin.Rect;
    }

}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.Tag, ElementUI", ElementCellTypes.TagCellType);
