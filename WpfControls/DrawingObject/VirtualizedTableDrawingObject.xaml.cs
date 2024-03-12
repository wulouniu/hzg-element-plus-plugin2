using System;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Plugin;
using System.Collections.Generic;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;

namespace ElementUI.WpfControls
{
    /// <summary>
    /// Interaction logic for TableDrawingObject.xaml
    /// </summary>
    public partial class VirtualizedTableDrawingControl : UserControl
    {
        private readonly VirtualizedTableDrawingControlViewModel _viewModel;
        private VirtualizedTableCellType _cellType;
        public VirtualizedTableDrawingControl(CellTypeViewModelStyle cellStyle, VirtualizedTableCellType cellType,
            IDrawingHelper drawingHelper)
        {
            _cellType = cellType;
            var viewModel = new VirtualizedTableDrawingControlViewModel(cellType, drawingHelper);
            cellStyle.Foreground ??= ColorHelper.Text;

            DataContext = viewModel;
            _viewModel = viewModel;
            InitializeComponent();
            InitTableView(viewModel, cellType, drawingHelper);
        }

        private void InitTableView(VirtualizedTableDrawingControlViewModel viewModel,
            VirtualizedTableCellType cellType,
            IDrawingHelper drawingHelper)
        {
            var grid = TableView;
            InitGridColumnDefinitions(grid, drawingHelper);

            var gridColumn = 0;

            var columnSettings = GetColumnSettings();

            for (int i = 0; i < columnSettings.Count; i++)
            {
                var columnSetting = columnSettings[i];
                Border cell;

                if (columnSetting.IsLineNumberColumn)
                {
                    cell = CreateCellView(new VirtualizedTableColumnSetting
                    {
                        HeaderAlign = _viewModel.LineNumberColumnSetting.HeaderAlign,
                        Align = _viewModel.LineNumberColumnSetting.Align,
                        Label = cellType.GetApplicationResource(_viewModel.LineNumberColumnSetting.Label)
                    }, true);
                }
                else if (columnSetting.IsSelectColumn)
                {
                    cell = new Border
                    {
                        BorderBrush = _viewModel.VerticalBorderColor,
                        BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1),
                        Child = new CheckBox()
                        {
                            Width = 16,
                            Height = 16,
                            HorizontalAlignment = GetHorizontalAlignment(_viewModel.SelectColumnSettings.HeaderAlign),
                            VerticalAlignment = VerticalAlignment.Center,
                            BorderBrush = _viewModel.DefaultBorderColor,
                            BorderThickness = new Thickness(1)
                        }
                    };
                }
                else if (columnSetting.IsOperationColumn)
                {
                    cell = CreateCellView(
                        new VirtualizedTableColumnSetting()
                        {
                            Label = cellType.GetApplicationResource(cellType.OperationColumnSettings.Label),
                            HeaderAlign = cellType.OperationColumnSettings.HeaderAlign,
                            Width = cellType.OperationColumnSettings.Width,
                            Align = cellType.OperationColumnSettings.Align,
                        }, true);
                    cell.BorderThickness = new Thickness(0, 0, 0, 1);
                }
                else
                {
                    cell = CreateCellView(columnSetting, true);
                }

                if (i != columnSettings.Count - 1 &&
                    columnSetting.Fixed == "left" &&
                    columnSettings[i + 1].Fixed == "none")
                {
                    cell.BorderThickness = new Thickness(cell.BorderThickness.Left, cell.BorderThickness.Top, 1, 1);
                }

                if (i >= 1 &&
                    columnSetting.Fixed == "right" &&
                    columnSettings[i - 1].Fixed != "right")
                {
                    cell.BorderThickness = new Thickness(1, cell.BorderThickness.Top, BorderThickness.Right, 1);
                }

                grid.Children.Add(cell);
                Grid.SetRow(cell, 0);
                Grid.SetColumn(cell, gridColumn);
                gridColumn++;
            }

            for (var row = 1; row < _viewModel.RowCount; row++)
            {
                for (var i = 0; i < columnSettings.Count; i++)
                {
                    var columnSetting = columnSettings[i];
                    Border cell;
                    if (columnSetting.IsLineNumberColumn)
                    {
                        cell = CreateCellView(new VirtualizedTableColumnSetting
                        {
                            HeaderAlign = _viewModel.LineNumberColumnSetting.HeaderAlign,
                            Align = _viewModel.LineNumberColumnSetting.Align,
                            Label = row.ToString()
                        }, false);
                    }
                    else if (columnSetting.IsSelectColumn)
                    {
                        cell = new Border
                        {
                            BorderBrush = _viewModel.VerticalBorderColor,
                            BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1),
                            Child = new CheckBox()
                            {
                                Width = 16,
                                Height = 16,
                                HorizontalAlignment =
                                    GetHorizontalAlignment(_viewModel.SelectColumnSettings.Align),
                                VerticalAlignment = VerticalAlignment.Center,
                                BorderBrush = _viewModel.DefaultBorderColor,
                                BorderThickness = new Thickness(1)
                            }
                        };
                    }
                    else if (columnSetting.IsOperationColumn)
                    {
                        cell = new Border()
                        {
                            BorderBrush = _viewModel.VerticalBorderColor,
                            BorderThickness = new Thickness(0, 0, 0, 1)
                        };

                        var stackPanel = new StackPanel() { Orientation = Orientation.Horizontal };

                        if (cellType.OperationColumnSettings.Align == "left")
                        {
                            stackPanel.HorizontalAlignment = HorizontalAlignment.Left;
                        }
                        else if (cellType.OperationColumnSettings.Align == "right")
                        {
                            stackPanel.HorizontalAlignment = HorizontalAlignment.Right;
                        }
                        else
                        {
                            stackPanel.HorizontalAlignment = HorizontalAlignment.Center;
                        }

                        _viewModel.ActionButtons.ForEach(button =>
                        {
                            var bg = drawingHelper.GetBrush(button.StyleType);
                            if (button.Type == "button")
                            {
                                var buttonContent = new StackPanel()
                                {
                                    HorizontalAlignment = HorizontalAlignment.Center,
                                    VerticalAlignment = VerticalAlignment.Center
                                };
                                buttonContent.Orientation = Orientation.Horizontal;
                                var imageControl = GetButtonIcon(button, drawingHelper);
                                if (imageControl != null)
                                {
                                    imageControl.Margin = new Thickness(0, 0, 5, 0);
                                    buttonContent.Children.Add(imageControl);
                                }

                                buttonContent.Children.Add(new TextBlock()
                                {
                                    Text = _cellType.GetApplicationResource(button.Name),
                                    Foreground = bg == null ? _viewModel.DefaultTextColor : Brushes.White
                                });

                                var border = new Border()
                                {
                                    CornerRadius = new CornerRadius(4),
                                    BorderBrush = bg ?? _viewModel.DefaultBorderColor,
                                    BorderThickness = new Thickness(1),
                                    Margin = new Thickness(5, 0, 5, 0),
                                    Height = 30,
                                    Width = 60,
                                    Background = bg
                                };

                                if (button.Shape == "round")
                                {
                                    border.CornerRadius = new CornerRadius(15);
                                }
                                else if (button.Shape == "circle")
                                {
                                    border.Width = 32;
                                    border.Height = 32;
                                    border.CornerRadius = new CornerRadius(30, 30, 30, 30);
                                }

                                border.Child = buttonContent;
                                stackPanel.Children.Add(border);
                            }
                            else if (button.Type == "link")
                            {
                                var textBlock = new TextBlock()
                                {
                                    Text = _cellType.GetApplicationResource(button.Name),
                                    Margin = new Thickness(5, 0, 5, 0),
                                    Foreground = bg ?? _viewModel.DefaultTextColor,
                                    VerticalAlignment = VerticalAlignment.Center
                                };
                                stackPanel.Children.Add(textBlock);
                            }
                            else
                            {
                                var imageControl = GetButtonIcon(button, drawingHelper);
                                if (imageControl != null)
                                {
                                    imageControl.Margin = new Thickness(5, 0, 5, 0);
                                    imageControl.Width = button.IconWidth;
                                    imageControl.Height = button.IconHeight;
                                    imageControl.VerticalAlignment = VerticalAlignment.Center;
                                    stackPanel.Children.Add(imageControl);
                                }
                            }
                        });
                        cell.Child = stackPanel;
                    }
                    else
                    {
                        var column = columnSetting.Clone() as VirtualizedTableColumnSetting;
                        column.Label = Properties.Resources.TableCellType_SampleData;
                        column.HeaderAlign = column.Align;
                        cell = CreateCellView(column, false);
                    }

                    if (i != columnSettings.Count - 1 &&
                        columnSetting.Fixed == "left" &&
                        columnSettings[i + 1].Fixed == "none")
                    {
                        cell.BorderThickness = new Thickness(cell.BorderThickness.Left, cell.BorderThickness.Top, 1, 1);
                    }

                    if (i >= 1 &&
                        columnSetting.Fixed == "right" &&
                        columnSettings[i - 1].Fixed != "right")
                    {
                        cell.BorderThickness = new Thickness(1, cell.BorderThickness.Top, BorderThickness.Right, 1);
                    }

                    grid.Children.Add(cell);
                    Grid.SetRow(cell, row);
                    Grid.SetColumn(cell, i);
                }
            }
        }

        private FrameworkElement GetButtonIcon(VirtualizedTableActionButton button,
            IDrawingHelper drawingHelper)
        {
            var imageValue = button.Icon as ImageValue;
            FrameworkElement imageControl = null;
            if (imageValue != null)
            {
                imageControl = IconHelper.GetIcon(imageValue, drawingHelper) as FrameworkElement;
            }

            if (imageControl != null)
            {
                imageControl.Height = 16;
                imageControl.Width = 16;
            }

            return imageControl;
        }

        public class ColumnSetting : VirtualizedTableColumnSetting
        {
            public bool IsLineNumberColumn { get; set; }

            public bool IsSelectColumn { get; set; }

            public bool IsOperationColumn { get; set; }
        }

        private List<ColumnSetting> GetColumnSettings()
        {
            var columnSettings = new List<ColumnSetting>();

            if (_viewModel.ShowIndexColumn)
            {
                columnSettings.Add(new ColumnSetting
                {
                    Width = _viewModel.LineNumberColumnSetting.Width,
                    HeaderAlign = _viewModel.LineNumberColumnSetting.HeaderAlign,
                    Align = _viewModel.LineNumberColumnSetting.Align,
                    Label = _cellType.GetApplicationResource(_viewModel.LineNumberColumnSetting.Label),
                    Fixed = _viewModel.LineNumberColumnSetting.Fixed,
                    IsLineNumberColumn = true
                });
            }

            if (_viewModel.ShowSelectColumn)
            {
                columnSettings.Add(new ColumnSetting
                {
                    Width = _viewModel.SelectColumnSettings.Width,
                    HeaderAlign = _viewModel.SelectColumnSettings.HeaderAlign,
                    Align = _viewModel.SelectColumnSettings.Align,
                    Label = _cellType.GetApplicationResource(_viewModel.SelectColumnSettings.Label),
                    Fixed = _viewModel.SelectColumnSettings.Fixed,
                    IsSelectColumn = true
                });
            }

            foreach (var columnSetting in _viewModel.ColumnSettings)
            {
                columnSettings.Add(new ColumnSetting
                {
                    Width = columnSetting.Width,
                    HeaderAlign = columnSetting.HeaderAlign,
                    Align = columnSetting.Align,
                    Label = columnSetting.Label,
                    Fixed = columnSetting.Fixed,
                });
            }

            if (_viewModel.ShowOperationColumn)
            {
                columnSettings.Add(new ColumnSetting
                {
                    Width = _viewModel.OperationColumnWidth,
                    HeaderAlign = _viewModel.OperationColumnSettings.HeaderAlign,
                    Align = _viewModel.OperationColumnSettings.Align,
                    Label = _cellType.GetApplicationResource(_viewModel.OperationColumnSettings.Label),
                    Fixed = _viewModel.OperationColumnSettings.Fixed,
                    IsOperationColumn = true
                });
            }

            var leftFixedColumnSettings = columnSettings.Where(x => x.Fixed == "left").ToList();
            var noneFixedColumnSettings = columnSettings.Where(x => x.Fixed == "none").ToList();
            var rightFixedColumnSettings = columnSettings.Where(x => x.Fixed == "right").ToList();

            return leftFixedColumnSettings
                .Concat(noneFixedColumnSettings)
                .Concat(rightFixedColumnSettings)
                .ToList();
        }

        private void InitGridColumnDefinitions(Grid grid, IDrawingHelper drawingHelper)
        {
            var columnSettings = GetColumnSettings();

            var availableWidth = drawingHelper.GetImageCellSize().Width;

            for (var row = 0; row < _viewModel.RowCount; row++)
            {
                var rowDefinitions = new RowDefinition
                {
                    Height = new GridLength(50, GridUnitType.Pixel)
                };

                grid.RowDefinitions.Add(rowDefinitions);
            }

            var needCalcColumnIndexes = new HashSet<VirtualizedTableColumnSetting>();

            foreach (var columnSetting in columnSettings)
            {
                if (columnSetting.Width != null)
                {
                    availableWidth -= (int)columnSetting.Width;
                }
                else
                {
                    if (columnSetting.Fixed == "right")
                    {
                        availableWidth -= 100;
                    }
                    else
                    {
                        needCalcColumnIndexes.Add(columnSetting);
                    }
                }
            }

            var averageWidth = Math.Floor(availableWidth / needCalcColumnIndexes.Count);
            var totalWidth = 0;

            columnSettings.ForEach(columnSetting =>
            {
                var columnDefinition = new ColumnDefinition();

                var width = columnSetting.Width;

                if (width is null or 0)
                {
                    width = (int)Math.Max(averageWidth, 100);
                }

                columnDefinition.Width = new GridLength((int)width, GridUnitType.Pixel);
                totalWidth += (int)width;
                grid.ColumnDefinitions.Add(columnDefinition);
            });

            // 使用到的列宽度总和大于可用宽度，需要重新计算
            if (totalWidth > drawingHelper.GetImageCellSize().Width)
            {
                var fixedColumnWidth = 0d;
                var usedWidth = 0d;

                for (int i = 0; i < columnSettings.Count; i++)
                {
                    var c = columnSettings[i];

                    // 直接跳过
                    if (c.Fixed == "left" || c.Fixed == "right")
                    {
                        fixedColumnWidth += (int)grid.ColumnDefinitions[i].Width.Value;
                    }
                }

                var availableWidth1 = drawingHelper.GetImageCellSize().Width - fixedColumnWidth;

                for (int i = 0; i < columnSettings.Count; i++)
                {
                    var c = columnSettings[i];

                    // 直接跳过
                    if (c.Fixed == "left" || c.Fixed == "right")
                    {
                        continue;
                    }

                    var width = grid.ColumnDefinitions[i].Width.Value;

                    if (usedWidth >= availableWidth1)
                    {
                        width = 0;
                    }
                    else if (availableWidth1 - usedWidth < width)
                    {
                        width = availableWidth1 - usedWidth;
                    }

                    usedWidth += width;

                    grid.ColumnDefinitions[i].Width = new GridLength(width, GridUnitType.Pixel);
                }
            }
        }

        private Border CreateCellView(VirtualizedTableColumnSetting column, bool isHeader)
        {
            var border = new Border()
            {
                BorderBrush = _viewModel.VerticalBorderColor,
                BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
            };

            var textBlock = new TextBlock()
            {
                Text = _cellType.GetApplicationResource(column.Label),
                TextAlignment = GetTextAlignmentAlignment(isHeader ? column.HeaderAlign : column.Align),
                Margin = new Thickness(5, 0, 5, 0),
                VerticalAlignment = VerticalAlignment.Center,
            };

            if (isHeader)
            {
                textBlock.FontWeight = FontWeights.Bold;
                textBlock.Foreground = _viewModel.HeaderColor;
            }

            border.Child = textBlock;

            return border;
        }

        private HorizontalAlignment GetHorizontalAlignment(string align)
        {
            return align switch
            {
                "left" => HorizontalAlignment.Left,
                "right" => HorizontalAlignment.Right,
                _ => HorizontalAlignment.Center
            };
        }

        private TextAlignment GetTextAlignmentAlignment(string align)
        {
            return align switch
            {
                "left" => TextAlignment.Left,
                "right" => TextAlignment.Right,
                _ => TextAlignment.Center
            };
        }
    }

    public class VirtualizedTableDrawingControlViewModel
    {
        public Dictionary<string, Brush> ColorMapper { get; set; } = new Dictionary<string, Brush>();

        public VirtualizedTableDrawingControlViewModel(VirtualizedTableCellType cellType,
            IDrawingHelper drawingHelper)
        {
            ElementTableName = cellType.TableName;
            AutoGenerateColumnsByDataSource = cellType.AutoGenerateColumnsByDataSource;
            if (AutoGenerateColumnsByDataSource && !cellType.IsTreeTable)
            {
                ColumnSettings = cellType.BindingTableOptions?.Columns
                    .Select(x => new VirtualizedTableColumnSetting() { Label = x.ColumnName }).ToList();
            }
            else
            {
                ColumnSettings = cellType.Columns?.Select(x => x as VirtualizedTableColumnSetting).ToList();
            }

            if (ColumnSettings == null)
            {
                ColumnSettings = new List<VirtualizedTableColumnSetting>();
            }
            else
            {
                var maxColumnCount = (int)drawingHelper.GetImageCellSize().Width / 60 + 1;
                if (ColumnSettings.Count > maxColumnCount)
                {
                    ColumnSettings = ColumnSettings.Take(maxColumnCount).Append(new VirtualizedTableColumnSetting()
                            { Label = ". . ." })
                        .ToList();
                }
            }

            LineNumberColumnSetting = cellType.LineNumberColumnSetting;
            SelectColumnSettings = cellType.SelectColumnSettings;
            OperationColumnSettings = cellType.OperationColumnSettings;
            ShowIndexColumn = cellType.ShowLineNumberColumn;
            ShowSelectColumn = cellType.ShowSelectionColumn && !cellType.IsTreeTable;
            ShowOperationColumn = cellType.ShowOperationColumn;
            ActionButtons = cellType.OperationColumnSettings.ActionButtons
                .Select(x => x as VirtualizedTableActionButton).ToList();
            OperationColumnWidth = cellType.ShowOperationColumn ? cellType.OperationColumnSettings.Width : 0;
            RowCount = (int)drawingHelper.GetImageCellSize().Height * 2 / 3 / 50 - 1;
        }

        private static Brush ConvertStringToBrush(string color)
        {
            return new SolidColorBrush((Color)ColorConverter.ConvertFromString(color));
        }

        public bool AutoGenerateColumnsByDataSource { get; set; }

        public string ElementTableName { get; set; }

        public List<VirtualizedTableColumnSetting> ColumnSettings { get; set; }

        public bool ShowVerticalBorder { get; set; }

        public int RowCount { get; set; }

        public bool ShowIndexColumn { get; set; }

        public ExtraColumnSettings LineNumberColumnSetting { get; set; }

        public SelectColumnSettings SelectColumnSettings { get; set; }

        public OperationColumnSettings OperationColumnSettings { get; set; }

        public bool ShowSelectColumn { get; set; }

        public Brush VerticalBorderColor { get; set; } = ConvertStringToBrush("#ebeef5");

        public Brush HeaderColor { get; set; } = ConvertStringToBrush("#909399");

        public List<VirtualizedTableActionButton> ActionButtons { get; set; }

        public bool ShowOperationColumn { get; set; }

        public int? OperationColumnWidth { get; set; }

        public Brush DefaultBorderColor { get; set; } = ConvertStringToBrush("#dcdfe6");

        public Brush DefaultTextColor { get; set; } = ConvertStringToBrush("#606266");
    }
}
