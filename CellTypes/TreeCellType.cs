using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using ElementUI.Properties;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Plugin;
using GrapeCity.Forguncy.Plugin.Attributes;
using Newtonsoft.Json;
using static System.Double;

namespace ElementUI;

public class TreeCellTypeDesigner : CellTypeDesigner<TreeCellType>, ISupportPropertyInitialize, IStyleTemplate, ISupportAutoSize
{
    private readonly Brush _styleColor = new SolidColorBrush(Color.FromRgb(96, 98, 102));

    public void InitDefaultPropertyValues(IBuilderContext context)
    {
        var initDataList = JsonConvert.DeserializeObject<List<TreeCellTypeNode>>(Resources.TreeCellType_DefaultDataSource);
        CellType.ConfigTreeNodeOptions = initDataList?.OfType<ITreeNode>()?.ToList() ?? new List<ITreeNode>(0);
        CellType.EmptyText = Resources.TableCellType_NoData;
    }

    public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
    {
        return drawingHelper.GetHeadlessBrowserPreviewControl(new GetHeadlessBrowserPreviewControlOptions()
        {
            EffectPreviewPropertyNames = new string[]
            {
                nameof(TreeCellType.BindingDataSource),
                nameof(TreeCellType.ConfigTreeNodeOptions),
                nameof(TreeCellType.EmptyText),
                nameof(TreeCellType.IsExpandAllNodes),
                nameof(TreeCellType.IsHighlightCurrent),
                nameof(TreeCellType.IsMultiSelection),
                nameof(TreeCellType.IsOnlyExpandOneLevel),
                nameof(TreeCellType.IsTreeNodeGeneratedFromDb)
            },
            GenerateCustomArgsAsync = async () =>
            {
                if (CellType.IsTreeNodeGeneratedFromDb && CellType.BindingDataSource is IBindingDataSource dataSource)
                {
                    var data = await drawingHelper.GetDataByBindingDataSourceAsync(dataSource);
                    return new object[] { data };
                }
                return new object[1] { null };
            }
        });
    }

    public override Size DragDropDefaultSize { get; set; } = new Size(224, 384);

    public List<ImageValue> GetImageValues()
    {
        var result = new List<ImageValue>();

        var nodes = CellType.ConfigTreeNodeOptions?.OfType<TreeCellTypeNode>();

        if (nodes.Any() != true)
        {
            return result;
        }

        foreach (var item in nodes)
        {
            result.Add(item.Icon);
        }

        return result;
    }

    public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
    {
        width ??= 120;
        height ??= 80;
        return (width, height);
    }
}

public class ElTreeViewItem : TreeViewItem
{
    public FrameworkElement ArrowIcon { get; set; }

    public override void OnApplyTemplate()
    {
        if (ArrowIcon != null)
        {
            var grid = FindVisualChildRecursively<Grid>(this);
            if (grid != null)
            {
                var tmpIcon = FindVisualChildRecursively<ToggleButton>(grid);
                if (tmpIcon != null)
                {
                    grid.Children.Remove(tmpIcon);
                    grid.Children.Insert(0, ArrowIcon);
                }
            }
        }
        base.OnApplyTemplate();
    }

    private T FindVisualChildRecursively<T>(DependencyObject obj) where T : Visual
    {
        switch (obj)
        {
            case null:
                return null;
            case T visual:
                return visual;
        }

        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(obj); i++)
        {
            var child = FindVisualChildRecursively<T>(VisualTreeHelper.GetChild(obj, i));

            if (child != null)
            {
                return child;
            }
        }

        return null;
    }
}

public class TreeCellTypeNode : TreeNodeBase<TreeCellTypeNode>
{
    #region 必须要重载，不然属性位置会改变
    public override string value { get => base.value; set => base.value = value; }
    public override string label { get => base.label; set => base.label = value; }
    #endregion

    [JsonProperty(PropertyName = "icon")]
    [IconProperty(SupportUseCellColor = true)]
    [SRDisplayName(nameof(Resources.TreeCellType_Icon))]
    public ImageValue Icon { get; set; }
}

[Icon("pack://application:,,,/ElementUI;component/Resources/images/Tree.png")]
[OrderWeight((int)Utils.OrderWeight.Tree)]
[Designer("ElementUI.TreeCellTypeDesigner, ElementUI")]
[SupportRefreshPreview]
public class TreeCellType : ElementCellTypeBase
{
    /// <summary>
    /// 值变更命令的最终字段
    /// 由于显示的文本不同必须要对外暴露两个属性
    /// 但是内容一模一样，因此提供此字段
    /// </summary>
    private object _selectCommand;

    /// <summary>
    /// 编辑选择命令
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_SelectCommand))]
    [SRCustomCommandObject(
        InitParamProperties = "value|label|parentValue",
        InitParamValues = nameof(Resources.TreeCellType_SelectCommand_InitParamValues),
        BindingDataSourceWithCustomColumnsPropertyName = nameof(BindingDataSource))]
    [JsonProperty(PropertyName = "selectCommand")]
    public object SelectCommand
    {
        get => IsMultiSelection ? null : _selectCommand;
        set => _selectCommand = value;
    }

    /// <summary>
    /// 编辑多选选择命令
    /// 由于单选模式和多选模式的值变更命令的返回值类型和描述完全不同
    /// 因此不得不做两个属性
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_SelectCommand))]
    [SRCustomCommandObject(
        InitParamProperties = "resultArray",
        InitParamValues = nameof(Resources.TreeCellType_MultiSelectCommand_InitParamValues))]
    [SRDescription(nameof(Resources.TreeCellType_MultiSelectCommand_InitParamValues_Description))]
    [JsonProperty(PropertyName = "multiSelectCommand")]
    public object MultiSelectCommand
    {
        get => IsMultiSelection ? _selectCommand : null;
        set => _selectCommand = value;
    }

    /// <summary>
    /// 编辑点击命令
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_ClicktCommand))]
    [SRCustomCommandObject(
        InitParamProperties = "value|label|parentValue",
        InitParamValues = nameof(Resources.TreeCellType_SelectCommand_InitParamValues),
        BindingDataSourceWithCustomColumnsPropertyName = nameof(BindingDataSource))]
    [JsonProperty(PropertyName = "clickCommand")]
    public object ClickCommand { get; set; }

    /// <summary>
    /// 编辑拖拽命令
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_DragCommand))]
    [SRCustomCommandObject(
        InitParamProperties = "draggingNodeValue|dropNodeValue|dragType",
        InitParamValues = nameof(Resources.TreeCellType_DragCommand_InitParamValues),
        ParameterDescriptions = nameof(Resources.TreeCellType_DragCommand_ParameterDescriptions))]
    [JsonProperty(PropertyName = "dragCommand")]
    public object DragCommand { get; set; }

    /// <summary>
    /// 是否从数据库生成树节点
    /// </summary>
    [BoolProperty]
    [MergableProperty(false)]
    [SRDisplayName(nameof(Resources.TreeCellType_IsTreeNodeGeneratedFromDb))]
    [JsonProperty(PropertyName = "isTreeNodeFromDb")]
    public bool IsTreeNodeGeneratedFromDb { get; set; }

    /// <summary>
    /// 配置树节点选项
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_ConfigTreeNodeOptions))]
    [SRTreeProperty(
        IndentLevel = 1,
        NodeType = typeof(TreeCellTypeNode),
        DefaultNodeName = nameof(Resources.NavMenuCellType_options_DefaultNodeName))]
    [JsonProperty(PropertyName = "configTreeNodeOptions")]
    public List<ITreeNode> ConfigTreeNodeOptions { get; set; }

    /// <summary>
    /// 绑定数据源
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_BindingDataSource))]
    [SRBindingDataSourceProperty(
        Columns = nameof(Resources.TreeCellType_BindingDataSource_Columns),
        IndentLevel = 1,
        IsIdPidStructure = true,
        TreeIdColumnName = "value",
        TreePidColumnName = "parentValue",
        AllowAddCustomColumns = true)]
    [JsonProperty(PropertyName = "bindingDataSource")]
    public object BindingDataSource { get; set; }

    /// <summary>
    /// 内容为空的时候展示的文本
    /// empty-text: string
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_EmptyText))]
    [JsonProperty(PropertyName = "emptyText")]
    [FormulaProperty]
    public object EmptyText { get; set; }

    /// <summary>
    /// 节点支持多选
    /// show-checkbox: boolean - default: false
    /// </summary>
    [SRCategoryHeader(nameof(Resources.Other))]
    [SRDisplayName(nameof(Resources.TreeCellType_IsMultiSelection))]
    [JsonProperty(PropertyName = "isMultiSelection")]
    public bool IsMultiSelection { get; set; }

    /// <summary>
    /// 是否在只点击 checkbox 的时候才会选中节点 - 只在 IsMultiSelection 为 true 的啥情况下才会显示
    /// check-on-click-node: boolean - default: false
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsNodeCheckedOnlyByCheckbox))]
    [JsonProperty(PropertyName = "isCheckedByCheckbox")]
    public bool IsNodeCheckedOnlyByCheckbox { get; set; }

    [SRDisplayName(nameof(Resources.CascaderCellType_checkStrictly))]
    [SRDescription(nameof(Resources.CascaderCellType_checkStrictly_Description))]
    [DefaultValue(false)]
    [JsonProperty(PropertyName = "isCheckStrictly")]
    public bool IsCheckStrictly { get; set; } = false;

    /// <summary>
    /// 是否默认展开所有节点
    /// default-expand-all: boolean - default: false
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsExpandAllNodes))]
    [JsonProperty(PropertyName = "isDefaultExpandAll")]
    public bool IsExpandAllNodes { get; set; }

    /// <summary>
    /// 是否点击节点可以展开/收起节点
    /// expand-on-click-node: boolean - default: true
    /// </summary>
    [DefaultValue(true)]
    [SRDisplayName(nameof(Resources.TreeCellType_IsClickCanExpandNode))]
    [JsonProperty(PropertyName = "isClickCanExpandNode")]
    public bool IsClickCanExpandNode { get; set; } = true;

    /// <summary>
    /// 是否同级节点只能展开一个（即：手风琴模式）
    /// accordion: boolean - default: false
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsOnlyExpandOneLevel))]
    [JsonProperty(PropertyName = "isOnlyExpandOneLevel")]
    public bool IsOnlyExpandOneLevel { get; set; }

    /// <summary>
    /// 是否高亮当前选中节点
    /// highlight-current: boolean - default: false
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsHighlightCurrent))]
    [JsonProperty(PropertyName = "isHighlightCurrent")]
    public bool IsHighlightCurrent { get; set; }

    /// <summary>
    /// 是否开启节点拖拽功能
    /// draggable: boolean - default: false
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsDraggable))]
    [JsonProperty(PropertyName = "isDraggable")]
    public bool IsDraggable { get; set; }

    public override bool GetDesignerPropertyVisible(string propertyName)
    {
        if (propertyName == nameof(ConfigTreeNodeOptions))
        {
            return !IsTreeNodeGeneratedFromDb;
        }

        if (propertyName == nameof(BindingDataSource))
        {
            return IsTreeNodeGeneratedFromDb;
        }

        if (propertyName == nameof(IsNodeCheckedOnlyByCheckbox))
        {
            return IsMultiSelection;
        }

        if (propertyName == nameof(IsCheckStrictly))
        {
            return IsMultiSelection;
        }

        if (propertyName == nameof(DragCommand))
        {
            return IsDraggable;
        }

        if (propertyName == nameof(SelectCommand))
        {
            return !IsMultiSelection;
        }

        if (propertyName == nameof(MultiSelectCommand))
        {
            return IsMultiSelection;
        }

        return base.GetDesignerPropertyVisible(propertyName);
    }

    public override bool GetRunTimeMethodVisible(string name)
    {
        if (name is nameof(GetSelectedNodes)
            or nameof(SetSelectedNodes)
            or nameof(GetHalfSelectedNodes)
            or nameof(SetNodeSelectedStatus)
            or nameof(DisableAllCheckbox))
        {
            return IsMultiSelection;
        }
        return base.GetRunTimeMethodVisible(name);
    }

    public override string ToString()
    {
        return Resources.Tree;
    }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.CascaderCellType_SetDataSourceByObjTree))]
    [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByObjTree_Description))]
    public void SetDataSourceByObjTree(
        [Required]
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
        string dataSource,
        [Required]
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_valueProperty_Description))]
        string valueProperty = "value",
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_labelProperty_Description))]
        string labelProperty = "label",
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.IconProperty))]
        string iconProperty = "icon",
        [Required]
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_childrenProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_childrenProperty_Description))]
        string childrenProperty = "children")
    { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable))]
    [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_Description))]
    public void SetDataSourceByIdPidTable(
        [Required]
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
        string dataSource,
        [Required]
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
        string valueProperty = "value",
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_labelProperty_Description))]
        string labelProperty = "label",
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.IconProperty))]
        string iconProperty = "icon",
        [Required]
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_parentValue))]
        string parentValue = "parentValue")
    { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_GetSelectedNodes))]
    [SRDescription(nameof(Resources.TreeCellType_GetSelectedNodes_Description))]
    public NodeGettingResult GetSelectedNodes(
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_GetSelectedNodes_IsLeafNodeOnly))]
        bool isLeafOnly = false,
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_GetSelectedNodes_IsContainsHalf))]
        bool isContainsHalf = false) => null;

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_SetSelectedNodes))]
    public void SetSelectedNodes(
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetSelectedNodes_IsLeafNodeOnly))]
        bool isLeafOnly = false,
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetSelectedNodes_SelectedIndexes))]
        [SRDescription(nameof(Resources.TreeCellType_SelectedIndexes_Descrption))]
        string selectedIndexes = null)
    { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_GetCurrentNodes))]
    public NodeGettingResult GetCurrentNode() => null;

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_SetCurrentNodes))]
    public void SetCurrentNode(
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetSelectedNodes_SelectedIndexes))]
        [SRDescription(nameof(Resources.TreeCellType_SelectedIndexes_Descrption))]
        string currentNodeValue)
    { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_GetHalfSelectedNodes))]
    public NodeGettingResult GetHalfSelectedNodes() => null;

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_SetNodeSelections))]
    public void SetNodeSelectedStatus(
        [FormulaProperty(CanSelectResource = false)]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetNodeSelections_NodeValue))]
        string nodeValue,
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetNodeSelections_IsNodeSelected))]
        bool isSelected = false,
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetNodeSelections_IsSubNodeSelected))]
        bool isRecurseSubNodes = false)
    { }

    [SRDisplayName(nameof(Resources.MethodName_ReloadBindingItems))]
    [SRDescription(nameof(Resources.MethodName_ReloadBindingItems_Description))]
    [RunTimeMethod]
    public void ReloadBinding() { }

    [SRDisplayName(nameof(Resources.TreeCellType_DisableAllCheckbox))]
    [SRDescription(nameof(Resources.TreeCellType_DisableAllCheckbox_Description))]
    [RunTimeMethod]
    public void DisableAllCheckbox(
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_DisableAllCheckbox_IsDisable))]
        bool isDisable = false)
    { }
}

public class NodeGettingResult
{
    [SRDisplayName(nameof(Resources.TreeCellType_SelectedNodeResult))]
    [SRDescription(nameof(Resources.TreeCellType_SelectedResult_Descrption))]
    public object Result { get; set; }
}