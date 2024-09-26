declare namespace Forguncy {
    const enum ForguncySupportCultures {
        English = "EN",
        Chinese = "CN",
        Japanese = "JA",
        Korean = "KR",
    }

    class FocusMoveHelper {
        public static AllowMoveFocusByEnterKey(control: JQuery, isInListview: boolean): void
    }

    type TreeNode<T> = T & {
        children: TreeNode<T>[];
    }

    class TreeHelper {
        /**
         * 是否有循环引用
         * @param data 数据源
         * @param valueField 值字段
         * @param parentField 父值字段
         * @param needConsoleError 是否在控制台输出错误信息
         */
        static hasCircularReference<T>(data: T[], valueField: keyof T, parentField: keyof T, needConsoleError?: boolean): boolean;

        /**
         * 检测循环引用
         * @param data 数据源
         * @param valueField 值字段
         * @param parentField 父值字段
         */
        static detectCircularReferences<T>(data: T[], valueField: keyof T, parentField: keyof T): {
            [key: string]: any
        }[] ;

        /**
         * 构建tree结构
         * @param data 数据
         * @param valueField 值字段
         * @param parentValueField 父值字段
         */
        static buildTree<T>(data: T[], valueField: keyof T, parentValueField: keyof T): TreeNode<T>[]

        /**
         * 展平树结构
         * @param treeData 数据
         * @param childrenField 子元素字段
         */
        static flattenTree<T>(treeData: T[], childrenField: keyof T): T[];
    }

    class RS {
        static Culture: ForguncySupportCultures;
        static CellValue: string;
        static PagingInfo: string;
    }

    class ImageDataHelper {
        public static IsSvg: (src: string) => boolean;
    }

    class ImageHelper {
        public static preHandleSvg(svg: JQuery, color: string);
        public static requestSvg(src: string, callback: (svg: Node) => void)
    }

    class ForguncyData {
        static pageInfo: PageInfo;
        static initListviewPaginationInfo(runTimePageName: string, listviewName: string, pageSize: number);

        static IsAutoTest: boolean;
    }

    class PageInfo {
        pageElementManager: PageElementManager;
    }
    class PageElementManager {
        public cells: NormalCellCollection;
    }

    class NormalCellCollection {
        public getAllCells(runTimePageNames?: string[]): any[]
    }

    class ColorHelper {
        public static UpdateTint(baseColor: string, tint: number, alpha: number): string
    }

    class ModuleLoader {
        static getCdnUrl(url: string);
    }
    class FormatHelper {
        static format(formatString: string, value: any): any;
    }
    class PageBuilder {
        public static get pageLoadingCover(): JQuery;
        public static get pageLoadingText(): JQuery;
        public static hidePageLoadingCover(): void;
        public static showPageLoadingCover(color?: string): void;
    }
}

declare namespace Forguncy.Plugin {
    interface CellContentElement {
        ServerPropertiesId?: { [propertyName: string]: string };
        CssClassName?: string;
    }

    interface CellTypeBase {
        runTimePageName: string;
        onPageLoaded(info: CellTypeInfo): void;
        onWindowResized(): void;
        getValueFromDataModel(): any;
        shouldEnableTabIndex(): boolean;
    }
    interface CellTypeInfo {
        value: any;
        isReadOnly: boolean;
        isDisabled: boolean;
        styleData: StyleMetaData;
    }
    interface CommandBase {
        CommandExecutingInfo: {
            suspend: boolean;
        };
    }
}
