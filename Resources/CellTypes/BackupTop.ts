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

            const initData = {
                style: ""
            };

            if (cellType.LocationType === LocationTypeEnum.FOR_WINDOW) {
                // do nothing
            } else if (cellType.LocationType === LocationTypeEnum.CURRENT_CELL_LOCATION) {
                initData.style = `position: absolute;`;
            }

            const option = {
                el: `#${this.uId}`,
                template: `
<el-backtop id="${this.containerId}" :style="style" :visibilityHeight="visibilityHeight" :right="right" :bottom="bottom">
    ${(this.CellElement as any)?.Value ? (this.CellElement as any).Value : ""}
</el-backtop>`,
                data() {
                    return {
                        style: initData.style,
                        visibilityHeight: cellType.VisibilityHeight,
                        right: cellType.Right ?? "auto",
                        bottom: cellType.Bottom ?? "auto"
                    };
                },
            };
            this.vue = Vue.createApp(option);
            super.onPageLoaded();
        }
    }
}

Forguncy.Plugin.CellTypeHelper.registerCellType("ElementUI.BackupTopCellType, ElementUI", ElementCellTypes.BackupTopCellType);