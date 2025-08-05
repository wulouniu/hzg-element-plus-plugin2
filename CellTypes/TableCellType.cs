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

namespace ElementUI
{
    public class TableCellTypeDesigner : CellTypeDesigner<TableCellType>, ISupportPropertyInitialize, ICellTypeChecker, IPostGenerate, ICellTypePasted, IStyleTemplate, ISupportAutoSize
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
                styleType = "Accent 5 0",
                type = "button",
                shape = "default",
                iconWidth = 18,
                iconHeight = 18
            });
            CellType.sumText = Resources.TableCellType_Summary;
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
            return drawingHelper.GetHeadlessBrowserPreviewControl(new GetHeadlessBrowserPreviewControlOptions()
            {
                EffectPreviewPropertyNames = new string[]
                {
                        nameof(TableCellType.actionButtons),
                        nameof(TableCellType.autoGenerateColumnsByDataSource),
                        nameof(TableCellType.bindingColumns),
                        nameof(TableCellType.bindingOptions),
                        nameof(TableCellType.border),
                        nameof(TableCellType.columns),
                        nameof(TableCellType.fit),
                        nameof(TableCellType.operationColumnWidth),
                        nameof(TableCellType.showActionButtons),
                        nameof(TableCellType.showHeader),
                        nameof(TableCellType.showIndexColumn),
                        nameof(TableCellType.showSelectColumn),
                        nameof(TableCellType.showSummary),
                        nameof(TableCellType.size),
                        nameof(TableCellType.stripe),
                        nameof(TableCellType.sumText)
                },
                GenerateCustomArgsAsync = async () =>
                {
                    var data = CellType.bindingOptions != null ? await drawingHelper.GetDataByBindingDataSourceAsync(CellType.bindingOptions) : new List<Dictionary<object, object>>();
                    var columnSettings = new List<ColumnSetting>();
                    if (CellType.autoGenerateColumnsByDataSource)
                    {
                        var firstRow = data.FirstOrDefault();
                        if (firstRow != null)
                        {
                            var columnDic = GetPreviewColumnDic(CellType.bindingOptions);
                            foreach (var item in firstRow)
                            {
                                columnSettings.Add(new ColumnSetting()
                                {
                                    label = item.Key.ToString(),
                                    dataColumnName = item.Key.ToString(),
                                    colStyle = GetPreviewColumnStyle(columnDic, item.Key, drawingHelper)
                                });
                            }
                        }
                    }
                    return new object[] { data, columnSettings };
                }
            });
        }

        public static Dictionary<string, IBindingColumnDataSource> GetPreviewColumnDic(IBindingDataSource bindingOptions)
        {
            var columnsDic = new Dictionary<string, IBindingColumnDataSource>();

            foreach (var column in bindingOptions.Columns)
            {
                columnsDic[column.ColumnName] = column;
            }

            return columnsDic;
        }

        public static ForguncyStyleInfo GetPreviewColumnStyle(Dictionary<string, IBindingColumnDataSource> columnDic, object key, IDrawingHelper drawingHelper)
        {
            if (key == null)
            {
                return null;
            }
            if (!columnDic.TryGetValue(key.ToString(), out var columnBinding))
            {
                return null;
            }
            if (columnBinding != null && columnBinding.BindingInfo != null && columnBinding.BindingInfo.GetExtendColumnName() == null)
            {
                var tableName = columnBinding.BindingInfo.GetLastTableName();
                var columnName = columnBinding.BindingInfo.GetLastColumnName();

                var columnInfo = drawingHelper.TryGetColumnInfo(tableName, columnName);
                if (columnInfo != null)
                {
                    if (columnInfo.ColumnType == ForguncyTableColumnType.DateTime ||
                        columnInfo.ColumnType == ForguncyTableColumnType.Time)
                    {
                        return new ForguncyStyleInfo()
                        {
                            FormatString = TableCellType.GetDefaultFormat(columnInfo.ColumnType)
                        };
                    }
                }
            }
            return null;
        }

        public IEnumerable<ForguncyErrorInfo> CheckCellTypeErrors(IBuilderContext context)
        {
            if (!CellType.autoGenerateColumnsByDataSource)
            {
                var columns = CellType.columns.OfType<ColumnSetting>();
                var autoMergedColumn = columns.FirstOrDefault(c => c.autoMerge);
                if (autoMergedColumn != null)
                {
                    var filteredColumn = columns.FirstOrDefault(c => c.filter);
                    if (filteredColumn != null)
                    {
                        yield return new ForguncyErrorInfo()
                        {
                            Message = string.Format(Resources.Table_ColumnSetting_Validate, autoMergedColumn.label, filteredColumn.label),
                            ErrorType = ForguncyErrorType.Error
                        };
                    }
                }
            }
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
            if (property.Name == nameof(CellType.RowClickCommand) ||
                property.Name == nameof(CellType.RowDoubleClickCommand) ||
                property.Name == nameof(CellType.CurrentRowChangedCommand))
            {
                var initParams = new Dictionary<string, string>();
                var pointer = Resources.TableCellType_RowData + ".";
                initParams.Add("dataRow", Resources.TableCellType_RowData);

                var paramDescriptions = new Dictionary<string, string>();
                paramDescriptions.Add("dataRow", GetDataRowParameterDescription(property.Name));

                if (CellType.bindingOptions != null)
                {
                    var columnNames = CellType.bindingOptions.Columns.Select(x => x.ColumnName);
                    int index = 0;
                    foreach (var columnName in columnNames)
                    {
                        initParams.Add(columnName + index, pointer + columnName);
                        index++;
                    }
                }
                return new HyperlinkEditorSetting(builderContext.CreateCustomCommand(initParams, paramDescriptions));
            }
            return base.GetEditorSetting(property, builderContext);
        }

        private string GetDataRowParameterDescription(string propertyName)
        {
            switch (propertyName)
            {
                case nameof(CellType.RowClickCommand):
                    return Resources.TableCellType_ClickCommand_RowData_Description;
                case nameof(CellType.RowDoubleClickCommand):
                    return Resources.TableCellType_DbClickCommand_RowData_Description;
                case nameof(CellType.CurrentRowChangedCommand):
                    return Resources.TableCellType_CurrentRowChangedCommand_RowData_Description;
                default: return null;
            }
        }

        public void PostGenerate(IBuilderContextBase builderContext)
        {
            if (!CellType.autoGenerateColumnsByDataSource)
            {
                return;
            }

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
                        if (column == null)
                        {
                            if (item.BindingInfo.GetExtendColumnName() == null
                                && (item.BindingInfo.ColumnName == "FGC_CreateDate" || item.BindingInfo.ColumnName == "FGC_LastModifyDate"))
                            {
                                columnSetting.formatStr = TableCellType.GetDefaultFormat(ForguncyTableColumnType.DateTime);
                            }
                        }
                        else
                        {
                            columnSetting.formatStr = TableCellType.GetDefaultFormat(column.ColumnType);
                        }
                    }
                    columnSettings.Add(columnSetting);
                }
            }
            CellType.bindingColumns = columnSettings;
        }

        public void Pasted(IBuilderContext context)
        {
            CellType.ElTableName = GetUniqueDefaultTableName(context);
        }

        public override Size DragDropDefaultSize { get; set; } = new Size(800, 416);

        public List<ImageValue> GetImageValues()
        {
            var imageValues = new List<ImageValue>();

            var actionButtons = CellType.actionButtons?.OfType<ActionButton>();

            if (actionButtons?.Any() != true)
            {
                return imageValues;
            }

            foreach (var item in actionButtons)
            {
                if (item.icon is ImageValue imageValue)
                {
                    imageValues.Add(imageValue);
                }
            }
            return imageValues;
        }

        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            width ??= 300;
            height ??= 200;
            return (width, height);
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Table.png")]
    [OrderWeight((int)Utils.OrderWeight.Table)]
    [Designer("ElementUI.TableCellTypeDesigner, ElementUI")]
    [SupportRefreshPreview]
    public class TableCellType : ElementCellTypeBase, ISupportUIPermission, IResourceExtractionFilter
    {
        [SRDisplayName(nameof(Resources.TableCellType_TableName))]
        [DefaultValue(null)]
        public string ElTableName { get; set; }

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
        [SRCustomCommandObject(
            InitParamProperties = "selection",
            InitParamValues = nameof(Resources.TableCellType_Selection),
            ParameterDescriptions = nameof(Resources.TableCellType_SelectionParamDescription)
        )]
        public object SelectionChangedCommand { get; set; }

        [BindingDataSourceProperty]
        [SRDisplayName(nameof(Resources.TableCellType_DataSource))]
        public IBindingDataSource bindingOptions { get; set; }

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
        public List<INamedObject> columns { get; set; } = new List<INamedObject>();

        [Browsable(false)]
        [SaveJsonIgnore]
        public IEnumerable<ColumnSetting> bindingColumns { get; set; }

        internal static string GetDefaultFormat(ForguncyTableColumnType columnType)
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
        [FormulaProperty]
        public object sumText { get; set; }

        [SRDisplayName(nameof(Resources.TableCellType_tableSize))]
        [SRComboProperty(ValueList = "large|default|small", DisplayList = nameof(Resources.TableCellType_tableSizeDisplayList))]
        public string size { get; set; } = "default";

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
        [JsonIgnore]
        public List<UIPermission> UIPermissions
        {
            get
            {
                var permission = new UIPermission()
                {
                    Scope = UIPermissionScope.Visible,
                    Enabled = true,
                    Ignore = true,
                    AllowRoles = new List<string>() { DefaultRoleManager.FGC_Anonymous },
                    AllowPermissionGroups = ["-2"],
                    Children = GetSubUIPermisison()
                };

                return new List<UIPermission>() { permission };
            }
            set
            {
                //When get server ui permissions will set values
                var visiblePermission = value?.FirstOrDefault(item => item.Scope == UIPermissionScope.Visible);
                if (visiblePermission == null)
                {
                    return;
                }
                SetSubUIPermission(visiblePermission.Children);
            }
        }

        private void SetSubUIPermission(List<SubUIPermission> children)
        {
            var dic = new Dictionary<string, SubUIPermission>();
            foreach (var child in children)
            {
                dic[child.Name] = child;
            }

            if (this.columns != null)
            {
                foreach (var item in this.columns.OfType<ColumnSetting>())
                {
                    if (dic.TryGetValue(item.label, out var permission))
                    {
                        item.allowRoles = permission.AllowRoles;
                        item.allowPermissionGroups = permission.AllowPermissionGroups;
                    }
                }
            }
            if (this.actionButtons != null)
            {
                foreach (var item in this.actionButtons.OfType<ActionButton>())
                {
                    if (dic.TryGetValue(item.Name, out var permission))
                    {
                        item.allowRoles = permission.AllowRoles;
						item.allowPermissionGroups = permission.AllowPermissionGroups;
					}
                }
            }
        }

        private List<SubUIPermission> GetSubUIPermisison()
        {
            var subUIPermissions = new List<SubUIPermission>();
            if (!this.autoGenerateColumnsByDataSource && columns?.Count > 0)
            {
                subUIPermissions = subUIPermissions.Union(columns.OfType<ColumnSetting>().Select(i => new SubUIPermission()
                {
                    Name = i.label,
                    AllowRoles = i.allowRoles,
					AllowPermissionGroups = i.allowPermissionGroups
				})).ToList();
            }
            if (this.showActionButtons && this.actionButtons?.Count > 0)
            {
                subUIPermissions = subUIPermissions.Union(actionButtons.OfType<ActionButton>().Select(i => new SubUIPermission()
                {
                    Name = i.Name,
                    AllowRoles = i.allowRoles,
                    AllowPermissionGroups = i.allowPermissionGroups
                })).ToList();
            }
            var hashSet = new HashSet<string>();
            return subUIPermissions.Where(i =>
            {
                if (string.IsNullOrEmpty(i.Name))
                {
                    return false;
                }
                if (hashSet.Contains(i.Name))
                {
                    return false;
                }
                hashSet.Add(i.Name);
                return true;
            }).ToList();
        }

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
        [RunTimeMethodDesigner(typeof(SetJsonDataSourceMethodDesigner))]
        public void SetJsonDataSource(
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))] [Required]
            string dataSource,
            [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
            [SRItemDisplayName(nameof(Resources.TableCellType_GenerateColumnManually))]
            [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_TableColumn), ItemType = typeof(ColumnSettingForJsonCommand), AllowRemoveAllItems = true)]
            List<INamedObject> columns)
        {
            //
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.TableCellType_ConfigColumnProperties))]
        public void SetTableColumnSetting(
            [FormulaProperty(CanSelectResource = false)]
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
        public void SetCurrentRow(
            [SRItemDisplayName(nameof(Resources.TableCellType_RowIndex))]
            [FormulaProperty(CanSelectResource = false)] int rowIndex)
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
        [SRDisplayName(nameof(Resources.TableCellType_ResetTable))]
        public void ResetTable(
            [BoolProperty][SRItemDisplayName(nameof(Resources.TableCellType_ClearSort))] bool clearSort = true,
            [BoolProperty][SRItemDisplayName(nameof(Resources.TableCellType_ClearFilter))] bool clearFilter = true
        )
        {
            //
        }

        public IEnumerable<string> GetNonExtractableResourceProps()
        {
            yield return nameof(bindingColumns);
        }
    }

    public class GetSelectedRowResult
    {
        [FormulaProperty(CanSelectResource = false)]
        [SRDisplayName(nameof(Resources.TableCellType_SelectedRow))]
        public object SelectedRow { get; set; }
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

        public override void OnPropertyEditorChanged(string propertyName, object propertyValue, Dictionary<string, IEditorSettingsDataContext> properties)
        {
            InitCellTypeSettings(propertyName, propertyValue, properties);
            base.OnPropertyEditorChanged(propertyName, propertyValue, properties);
        }
        public override string Validate()
        {
            if (Obj is ColumnSettingBase setting && setting.autoMerge && setting.filter)
            {
                return Resources.Table_ConfigColumnSetting_Validate;
            }

            return null;
        }
        public static void InitCellTypeSettings(string propertyName, object propertyValue, Dictionary<string, IEditorSettingsDataContext> properties)
        {
            if (propertyName == nameof(ColumnSettingBase.cellType))
            {
                var cellTypeSettingProperty = properties["cellTypeSettings"];
                switch (propertyValue)
                {
                    case "default":
                        cellTypeSettingProperty.Value = null;
                        break;
                    case "checkBox":
                        cellTypeSettingProperty.Value = new CheckBoxSettings();
                        break;
                    case "image":
                        cellTypeSettingProperty.Value = new ImageSettings();
                        break;
                    case "progress":
                        cellTypeSettingProperty.Value = new ProgressSettings();
                        break;
                    case "rate":
                        cellTypeSettingProperty.Value = new RateSettings();
                        break;
                    case "tag":
                        var tagSettings = new TagSettings();
                        for (int i = 0; i < 6; i++)
                        {
                            tagSettings.ColorList.Add(new ColorItem()
                            {
                                color = "Accent " + (i + 1),
                            });
                        }
                        cellTypeSettingProperty.Value = tagSettings;
                        break;
                    default:
                        break;
                }
            }
        }

		public override bool GetDesignerPropertyVisible(string propertyName, IBuilderContextBase contextBase)
		{
            if (propertyName == nameof(ColumnSetting.allowRoles))
            {
                return contextBase.PermissionMode == PermissionMode.Role;
            }
			if (propertyName == nameof(ColumnSetting.allowPermissionGroups))
			{
				return contextBase.PermissionMode == PermissionMode.PermissionGroup;
			}
			return base.GetDesignerPropertyVisible(propertyName, contextBase);
		}
	}

    public class ActionButtonDesigner : ObjectDesigner
    {
        public override EditorSetting GetEditorSetting(PropertyDescriptor property, IBuilderContextBase contextBase)
        {
            if (property.Name == nameof(ActionButton.Commands))
            {
                var initParams = new Dictionary<string, string>();
                var pointer = Resources.TableCellType_RowData + ".";
                initParams.Add("dataRow", Resources.TableCellType_RowData);
                
                if(contextBase is IBuilderContext builderContext &&
                    builderContext.Owner is TableCellType tableCellType)
                {
                    if (tableCellType.bindingOptions != null)
                    {
                        var columnNames = tableCellType.bindingOptions.Columns.Select(x => x.ColumnName);
                        int index = 0;
                        foreach (var columnName in columnNames)
                        {
                            initParams.Add(columnName + index, pointer + columnName);
                            index++;
                        }
                    }
                    return new HyperlinkEditorSetting(builderContext.CreateCustomCommand(initParams));
                }
            }
            return base.GetEditorSetting(property, contextBase);
        }
		public override bool GetDesignerPropertyVisible(string propertyName, IBuilderContextBase contextBase)
		{
			if (propertyName == nameof(ActionButton.allowRoles))
			{
				return contextBase.PermissionMode == PermissionMode.Role;
			}
			if (propertyName == nameof(ActionButton.allowPermissionGroups))
			{
				return contextBase.PermissionMode == PermissionMode.PermissionGroup;
			}
			return base.GetDesignerPropertyVisible(propertyName, contextBase);
		}
	}

    sealed public class ColumnSetting : ColumnSettingBase, INamedObject
    {
        [OrderWeight(1)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnNameFromDataSource))]
        [Required]
        public string dataColumnName { get; set; }

        [OrderWeight(10)]
        [SRDisplayName(nameof(Resources.TableCellType_Sortable))]
        [DefaultValue(false)]
        public bool sortable { get; set; } = false;

        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [RoleSelectorProperty]
        [OrderWeight(30)]
        [SRDisplayName(nameof(Resources.Permission))]
        public List<string> allowRoles
        {
            get; set;
        } = new List<string>() { "FGC_Anonymous" };


        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [PermissionGroupSelectorProperty]
        [OrderWeight(30)]
        [SRDisplayName(nameof(Resources.Permission))]
        public List<string> allowPermissionGroups
        {
            get; set;
        } = ["-2"];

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

    sealed public class ColumnSettingForJsonCommand : ColumnSettingBase, INamedObject
    {
        [OrderWeight(0)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnNameFromDataSource))]
        [Required]
        public string dataColumnName { get; set; }

        [OrderWeight(1)]
        public override string label { get => base.label; set => base.label = value; }

        [SRDisplayName(nameof(Resources.Table_Hide))]
        [OrderWeight(20)]
        public bool hide { get; set; }

        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [RoleSelectorProperty]
        [OrderWeight(30)]
        [SRDisplayName(nameof(Resources.Permission))]
        public List<string> allowRoles
        {
            get; set;
        } = new List<string>() { "FGC_Anonymous" };

        string INamedObject.Name
        {
            get
            {
                return dataColumnName;
            }
            set
            {
                dataColumnName = value;
            }
        }
    }

    [Designer("ElementUI.ColumnSettingDesigner, ElementUI")]
    public class ColumnSettingBase : ObjectPropertyBase
    {
        public ColumnSettingBase()
        {
            key = Guid.NewGuid().ToString();
        }

        [OrderWeight(0)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnName))]
        [TextProperty(CanSelectResource = true)]
        [Required]
        public virtual string label { get; set; }

        [OrderWeight(2)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnFormatString))]
        [SRComboProperty(ValueList = nameof(Resources.TableCellType_ColumnFormatStringValueList), IsSelectOnly = false)]
        [Browsable(false)]
        public string formatStr { get; set; }

        [OrderWeight(5)]
        [DefaultValue(null)]
        [IntProperty(Min = 1, AllowNull = true)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnWidth))]
        public int? width { get; set; }

        [OrderWeight(6)]
        [DefaultValue(null)]
        [IntProperty(Min = 1, AllowNull = true)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnMinWidth))]
        public int? minWidth { get; set; }

        [OrderWeight(7)]
        [SRDisplayName(nameof(Resources.TableCellType_Fixed))]
        [DefaultValue("false")]
        [SRComboProperty(ValueList = "false|left|right", DisplayList = nameof(Resources.TableCellType_Fixed_Display))]
        public string colfixed { get; set; } = "false";

        ForguncyStyleInfo _colStyle;
        [CellFormatSetting(
            FormatTabType = PluginFormatDialogTabType.Fill | PluginFormatDialogTabType.Alignment | PluginFormatDialogTabType.Number | PluginFormatDialogTabType.Font,
            AlignmentFormatOptions = PluginAlignmentFormatOptions.HorizontalAlignment)]
        [OrderWeight(3)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnStyle))]
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        public ForguncyStyleInfo colStyle
        {
            get
            {
                if (_colStyle == null)
                {
                    _colStyle = new ForguncyStyleInfo();
                    _colStyle.HorizontalAlignment = ForguncyCellHorizontalAlignment.Left;
                }
                if (align != null)
                {
                    switch (align)
                    {
                        case "left":
                            _colStyle.HorizontalAlignment = ForguncyCellHorizontalAlignment.Left;
                            break;
                        case "right":
                            _colStyle.HorizontalAlignment = ForguncyCellHorizontalAlignment.Right;
                            break;
                        default:
                            _colStyle.HorizontalAlignment = ForguncyCellHorizontalAlignment.Center;
                            break;
                    }
                    align = null;
                }
                if (formatStr != null)
                {
                    _colStyle.FormatString = formatStr;
                    formatStr = null;
                }
                return _colStyle;
            }
            set
            {
                _colStyle = value;
            }
        }

        ForguncyStyleInfo _colHeaderStyle;
        [ColumnHeaderCellFormatSetting(
            FormatTabType = PluginFormatDialogTabType.Fill | PluginFormatDialogTabType.Alignment | PluginFormatDialogTabType.Font,
            AlignmentFormatOptions = PluginAlignmentFormatOptions.HorizontalAlignment)]
        [OrderWeight(4)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnHeaderStyle))]
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        public ForguncyStyleInfo colHeaderStyle
        {
            get
            {
                if (_colHeaderStyle == null)
                {
                    _colHeaderStyle = CreateDefaultColumnHeaderStyle();
                }
                if (headerAlign != null)
                {
                    switch (headerAlign)
                    {
                        case "left":
                            _colHeaderStyle.HorizontalAlignment = ForguncyCellHorizontalAlignment.Left;
                            break;
                        case "right":
                            _colHeaderStyle.HorizontalAlignment = ForguncyCellHorizontalAlignment.Right;
                            break;
                        default:
                            _colHeaderStyle.HorizontalAlignment = ForguncyCellHorizontalAlignment.Center;
                            break;
                    }
                    headerAlign = null;
                }
                return _colHeaderStyle;
            }
            set
            {
                _colHeaderStyle = value;
            }
        }

        internal static ForguncyStyleInfo CreateDefaultColumnHeaderStyle()
        {
            var style = new ForguncyStyleInfo();
            style.HorizontalAlignment = ForguncyCellHorizontalAlignment.Center;
            return style;
        }

        [OrderWeight(5)]
        [SRComboProperty(ValueList = "left|center|right", DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnAlign))]
        [DefaultValue(null)]
        [Browsable(false)]
        public string align { get; set; }

        [OrderWeight(6)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnHeaderAlign))]
        [SRComboProperty(ValueList = "left|center|right", DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
        [DefaultValue(null)]
        [Browsable(false)]
        public string headerAlign { get; set; }

        [OrderWeight(8)]
        [SRDisplayName(nameof(Resources.Table_Column_CellType))]
        [SRComboProperty(ValueList = "default|checkBox|image|progress|rate|tag", DisplayList = nameof(Resources.Table_Column_CellType_DisplayList))]
        public string cellType { get; set; } = "default";

        [OrderWeight(9)]
        [SRDisplayName(nameof(Resources.Table_Column_CellTypeSettings))]
        [ObjectProperty(ObjType = typeof(CellTypeSettings))]
        public CellTypeSettings cellTypeSettings { get; set; }

        [OrderWeight(11)]
        [SRDisplayName(nameof(Resources.TableCellType_Filter))]
        [SRDescription(nameof(Resources.TableCellType_FilterDescription))]
        [DefaultValue(false)]
        public bool filter { get; set; } = false;

        [OrderWeight(12)]
        [SRDisplayName(nameof(Resources.TableCellType_MultipleFilter))]
        [DefaultValue(false)]
        public bool multipleFilter { get; set; } = false;

        [OrderWeight(13)]
        [SRDisplayName(nameof(Resources.TableCellType_ColumnResizable))]
        [DefaultValue(true)]
        public bool resizable { get; set; } = true;

        [OrderWeight(14)]
        [SRDisplayName(nameof(Resources.TableCellType_ShowColumnOverflowTooltip))]
        [DefaultValue(false)]
        public bool showOverflowTooltip { get; set; } = false;

        [OrderWeight(15)]
        [SRDisplayName(nameof(Resources.TableCellType_autoMerge))]
        [DefaultValue(false)]
        public bool autoMerge { get; set; } = false;

        [OrderWeight(16)]
        [TextProperty]
        [SRDisplayName(nameof(Resources.TableCellType_autoMergeBasedColumnName))]
        [SRDescription(nameof(Resources.TableCellType_autoMergeBasedColumnName_description))]
        public string autoMergeBasedColumnName { get; set; }

        [Browsable(false)]
        [DiffJsonIgnore]
        public string key { get; set; }

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(cellTypeSettings))
            {
                return cellType != "default";
            }
            if (propertyName == nameof(multipleFilter))
            {
                return filter;
            }
            if (propertyName == nameof(autoMergeBasedColumnName))
            {
                return autoMerge;
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }
    }

    public class ColumnHeaderCellFormatSettingAttribute : CellFormatSettingAttribute
    {
        public ColumnHeaderCellFormatSettingAttribute()
        {
            IsValueEmptyFunc = o =>
            {
                if (o is ForguncyStyleInfo styleInfo)
                {
                    styleInfo.FormatString = null;
                    var setting = new JsonSerializerSettings() { DefaultValueHandling = DefaultValueHandling.Ignore };
                    return JsonConvert.SerializeObject(styleInfo, setting) == JsonConvert.SerializeObject(ColumnSettingBase.CreateDefaultColumnHeaderStyle(), setting);

                }
                return false;
            };
        }
    }

    public enum TableMode
    {
        [SRDescription(nameof(Resources.TableCellType_HorizontalMode))]
        horizontal,
        [SRDescription(nameof(Resources.TableCellType_VerticalMode))]
        vertical
    }

    [Designer("ElementUI.ActionButtonDesigner, ElementUI")]
    public class ActionButton : ObjectPropertyBase, INamedObject
    {
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonType))]
        [SRComboProperty(ValueList = "button|link|icon", DisplayList = nameof(Resources.TableCellType_ActionButtonTypeDisplayList))]
        public string type { get; set; } = "button";

        [Required]
        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonText))]
        [TextProperty(CanSelectResource = true)]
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

        [SRDisplayName(nameof(Resources.TableCellType_ActionButtonCommand))]
        [SRCustomCommandObject(InitParamProperties = "dataRow", InitParamValues = nameof(Resources.TableCellType_RowData))]
        public object Commands { get; set; }

        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [RoleSelectorProperty]
        [SRDisplayName(nameof(Resources.Permission))]
        public List<string> allowRoles
        {
            get; set;
        } = new List<string>() { "FGC_Anonymous" };

		[JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
		[PermissionGroupSelectorProperty]
		[SRDisplayName(nameof(Resources.Permission))]
		public List<string> allowPermissionGroups
		{
			get; set;
		} = new List<string>() { "-2" };

		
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

    public class CellTypeSettings : ObjectPropertyBase
    {

    }

    public class CheckBoxSettings : CellTypeSettings
    {
        [SRDisplayName(nameof(Resources.Table_CheckBoxSetting_Label))]
        [TextProperty(CanSelectResource = true)]
        public string Label { get; set; }
        [SRDisplayName(nameof(Resources.Table_CheckBoxSetting_showIndeterminate))]
        public bool showIndeterminate { get; set; }
    }
    public class ImageSettings : CellTypeSettings
    {
        [SRComboProperty(ValueList = "fill|contain|cover|none|scale-down", DisplayList = nameof(Resources.Table_ImageSettings_fit_DisplayList))]
        [DefaultValue("contain")]
        [SRDisplayName(nameof(Resources.Table_ImageSettings_fit))]
        public string fit { get; set; } = "contain";

        [SRDoubleProperty(AllowNull = true, Watermark = nameof(Resources.ImageSettings_auto), Min = 1)]
        [SRDisplayName(nameof(Resources.Table_ImageSettings_height))]
        public double? height { get; set; } = null;

        [DefaultValue(true)]
        [SRDisplayName(nameof(Resources.Table_ImageSettings_showPreviewWhenClick))]
        public bool showPreviewWhenClick { get; set; } = true;
    }
    public class ProgressSettings : CellTypeSettings
    {
        [SRDisplayName(nameof(Resources.ProgressCellType_strokeWidth))]
        [DefaultValue(6d)]
        [DoubleProperty(Min = 6)]
        public double strokeWidth { get; set; } = 6;

        [SRDisplayName(nameof(Resources.ProgressCellType_status))]
        [DiffDefaultValueInclude]
        public ProgressStatus status { get; set; } = ProgressStatus.none;

        [SRDisplayName(nameof(Resources.ProgressCellType_color))]
        [ColorProperty]
        public string color { get; set; } = "Accent 1";

        [SRDisplayName(nameof(Resources.ProgressCellType_showText))]
        [DefaultValue(false)]
        public bool showText { get; set; }

        [SRDisplayName(nameof(Resources.ProgressCellType_textInside))]
        public bool textInside { get; set; }

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(textInside))
            {
                return showText;
            }
            if (propertyName == nameof(color))
            {
                return status == ProgressStatus.none;
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }
    }
    public class RateSettings : CellTypeSettings
    {
        [SRDisplayName(nameof(Resources.RateCellType_max))]
        [DefaultValue(5)]
        public int max { get; set; } = 5;
    }
    public class TagSettings : CellTypeSettings
    {
        [SRDisplayName(nameof(Resources.Tag_ClickCommand))]
        [SRCustomCommandObject(InitParamProperties = "itemName", InitParamValues = nameof(Resources.TagCellType_ClickCommand_InitParamValues))]
        public object ClickCommand { get; set; }

        [SRDisplayName(nameof(Resources.Tag_ColorList))]
        [ListProperty(MinCount = 1)]
        [SRDescription(nameof(Resources.TagCellType_ColorList_Description))]
        public List<ColorItem> ColorList { get; set; } = new List<ColorItem>();

        [SRDisplayName(nameof(Resources.Tag_separator))]
        [ComboProperty(ValueList = ",|/|>", IsSelectOnly = false)]
        public string separator { get; set; } = ",";

        [SRDisplayName(nameof(Resources.Tag_size))]
        [SRComboProperty(ValueList = "large|default|small", DisplayList = nameof(Resources.TagCellType_size_DisplayList))]
        public string size { get; set; } = "default";

        [SRDisplayName(nameof(Resources.Tag_effect))]
        [SRComboProperty(ValueList = "dark|light|plain", DisplayList = nameof(Resources.TagCellType_effect_DisplayList))]
        public string effect { get; set; } = "light";

        [SRDisplayName(nameof(Resources.Tag_itemSpace))]
        [IntProperty(Min = 0)]
        [DefaultValue(10)]
        public int itemSpace { get; set; } = 10;

        [SRCategoryHeader(nameof(Resources.Category_Options))]
        [SRDisplayName(nameof(Resources.Tag_distinct))]
        [SRDescription(nameof(Resources.TagCellType_distinct_Description))]
        [DefaultValue(true)]
        public bool distinct { get; set; } = true;

        [SRDisplayName(nameof(Resources.Tag_hit))]
        public bool hit { get; set; }
    }
}
