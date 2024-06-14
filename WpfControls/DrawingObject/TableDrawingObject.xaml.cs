using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Plugin;
using System.Collections.Generic;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Shapes;
using static ElementUI.WpfControls.VirtualizedTableDrawingControl;

namespace ElementUI.WpfControls
{
    /// <summary>
    /// Interaction logic for TableDrawingObject.xaml
    /// </summary>
    public partial class TableDrawingControl : UserControl
    {
        private TableDrawingControlViewModel _viewModel;

        public TableDrawingControl(CellTypeViewModelStyle cellStyle, TableCellType cellType, IDrawingHelper drawingHelper)
        {
            var viewModel = new TableDrawingControlViewModel(cellType, drawingHelper);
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
                _viewModel.ColumnSettings.ForEach(x =>
                {
                    rowData.Add(Properties.Resources.TableCellType_SampleData);
                });
                result.Add(rowData);
            }

            return result;
        }

        private void InitTableView()
        {
            var grid = this.TableView;
            InitTableRowAndColumn(grid);
            var tableData = CreateTableData();

            if (_viewModel.ShowHeader)
            {
                int gridColumn = 0;
                _viewModel.ColumnSettings.ForEach(x =>
                {
                    var tableCell = CreateCellView(x, true);
                    grid.Children.Add(tableCell);
                    Grid.SetRow(tableCell, 0);
                    Grid.SetColumn(tableCell, gridColumn);
                    gridColumn++;
                });
            }

            for (int row = 1; row < _viewModel.RowCount; row++)
            {
                var rowData = tableData[row - 1];
                int columnNum = 0;
                _viewModel.ColumnSettings.ForEach(x =>
                {
                    var column = x.Clone() as ColumnSetting;
                    column.label = rowData[columnNum];
                    column.headerAlign = column.align;
                    var tableCell = CreateCellView(column, false);
                    grid.Children.Add(tableCell);
                    Grid.SetRow(tableCell, _viewModel.ShowHeader ? row : row - 1);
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
                    (_viewModel.ShowHeader && row == 0) ? _viewModel.SmallerCellSize : _viewModel.CellSize,
                    GridUnitType.Pixel
                );
                grid.RowDefinitions.Add(rowDefination);
            }

            _viewModel.ColumnSettings.ForEach(columnSetting =>
            {
                var columnDefination = new ColumnDefinition();
                if (columnSetting.width != null)
                {
                    columnDefination.Width = new GridLength((int)columnSetting.width, GridUnitType.Pixel);
                }
                else if (_viewModel.FitColumnWidth)
                {
                    columnDefination.Width = new GridLength(1, GridUnitType.Star);
                }
                else
                {
                    columnDefination.Width = new GridLength(1, GridUnitType.Auto);
                }
                if (columnSetting.minWidth != null)
                {
                    columnDefination.MinWidth = (int)columnSetting.minWidth;
                }
                grid.ColumnDefinitions.Add(columnDefination);
            });
        }

        private Border CreateCellView(ColumnSetting column, bool isHeader)
        {

            var border = new Border()
            {
                BorderBrush = _viewModel.VerticalBorderColor,
                BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
            };
            var headerAlign = TextAlignment.Center;
            if (column.headerAlign == "left")
            {
                headerAlign = TextAlignment.Left;
            }
            else if (column.headerAlign == "right")
            {
                headerAlign = TextAlignment.Right;
            }
            var textBlock = new TextBlock()
            {
                Text = column.label,
                TextAlignment = headerAlign,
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

        private void InitIndexColumnView()
        {
            var grid = this.IndexColumnView;
            grid.Width = _viewModel.CellSize;

            for (int row = _viewModel.ShowHeader ? 0 : 1; row < _viewModel.RowCount; row++)
            {
                var rowDefination = new RowDefinition();
                rowDefination.Height = new GridLength(row == 0 ? _viewModel.SmallerCellSize : _viewModel.CellSize, GridUnitType.Pixel);
                grid.RowDefinitions.Add(rowDefination);
                var cell = CreateCellView(new ColumnSetting { label = row == 0 ? string.Empty : row.ToString() }, false);

                if (_viewModel.Stripe && row != 0 && row % 2 == 0)
                {
                    cell.Background = _viewModel.StripeColor;
                }

                grid.Children.Add(cell);
                Grid.SetRow(cell, _viewModel.ShowHeader ? row : row - 1);
            }
        }

        private void InitSelectColumnView()
        {
            var grid = this.SelectColumnView;
            grid.Width = _viewModel.CellSize;
            for (int row = _viewModel.ShowHeader ? 0 : 1; row < _viewModel.RowCount; row++)
            {
                var rowDefination = new RowDefinition();
                rowDefination.Height = new GridLength(row == 0 ? _viewModel.SmallerCellSize : _viewModel.CellSize, GridUnitType.Pixel);
                grid.RowDefinitions.Add(rowDefination);

                var cell = new Border()
                {
                    BorderBrush = _viewModel.VerticalBorderColor,
                    BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
                };

                cell.Child = new CheckBox()
                {
                    Width = 16,
                    Height = 16,
                    VerticalAlignment = VerticalAlignment.Center,
                    BorderBrush = _viewModel.DefaultBorderColor,
                    BorderThickness = new Thickness(1)
                };

                if (_viewModel.Stripe && row != 0 && row % 2 == 0)
                {
                    cell.Background = _viewModel.StripeColor;
                }

                grid.Children.Add(cell);
                Grid.SetRow(cell, _viewModel.ShowHeader ? row : row - 1);
            }
        }

        private void InitOperationColumnView(IDrawingHelper drawingHelper)
        {
            var grid = this.OperationColumnView;
            for (int row = _viewModel.ShowHeader ? 0 : 1; row < _viewModel.RowCount; row++)
            {
                var rowDefination = new RowDefinition();
                rowDefination.Height = new GridLength(row == 0 ? _viewModel.SmallerCellSize : _viewModel.CellSize, GridUnitType.Pixel);
                grid.RowDefinitions.Add(rowDefination);

                Border cell;
                var verticalBorder = _viewModel.ShowVerticalBorder ? 1 : 0;
                if (row == 0)
                {
                    cell = CreateCellView(new ColumnSetting() { label = Properties.Resources.TableCellType_OperationColumnName }, true);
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
                        var bg = drawingHelper.GetBrush(button.styleType);
                        if (button.type == "button")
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

                            if (button.shape == "round")
                            {
                                border.CornerRadius = new CornerRadius(15);
                            }
                            else if (button.shape == "circle")
                            {
                                border.CornerRadius = new CornerRadius(30, 30, 30, 30);
                            }
                            border.Child = buttonContent;
                            stackPanel.Children.Add(border);
                        }
                        else if (button.type == "link")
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
                                imageControl.Width = button.iconWidth;
                                imageControl.Height = button.iconHeight;
                                imageControl.VerticalAlignment = VerticalAlignment.Center;
                                stackPanel.Children.Add(imageControl);
                            }
                        }
                    });
                    cell.Child = stackPanel;
                }

                grid.Children.Add(cell);
                Grid.SetRow(cell, _viewModel.ShowHeader ? row : row - 1);
            }
        }

        private FrameworkElement GetButtonIcon(ActionButton button, IDrawingHelper drawingHelper)
        {
            var imageValue = button.icon as ImageValue;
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

    public class TableDrawingControlViewModel
    {

        public Dictionary<string, Brush> ColorMapper { get; set; } = new Dictionary<string, Brush>();

        public TableDrawingControlViewModel(TableCellType cellType, IDrawingHelper drawingHelper)
        {
            ElementTableName = cellType.ElTableName;
            AutoGenerateColumnsByDataSource = cellType.autoGenerateColumnsByDataSource;

            //新逻辑合并数据源和自定义列，同步新的列名和排除隐藏列
            var columnList = new List<ColumnSetting>();
            if (cellType.bindingOptions != null)
            {
                foreach (var item in cellType.bindingOptions?.Columns)
                {
                    var columnSetting = cellType.columns.OfType<ColumnSetting>().FirstOrDefault(c => c.dataColumnName == item.ColumnName);
                    if (columnSetting != null)
                    {
                        if (!columnSetting.hide)
                            columnList.Add(new ColumnSetting() { label = columnSetting.label });
                    }
                    else
                    {
                        columnList.Add(new ColumnSetting() { label = item.ColumnName });
                    }

                };
            }
            else
            {
                foreach (ColumnSetting item in cellType.columns.Cast<ColumnSetting>())
                {
                    if (!item.hide)
                        columnList.Add(item);
                };
            }

            ColumnSettings = columnList.ToList();
            //新逻辑结束

            if (ColumnSettings == null)
            {
                ColumnSettings = new List<ColumnSetting>();
            }
            else
            {
                var maxColumnCount = (int)drawingHelper.GetImageCellSize().Width / 60 + 1;
                if (ColumnSettings.Count > maxColumnCount)
                {
                    ColumnSettings = ColumnSettings.Take(maxColumnCount).Append(new ColumnSetting() { label = ". . ." }).ToList();
                }
            }
            TableSize = cellType.size;
            ShowHeader = cellType.showHeader;
            FitColumnWidth = cellType.fit;
            ShowVerticalBorder = cellType.border;
            ShowIndexColumn = cellType.showIndexColumn;
            ShowSelectColumn = cellType.showSelectColumn;
            Stripe = cellType.stripe;
            ActionButtons = cellType.actionButtons.Select(x => x as ActionButton).ToList();
            OperationColumnWidth = cellType.showActionButtons ? cellType.operationColumnWidth : 0;
            ShowOperationColumn = cellType.showActionButtons;
            RowCount = (int)drawingHelper.GetImageCellSize().Height * 2 / 3 / CellSize + 1;
        }

        private static Brush ConvertStringToBrush(string color)
        {
            return new SolidColorBrush((Color)ColorConverter.ConvertFromString(color));
        }

        public bool AutoGenerateColumnsByDataSource { get; set; }

        public string ElementTableName { get; set; }

        public List<ColumnSetting> ColumnSettings { get; set; }

        public string TableSize { get; set; }

        public bool ShowHeader { get; set; }

        public bool FitColumnWidth { get; set; }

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
            get
            {
                return CellSize - 10;
            }
        }

        public int RowCount { get; set; }

        public bool ShowIndexColumn { get; set; }

        public bool ShowSelectColumn { get; set; }

        public bool Stripe { get; set; }

        public Brush StripeColor { get; set; } = ConvertStringToBrush("#fafafa");

        public Brush VerticalBorderColor { get; set; } = ConvertStringToBrush("#ebeef5");

        public Brush HeaderColor { get; set; } = ConvertStringToBrush("#909399");

        public List<ActionButton> ActionButtons { get; set; }

        public bool ShowOperationColumn { get; set; }

        public int? OperationColumnWidth { get; set; }

        public GridLength OprColumnWidth
        {
            get
            {
                return new GridLength(OperationColumnWidth ?? 200, GridUnitType.Pixel);
            }
        }

        public GridLength BindingColumnsWidth
        {
            get
            {
                return (FitColumnWidth && ColumnSettings.Count != 0) ? new GridLength(1, GridUnitType.Star) : new GridLength(1, GridUnitType.Auto);
            }
        }

        public Brush DefaultBorderColor { get; set; } = ConvertStringToBrush("#dcdfe6");

        public Brush DefaultTextColor { get; set; } = ConvertStringToBrush("#606266");
    }
}
