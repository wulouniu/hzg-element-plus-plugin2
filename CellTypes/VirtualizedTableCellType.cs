using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Windows;
using ElementUI.Properties;
using ElementUI.WpfControls;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Commands;
using GrapeCity.Forguncy.Plugin;
using GrapeCity.Forguncy.Plugin.Attributes;
using Newtonsoft.Json;

namespace ElementUI;

[Icon("pack://application:,,,/ElementUI;component/Resources/Images/VirtualizedTable.png")]
[OrderWeight((int)Utils.OrderWeight.VirtualizedTable)]
[Designer("ElementUI.VirtualizedTableCellTypeDesigner, ElementUI")]
[SupportRefreshPreview]
public class VirtualizedTableCellType : ElementCellTypeBase, ISupportUIPermission, ISupportUpgrade
{
    private string _dataType = "table";

    private bool _autoGenerateColumnsByDataSource = true;

    private IBindingDataSource _bindingTableOptions;

    private IBindingDataSource _bindingTreeTableOptions;

    /// <summary>
    /// 根据数据源生成相关列信息
    /// </summary>
    private void GenerateColumnsByDataSources()
    {
        if (AutoGenerateColumnsByDataSource)
        {
            return;
        }

        var dataSource = IsTreeTable ? BindingTreeTableOptions : BindingTableOptions;

        if (dataSource == null)
        {
            Columns = new List<INamedObject>();
        }
        else
        {
            Columns = dataSource
                .Columns
                .Where(i => i.ColumnName != "value" && i.ColumnName != "parentValue")
                .Select(i =>
                    new VirtualizedTableColumnSetting()
                    {
                        DataColumnName = i.ColumnName,
                        Label = i.ColumnName,
                    })
                .OfType<INamedObject>()
                .ToList();
        }
    }

    [SaveJsonIgnore] public bool IsTreeTable => DataType == "treeTable";

    internal static string GetDefaultFormat(ForguncyTableColumnType columnType)
    {
        return columnType switch
        {
            ForguncyTableColumnType.Time => "HH:mm",
            ForguncyTableColumnType.DateTime => Resources.TableCellType_DateTimeFormat,
            _ => null
        };
    }

    [SRDisplayName(nameof(Resources.TableCellType_TableName))]
    [DefaultValue(null)]
    public string TableName { get; set; }

    [SRDisplayName(nameof(Resources.TableCellType_RowClickCommand))]
    [CustomCommandObject]
    public object RowClickCommand { get; set; }

    [SRDisplayName(nameof(Resources.TableCellType_RowDoubleClickCommand))]
    [CustomCommandObject]
    public object RowDoubleClickCommand { get; set; }

    [SRDisplayName(nameof(Resources.TableCellType_SelectionChangedCommand))]
    [SRCustomCommandObject(InitParamProperties = "selection",
        InitParamValues = nameof(Resources.TableCellType_Selection),
        ParameterDescriptions = nameof(Resources.TableCellType_SelectionParamDescription))]
    public object SelectionChangedCommand { get; set; }

    [SRDisplayName(nameof(Resources.VirtualizedTableDataTypeTitle))]
    [SRRadioGroupProperty(ValueList = "table|treeTable", DisplayList = nameof(Resources.VirtualizedTableDataType))]
    public string DataType
    {
        get => _dataType;
        set
        {
            _dataType = value;

            if (!AutoGenerateColumnsByDataSource)
            {
                GenerateColumnsByDataSources();
            }
        }
    }

    [BindingDataSourceProperty(IndentLevel = 1)]
    [SRDisplayName(nameof(Resources.TableCellType_DataSource))]
    public IBindingDataSource BindingTableOptions
    {
        get => _bindingTableOptions;
        set
        {
            _bindingTableOptions = value;

            if (Columns == null || !Columns.Any())
            {
                GenerateColumnsByDataSources();
            }
        }
    }

    [SRBindingDataSourceProperty(
        Columns = nameof(Resources.VirtualizedTableCellType_bindingOptions_Columns),
        IndentLevel = 1,
        IsIdPidStructure = true,
        TreeIdColumnName = "value",
        TreePidColumnName = "parentValue",
        AllowAddCustomColumns = true)]
    [SRDisplayName(nameof(Resources.TableCellType_DataSource))]
    public IBindingDataSource BindingTreeTableOptions
    {
        get => _bindingTreeTableOptions;
        set
        {
            _bindingTreeTableOptions = value;

            if (Columns == null || !Columns.Any())
            {
                GenerateColumnsByDataSources();
            }
        }
    }

    [SRDisplayName(nameof(Resources.TableCellType_AutoGenerateColumnByDataSource))]
    [DefaultValue(true)]
    public bool AutoGenerateColumnsByDataSource
    {
        get => _autoGenerateColumnsByDataSource;
        set
        {
            if (_autoGenerateColumnsByDataSource != value)
            {
                _autoGenerateColumnsByDataSource = value;

                if (value)
                {
                    return;
                }

                GenerateColumnsByDataSources();
            }
        }
    }

    [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
    [SRDisplayName(nameof(Resources.TableCellType_GenerateColumnManually))]
    [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_TableColumn),
        ItemType = typeof(VirtualizedTableColumnSetting), IndentLevel = 1)]
    public List<INamedObject> Columns { get; set; } = new();

    [SRDisplayName(nameof(Resources.VirtualizedTable_TreeTableDefaultExpansion))]
    [SRComboProperty(ValueList = "expandAll|expandToSpecifiedLevel|collapseAll",
        DisplayList = nameof(Resources.VirtualizedTable_DefaultExpansion_DisplayName))]
    public string DefaultExpansion { get; set; } = "collapseAll";

    [SRDisplayName(nameof(Resources.VirtualizedTable_TreeTableExpandToSpecifiedLevel))]
    [IntProperty(Min = 1, Max = int.MaxValue)]
    [DefaultValue(1)]
    public int ExpandToSpecifiedLevel { get; set; } = 1;

    [SRDisplayName(nameof(Resources.TableCellType_ShowLineNumberColumn))]
    [DefaultValue(false)]
    [BoolProperty]
    public bool ShowLineNumberColumn { get; set; } = false;

    [SRDisplayName(nameof(Resources.TableCellType_LineNumberColumnSetting))]
    [ObjectProperty(IndentLevel = 2, ObjType = typeof(ExtraColumnSettings))]
    public ExtraColumnSettings LineNumberColumnSetting { get; set; } = new();

    [SRDisplayName(nameof(Resources.TableCellType_ShowSelectColumn))]
    [BoolProperty]
    [DefaultValue(false)]
    public bool ShowSelectionColumn { get; set; } = false;

    [SRDisplayName(nameof(Resources.TableCellType_SelectColumnSettings))]
    [ObjectProperty(IndentLevel = 2, ObjType = typeof(SelectColumnSettings))]
    public SelectColumnSettings SelectColumnSettings { get; set; } = new();

    [SRDisplayName(nameof(Resources.TableCellType_ShowOperationColumn))]
    [BoolProperty]
    [DefaultValue(false)]
    public bool ShowOperationColumn { get; set; } = false;

    [SRDisplayName(nameof(Resources.TableCellType_OperationColumnSettings))]
    [ObjectProperty(IndentLevel = 2, ObjType = typeof(OperationColumnSettings))]
    public OperationColumnSettings OperationColumnSettings { get; set; }

    public override bool GetDesignerPropertyVisible(string propertyName)
    {
        if (propertyName is nameof(BindingTableOptions))
        {
            return !IsTreeTable;
        }

        if (propertyName == nameof(BindingTreeTableOptions))
        {
            return IsTreeTable;
        }

        if (propertyName == nameof(Columns))
        {
            return !AutoGenerateColumnsByDataSource;
        }

        if (propertyName == nameof(LineNumberColumnSetting))
        {
            return ShowLineNumberColumn;
        }

        if (propertyName == nameof(SelectColumnSettings))
        {
            return ShowSelectionColumn && !IsTreeTable;
        }

        if (propertyName == nameof(OperationColumnSettings))
        {
            return ShowOperationColumn;
        }

        if (propertyName is nameof(ShowSelectionColumn))
        {
            return !IsTreeTable;
        }

        if (propertyName is nameof(SelectionChangedCommand))
        {
            return !IsTreeTable;
        }

        if (propertyName is nameof(DefaultExpansion))
        {
            return IsTreeTable;
        }

        if (propertyName is nameof(ExpandToSpecifiedLevel))
        {
            return DefaultExpansion == "expandToSpecifiedLevel" && IsTreeTable;
        }

        return base.GetDesignerPropertyVisible(propertyName);
    }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TableCellType_SetJsonDataSource))]
    [SRDescription(nameof(Resources.TableCellType_SetJsonDataSource_Description))]
    [RunTimeMethodDesigner(typeof(SetJsonDataSourceMethodDesigner))]
    public void SetJsonDataSource(
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))][Required] string dataSource,
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [SRItemDisplayName(nameof(Resources.TableCellType_GenerateColumnManually))]
        [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_TableColumn), ItemType = typeof(VirtualizedTableColumnSettingForJson), AllowRemoveAllItems = true)]
        List<INamedObject> columns)
    {
        //
    }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.VirtualizedTableSetDataSourceByObjTree))]
    [SRDescription(nameof(Resources.VirtualizedTableCellType_SetDataSourceByObjTree_Description))]
    [RunTimeMethodDesigner(typeof(SetJsonDataSourceMethodDesigner))]
    public void SetDataSourceByObjTree(
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))] [Required]
        string dataSource,
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_valueProperty_Description))]
        [Required]
        string valueProperty = "value",
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_childrenProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_childrenProperty_Description))]
        [Required]
        string childrenProperty = "children",
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [SRItemDisplayName(nameof(Resources.TableCellType_GenerateColumnManually))]
        [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_TableColumn), ItemType = typeof(VirtualizedTableColumnSettingForJson), AllowRemoveAllItems = true)]
        List<INamedObject> columns = null)
    {
    }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.VirtualizedTableSetDataSourceByIdPidTable))]
    [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_Description))]
    [RunTimeMethodDesigner(typeof(SetJsonDataSourceMethodDesigner))]
    public void SetDataSourceByIdPidTable(
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))] [Required]
        string dataSource,
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))] [Required]
        string valueProperty = "value",
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_parentValue))] [Required]
        string parentValue = "parentValue",
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [SRItemDisplayName(nameof(Resources.TableCellType_GenerateColumnManually))]
        [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_TableColumn), ItemType = typeof(VirtualizedTableColumnSettingForJson))]
        List<INamedObject> columns = null)
    {
    }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TableCellType_ConfigColumnProperties))]
    public void SetTableColumnSetting(
        [FormulaProperty(CanSelectResource = false)] [SRItemDisplayName(nameof(Resources.TableCellType_ColumnNameFromDataSource))]
        string dataColumnName,
        [SRItemDisplayName(nameof(Resources.TableCellType_ConfigColumnProperties))]
        [ObjectProperty(ObjType = typeof(VirtualizedTableColumnSettingBase))]
        VirtualizedTableColumnSettingBase columnSetting = null)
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
    [SRDisplayName(nameof(Resources.TableCellType_GetSelectedRow))]
    public GetSelectedRowResult GetSelectedRow()
    {
        return null;
    }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TableCellType_ResetTable))]
    public void ResetTable()
    {
        //
    }

    public override bool GetRunTimeMethodVisible(string name)
    {
        if (name is nameof(ClearSelection) or nameof(GetSelectedRow))
        {
            return ShowSelectionColumn && !IsTreeTable;
        }

        if (name is nameof(SetDataSourceByObjTree) or nameof(SetDataSourceByIdPidTable))
        {
            return IsTreeTable;
        }

        if (name is nameof(SetJsonDataSource))
        {
            return !IsTreeTable;
        }

        return base.GetRunTimeMethodVisible(name);
    }

    public override string ToString()
    {
        return Resources.TVirtualizedableCellType_DisplayName;
    }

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

        if (this.Columns != null)
        {
            foreach (var item in this.Columns.OfType<VirtualizedTableColumnSetting>())
            {
                if (dic.TryGetValue(item.Label, out var permission))
                {
                    item.allowRoles = permission.AllowRoles;
                    item.allowPermissionGroups = permission.AllowPermissionGroups;
                }
            }
        }
        if (this.OperationColumnSettings?.ActionButtons != null)
        {
            foreach (var item in this.OperationColumnSettings.ActionButtons.OfType<VirtualizedTableActionButton>())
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
        if (!this.AutoGenerateColumnsByDataSource && Columns?.Count > 0)
        {
            subUIPermissions = subUIPermissions.Union(Columns.OfType<VirtualizedTableColumnSetting>().Select(i => new SubUIPermission()
            {
                Name = i.Label,
                AllowRoles = i.allowRoles,
                AllowPermissionGroups = i.allowPermissionGroups
			})).ToList();
        }
        if (this.ShowOperationColumn && this.OperationColumnSettings?.ActionButtons?.Count > 0)
        {
            subUIPermissions = subUIPermissions.Union(this.OperationColumnSettings.ActionButtons.OfType<VirtualizedTableActionButton>().Select(i => new SubUIPermission()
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

    [DefaultValue(false)]
    [Browsable(false)]
    [DiffJsonIgnore]
    [PageMetadataJsonIgnore]
    public bool SupportAutoGenerateColumnsForTree { get; set; }

    public void Upgrade(ISupportUpgradeContext context)
    {
        if (SupportAutoGenerateColumnsForTree == false)
        {
            SupportAutoGenerateColumnsForTree = true;
            if (DataType == "treeTable")
            {
                _autoGenerateColumnsByDataSource = false;
            }
        }
    }
}

public class SetJsonDataSourceMethodDesigner : RunTimeMethodDesigner
{
    public override bool GetDesignerParameterVisible(IRuntimeMethodDesignerContext context, string parameterName)
    {
        if (parameterName == "columns")
        {
            if (context.Target is TableCellType tableCellType)
            {
                if (!tableCellType.autoGenerateColumnsByDataSource)
                {
                    return false;
                }
            }
            if (context.Target is VirtualizedTableCellType virtualizedTable)
            {
                if (!virtualizedTable.AutoGenerateColumnsByDataSource)
                {
                    return false;
                }
            }
        }
        return base.GetDesignerParameterVisible(context, parameterName);
    }
}

[Designer("ElementUI.VirtualizedTableColumnSettingDesigner, ElementUI")]
public class VirtualizedTableColumnSettingBase : ObjectPropertyBase
{
    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.Label)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnName))]
    [TextProperty(CanSelectResource = true)]
    [Required]
    public virtual string Label { get; set; }

    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.FormatStr)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnFormatString))]
    [SRComboProperty(ValueList = nameof(Resources.TableCellType_ColumnFormatStringValueList), IsSelectOnly = false)]
    public string FormatStr { get; set; }

    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.Width)]
    [DefaultValue(null)]
    [IntProperty(Min = 1, AllowNull = true)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnWidth))]
    public int? Width { get; set; }

    [SRDisplayName(nameof(Resources.TableCellType_Fixed))]
    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.Fixed)]
    [SRComboProperty(ValueList = "none|left|right", DisplayList = nameof(Resources.TableCellType_Fixed_Display))]
    public string Fixed { get; set; } = "none";

    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.Align)]
    [SRComboProperty(ValueList = "left|center|right",
        DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnAlign))]
    public string Align { get; set; } = "left";

    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.HeaderAlign)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnHeaderAlign))]
    [SRComboProperty(ValueList = "left|center|right",
        DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
    public string HeaderAlign { get; set; } = "left";

    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.CellType)]
    [SRDisplayName(nameof(Resources.Table_Column_CellType))]
    [SRComboProperty(ValueList = "default|checkBox|image|progress|rate|tag", DisplayList = nameof(Resources.Table_Column_CellType_DisplayList))]
    public string cellType { get; set; } = "default";

    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.CellTypeSettings)]
    [SRDisplayName(nameof(Resources.Table_Column_CellTypeSettings))]
    [ObjectProperty(ObjType = typeof(CellTypeSettings))]
    public CellTypeSettings cellTypeSettings { get; set; }

    public override bool GetDesignerPropertyVisible(string propertyName)
    {
        if (propertyName == nameof(cellTypeSettings))
        {
            return cellType != "default";
        }
        return base.GetDesignerPropertyVisible(propertyName);
    }
}

public class VirtualizedTableColumnSettingForJson : VirtualizedTableColumnSettingBase, INamedObject
{
    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.Label)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnNameFromDataSource))]
    [Required]
    public string DataColumnName { get; set; }

    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.DataColumnName)] // 和DataColumnName换顺序
    public override string Label { get => base.Label; set => base.Label = value; }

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
        get => DataColumnName;
        set => DataColumnName = value;
    }
}

public class VirtualizedTableColumnSetting : VirtualizedTableColumnSettingBase, INamedObject
{
    [OrderWeight((int)VirtualizedTableColumnSettingOrderWeight.DataColumnName)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnNameFromDataSource))]
    [Required]
    public string DataColumnName { get; set; }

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
	} = [ "-2" ];
	
	string INamedObject.Name
    {
        get => Label;
        set => Label = value;
    }
}

public class VirtualizedTableColumnSettingDesigner : ObjectDesigner
{
    public override EditorSetting GetEditorSetting(PropertyDescriptor property, IBuilderContextBase contextBase)
    {
        if (property.Name == nameof(VirtualizedTableColumnSetting.DataColumnName))
        {
            var source = new List<string>();

            if (contextBase is IBuilderContext context)
            {
                if (context.Cell.CellType is VirtualizedTableCellType table)
                {
                    var bindingDataSource =
                        table.IsTreeTable ? table.BindingTreeTableOptions : table.BindingTableOptions;

                    if (bindingDataSource?.Columns != null)
                    {
                        source.AddRange(bindingDataSource.Columns.Select(i => i.ColumnName));
                    }
                }
            }

            return new ComboEditorSetting(source) { IsReadOnly = false };
        }

        return base.GetEditorSetting(property, contextBase);
    }
    public override void OnPropertyEditorChanged(string propertyName, object propertyValue, Dictionary<string, IEditorSettingsDataContext> properties)
    {
        ColumnSettingDesigner.InitCellTypeSettings(propertyName, propertyValue, properties);
        base.OnPropertyEditorChanged(propertyName, propertyValue, properties);
    }

	public override bool GetDesignerPropertyVisible(string propertyName, IBuilderContextBase contextBase)
	{
		if (propertyName == nameof(VirtualizedTableColumnSetting.allowRoles))
		{
			return contextBase.PermissionMode == PermissionMode.Role;
		}
		if (propertyName == nameof(VirtualizedTableColumnSetting.allowPermissionGroups))
		{
			return contextBase.PermissionMode == PermissionMode.PermissionGroup;
		}
		return base.GetDesignerPropertyVisible(propertyName, contextBase);
	}
}

public class VirtualizedTableCellTypeDesigner : CellTypeDesigner<VirtualizedTableCellType>, ISupportPropertyInitialize, 
    ICellTypeChecker, IPostGenerate, ICellTypePasted, IStyleTemplate
{
    public void InitDefaultPropertyValues(IBuilderContext context)
    {
        CellType.SelectColumnSettings = new SelectColumnSettings()
        {
            Width = 62,
            Align = "left",
            Fixed = "none",
            HeaderAlign = "left",
        };

        CellType.LineNumberColumnSetting = new ExtraColumnSettings()
        {
            Width = 62,
            Align = "left",
            Fixed = "none",
            HeaderAlign = "left",
        };

        CellType.OperationColumnSettings = new OperationColumnSettings
        {
            Width = 200,
            Align = "left",
            Fixed = "none",
            HeaderAlign = "center",
            Label = Resources.TableCellType_Operations
        };

        CellType.OperationColumnSettings.ActionButtons.Add(new VirtualizedTableActionButton()
        {
            Name = Resources.TableCellType_Edit,
            Type = "button",
            Shape = "default",
            IconWidth = 18,
            IconHeight = 18
        });

        CellType.OperationColumnSettings.ActionButtons.Add(new VirtualizedTableActionButton()
        {
            Name = Resources.TableCellType_Delete,
            StyleType = "Accent 5 0",
            Type = "button",
            Shape = "default",
            IconWidth = 18,
            IconHeight = 18
        });

        CellType.TableName = GetUniqueDefaultTableName(context);

        CellType.SupportAutoGenerateColumnsForTree = true;
    }

    public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
    {
        return drawingHelper.GetHeadlessBrowserPreviewControl(new GetHeadlessBrowserPreviewControlOptions()
        {
            EffectPreviewPropertyNames = new string[]
            {
                  nameof(VirtualizedTableCellType.AutoGenerateColumnsByDataSource),
                  nameof(VirtualizedTableCellType.BindingTableOptions),
                  nameof(VirtualizedTableCellType.BindingTreeTableOptions),
                  nameof(VirtualizedTableCellType.Columns),
                  nameof(VirtualizedTableCellType.DataType),
                  nameof(VirtualizedTableCellType.DefaultExpansion),
                  nameof(VirtualizedTableCellType.ExpandToSpecifiedLevel),
                  nameof(VirtualizedTableCellType.LineNumberColumnSetting),
                  nameof(VirtualizedTableCellType.OperationColumnSettings),
                  nameof(VirtualizedTableCellType.SelectColumnSettings),
                  nameof(VirtualizedTableCellType.ShowLineNumberColumn),
                  nameof(VirtualizedTableCellType.ShowOperationColumn),
                  nameof(VirtualizedTableCellType.ShowSelectionColumn)
            },
            GenerateCustomArgsAsync = async () =>
            {
                List<Dictionary<object, object>> data = new List<Dictionary<object, object>>();
                IBindingDataSource dataSource = null;
                if (this.CellType.IsTreeTable)
                {
                    if (CellType.BindingTreeTableOptions != null)
                    {
                        dataSource = CellType.BindingTreeTableOptions;
                        data = await drawingHelper.GetDataByBindingDataSourceAsync(CellType.BindingTreeTableOptions);
                    }
                }
                else
                {
                    if (CellType.BindingTableOptions != null)
                    {
                        dataSource = CellType.BindingTableOptions;
                        data = await drawingHelper.GetDataByBindingDataSourceAsync(CellType.BindingTableOptions);
                    }
                }
                var columnSettings = new List<VirtualizedTableColumnSetting>();
                if (CellType.AutoGenerateColumnsByDataSource)
                {
                    var firstRow = data.FirstOrDefault();
                    if (firstRow != null)
                    {
                        var columnDic = TableCellTypeDesigner.GetPreviewColumnDic(dataSource);
                        foreach (var item in firstRow)
                        {
                            if (CellType.IsTreeTable && (item.Key.Equals("value") || item.Key.Equals("parentValue")))
                            {
                                continue;
                            }

                            columnSettings.Add(new VirtualizedTableColumnSetting()
                            {
                                Label = item.Key.ToString(),
                                DataColumnName = item.Key.ToString(),
                                FormatStr = TableCellTypeDesigner.GetPreviewColumnStyle(columnDic, item.Key, drawingHelper)?.FormatString
                            });
                        }
                    }
                }
                return new object[] { data, columnSettings };
            }
        });
    }

    public override EditorSetting GetEditorSetting(PropertyDescriptor property, IBuilderContext builderContext)
    {
        if (property.Name == nameof(CellType.RowClickCommand) ||
            property.Name == nameof(CellType.RowDoubleClickCommand))
        {
            var initParams = new Dictionary<string, string>();
            var pointer = Resources.TableCellType_RowData + ".";
            initParams.Add("dataRow", Resources.TableCellType_RowData);

            var paramDescriptions = new Dictionary<string, string>();
            paramDescriptions.Add("dataRow", GetDataRowParameterDescription(property.Name));

            var dataSource = CellType.IsTreeTable ? CellType.BindingTreeTableOptions : CellType.BindingTableOptions;

            if(dataSource != null)
            {
                var columnNames = dataSource?.Columns.Select(x => x.ColumnName);

                var index = 0;

                if (columnNames != null)
                {
                    foreach (var columnName in columnNames)
                    {
                        initParams.Add(columnName + index, pointer + columnName);
                        index++;
                    }
                }

                return new HyperlinkEditorSetting(builderContext.CreateCustomCommand(initParams, paramDescriptions));
            }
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
            default: return null;
        }
    }

    public void PostGenerate(IBuilderContextBase builderContext)
    {
        if (!CellType.AutoGenerateColumnsByDataSource)
        {
            return;
        }

        var columnSettings = new List<VirtualizedTableColumnSetting>();
        var bindingOptions = CellType.IsTreeTable ? CellType.BindingTreeTableOptions : CellType.BindingTableOptions;
        if (bindingOptions?.TableName != null)
        {
            var tables = new Dictionary<string, ITableInfo>();

            foreach (var item in builderContext.EnumAllTableInfos())
            {
                tables[item.TableName] = item;
            }

            var columns = bindingOptions.Columns;
            if (CellType.IsTreeTable)
            {
                columns = columns.Where(i => bindingOptions.CustomColumns?.Contains(i.ColumnName) == true).ToList();
            }

            foreach (var item in columns)
            {
                var columnSetting = new VirtualizedTableColumnSetting
                {
                    Label = item.ColumnName,
                    DataColumnName = item.ColumnName
                };
                if (item.BindingInfo != null &&
                    tables.TryGetValue(item.BindingInfo.GetLastTableName(), out var tableInfo))
                {
                    var column =
                        tableInfo.Columns.FirstOrDefault(i => i.ColumnName == item.BindingInfo.GetLastColumnName());
                    if (column == null)
                    {
                        if (item.BindingInfo.GetExtendColumnName() == null
                            && (item.BindingInfo.ColumnName == "FGC_CreateDate" || item.BindingInfo.ColumnName == "FGC_LastModifyDate"))
                        {
                            columnSetting.FormatStr = VirtualizedTableCellType.GetDefaultFormat(ForguncyTableColumnType.DateTime);
                        }
                    }
                    else
                    {
                        columnSetting.FormatStr = VirtualizedTableCellType.GetDefaultFormat(column.ColumnType);
                    }
                }

                columnSettings.Add(columnSetting);
            }

            CellType.Columns = new List<INamedObject>(columnSettings);
        }
    }

    private string GetUniqueDefaultTableName(IBuilderContext context)
    {
        var allElTableCellTypes =
            context.EnumAllCellTypes(context.PageName).Where(x => x is VirtualizedTableCellType && x != CellType);
        var allElTableNames = allElTableCellTypes
            .Where(x => !string.IsNullOrEmpty((x as VirtualizedTableCellType)?.TableName))
            .Select(x => (x as VirtualizedTableCellType)?.TableName);
        int order = 1;
        while (true)
        {
            var name = string.Format(Resources.VirtualizedTableCellType_DefaultTableName, order);
            var elTableNames = allElTableNames as string[] ?? allElTableNames.ToArray();
            if (elTableNames.Contains(name))
            {
                order++;
            }
            else
            {
                return name;
            }
        }
    }

    public IEnumerable<ForguncyErrorInfo> CheckCellTypeErrors(IBuilderContext context)
    {
        if (string.IsNullOrEmpty(CellType.TableName))
        {
            yield break;
        }

        var allElTableCellTypes =
            context.EnumAllCellTypes(context.PageName).Where(x => x is VirtualizedTableCellType && x != CellType);
        var allElTableNames = allElTableCellTypes
            .Where(x => !string.IsNullOrEmpty((x as VirtualizedTableCellType)?.TableName))
            .Select(x => (x as VirtualizedTableCellType)?.TableName);
        if (allElTableNames.Contains(CellType.TableName))
        {
            yield return new ForguncyErrorInfo()
            {
                Message = String.Format(Resources.TableCellType_TableNameDuplicateError, CellType.TableName),
                ErrorType = ForguncyErrorType.Error
            };
        }
    }

    public void Pasted(IBuilderContext context)
    {
        CellType.TableName = GetUniqueDefaultTableName(context);
    }

    public override Size DragDropDefaultSize { get; set; } = new Size(800, 416);


    public List<ImageValue> GetImageValues()
    {
        var result = new List<ImageValue>();

        var actionButtons = CellType.OperationColumnSettings.ActionButtons?.OfType<VirtualizedTableActionButton>();

        if (actionButtons?.Any() != true)
        {
            return result;
        }

        foreach (var item in actionButtons)
        {
            if (item.Icon is ImageValue imageValue)
            {
                result.Add(imageValue);
            }
        }

        return result;
    }

}

public class VirtualizedTableActionButtonDesigner : ObjectDesigner
{
    public override EditorSetting GetEditorSetting(PropertyDescriptor property, IBuilderContextBase contextBase)
    {
        if (property.Name == nameof(VirtualizedTableActionButton.Commands))
        {
            if (contextBase is IBuilderContext builderContext &&
                builderContext.Owner is VirtualizedTableCellType tableCellType)
            {
                var initParams = new Dictionary<string, string>();
                var pointer = Resources.TableCellType_RowData + ".";
                initParams.Add("dataRow", Resources.TableCellType_RowData);

                var dataSource = tableCellType.IsTreeTable ? tableCellType.BindingTreeTableOptions : tableCellType.BindingTableOptions;

                if (dataSource != null)
                {
                    var columnNames = dataSource?.Columns.Select(x => x.ColumnName);

                    var index = 0;

                    if (columnNames != null)
                    {
                        foreach (var columnName in columnNames)
                        {
                            initParams.Add(columnName + index, pointer + columnName);
                            index++;
                        }
                    }

                    return new HyperlinkEditorSetting(builderContext.CreateCustomCommand(initParams));
                }
            }
        }
        return base.GetEditorSetting(property, contextBase);
    }

	public override bool GetDesignerPropertyVisible(string propertyName, IBuilderContextBase contextBase)
	{
		if (propertyName == nameof(VirtualizedTableActionButton.allowRoles))
		{
			return contextBase.PermissionMode == PermissionMode.Role;
		}
		if (propertyName == nameof(VirtualizedTableActionButton.allowPermissionGroups))
		{
			return contextBase.PermissionMode == PermissionMode.PermissionGroup;
		}
		return base.GetDesignerPropertyVisible(propertyName, contextBase);
	}
}

[Designer("ElementUI.VirtualizedTableActionButtonDesigner, ElementUI")]
public class VirtualizedTableActionButton : ObjectPropertyBase, INamedObject
{
    [SRDisplayName(nameof(Resources.TableCellType_ActionButtonType))]
    [SRComboProperty(ValueList = "button|link|icon",
        DisplayList = nameof(Resources.TableCellType_ActionButtonTypeDisplayList))]
    public string Type { get; set; } = "button";

    [Required]
    [SRDisplayName(nameof(Resources.TableCellType_ActionButtonText))]
    [TextProperty(CanSelectResource = true)]
    public string Name { get; set; }

    private object _icon;

    [IconProperty]
    [SRDisplayName(nameof(Resources.TableCellType_ActionButtonIcon))]
    public object Icon
    {
        get => _icon;
        set
        {
            if (value is ImageValue or null)
            {
                _icon = value;
            }
        }
    }

    [IntProperty(Min = 1)]
    [DefaultValue(18)]
    [SRDisplayName(nameof(Resources.TableCellType_ActionButtonIconWidth))]
    public int IconWidth { get; set; } = 18;

    [IntProperty(Min = 1)]
    [DefaultValue(18)]
    [SRDisplayName(nameof(Resources.TableCellType_ActionButtonIconHeight))]
    public int IconHeight { get; set; } = 18;

    [ColorProperty(SupportNoFill = true)]
    [SRDisplayName(nameof(Resources.TableCellType_ActionButtonStyle))]
    public string StyleType { get; set; }

    [SRComboProperty(ValueList = "default|round|circle",
        DisplayList = nameof(Resources.TableCellType_ActionButtonShapeDisplayList))]
    [SRDisplayName(nameof(Resources.TableCellType_ActionButtonShape))]
    public string Shape { get; set; } = "default";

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
	[OrderWeight(30)]
	[SRDisplayName(nameof(Resources.Permission))]
	public List<string> allowPermissionGroups
	{
		get; set;
	} = ["-2"];


	public override bool GetDesignerPropertyVisible(string propertyName)
    {
        if (propertyName == nameof(Icon))
        {
            return Type != "link";
        }

        if (propertyName == nameof(StyleType))
        {
            return Type != "icon";
        }

        if (propertyName == nameof(Shape))
        {
            return Type == "button";
        }

        if (propertyName is nameof(IconWidth) or nameof(IconHeight))
        {
            return Type == "icon";
        }

        return base.GetDesignerPropertyVisible(propertyName);
    }
}

public class ExtraColumnSettings : ObjectPropertyBase
{
    [OrderWeight((int)OperationColumnSettingOrderWeight.Label)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnName))]
    [TextProperty(CanSelectResource = true)]
    public virtual string Label { get; set; }

    [OrderWeight((int)OperationColumnSettingOrderWeight.Width)]
    [DefaultValue(null)]
    [IntProperty(Min = 1, AllowNull = true)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnWidth))]
    public int? Width { get; set; }

    [OrderWeight((int)OperationColumnSettingOrderWeight.Align)]
    [SRComboProperty(ValueList = "left|center|right",
        DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnAlign))]
    public string Align { get; set; }

    [SRDisplayName(nameof(Resources.TableCellType_Fixed))]
    [OrderWeight((int)OperationColumnSettingOrderWeight.Fixed)]
    [SRComboProperty(ValueList = "none|left|right",
        DisplayList = nameof(Resources.TableCellType_Fixed_Display))]
    public string Fixed { get; set; }

    [OrderWeight((int)OperationColumnSettingOrderWeight.HeaderAlign)]
    [SRDisplayName(nameof(Resources.TableCellType_ColumnHeaderAlign))]
    [SRComboProperty(ValueList = "left|center|right",
        DisplayList = nameof(Resources.TableCellType_ColumnAlignDisplayList))]
    public string HeaderAlign { get; set; }
}

public class SelectColumnSettings : ExtraColumnSettings
{
    [Browsable(false)][JsonIgnore] public override string Label { get; set; }
}

public class OperationColumnSettings : ExtraColumnSettings
{
    [OrderWeight((int)OperationColumnSettingOrderWeight.ActionButtons)]
    [SRObjectListProperty(DefaultName = nameof(Resources.TableCellType_Button),
        ItemType = typeof(VirtualizedTableActionButton))]
    [SRDisplayName(nameof(Resources.TableCellType_ConfigActionButtons))]
    public List<INamedObject> ActionButtons { get; set; } = new();
}

public enum OperationColumnSettingOrderWeight
{
    Label,
    Width,
    Align,
    Fixed,
    HeaderAlign,
    ActionButtons,
}

public enum VirtualizedTableColumnSettingOrderWeight
{
    Label,
    DataColumnName,
    FormatStr,
    Width,
    Fixed,
    Align,
    HeaderAlign,
    Sortable,
    Filter,
    MultipleFilter,
    CellType,
    CellTypeSettings,
    Permission,
}