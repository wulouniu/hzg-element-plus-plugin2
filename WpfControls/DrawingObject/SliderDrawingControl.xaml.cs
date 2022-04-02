using GrapeCity.Forguncy.CellTypes;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Globalization;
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

namespace ElementUI.WpfControls
{
    /// <summary>
    /// Interaction logic for SliderDrawingControl.xaml
    /// </summary>
    public partial class SliderDrawingControl : UserControl
    {
        public SliderDrawingControl(IDrawingHelper drawingHelper, SliderCellType cellType)
        {
            var viewModel = new SliderDrawingControlViewModel();
            viewModel.Disabled = cellType.IsDisabled;
            viewModel.ShowInput = cellType.showInput && !cellType.range;
            viewModel.Vertical = cellType.layout == "vertical";
            viewModel.ShowInputControls = cellType.showInputControls;
            viewModel.IsRange = cellType.range;
            viewModel.ShowStops = cellType.showStops;
            viewModel.BorderBrush = drawingHelper.GetBrush("Accent 1");
            this.DataContext = viewModel;
            InitializeComponent();
        }
    }

    public class SliderDrawingControlViewModel : ModelBase
    {
        private bool _showInput;

        public bool ShowInput
        {
            get
            {
                if (_disabled)
                {
                    return false;
                }
                return _showInput;
            }
            set
            {
                if (_showInput != value)
                {
                    _showInput = value;
                    if (_showInput == false)
                    {
                        IsRange = false;
                    }
                    OnPropertyChanged();
                    OnPropertyChanged(nameof(InputControlsVisibility));
                }
            }
        }

        private bool _vertical;

        public bool Vertical
        {
            get
            {
                return _vertical;
            }
            set
            {
                if (_vertical != value)
                {
                    _vertical = value;
                    OnPropertyChanged();
                }
            }
        }

        private bool _showInputControls;

        public bool ShowInputControls
        {
            get
            {
                if (_disabled)
                {
                    return false;
                }
                return _showInputControls;
            }
            set
            {
                if (_showInputControls != value)
                {
                    _showInputControls = value;
                    OnPropertyChanged();
                    OnPropertyChanged(nameof(InputControlsVisibility));
                }
            }
        }

        private bool _disabled;

        public bool Disabled
        {
            get
            {
                return _disabled;
            }
            set
            {
                _disabled = value;

                OnPropertyChanged();
                OnPropertyChanged(nameof(SliderBarColor));
            }
        }

        private bool _isRange;

        public bool IsRange
        {
            get
            {
                return _isRange;
            }
            set
            {
                _isRange = value;
                OnPropertyChanged();
            }
        }

        private bool _showStops;

        public bool ShowStops
        {
            get
            {
                if (_disabled)
                {
                    return false;
                }
                return _showStops;
            }
            set
            {
                _showStops = value;
                OnPropertyChanged();
            }
        }

        public string SliderBarColor
        {
            get
            {
                return Disabled ? "#C0C4CC" : BorderBrush.ToString();
            }
        }

        public ObservableCollection<string> _stops = new ObservableCollection<string>() { "", "", "" };

        public ObservableCollection<string> Stops
        {
            get
            {
                return _stops;
            }
            set
            {
                _stops = value;
                OnPropertyChanged();
            }
        }

        public bool InputControlsVisibility
        {
            get
            {
                return ShowInput && ShowInputControls;
            }
        }

        public Brush BorderBrush { get; set; }
    }

    public class BoolToVisibilityConverter : IValueConverter
    {

        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if ((bool)value)
            {
                return Visibility.Visible;
            }

            return Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            throw new NotImplementedException();
        }

    }

    public class BoolToVisibilityInverseConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if ((bool)value)
            {
                return Visibility.Collapsed;
            }

            return Visibility.Visible;
        }

        public object ConvertBack(object value, Type targetType, object parameter,
            System.Globalization.CultureInfo culture)
        {
            return null;
        }
    }

}
