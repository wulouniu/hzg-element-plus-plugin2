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

        private IDrawingHelper _drawingHelper;

        public VirtualizedTableDrawingControl(CellTypeViewModelStyle cellStyle, VirtualizedTableCellType cellType,
            IDrawingHelper drawingHelper)
        {
            _drawingHelper = drawingHelper;
            var viewModel = new VirtualizedTableDrawingControlViewModel(cellType, drawingHelper);
            if (cellStyle.Foreground == null)
            {
                cellStyle.Foreground = ColorHelper.Text;
            }

            this.DataContext = viewModel;
            this._viewModel = viewModel;
            InitializeComponent();
            if (viewModel.ShowIndexColumn)
            {
                this.InitIndexColumnView();
            }

            if (viewModel.ShowSelectColumn)
            {
                this.InitSelectColumnView();
            }

            this.InitTableView();
            if (viewModel.ShowOperationColumn)
            {
                this.InitOperationColumnView(drawingHelper);
            }
        }

        private List<List<string>> CreateTableData()
        {
            var result = new List<List<string>>();

            for (int row = 1; row < _viewModel.RowCount; row++)
            {
                var rowData = new List<string>();
                _viewModel.ColumnSettings.ForEach(x => { rowData.Add(Properties.Resources.TableCellType_SampleData); });
                result.Add(rowData);
            }

            return result;
        }

        private void InitTableView()
        {
            var grid = this.TableView;
            InitTableRowAndColumn(grid);
            var tableData = CreateTableData();


            var gridColumn = 0;
            _viewModel.ColumnSettings.ForEach(x =>
            {
                var tableCell = CreateCellView(x, true);
                grid.Children.Add(tableCell);
                Grid.SetRow(tableCell, 0);
                Grid.SetColumn(tableCell, gridColumn);
                gridColumn++;
            });

            for (int row = 1; row < _viewModel.RowCount; row++)
            {
                var rowData = tableData[row - 1];
                int columnNum = 0;
                _viewModel.ColumnSettings.ForEach(x =>
                {
                    var column = x.Clone() as VirtualizedTableColumnSetting;
                    column.Label = rowData[columnNum];
                    column.HeaderAlign = column.Align;
                    var tableCell = CreateCellView(column, false);
                    grid.Children.Add(tableCell);
                    Grid.SetRow(tableCell, row);
                    Grid.SetColumn(tableCell, columnNum);
                    columnNum++;

                    if (_viewModel.Stripe && row != 0 && row % 2 == 0)
                    {
                        tableCell.Background = _viewModel.StripeColor;
                    }
                });
            }
        }

        private void InitTableRowAndColumn(Grid grid)
        {
            for (int row = 0; row < _viewModel.RowCount; row++)
            {
                var rowDefination = new RowDefinition();
                rowDefination.Height = new GridLength(
                    (row == 0) ? _viewModel.SmallerCellSize : _viewModel.CellSize,
                    GridUnitType.Pixel
                );
                grid.RowDefinitions.Add(rowDefination);
            }

            var a = _viewModel.ColumnSettings.Count;
            var rootGridWidth = RootGrid.Width;

            _viewModel.ColumnSettings.ForEach(columnSetting =>
            {
                var columnDefination = new ColumnDefinition();
                if (columnSetting.Width != null)
                {
                    columnDefination.Width = new GridLength((int)columnSetting.Width, GridUnitType.Pixel);
                }
                else
                {
                    columnDefination.Width = new GridLength(1, GridUnitType.Star);
                }

                grid.ColumnDefinitions.Add(columnDefination);
            });
        }

        private Border CreateCellView(VirtualizedTableColumnSetting column, bool isHeader)
        {
            var border = new Border()
            {
                BorderBrush = _viewModel.VerticalBorderColor,
                BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
            };
            // var headerAlign = TextAlignment.Center;
            if (column.HeaderAlign == "left")
            {
                //   headerAlign = TextAlignment.Left;
            }
            else if (column.HeaderAlign == "right")
            {
                //    headerAlign = TextAlignment.Right;
            }

            if (column.DataColumnName == "arrow-down")
            {
                var contentControl = new ContentControl
                {
                    Margin = new Thickness(5, 0, 5, 0),
                    VerticalAlignment = VerticalAlignment.Center,
                    Width = 12,
                    Height = 12,
                    Content = IconHelper.GetBuiltInIcon("arrow-down", _drawingHelper, "#c0c4cc")
                };

                border.Child = contentControl;
            }
            else
            {
                var textBlock = new TextBlock()
                {
                    Text = column.Label,
                    TextAlignment = TextAlignment.Left,
                    Margin = new Thickness(5, 0, 5, 0),
                    VerticalAlignment = VerticalAlignment.Center,
                };
                if (isHeader)
                {
                    textBlock.FontWeight = FontWeights.Bold;
                    textBlock.Foreground = _viewModel.HeaderColor;
                }

                border.Child = textBlock;
            }

            return border;
        }

        private void InitIndexColumnView()
        {
            var grid = this.IndexColumnView;

            if (_viewModel.LineNumberColumnSetting.Width != null)
            {
                grid.Width = Convert.ToInt32(_viewModel.LineNumberColumnSetting.Width);
            }

            for (int row = 0; row < _viewModel.RowCount; row++)
            {
                var rowDefinition = new RowDefinition
                {
                    Height = new GridLength(row == 0 ? _viewModel.SmallerCellSize : _viewModel.CellSize,
                        GridUnitType.Pixel)
                };
                grid.RowDefinitions.Add(rowDefinition);
                var grid1 = new Grid();

                if (row == 0)
                {
                    var border = new Border()
                    {
                        BorderBrush = _viewModel.VerticalBorderColor,
                        BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
                    };

                    grid.Children.Add(border);
                    Grid.SetRow(border, row);
                    continue;
                }

                var cell1 = CreateCellView(
                    new VirtualizedTableColumnSetting()
                    {
                        Label = string.Empty,
                        DataColumnName = "arrow-down"
                    },
                    false);

                var cell = CreateCellView(
                    new VirtualizedTableColumnSetting()
                    {
                        Label = row == 0 ? string.Empty : row.ToString()
                    },
                    false);


                var column1 = new ColumnDefinition();
                var column2 = new ColumnDefinition();
                column1.Width = new GridLength(1, GridUnitType.Star);
                column2.Width = new GridLength(3, GridUnitType.Star);
                grid1.ColumnDefinitions.Add(column1);
                grid1.ColumnDefinitions.Add(column2);

                // 设置 Grid.Column 属性，指定内容所在的列
                Grid.SetColumn(cell1, 0);
                Grid.SetColumn(cell, 1);

                // 将内容添加到 Grid 容器中
                grid1.Children.Add(cell1);
                grid1.Children.Add(cell);

                grid.Children.Add(grid1);
                Grid.SetRow(grid1, row);
            }
        }

        private void InitSelectColumnView()
        {
            var grid = this.SelectColumnView;

            if (_viewModel.SelectColumnSettings.Width != null)
            {
                grid.Width = Convert.ToInt32(_viewModel.SelectColumnSettings.Width);
            }
            /*
            else
            {
                SelectColumnDefinition.Width = new GridLength(0.5, GridUnitType.Star);
            }
            */

            for (int row = 0; row < _viewModel.RowCount; row++)
            {
                var rowDefination = new RowDefinition();
                rowDefination.Height =
                    new GridLength(row == 0 ? _viewModel.SmallerCellSize : _viewModel.CellSize,
                        GridUnitType.Pixel);
                grid.RowDefinitions.Add(rowDefination);

                if (row == 0)
                {
                    var border = new Border()
                    {
                        BorderBrush = _viewModel.VerticalBorderColor,
                        BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
                    };

                    grid.Children.Add(border);
                    Grid.SetRow(border, row);
                    continue;
                }

                var cell = new Border()
                {
                    BorderBrush = _viewModel.VerticalBorderColor,
                    BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
                };

                cell.Child = new CheckBox()
                {
                    Width = 14,
                    Height = 14,
                    VerticalAlignment = VerticalAlignment.Center,
                    BorderBrush = _viewModel.DefaultBorderColor,
                    BorderThickness = new Thickness(1)
                };


                grid.Children.Add(cell);
                Grid.SetRow(cell, row);
            }
        }

        private void InitOperationColumnView(IDrawingHelper drawingHelper)
        {
            var grid = this.OperationColumnView;
            for (int row = 0; row < _viewModel.RowCount; row++)
            {
                var rowDefination = new RowDefinition();
                rowDefination.Height = new GridLength(
                    row == 0 ? _viewModel.SmallerCellSize : _viewModel.CellSize,
                    GridUnitType.Pixel);
                grid.RowDefinitions.Add(rowDefination);

                Border cell;
                var verticalBorder = _viewModel.ShowVerticalBorder ? 1 : 0;
                if (row == 0)
                {
                    cell = CreateCellView(
                        new VirtualizedTableColumnSetting()
                            { Label = Properties.Resources.TableCellType_OperationColumnName }, true);
                    cell.BorderThickness = new Thickness(verticalBorder, 0, verticalBorder, 1);
                }
                else
                {
                    cell = new Border()
                    {
                        BorderBrush = _viewModel.VerticalBorderColor,
                        BorderThickness = new Thickness(verticalBorder, 0, verticalBorder, 1)
                    };

                    if (_viewModel.Stripe && row != 0 && row % 2 == 0)
                    {
                        cell.Background = _viewModel.StripeColor;
                    }

                    var stackPanel = new StackPanel() { Orientation = Orientation.Horizontal };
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
                                Text = button.Name,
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
                                border.CornerRadius = new CornerRadius(30, 30, 30, 30);
                            }

                            border.Child = buttonContent;
                            stackPanel.Children.Add(border);
                        }
                        else if (button.Type == "link")
                        {
                            var textBlock = new TextBlock()
                            {
                                Text = button.Name,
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

                grid.Children.Add(cell);
                Grid.SetRow(cell, row);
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
    }

    public class VirtualizedTableDrawingControlViewModel
    {
        public Dictionary<string, Brush> ColorMapper { get; set; } = new Dictionary<string, Brush>();

        public VirtualizedTableDrawingControlViewModel(VirtualizedTableCellType cellType,
            IDrawingHelper drawingHelper)
        {
            ElementTableName = cellType.TableName;
            AutoGenerateColumnsByDataSource = cellType.AutoGenerateColumnsByDataSource;
            if (AutoGenerateColumnsByDataSource)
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
            ShowIndexColumn = cellType.ShowLineNumberColumn;
            ShowSelectColumn = cellType.ShowSelectionColumn;
            ShowOperationColumn = cellType.ShowOperationColumn;
            ActionButtons = cellType.OperationColumnSettings.ActionButtons
                .Select(x => x as VirtualizedTableActionButton).ToList();
            OperationColumnWidth = cellType.ShowOperationColumn ? cellType.OperationColumnSettings.Width : 0;
            RowCount = (int)drawingHelper.GetImageCellSize().Height * 2 / 3 / CellSize - 1;
        }

        private static Brush ConvertStringToBrush(string color)
        {
            return new SolidColorBrush((Color)ColorConverter.ConvertFromString(color));
        }

        public bool AutoGenerateColumnsByDataSource { get; set; }

        public string ElementTableName { get; set; }

        public List<VirtualizedTableColumnSetting> ColumnSettings { get; set; }

        public string TableSize { get; set; }

        public bool ShowVerticalBorder { get; set; }

        public int CellSize
        {
            get
            {
                int cellSize = 60;
                if (TableSize == "default")
                {
                    cellSize = 50;
                }
                else if (TableSize == "small")
                {
                    cellSize = 40;
                }

                return cellSize;
            }
        }

        public int SmallerCellSize
        {
            get { return CellSize - 10; }
        }

        public int RowCount { get; set; }

        public bool ShowIndexColumn { get; set; }

        public ExtraColumnSettings LineNumberColumnSetting { get; set; }

        public ExtraColumnSettings SelectColumnSettings { get; set; }

        public bool ShowSelectColumn { get; set; }

        public bool Stripe { get; set; }

        public Brush StripeColor { get; set; } = ConvertStringToBrush("#fafafa");

        public Brush VerticalBorderColor { get; set; } = ConvertStringToBrush("#ebeef5");

        public Brush HeaderColor { get; set; } = ConvertStringToBrush("#909399");

        public List<VirtualizedTableActionButton> ActionButtons { get; set; }

        public bool ShowOperationColumn { get; set; }

        public int? OperationColumnWidth { get; set; }

        public GridLength OprColumnWidth
        {
            get { return new GridLength(OperationColumnWidth ?? 200, GridUnitType.Pixel); }
        }

        public GridLength BindingColumnsWidth =>
            (ColumnSettings.Count != 0)
                ? new GridLength(1, GridUnitType.Star)
                : new GridLength(1, GridUnitType.Auto);

        public Brush DefaultBorderColor { get; set; } = ConvertStringToBrush("#dcdfe6");

        public Brush DefaultTextColor { get; set; } = ConvertStringToBrush("#606266");
    }
}