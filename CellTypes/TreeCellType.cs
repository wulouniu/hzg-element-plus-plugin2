using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using ElementUI.Properties;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Plugin;
using Newtonsoft.Json;
using static System.Double;

namespace ElementUI.CellTypes;


public class TreeCellTypeDesigner : CellTypeDesigner<TreeCellType>, ISupportPropertyInitialize
{
    public void InitDefaultPropertyValues(IBuilderContext context)
    {
        CellType.ConfigTreeNodeOptions = JsonConvert.DeserializeObject<List<TreeNode>>(Resources.DefaultTreeSource);
    }

    public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
    {
        var items = CellType.ConfigTreeNodeOptions;
        if (items == null || !items.Any())
        {
            items = JsonConvert.DeserializeObject<List<TreeNode>>(Resources.DefaultTreeSource);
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
        GenerateTreeViewItemControlsRecursively(items, drawingHelper, new HashSet<TreeNode>(), itemControls);
        itemControls.ForEach(p => treeView.Items.Add(p));
        
        return treeView;
    }

    private void GenerateTreeViewItemControlsRecursively(
        List<TreeNode> items,
        IDrawingHelper drawingHelper,
        HashSet<TreeNode> parentSet,
        List<IconTreeViewItem> result)
    {
        if (items == null || !items.Any())
        {
            return;
        }

        foreach (var item in items)
        {
            if (item.value == null || string.IsNullOrWhiteSpace(item.value))
            {
                continue;
            }

            var textBlock = new TextBlock
            {
                Text = item.label
            };
            drawingHelper.SetFontInfoToControl(textBlock, CopyFontInfoToControlOption.FontInfo);
            var treeViewItem = new IconTreeViewItem()
            {
                Header = textBlock,
                IsExpanded = true,
            };

            if (item.Icon != null)
            {
                var iconControl = GenerateIconControl(drawingHelper, item.Icon);
                SetTreeViewItemHeader(treeViewItem, iconControl, textBlock);
            }
            
            if (item.children != null && item.children.Any())
            {
                var newParent = new HashSet<TreeNode>(parentSet) { item };
                GenerateTreeViewItemControlsRecursively(item.children, drawingHelper, newParent, result);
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

        element.Width = 16;
        element.Height = 16;

        if (treeViewItem.Header is FrameworkElement text)
        {
            text.Margin = new Thickness(0, textBlock.ActualHeight / 6, 0, 0);
            treeViewItem.Header = null;
            gridPanel.Children.Add(text);
            treeViewItem.Header = gridPanel;
            Grid.SetColumn(text, 0);
        }

        treeViewItem.Icon = element;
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
    public FrameworkElement Icon { get; set; }
    
    public override void OnApplyTemplate()
    {
        if (Icon != null)
        {
            var grid = FindVisualChildRecursively<Grid>(this);
            if (grid != null)
            {
                var icon = FindVisualChildRecursively<ToggleButton>(grid);
                if (icon != null)
                {
                    grid.Children.Remove(icon);
                    grid.Children.Insert(0, Icon);
                }
            }
        }
        base.OnApplyTemplate();
    }

    private T FindVisualChildRecursively<T>(DependencyObject obj) where T : Visual
    {
        if (obj == null)
        {
            return null;
        }

        if (obj is T)
        {
            return obj as T;
        }

        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(obj); i++)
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

public class TreeNode : TreeNodeBase<TreeNode>
{
    public ImageValue Icon { get; set; }
}

[Icon("pack://application:,,,/ElementUI;component/Resources/Images/XXX.png")]
[OrderWeight((int)Utils.OrderWeight.Tree)]
[Designer("ElementUI.CellTypes.TreeCellTypeDesigner, ElementUI")]
public class TreeCellType : ElementCellTypeBase
{
    /// <summary>
    /// 编辑选择命令
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_SelectCommand))]
    [SRCustomCommandObject(InitParamProperties = "value|label|parentId", InitParamValues = nameof(Resources.NavMenuCellType_SelectCommand_InitParamValues))]
    public object EditSelectionCommand { get; set; }

    /// <summary>
    /// 编辑点击命令
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_ClicktCommand))]
    [SRCustomCommandObject(InitParamProperties = "value|label|parentId", InitParamValues = nameof(Resources.NavMenuCellType_SelectCommand_InitParamValues))]
    public object EditClickCommand { get; set; }
    
    /// <summary>
    /// 编辑拖拽命令
    /// </summary>
    [SRDisplayName(nameof(Resources.NavMenuCellType_ClicktCommand))]
    [SRCustomCommandObject(InitParamProperties = "value|label|parentId", InitParamValues = nameof(Resources.NavMenuCellType_SelectCommand_InitParamValues))]
    public object EditDragCommand { get; set; }

    /// <summary>
    /// 是否从数据库生成树节点
    /// </summary>
    public bool IsTreeNodeGeneratedFromDb { get; set; }
    
    /// <summary>
    /// 配置树节点选项
    /// </summary>
    public List<TreeNode> ConfigTreeNodeOptions { get; set; }
    
    /// <summary>
    /// 绑定数据源
    /// </summary>
    public object BindingDataSource { get; set; }
    
    /// <summary>
    /// 内容为空的时候展示的文本
    /// empty-text: string
    /// </summary>
    /// 
    public string EmptyText { get; set; }
    
    /// <summary>
    /// 节点支持多选
    /// show-checkbox: boolean - default: false
    /// </summary>
    public bool IsMultiSelection { get; set; }
    
    /// <summary>
    /// 是否在只点击 checkbox 的时候才会选中节点 - 只在 IsMultiSelection 为 true 的啥情况下才会显示
    /// check-on-click-node: boolean - default: false
    /// </summary>
    public bool IsNodeCheckedOnlyByCheckbox { get; set; }
    
    /// <summary>
    /// 是否默认展开所有节点
    /// default-expand-all: boolean - default: false
    /// </summary>
    public bool IsExpandAllNodes { get; set; }

    /// <summary>
    /// 是否点击节点可以展开/收起节点
    /// expand-on-click-node: boolean - default: true
    /// </summary>
    public bool IsClickCanExpandNode { get; set; } = true;

    /// <summary>
    /// 是否展开子节点时自动展开父节点
    /// auto-expand-parent: boolean - default: true
    /// </summary>
    public bool IsAutoExpandParent { get; set; } = true;

    /// <summary>
    /// 是否同级节点只能展开一个（即：手风琴模式）
    /// accordion: boolean - default: false
    /// </summary>
    public bool IsOnlyExpandOneLevel { get; set; }
    
    /// <summary>
    /// 是否高亮当前选中节点
    /// highlight-current: boolean - default: false
    /// </summary>
    public bool IsHighlightCurrent { get; set; }
    
    /// <summary>
    /// 是否开启节点拖拽功能
    /// draggable: boolean - default: false
    /// </summary>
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
        // 
        return base.ToString();
    }
}