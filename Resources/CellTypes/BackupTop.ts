/// <reference path = "Base.ts" />
namespace ElementCellTypes {

    enum LocationTypeEnum {
        FOR_WINDOW = 'forWindow',
        CURRENT_CELL_LOCATION = 'currenCellLocation',
    }

    interface IBackupTopCellTypeParam {
        VisibilityHeight: number;
        Right: number;
        Bottom: number;
        LocationType: LocationTypeEnum;
    }

    export class BackupTopCellType extends ElementCellTypeBase {
        private containerId: string;
        public onPageLoaded() {
            const cellType = <IBackupTopCellTypeParam>this.CellElement.CellType;
            this.containerId = `${this.uId}-el-backuptop`;

            const initData = {};

            if (cellType.LocationType === LocationTypeEnum.FOR_WINDOW) {
                // do nothing
                Object.assign(initData, {
                    style: '',
                    right: cellType.Right,
                    bottom: cellType.Bottom
                });
            } else if (cellType.LocationType === LocationTypeEnum.CURRENT_CELL_LOCATION) {
                Object.assign(initData, {
                    style: 'position: absolute;',
                    right: cellType.Right ?? 'auto',
                    bottom: cellType.Bottom ?? 'auto'
                });
            }

            const contentSlot = this.getCustomSlotByPath(SlotPath.backTopContent);

            const option = {
                el: `#${this.uId}`,
                template: `
<el-backtop id="${this.containerId}" :style="style" :visibilityHeight="visibilityHeight" :right="right" :bottom="bottom">
    ${contentSlot || this.CellElement?.Value || "" }
</el-backtop>`,
                data() {
                    return Object.assign({
                        visibilityHeight: cellType.VisibilityHeight,
                    }, initData);
                },
            };
            this.vue = Vue.createApp(option);
            super.onPageLoaded();
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.BackupTopCellType, ElementUI", ElementCellTypes.BackupTopCellType);