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

        var itemControls = new List<IconTreeViewItem>();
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
        List<IconTreeViewItem> result)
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
                FontSize = 9,
                Foreground = new SolidColorBrush(Color.FromRgb(96, 98, 102)),
                FontFamily = new FontFamily("Microsoft YaHei"),
            };
            drawingHelper.SetFontInfoToControl(textBlock, CopyFontInfoToControlOption.FontInfo);
            var treeViewItem = new IconTreeViewItem()
            {
                Header = textBlock,
                IsExpanded = true,
                Icons = new List<FrameworkElement>()
            };

            if (treeNode.children != null && treeNode.children.Any())
            {
                // 展开箭头
                var expandedArrowControl = GenerateIconControl(drawingHelper, new ImageValue()
                {
                    Name = "ExpandCollapse/475_expand_3.svg",
                    BuiltIn = true,
                    UseCellTypeForeColor = true,
                    Color = "Background 1 -25"
                });
                SetTreeViewItemHeader(treeViewItem, expandedArrowControl, textBlock);
            }

            if (treeNode.Icon != null)
            {
                // 节点图标
                var iconControl = GenerateIconControl(drawingHelper, treeNode.Icon);
                SetTreeViewItemHeader(treeViewItem, iconControl, textBlock);
            }

            if (treeNode.children != null && treeNode.children.Any())
            {
                var newParent = new HashSet<ITreeNode>(parentSet) { item };
                var childResult = new List<IconTreeViewItem>();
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

    private void SetTreeViewItemHeader(IconTreeViewItem treeViewItem, FrameworkElement element, TextBlock textBlock)
    {
        if (element == null)
        {
            return;
        }
        
        textBlock.Measure(new Size(PositiveInfinity, PositiveInfinity));
        textBlock.Arrange(new Rect(textBlock.DesiredSize));

        Grid gridPanel = new Grid();
        RowDefinition row1 = new RowDefinition();

        GridLengthConverter gridLengthConverter = new GridLengthConverter();
        row1.Height = (GridLength)gridLengthConverter.ConvertFrom(textBlock.ActualHeight * 1.5)!;
        gridPanel.RowDefinitions.Add(row1);

        ColumnDefinition colDef1 = new ColumnDefinition();
        ColumnDefinition colDef2 = new ColumnDefinition();

        gridPanel.ColumnDefinitions.Add(colDef1);
        gridPanel.ColumnDefinitions.Add(colDef2);

        gridPanel.HorizontalAlignment = HorizontalAlignment.Center;
        gridPanel.VerticalAlignment = VerticalAlignment.Center;
        gridPanel.Width = textBlock.Width + textBlock.ActualHeight;

        element.Width = 8;
        element.Height = 8;

        if (treeViewItem.Header is FrameworkElement text)
        {
            text.Margin = new Thickness(0, textBlock.ActualHeight / 6, 0, 0);
            treeViewItem.Header = null;
            gridPanel.Children.Add(text);
            treeViewItem.Header = gridPanel;
            Grid.SetColumn(text, 0);
        }

        treeViewItem.Icons.Add(element);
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

public class IconTreeViewItem : TreeViewItem
{
    public List<FrameworkElement> Icons { get; set; }
    
    public override void OnApplyTemplate()
    {
        if (Icons != null && Icons.Any())
        {
            foreach (var icon in Icons)
            {
                var grid = FindVisualChildRecursively<Grid>(this);
                if (grid != null)
                {
                    var tmpIcon = FindVisualChildRecursively<ToggleButton>(grid);
                    if (tmpIcon != null)
                    {
                        grid.Children.Remove(tmpIcon);
                        grid.Children.Insert(0, icon);
                    }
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