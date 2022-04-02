using System;
using System.Collections.Generic;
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

namespace ElementUI.WpfControls.DrawingObject
{
    /// <summary>
    /// Interaction logic for NavMenuDrawingControl.xaml
    /// </summary>
    public partial class NavMenuDrawingControl : UserControl
    {
        public NavMenuDrawingControl(NavMenuCellType navMenu)
        {
            var viewModel = new NavMenuDrawingControlViewModel();
            viewModel.Mode = navMenu.mode;
            this.DataContext = viewModel;
            InitializeComponent();
        }
    }

    public class NavMenuDrawingControlViewModel
    {
        public bool Vertical { get; set; }

        public string Mode
        {
            get
            {
                return Vertical ? "vertical" : "horizontal";
            }
            set
            {
                if (value == "vertical")
                {
                    Vertical = true;
                }
                else if (value == "horizontal")
                {
                    Vertical = false;
                }
            }
        }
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
