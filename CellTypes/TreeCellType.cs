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
        if (items == null || !items.Any())
        {
            items = JsonConvert.DeserializeObject<List<TreeCellTypeNode>>(Resources.TreeCellType_DefaultDataSource)
                ?.OfType<ITreeNode>()
                ?.ToList() ?? new List<ITreeNode>(0);
        }

        var treeView = new TreeView()
        {
            BorderBrush = Brushes.Silver,
            BorderThickness = new Thickness(1),
            IsHitTestVisible = false,
        };
        ScrollViewer.SetHorizontalScrollBarVisibility(treeView, ScrollBarVisibility.Disabled);
        ScrollViewer.SetVerticalScrollBarVisibility(treeView, ScrollBarVisibility.Disabled);

        var itemControls = new List<ElTreeViewItem>();
        GenerateTreeViewItemControlsRecursively(items, drawingHelper, new HashSet<ITreeNode>(), itemControls);
        itemControls.ForEach(p => treeView.Items.Add(p));

        treeView.Background = !string.IsNullOrWhiteSpace(cellInfo.BackgroundStr)
                ? drawingHelper.GetBrush(cellInfo.BackgroundStr)
                : Brushes.Transparent;

        return treeView;
    }

    private void GenerateTreeViewItemControlsRecursively(
        List<ITreeNode> items,
        IDrawingHelper drawingHelper,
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
                Text = treeNode.label,
                FontSize = 2,
                Foreground = _styleColor,
                FontFamily = new FontFamily("Microsoft YaHei"),
            };
            drawingHelper.SetFontInfoToControl(textBlock, CopyFontInfoToControlOption.FontInfo);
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
                });
            }

            if (treeNode.Icon != null)
            {
                // 节点图标
                icon = GenerateIconControl(drawingHelper, treeNode.Icon);
            }

            BuildElTreeViewItem(treeViewItem, textBlock, arrowIcon, icon);

            if (treeNode.children != null && treeNode.children.Any())
            {
                var newParent = new HashSet<ITreeNode>(parentSet) { item };
                var childResult = new List<ElTreeViewItem>();
                GenerateTreeViewItemControlsRecursively(
                    treeNode.children.OfType<ITreeNode>().ToList(), 
                    drawingHelper, 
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
                Margin = new Thickness(3, 0, 3, 0)
            };

            gridPanel.Children.Add(checkbox);
            Grid.SetColumn(checkbox, 0);
        }

        if (icon != null)
        {
            icon.Height = 16;
            icon.Width = 16;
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

    private FrameworkElement GenerateIconControl(IDrawingHelper drawingHelper, ImageValue icon)
    {
        if (icon == null || string.IsNullOrWhiteSpace(icon.Name))
        {
            return null;
        }
        
        try
        {
            return drawingHelper.GetForguncyImageControl(drawingHelper.GetForguncyImageFullFileName(icon.Name, icon.BuiltIn), icon.Color);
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
    /// 编辑选择命令
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_SelectCommand))]
    [SRCustomCommandObject(
        InitParamProperties = "value|label|parentId", 
        InitParamValues = nameof(Resources.NavMenuCellType_SelectCommand_InitParamValues),
        BindingDataSourceWithCustomColumnsPropertyName = nameof(BindingDataSource))]
    [JsonProperty(PropertyName = "selectCommand")]
    public object SelectCommand { get; set; }

    /// <summary>
    /// 编辑点击命令
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_ClicktCommand))]
    [SRCustomCommandObject(
        InitParamProperties = "value|label|parentId", 
        InitParamValues = nameof(Resources.NavMenuCellType_SelectCommand_InitParamValues),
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
        BindingDataSourceWithCustomColumnsPropertyName = nameof(BindingDataSource))]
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
    /// 内容为空的时候展示的文本
    /// empty-text: string
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_EmptyText))]
    [JsonProperty(PropertyName = "emptyText")]
    public string EmptyText { get; set; }

    /// <summary>
    /// 节点支持多选
    /// show-checkbox: boolean - default: false
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsMultiSelection))]
    [JsonProperty(PropertyName = "isMultiSelection")]
    public bool IsMultiSelection { get; set; }
    
    /// <summary>
    /// 是否在只点击 checkbox 的时候才会选中节点 - 只在 IsMultiSelection 为 true 的啥情况下才会显示
    /// check-on-click-node: boolean - default: false
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsNodeCheckedOnlyByCheckbox))]
    [JsonProperty(PropertyName = "isNodeCheckedOnlyByCheckbox")]
    public bool IsNodeCheckedOnlyByCheckbox { get; set; }
    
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
    [SRDisplayName(nameof(Resources.TreeCellType_IsClickCanExpandNode))]
    [JsonProperty(PropertyName = "isClickCanExpandNode")]
    public bool IsClickCanExpandNode { get; set; } = true;

    /// <summary>
    /// 是否展开子节点时自动展开父节点
    /// auto-expand-parent: boolean - default: true
    /// </summary>
    [SRDisplayName(nameof(Resources.TreeCellType_IsAutoExpandParent))]
    [JsonProperty(PropertyName = "isAutoExpandParent")]
    public bool IsAutoExpandParent { get; set; } = true;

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
        
        return base.GetDesignerPropertyVisible(propertyName);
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
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
        string dataSource,
        [Required]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_valueProperty_Description))]
        string valueProperty = "value",
        [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_labelProperty_Description))]
        string labelProperty = "label",
        [SRItemDisplayName(nameof(Resources.IconProperty))]
        string iconProperty = "icon",
        [Required]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_childrenProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_childrenProperty_Description))]
        string childrenProperty = "children") { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable))]
    [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_Description))]
    public void SetDataSourceByIdPidTable(
        [Required] 
        [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
        string dataSource,
        [Required]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
        string valueProperty = "value",
        [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
        [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_labelProperty_Description))]
        string labelProperty = "label",
        [SRItemDisplayName(nameof(Resources.IconProperty))]
        string iconProperty = "icon",
        [Required]
        [SRItemDisplayName(nameof(Resources.CascaderCellType_parentValue))]
        string parentValue = "parentValue") { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_GetSelectedNodes))]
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
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetSelectedNodes_SelectedIndexes))]
        [SRDescription(nameof(Resources.TreeCellType_SelectedIndexes_Descrption))]
        string selectedIndexes = null) { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_GetCurrentNodes))]
    public NodeGettingResult GetCurrentNode() => null;

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_SetCurrentNodes))]
    public void SetCurrentNode(
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetSelectedNodes_SelectedIndexes))]
        [SRDescription(nameof(Resources.TreeCellType_SelectedIndexes_Descrption))]
        string currentNodeValue) { }

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_GetHalfSelectedNodes))]
    public NodeGettingResult GetHalfSelectedNodes() => null;

    [RunTimeMethod]
    [SRDisplayName(nameof(Resources.TreeCellType_SetNodeSelections))]
    public void SetNodeSelectedStatus(
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetNodeSelections_NodeValue))]
        string nodeValue,
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetNodeSelections_IsNodeSelected))]
        bool isSelected = false,
        [BoolProperty]
        [SRItemDisplayName(nameof(Resources.TreeCellType_SetNodeSelections_IsSubNodeSelected))]
        bool isRecurseSubNodes = false) { }
}

public class NodeGettingResult
{
    [SRDisplayName(nameof(Resources.TreeCellType_SelectedNodeResult))]
    [SRDescription(nameof(Resources.TreeCellType_SelectedResult_Descrption))]
    public object Result { get; set; }
}