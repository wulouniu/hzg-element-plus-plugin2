using GrapeCity.Forguncy.CellTypes;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;
using GrapeCity.Forguncy.Plugin;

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
            var viewModel = new TableDrawingControlViewModel(cellType);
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
            //if (viewModel.ShowOperationColumn)
            //{
            //    this.InitOperationColumnView();
            //}
        }

        private List<List<string>> CreateTableData()
        {
            var result = new List<List<string>>();

            for (int row = 1; row < _viewModel.RowCount; row++)
            {
                var rowData = new List<string>();
                _viewModel.ColumnSettings.ForEach(x =>
                {
                    rowData.Add("data");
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
                        tableCell.Background = new BrushConverter().ConvertFromString(_viewModel.StripeColor) as Brush;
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
                    (_viewModel.ShowHeader && row == 0) ? _viewModel.CellSize - 10 : _viewModel.CellSize,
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
                grid.ColumnDefinitions.Add(columnDefination);
            });
        }

        private Border CreateCellView(ColumnSetting column, bool isHeader)
        {

            var border = new Border()
            {
                BorderBrush = new SolidColorBrush((Color)ColorConverter.ConvertFromString(_viewModel.VerticalBorderColor)),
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
                textBlock.Foreground = new SolidColorBrush((Color)ColorConverter.ConvertFromString(_viewModel.HeaderColor));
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
                rowDefination.Height = new GridLength(row == 0 ? _viewModel.CellSize - 10 : _viewModel.CellSize, GridUnitType.Pixel);
                grid.RowDefinitions.Add(rowDefination);
                var cell = CreateCellView(new ColumnSetting { label = row == 0 ? string.Empty : row.ToString() }, false);

                if (_viewModel.Stripe && row != 0 && row % 2 == 0)
                {
                    cell.Background = new BrushConverter().ConvertFromString(_viewModel.StripeColor) as Brush;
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
                rowDefination.Height = new GridLength(row == 0 ? _viewModel.CellSize - 10 : _viewModel.CellSize, GridUnitType.Pixel);
                grid.RowDefinitions.Add(rowDefination);

                var cell = new Border()
                {
                    BorderBrush = new SolidColorBrush((Color)ColorConverter.ConvertFromString(_viewModel.VerticalBorderColor)),
                    BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
                };

                cell.Child = new CheckBox()
                {
                    Width = 14,
                    Height = 14,
                    VerticalAlignment = VerticalAlignment.Center,
                    BorderBrush = new SolidColorBrush((Color)ColorConverter.ConvertFromString("#dcdfe6")),
                    BorderThickness = new Thickness(1)
                };

                if (_viewModel.Stripe && row != 0 && row % 2 == 0)
                {
                    cell.Background = new BrushConverter().ConvertFromString(_viewModel.StripeColor) as Brush;
                }

                grid.Children.Add(cell);
                Grid.SetRow(cell, _viewModel.ShowHeader ? row : row - 1);
            }
        }

        //private void InitOperationColumnView()
        //{
        //    var grid = this.OperationColumnView;
        //    for (int row = _viewModel.ShowHeader ? 0 : 1; row < _viewModel.RowCount; row++)
        //    {
        //        var rowDefination = new RowDefinition();
        //        rowDefination.Height = new GridLength(row == 0 ? _viewModel.CellSize - 10 : _viewModel.CellSize, GridUnitType.Pixel);
        //        grid.RowDefinitions.Add(rowDefination);

        //        Border cell;
        //        if (row == 0)
        //        {
        //            cell = CreateCellView(new ColumnSetting() { label = "操作" }, true);
        //        }
        //        else
        //        {
        //            cell = new Border()
        //            {
        //                BorderBrush = new SolidColorBrush((Color)ColorConverter.ConvertFromString(_viewModel.VerticalBorderColor)),
        //                BorderThickness = new Thickness(0, 0, _viewModel.ShowVerticalBorder ? 1 : 0, 1)
        //            };

        //            var stackPanel = new StackPanel() { Orientation = Orientation.Horizontal };
        //            _viewModel.ActionButtons.ForEach(button =>
        //            {
        //                var btn = new Button() { Content = button.Name, Padding = new Thickness(10, 15, 10, 15) };
        //                stackPanel.Children.Add(btn);
        //            });
        //            cell.Child = stackPanel;
        //        }

        //        grid.Children.Add(cell);
        //        Grid.SetRow(cell, _viewModel.ShowHeader ? row : row - 1);
        //    }
        //}
    }

    public class TableDrawingControlViewModel { 
        
        public TableDrawingControlViewModel(TableCellType cellType) {
            ElementTableName = cellType.ElTableName;
            AutoGenerateColumnsByDataSource = cellType.autoGenerateColumnsByDataSource;
            if (AutoGenerateColumnsByDataSource)
            {
                ColumnSettings = cellType.bindingOptions.Columns.Select(x => new ColumnSetting() { label = x.ColumnName }).ToList();
            }
            else
            {
                ColumnSettings = cellType.columns.Select(x => x as ColumnSetting).ToList();
            }
            TableSize = cellType.size;
            ShowHeader = cellType.showHeader;
            FitColumnWidth = cellType.fit;
            ShowVerticalBorder = cellType.border;
            ShowIndexColumn = cellType.showIndexColumn;
            ShowSelectColumn = cellType.showSelectColumn;
            Stripe = cellType.stripe;
            ActionButtons = cellType.actionButtons.Select(x => x as ActionButton).ToList();
            OperationColumnWidth = cellType.operationColumnWidth;
            ShowOperationColumn = cellType.showActionButtons;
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

        public int RowCount { get; set; } = 10;

        public bool ShowIndexColumn { get; set; }

        public bool ShowSelectColumn { get; set; }

        public bool Stripe { get; set; }

        public string StripeColor { get; set; } = "#fafafa";

        public string VerticalBorderColor { get; set; } = "#ebeef5";

        public string HeaderColor { get; set; } = "#909399";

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
    }
}
