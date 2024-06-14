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
using System.Windows;
using ElementUI.WpfControls;
using GrapeCity.Forguncy.Plugin.Attributes;
using System.Reflection;
using System.Windows.Navigation;

namespace ElementUI
{
    public class TableCellTypeDesigner : CellTypeDesigner<TableCellType>, ISupportPropertyInitialize, ICellTypeChecker, IPostGenerate
    {
        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            this.CellType.actionButtons.Add(new ActionButton()
            {
                Name = Resources.TableCellType_Edit,
                type = "button",
                shape = "default",
                iconWidth = 18,
                iconHeight = 18
            });
            this.CellType.actionButtons.Add(new ActionButton()
            {
                Name = Resources.TableCellType_Delete,
                styleType = "Accent 5",
                type = "button",
                shape = "default",
                iconWidth = 18,
                iconHeight = 18
            });
            CellType.sumText = Resources.TableCellType_Summary;
            CellType.emptyText = Resources.TableCellType_NoData;
            CellType.operationColumnWidth = 200;

            CellType.ElTableName = GetUniqueDefaultTableName(context);
        }

        private string GetUniqueDefaultTableName(IBuilderContext context)
        {
            var allElTableCellTypes = context.EnumAllCellTypes(context.PageName).Where(x => x is TableCellType && x != CellType);
            var allElTableNames = allElTableCellTypes.Where(x => !string.IsNullOrEmpty((x as TableCellType).ElTableName)).Select(x => (x as TableCellType).ElTableName);
            int order = 1;
            while (true)
            {
                string name = string.Format(Resources.TableCellType_DefaultTableName, order);
                if (allElTableNames.Contains(name))
                {
                    order++;
                }
                else
                {
                    return name;
                }
            }

        }

        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var cellStyle = StyleHelper.CreateStyleViewModel(cellInfo, drawingHelper);
            var control = new TableDrawingControl(cellStyle, CellType, drawingHelper);
            return control;
        }

        public IEnumerable<ForguncyErrorInfo> CheckCellTypeErrors(IBuilderContext context)
        {
            if (string.IsNullOrEmpty(CellType.ElTableName))
            {
                yield break;
            }
            var allElTableCellTypes = context.EnumAllCellTypes(context.PageName).Where(x => x is TableCellType && x != CellType);
            var allElTableNames = allElTableCellTypes.Where(x => !string.IsNullOrEmpty((x as TableCellType).ElTableName)).Select(x => (x as TableCellType).ElTableName);
            if (allElTableNames.Contains(CellType.ElTableName))
            {
                yield return new ForguncyErrorInfo()
                {
                    Message = String.Format(Resources.TableCellType_TableNameDuplicateError, CellType.ElTableName),
                    ErrorType = ForguncyErrorType.Error
                };
            }
        }

        public override EditorSetting GetEditorSetting(PropertyDescriptor property, IBuilderContext builderContext)
        {
            if (property.Name == nameof(CellType.CellClickCommand) ||
                property.Name == nameof(CellType.RowClickCommand) ||
                property.Name == nameof(CellType.RowDoubleClickCommand) ||
                property.Name == nameof(CellType.CurrentRowChangedCommand))
            {
                var initParams = new Dictionary<string, string>();
                var pointer = Resources.TableCellType_RowData + ".";
                initParams.Add("dataRow", Resources.TableCellType_RowData);

                //给单元格点击命令增加额外参数
                if (property.Name == nameof(CellType.CellClickCommand))
                {
                    initParams.Add("column", "列名");
                    initParams.Add("value", "单元格值");
                }

                //这里修改原版逻辑为：如果绑定了数据源，则将数据源中的映射名称作为几个事件的内置参数
                IEnumerable<string> columnNames;

                if (CellType.bindingOptions != null)
                {
                    columnNames = CellType.bindingOptions.Columns.Select(x => x.ColumnName);

                }
                else
                {
                    columnNames = CellType.columns.Select(x => x.Name);
                }

                int index = 0;
                foreach (var columnName in columnNames)
                {
                    initParams.Add(columnName + index, pointer + columnName);
                    index++;
                }

                return new HyperlinkEditorSetting(builderContext.CreateCustomCommand(initParams));
            }
            return base.GetEditorSetting(property, builderContext);
        }

        public void PostGenerate(IBuilderContextBase builderContext)
        {
            var columnSettings = new List<ColumnSetting>();
            if (CellType.bindingOptions?.TableName != null)
            {
                var tables = new Dictionary<string, ITableInfo>();

                foreach (var item in builderContext.EnumAllTableInfos())
                {
                    tables[item.TableName] = item;
                }
                foreach (var item in CellType.bindingOptions.Columns)
                {
                    var columnSetting = new ColumnSetting();
                    columnSetting.label = item.ColumnName;
                    columnSetting.dataColumnName = item.ColumnName;
                    if (item.BindingInfo != null && tables.TryGetValue(item.BindingInfo.GetLastTableName(), out var tableInfo))
                    {
                        var column = tableInfo.Columns.FirstOrDefault(i => i.ColumnName == item.BindingInfo.GetLastColumnName());
                        if (column != null)
                        {
                            columnSetting.formatStr = CellType.GetDefaultFormat(column.ColumnType);
                        }
                        else if (item.BindingInfo.ColumnName == "FGC_CreateDate" &&
                                 item.BindingInfo.GetExtendColumnName() == null)
                        {
                            columnSetting.formatStr =
                                VirtualizedTableCellType.GetDefaultFormat(ForguncyTableColumnType.DateTime);
                        }
                    }
                    columnSettings.Add(columnSetting);
                }
            }
            CellType.bindingColumns = columnSettings;
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Table.png")]
    [OrderWeight((int)Utils.OrderWeight.Table)]
    [Designer("ElementUI.TableCellTypeDesigner, ElementUI")]
    public class TableCellType : ElementCellTypeBase
    {
        [SRDisplayName(nameof(Resources.TableCellType_TableName))]
        [DefaultValue(null)]
        public string ElTableName { get; set; }

        [SRDisplayName("单元格点击命令")]
        [CustomCommandObject]
        public object CellClickCommand { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_RowClickCommand))]
        [CustomCommandObject]
        public object RowClickCommand { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_RowDoubleClickCommand))]
        [CustomCommandObject]
        public object RowDoubleClickCommand { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_CurrentRowChangedCommand))]
        [CustomCommandObject]
        public object CurrentRowChangedCommand { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_SelectionChangedCommand))]
        [SRCustomCommandObject(InitParamProperties = "selection", InitParamValues = nameof(Resources.TableCellType_Selection))]
        public object SelectionChangedCommand { get; set; }

        //这里进行了改动，如果更换了数据源，则重新填充columns
        private IBindingDataSource _bindingOptions;

        [BindingDataSourceProperty]
        [SRDisplayName(nameof(Resources.TableCellType_DataSource))]
        [DiffTypeNameIgnore]
        public IBindingDataSource bindingOptions
        {
            get
            {
                return _bindingOptions;
            }
            set
            {
                _bindingOptions = value;

                if (_bindingOptions?.TableName != value?.TableName)
                {

                    if (value == null)
                    {
                        columns = new List<INamedObject>();
                    }
                    else
                    {
                        var bindableFields = new List<string>();
                        bindableFields.AddRange(bindingOptions.Columns.Select(x => x.ColumnName));
                        columns = bindingOptions.Columns.Select(i =>
                        new ColumnSetting()
                        {
                            dataColumnName = i.ColumnName,
                            label = i.ColumnName,
                        }).OfType<INamedObject>().ToList();
                    }
                }
            }
        }

        bool _autoGenerateColumnsByDataSource = true;
        [DefaultValue(true)]
        [SRDisplayName(nameof(Resources.TableCellType_AutoGenerateColumnByDataSource))]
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
                    if (!value)
                    {
                        if (bindingOptions == null)
                        {
                            columns = new List<INamedObject>();
                        }
                        else
                        {
                            var bindableFields = new List<string>();
                            bindableFields.AddRange(bindingOptions.Columns.Select(x => x.ColumnName));
                            columns = bindingOptions.Columns.Select(i =>
                            new ColumnSetting()
                            {
                                dataColumnName = i.ColumnName,
                                label = i.ColumnName,
                            }).OfType<INamedObject>().ToList();
                        }
                    }
                }
            }
        }

        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [SRDisplayName(nameof(Resources.TableCellType_GenerateColumnManually))]
        [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_TableColumn), ItemType = typeof(ColumnSetting), IndentLevel = 1)]
        [DiffTypeNameIgnore]
        [Description("请注意，这里和官方插件不同的是，这里无论定义多少个列，数据源中的列都会全部显示，只不过这里定义过的使用这里的配置，官方是只显示这里定义的列。")]
        public List<INamedObject> columns { get; set; } = new List<INamedObject>();

        [Browsable(false)]
        [SaveJsonIgnore]
        public IEnumerable<ColumnSetting> bindingColumns { get; set; }

        internal string GetDefaultFormat(ForguncyTableColumnType columnType)
        {
            switch (columnType)
            {
                case ForguncyTableColumnType.Time:
                    return "HH:mm";
                case ForguncyTableColumnType.DateTime:
                    return Resources.TableCellType_DateTimeFormat;
                default:
                    return null;
            }
        }

        [SRDisplayName(nameof(Resources.TableCellType_ShowActionButtons))]
        [BoolProperty]
        [DefaultValue(false)]
        public bool showActionButtons { get; set; } = false;

        [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_Button), ItemType = typeof(ActionButton), IndentLevel = 1)]
        [SRDisplayName(nameof(Resources.TableCellType_ConfigActionButtons))]
        [DiffTypeNameIgnore]
        public List<INamedObject> actionButtons { get; set; } = new List<INamedObject>();

        [IntProperty(Min = 0, AllowNull = true)]
        [DefaultValue(200)]
        [SRDisplayName(nameof(Resources.TableCellType_OperationColumnWidth))]
        public int? operationColumnWidth { get; set; } = 200;

        [SRDisplayName(nameof(Resources.TableCellType_ShowSummary))]
        [BoolProperty]
        [DefaultValue(false)]
        public bool showSummary { get; set; } = false;

        [SRDisplayName(nameof(Resources.TableCellType_SummaryText))]
        [DefaultValue(null)]
        public string sumText { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_tableSize))]
        [SRComboProperty(ValueList = "large|default|small", DisplayList = nameof(Resources.TableCellType_tableSizeDisplayList))]
        public string size { get; set; } = "default";

        [DefaultValue(null)]
        [DiffJsonIgnore]
        public string emptyText { get; set; }

        [SRCategoryHeader(nameof(Resources.Category_Options))]
        [SRDisplayName(nameof(Resources.TableCellType_ShowHeader))]
        [DefaultValue(true)]
        public bool showHeader { get; set; } = true;

        [SRDisplayName(nameof(Resources.TableCellType_ShowIndexColumn))]
        [DefaultValue(false)]
        public bool showIndexColumn { get; set; } = false;

        [SRDisplayName(nameof(Resources.TableCellType_ShowSelectColumn))]
        [DefaultValue(false)]
        public bool showSelectColumn { get; set; } = false;

        [SRDisplayName(nameof(Resources.TableCellType_ColumnAutoSize))]
        [DefaultValue(true)]
        public bool fit { get; set; } = true;

        [SRDisplayName(nameof(Resources.TableCellType_Border))]
        [DefaultValue(true)]
        public bool border { get; set; } = true;

        [SRDisplayName(nameof(Resources.TableCellType_Stripe))]
        [DefaultValue(true)]
        public bool stripe { get; set; } = true;

        [SRDisplayName(nameof(Resources.TableCellType_HighlightCurrentRow))]
        [DefaultValue(false)]
        public bool highlightCurrentRow { get; set; } = false;

        [Browsable(false)]
        [SaveJsonIgnore]
        public string operationColumnName { get; set; } = Resources.TableCellType_Operations;
        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(actionButtons) || propertyName == nameof(operationColumnWidth))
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

        public override bool GetRunTimeMethodVisible(string name)
        {
            if (name == nameof(ClearSelection) || name == nameof(GetSelectedRow))
            {
                return showSelectColumn;
            }
            if (name == nameof(SetJsonDataSource))
            {
                return bindingOptions == null;
            }
            return base.GetRunTimeMethodVisible(name);
        }

        public override string ToString()
        {
            return Resources.TableCellType_DisplayName;
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_SetJsonDataSource))]
        [SRDescription(nameof(Resources.TableCellType_SetJsonDataSource_Description))]
        public void SetJsonDataSource(
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
        [Required]
            string dataSource)
        {
            //
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_ConfigColumnProperties))]
        public void SetTableColumnSetting(
            [FormulaProperty]
            [SRItemDisplayName(nameof(Resources.TableCellType_ColumnNameFromDataSource))]
            string dataColumnName,
            [SRItemDisplayName(nameof(Resources.TableCellType_ConfigColumnProperties))]
            [ObjectProperty(ObjType = typeof(ColumnSettingBase))]
            ColumnSettingBase columnSetting = null)
        {
            //
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_ClearSelection))]
        public void ClearSelection()
        {
            //
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_SetCurrentRow))]
        public void SetCurrentRow([SRItemDisplayName(nameof(Resources.TableCellType_RowIndex))] int rowIndex)
        {
            //
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_GetSelectedRow))]
        public GetSelectedRowResult GetSelectedRow()
        {
            return null;
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_GetSourceData))]
        public GetSourceDataResult GetSourceData()
        {
            return null;
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_ResetTable))]
        public void ResetTable(
            [BoolProperty][SRItemDisplayName(nameof(Resources.TableCellType_ClearSort))] bool clearSort = true,
            [BoolProperty][SRItemDisplayName(nameof(Resources.TableCellType_ClearFilter))] bool clearFilter = true
        )
        {
            //
        }
    }

    public class GetSelectedRowResult
    {
        [SRDisplayName(nameof(Resources.TableCellType_SelectedRow))]
        public string SelectedRow { get; set; }
    }

    public class GetSourceDataResult
    {
        [SRDisplayName(nameof(Resources.TableCellType_SourceData))]
        public string SourceData { get; set; }
    }

    public class ColumnSettingDesigner : ObjectDesigner
    {
        public override EditorSetting GetEditorSetting(PropertyDescriptor property, IBuilderContextBase contextBase)
        {
            if (property.Name == nameof(ColumnSetting.dataColumnName))
            {
                List<string> source = new List<string>();

                if (contextBase is IBuilderContext context)
                {
                    if (context.Cell?.CellType is TableCellType table &&
                        table.bindingOptions != null &&
                        table.bindingOptions.Columns != null)
                    {
                        source.AddRange(table.bindingOptions.Columns.Select(i => i.ColumnName));
                    }
                }
                return new ComboEditorSetting(source) { IsReadOnly = false };
            }
            return base.GetEditorSetting(property, contextBase);
        }
    }

    [Designer("ElementUI.ColumnSettingDesigner, ElementUI")]
    sealed public class ColumnSetting : ColumnSettingBase, INamedObject, ICloneable
    {
        [OrderWeight(0)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnNameFromDataSource))]
        public string dataColumnName { get; set; }

        [OrderWeight(99)]
        [SRDisplayName(nameof(Resources.TableCellType_Sortable))]
        [DefaultValue(false)]
        public bool sortable { get; set; } = false;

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

        public override object Clone()
        {
            return new ColumnSetting()
            {
                label = label,
                resizable = resizable,
                key = key,
                align = align,
                headerAlign = headerAlign,
                minWidth = minWidth,
                formatStr = formatStr,
                showOverflowTooltip = showOverflowTooltip,
                dataColumnName = dataColumnName,
                width = width,
                sortable = sortable,
                filter = filter,
                multipleFilter = multipleFilter,
                hide = hide,
                colfixed = colfixed,
                margin = margin,
                isClick = isClick,
                type = type,
                tagType = tagType,
                imgType = imgType,
                UIPermissions = UIPermissions
            };
        }
    }

    public class ColumnSettingBase : ObjectPropertyBase, ISupportServerUIPermission
    {
        public ColumnSettingBase()
        {
            key = Guid.NewGuid().ToString();
        }

        [OrderWeight(1)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnName))]
        public string label { get; set; }

        [OrderWeight(2)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnFormatString))]
        [SRComboProperty(ValueList = nameof(Resources.TableCellType_ColumnFormatStringValueList), IsSelectOnly = false)]
        public string formatStr { get; set; }

        [OrderWeight(3)]
        [DefaultValue(null)]
        [IntProperty(Min = 1, AllowNull = true)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnWidth))]
        public int? width { get; set; }

        [OrderWeight(4)]
        [DefaultValue(null)]
        [IntProperty(Min = 1, AllowNull = true)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnMinWidth))]
        public int? minWidth { get; set; }

        [OrderWeight(5)]
        [SRComboProperty(ValueList = "left|center|right", DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnAlign))]
        public string align { get; set; } = "center";

        [OrderWeight(6)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnHeaderAlign))]
        [SRComboProperty(ValueList = "left|center|right", DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
        public string headerAlign { get; set; } = "center";

        [OrderWeight(7)]
        [SRDisplayName("固定方式")]
        [ComboProperty(ValueList = "false|left|right", DisplayList = "不固定|固定左侧|固定右侧")]
        public string colfixed { get; set; } = "false";

        [OrderWeight(9)]
        [SRDisplayName("列样式")]
        [ComboProperty(ValueList = "Default|Tag|Img", DisplayList = "默认|标签|图片")]
        public string type { get; set; } = "Default";

        [OrderWeight(10)]
        [SRDisplayName("标签样式")]
        [ComboProperty(ValueList = "primary|success|info|warning|danger", DisplayList = "主要|成功|信息|警告|失败")]
        public string tagType { get; set; } = "info";


        [OrderWeight(11)]
        [SRDisplayName("图片样式")]
        [ComboProperty(ValueList = "fill|contain|cover|none|scale-down", DisplayList = "拉伸填满|等比包含|等比缩放|原始尺寸|缩小填充")]
        public string imgType { get; set; } = "cover";

        [OrderWeight(15)]
        [SRDisplayName(nameof(Resources.TableCellType_Filter))]
        [SRDescription(nameof(Resources.TableCellType_FilterDescription))]
        [DefaultValue(false)]
        public bool filter { get; set; } = false;

        [OrderWeight(16)]
        [SRDisplayName(nameof(Resources.TableCellType_MultipleFilter))]
        [DefaultValue(false)]
        public bool multipleFilter { get; set; } = false;

        [OrderWeight(17)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnResizable))]
        [DefaultValue(true)]
        public bool resizable { get; set; } = true;

        [OrderWeight(18)]
        [SRDisplayName(nameof(Resources.TableCellType_ShowColumnOverflowTooltip))]
        [DefaultValue(true)]
        public bool showOverflowTooltip { get; set; } = true;

        [OrderWeight(19)]
        [SRDisplayName("隐藏该列")]
        [DefaultValue(false)]
        public bool hide { get; set; } = false;

        [OrderWeight(20)]
        [SRDisplayName("自动合并")]
        [DefaultValue(false)]
        public bool margin { get; set; } = false;

        [OrderWeight(21)]
        [SRDisplayName("可被点击")]
        [DefaultValue(false)]
        public bool isClick { get; set; } = false;

        [Browsable(false)]
        [DiffJsonIgnore]
        public string key { get; set; }

        //增加列的权限控制
        List<UIPermission> _uIPermissions;

        [OrderWeight(99)]
        [SRDisplayName("列权限")]
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        public List<UIPermission> UIPermissions
        {
            get
            {
                if (_uIPermissions == null)
                {
                    List<UIPermissionScope> permissions = new List<UIPermissionScope>() { UIPermissionScope.Visible };
                    _uIPermissions = Utils.GetDefaultPermission(permissions.ToArray());
                }
                return _uIPermissions;
            }
            set
            {
                if (value != null)
                {
                    value = value.ToList();
                }
                _uIPermissions = value;
            }
        }

        public string PageName { get; set; }
        public string CellName { get; set; }

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(multipleFilter))
            {
                return filter;
            }
            if (propertyName == nameof(tagType))
            {
                return type == "Tag";
            }
            if (propertyName == nameof(imgType))
            {
                return type == "Img";
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }
    }

    public enum TableMode
    {
        [SRDescription(nameof(Resources.TableCellType_HorizontalMode))]
        horizontal,
        [SRDescription(nameof(Resources.TableCellType_VerticalMode))]
        vertical
    }

    public class ActionButton : ObjectPropertyBase, INamedObject, ISupportServerUIPermission
    {
        List<UIPermission> _uIPermissions;

        [SRDisplayName("按钮权限")]
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        public List<UIPermission> UIPermissions
        {
            get
            {
                if (_uIPermissions == null)
                {
                    List<UIPermissionScope> permissions = new List<UIPermissionScope>() { UIPermissionScope.Enable, UIPermissionScope.Visible };
                    _uIPermissions = Utils.GetDefaultPermission(permissions.ToArray());
                }
                return _uIPermissions;
            }
            set
            {
                if (value != null)
                {
                    value = value.ToList();
                }
                _uIPermissions = value;
            }
        }

        public string PageName { get; set; }
        public string CellName { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonType))]
        [SRComboProperty(ValueList = "button|link|icon", DisplayList = nameof(Resources.TableCellType_ActionButtonTypeDisplayList))]
        public string type { get; set; } = "button";

        [Required]
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonText))]
        public string Name { get; set; }

        private object _icon;
        [IconProperty]
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonIcon))]
        public object icon
        {
            get
            {
                return _icon;
            }
            set
            {
                if (value is ImageValue || value is null)
                {
                    _icon = value;
                }
            }
        }

        [IntProperty(Min = 1)]
        [DefaultValue(18)]
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonIconWidth))]
        public int iconWidth { get; set; } = 18;

        [IntProperty(Min = 1)]
        [DefaultValue(18)]
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonIconHeight))]
        public int iconHeight { get; set; } = 18;

        [ColorProperty(SupportNoFill = true)]
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonStyle))]
        public string styleType { get; set; }

        [SRComboProperty(ValueList = "default|round|circle", DisplayList = nameof(Resources.TableCellType_ActionButtonShapeDisplayList))]
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonShape))]
        public string shape { get; set; } = "default";

        [SRDisplayName("显示条件")]
        [Description("使用一个表达式来决定是否显示，可引用item.xxx来表达，例如'item.ID>3'则表示当行数据中ID>3时，按钮才显示，留空或表达式错误都会被忽略")]
        public string showCondition { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonCommand))]
        [SRCustomCommandObject(InitParamProperties = "dataRow", InitParamValues = nameof(Resources.TableCellType_RowData))]
        public object Commands { get; set; }

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(icon))
            {
                return type != "link";
            }
            if (propertyName == nameof(styleType))
            {
                return type != "icon";
            }
            if (propertyName == nameof(shape))
            {
                return type == "button";
            }
            if (propertyName == nameof(iconWidth) || propertyName == nameof(iconHeight))
            {
                return type == "icon";
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }
    }
}
