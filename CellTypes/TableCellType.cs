using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Commands;
using GrapeCity.Forguncy.Plugin;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Windows.Input;
using ElementUI.Properties;

namespace ElementUI
{
    public class TableCellTypeDesigner : CellTypeDesigner<TableCellType>, ISupportPropertyInitialize
    {
        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            this.CellType.actionButtons.Add(new actionButton()
            {
                Name = "编辑",
            });
            this.CellType.actionButtons.Add(new actionButton()
            {
                Name = "删除",
                styleType = "danger",
            });
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Table.png")]
    [OrderWeight((int)Utils.OrderWeight.Table)]
    [Designer("ElementUI.TableCellTypeDesigner, ElementUI")]
    public class TableCellType : ElementCellTypeBase, IPostGenerate
    {
        [DisplayName("行点击命令...")]
        [CustomCommandObject(InitParamProperties = "dataRow", InitParamValues = "行数据")]
        public object RowClickCommand { get; set; }

        [DisplayName("行双击命令...")]
        [CustomCommandObject(InitParamProperties = "dataRow", InitParamValues = "行数据")]
        public object RowDoubleClickCommand { get; set; }

        [BindingDataSourceProperty]
        [DisplayName("数据源...")]
        public IBindingDataSource bindingOptions { get; set; }

        bool _autoGenerateColumnsByDataSource = true;
        [DisplayName("自动根据数据源生成列")]
        public bool autoGenerateColumnsByDataSource
        {
            get
            {
                return _autoGenerateColumnsByDataSource;
            }
            set
            {
                if (_autoGenerateColumnsByDataSource != value)
                {
                    _autoGenerateColumnsByDataSource = value;
                    if (!value && bindingOptions != null)
                    {
                        columns = bindingOptions.Columns.Select(i =>
                        new columnSetting()
                        {
                            dataColumnName = i.ColumnName,
                            label = i.ColumnName
                        }).OfType<INamedObject>().ToList();
                    }
                }
            }
        }

        [DisplayName("手动配置表格列...")]
        [ObjectListProperty(DefaultName = "表格列", ItemType = typeof(columnSetting), IndentLevel = 1)]
        public List<INamedObject> columns { get; set; } = new List<INamedObject>();

        [Browsable(false)]
        [SaveJsonIgnore]
        public IEnumerable<columnSetting> bindingColumns { get; set; }

        private string GetDefaultFormat(ForguncyTableColumnType columnType)
        {
            switch (columnType)
            {
                case ForguncyTableColumnType.Time:
                    return "HH:mm";
                case ForguncyTableColumnType.DateTime:
                    return "yyyy\"年\"m\"月\"d\"日\"";
                default:
                    return null;
            }
        }

        [DisplayName("表格的尺寸")]

        [ComboProperty(ValueList = "big|medium|small|mini", DisplayList = "大|中|小|迷你")]
        public string size { get; set; } = "big";

        [DisplayName("空数据时显示的文本内容")]
        public string emptyText { get; set; } = "暂无数据";

        [CategoryHeader("控制选项")]
        [DisplayName("列的宽度是否自撑开")]
        public bool fit { get; set; } = true;
        [DisplayName("显示表头")]
        public bool showHeader { get; set; } = true;
        [DisplayName("高亮当前行")]
        public bool highlightCurrentRow { get; set; }
        [DisplayName("在表尾显示合计行")]
        public bool showSummary { get; set; }
        [DisplayName("合计行第一列的文本")]
        public string sumText { get; set; } = "合计";
        [DisplayName("斑马纹")]
        public bool stripe { get; set; } = true;
        [DisplayName("带有纵向边框")]
        public bool border { get; set; } = true;
        [DisplayName("显示行号")]
        public bool showIndexColumn { get; set; }
        [DisplayName("显示选择列")]
        public bool showSelectColumn { get; set; }
        [DisplayName("显示操作按钮")]
        public bool showActionButtons { get; set; }
        [ObjectListProperty(DefaultName = "按钮", ItemType = typeof(actionButton), IndentLevel = 1)]
        [DisplayName("配置操作按钮...")]
        public List<INamedObject> actionButtons { get; set; } = new List<INamedObject>();
        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(actionButtons))
            {
                return showActionButtons;
            }
            if (propertyName == nameof(columns))
            {
                return !autoGenerateColumnsByDataSource;
            }
            if (propertyName == nameof(sumText))
            {
                return showSummary;
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }

        public override string ToString()
        {
            return "表格";
        }

        public void PostGenerate(IBuilderContextBase builderContext)
        {
            if (!autoGenerateColumnsByDataSource)
            {
                return;
            }

            var columns = new List<columnSetting>();
            if (this.bindingOptions?.TableName != null)
            {
                var tables = new Dictionary<string, ITableInfo>();

                foreach (var item in builderContext.EnumAllTableInfos())
                {
                    tables[item.TableName] = item;
                }
                foreach (var item in this.bindingOptions.Columns)
                {
                    var columnSetting = new columnSetting();
                    columnSetting.label = item.ColumnName;
                    columnSetting.dataColumnName = item.ColumnName;
                    if (item.BindingInfo != null)
                    {
                        if (tables.TryGetValue(item.BindingInfo.GetLastTableName(), out var tableInfo))
                        {
                            var column = tableInfo.Columns.FirstOrDefault(i => i.ColumnName == item.BindingInfo.GetLastColumnName());
                            if (column != null)
                            {
                                columnSetting.formatStr = GetDefaultFormat(column.ColumnType);
                            }
                        }
                    }
                    columns.Add(columnSetting);
                }
            }
            this.bindingColumns = columns;
        }
    }

    sealed public class columnSetting : INamedObject
    {
        public columnSetting()
        {
            key = Guid.NewGuid().ToString();
        }
        [DisplayName("列名")]
        public string label { get; set; }
        [DisplayName("绑定数据源的列名")]
        public string dataColumnName { get; set; }
        [DisplayName("列的宽度")]
        public string width { get; set; }
        [DisplayName("列的最小宽度")]
        public string minWidth { get; set; }
        [Description("需要在表格上设置‘带有纵向边框’属性为真时起作用")]
        [DisplayName("格式字符串")]
        [ComboProperty(ValueList = "yyyy\"年\"m\"月\"d\"日\"|yyyy/m/d|HH:mm", IsSelectOnly = false)]
        public string formatStr { get; set; }
        [ComboProperty(ValueList = "left|center|right", DisplayList = "左|中|右")]
        [DisplayName("对齐方式")]
        public string align { get; set; } = "left";
        [DisplayName("表头对齐方式")]
        [ComboProperty(ValueList = "left|center|right", DisplayList = "左|中|右")]
        public string headerAlign { get; set; } = "center";
        [DisplayName("可以通过拖动改变宽度")]
        public bool resizable { get; set; } = true;
        [DisplayName("当内容过长被隐藏时显示 tooltip")]
        public bool showOverflowTooltip { get; set; } = false;
        [Browsable(false)]
        public string key { get; set; }
        string INamedObject.Name
        {
            get
            {
                return label;
            }
            set
            {
                label = value;
            }
        }
    }

    public enum TableMode
    {
        [Description("水平")]
        horizontal,
        [Description("垂直")]
        vertical
    }

    public class actionButton : ObjectPropertyBase, INamedObject
    {
        [Required]
        [DisplayName("按钮文字")]
        public string Name { get; set; }

        [DisplayName("图标")]
        public string icon { get; set; }

        [ComboProperty(ValueList = "default|primary|success|warning|danger|info|text", DisplayList = "默认|主要|成功|警告|危险|提示|链接")]
        [DisplayName("按钮样式")]
        public string styleType { get; set; }

        [ComboProperty(ValueList = "default|round|circle", DisplayList = "默认|圆角|圆形")]
        [DisplayName("按钮形状")]
        public string shape { get; set; } = "default";

        [DisplayName("命令...")]
        [CustomCommandObject(InitParamProperties = "dataRow", InitParamValues = "行数据")]
        public object Commands { get; set; }

        [DisplayName("浅色背景")]
        public bool plain { get; set; }

        [DisplayName("只显示图标")]
        public bool iconOnly { get; set; } = false;

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(iconOnly))
            {
                return !string.IsNullOrEmpty(this.icon);
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }
    }
}
