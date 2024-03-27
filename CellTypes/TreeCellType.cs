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

public class TreeCellTypeDesigner : CellTypeDesigner<TreeCellType>, ISupportPropertyInitialize
{
    private readonly Brush _styleColor = new SolidColorBrush(Color.FromRgb(96, 98, 102));

    public void InitDefaultPropertyValues(IBuilderContext context)
    {
        var initDataList = JsonConvert.DeserializeObject<List<TreeCellTypeNode>>(Resources.TreeCellType_DefaultDataSource);
        CellType.ConfigTreeNodeOptions = initDataList?.OfType<ITreeNode>()?.ToList() ?? new List<ITreeNode>(0);
    }

    public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
    {
        var items = CellType.ConfigTreeNodeOptions;
        var treeView = new TreeView()
        {
            IsHitTestVisible = false,
        };
        ScrollViewer.SetHorizontalScrollBarVisibility(treeView, ScrollBarVisibility.Disabled);
        ScrollViewer.SetVerticalScrollBarVisibility(treeView, ScrollBarVisibility.Disabled);

        var itemControls = new List<ElTreeViewItem>();
        GenerateTreeViewItemControlsRecursively(items, drawingHelper, cellInfo, new HashSet<ITreeNode>(), itemControls);
        itemControls.ForEach(p => treeView.Items.Add(p));

        treeView.Background = !string.IsNullOrWhiteSpace(cellInfo.BackgroundStr)
                ? drawingHelper.GetBrush(cellInfo.BackgroundStr)
                : Brushes.Transparent;

        treeView.BorderThickness = new Thickness(0);
        return treeView;
    }

    private void GenerateTreeViewItemControlsRecursively(
        List<ITreeNode> items,
        IDrawingHelper drawingHelper,
        ICellInfo cellInfo,
        HashSet<ITreeNode> parentSet,
        List<ElTreeViewItem> result)
    {
        if (items == null || !items.Any())
        {
            return;
        }

        foreach (var item in items)
        {
            if (item is not TreeCellTypeNode treeNode)
            {
                continue;
            }
            if (treeNode.value == null || string.IsNullOrWhiteSpace(treeNode.value) || parentSet.Contains(item))
            {
                continue;
            }

            var textBlock = new TextBlock
            {
                Text = this.GetApplicationResource(treeNode.label),
                FontSize = 14,
                Foreground = _styleColor,
            };
            var treeViewItem = new ElTreeViewItem()
            {
                Header = textBlock,
                IsExpanded = CellType.IsExpandAllNodes,
            };

            FrameworkElement arrowIcon = null;
            FrameworkElement icon = null;

            if (treeNode.children != null && treeNode.children.Any())
            {
                // 展开箭头
                arrowIcon = GenerateIconControl(drawingHelper, new ImageValue()
                {
                    Name = CellType.IsExpandAllNodes ? "ExpandCollapse/475_expand_3.svg" : "ExpandCollapse/476_collapse_3.svg",
                    BuiltIn = true,
                    UseCellTypeForeColor = true,
                    Color = "Background 1 -25"
                }, cellInfo);
            }

            if (treeNode.Icon != null)
            {
                // 节点图标
                icon = GenerateIconControl(drawingHelper, treeNode.Icon, cellInfo);
            }

            BuildElTreeViewItem(treeViewItem, textBlock, arrowIcon, icon);

            if (treeNode.children != null && treeNode.children.Any())
            {
                var newParent = new HashSet<ITreeNode>(parentSet) { item };
                var childResult = new List<ElTreeViewItem>();
                GenerateTreeViewItemControlsRecursively(
                    treeNode.children.OfType<ITreeNode>().ToList(),
                    drawingHelper,
                    cellInfo,
                    newParent,
                    childResult);
                childResult.ForEach(p => treeViewItem.Items.Add(p));
            }

            result.Add(treeViewItem);
        }
    }

    private void BuildElTreeViewItem(
        ElTreeViewItem treeViewItem,
        TextBlock textBlock,
        FrameworkElement arrowIcon,
        FrameworkElement icon)
    {
        textBlock.Measure(new Size(PositiveInfinity, PositiveInfinity));
        textBlock.Arrange(new Rect(textBlock.DesiredSize));

        var gridPanel = new Grid
        {
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center,
        };

        var row1 = new RowDefinition();

        var gridLengthConverter = new GridLengthConverter();
        row1.Height = (GridLength)gridLengthConverter.ConvertFrom(textBlock.ActualHeight * 1.5)!;
        gridPanel.RowDefinitions.Add(row1);

        var column1 = new ColumnDefinition();
        var column2 = new ColumnDefinition();
        var column3 = new ColumnDefinition();

        gridPanel.ColumnDefinitions.Add(column1);
        gridPanel.ColumnDefinitions.Add(column2);
        gridPanel.ColumnDefinitions.Add(column3);

        treeViewItem.Header = null;
        if (CellType.IsMultiSelection)
        {
            var checkbox = new CheckBox
            {
                BorderBrush = _styleColor,
                BorderThickness = new Thickness(1),
                Margin = new Thickness(3, 1, 3, 0)
            };

            gridPanel.Children.Add(checkbox);
            Grid.SetColumn(checkbox, 0);
        }

        if (icon != null)
        {
            icon.Height = 14;
            icon.Width = 14;
            icon.Margin = new Thickness(3, 0, 3, 0);
            gridPanel.Children.Add(icon);
            Grid.SetColumn(icon, 1);
        }

        textBlock.Margin = new Thickness(3, 4, 0, 0);
        gridPanel.Children.Add(textBlock);
        Grid.SetColumn(textBlock, 2);
        treeViewItem.Header = gridPanel;

        if (arrowIcon != null)
        {
            arrowIcon.Width = 8;
            arrowIcon.Height = 8;
            treeViewItem.ArrowIcon = arrowIcon;
        }
    }

    private FrameworkElement GenerateIconControl(IDrawingHelper drawingHelper, ImageValue icon, ICellInfo cellInfo)
    {
        if (icon == null || string.IsNullOrWhiteSpace(icon.Name))
        {
            return null;
        }

        try
        {
            var iconColor = icon.UseCellTypeForeColor ? cellInfo.ForegroundStr ?? "black" : icon.Color;
            return drawingHelper.GetForguncyImageControl(drawingHelper.GetForguncyImageFullFileName(icon.Name, icon.BuiltIn), iconColor);
        }
        catch (Exception)
        {
            // do nothing
            return null;
        }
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
    [DiffTypeNameIgnore]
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
    [DiffTypeNameIgnore]
    public object BindingDataSource { get; set; }

    /// <summary>
    /// default empty text
    /// </summary>
    private string _emptyText = Resources.TableCellType_NoData;

    /// <summary>
    /// 内容为空的时候展示的文本
    /// empty-text: string
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_EmptyText))]
    [JsonProperty(PropertyName = "emptyText")]
    [FormulaProperty]
    public object EmptyText
    {
        get => _emptyText;
        set
        {
            if (value is not string strValue || string.IsNullOrWhiteSpace(strValue))
            {
                _emptyText = Resources.TableCellType_NoData;
            }
            else
            {
                _emptyText = strValue;
            }
        }
    }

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
        bool isDisable = false) { }
}

public class NodeGettingResult
{
    [SRDisplayName(nameof(Resources.TreeCellType_SelectedNodeResult))]
    [SRDescription(nameof(Resources.TreeCellType_SelectedResult_Descrption))]
    public object Result { get; set; }
}