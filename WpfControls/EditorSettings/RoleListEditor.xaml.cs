using GrapeCity.Forguncy.Plugin;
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

namespace ElementUI.WpfControls
{
    /// <summary>
    /// Interaction logic for RoleListEditor.xaml
    /// </summary>
    public partial class RoleListEditor : UserControl
    {
        public RoleListEditor()
        {
            InitializeComponent();

            this.DataContextChanged += RoleListEditor_DataContextChanged;
        }

        #region Roles

        public static readonly DependencyProperty RolesProperty =
                     DependencyProperty.Register(
                         "Roles",
                         typeof(List<string>),
                         typeof(RoleListEditor),
                         new PropertyMetadata(null, OnRolesChangedChunk));

        public List<string> Roles
        {
            get { return (List<string>)GetValue(RolesProperty); }
            set { SetValue(RolesProperty, value); }
        }

        private static void OnRolesChangedChunk(DependencyObject sender, DependencyPropertyChangedEventArgs e)
        {
            (sender as RoleListEditor).OnRolesChanged(e);
        }
        List<string> _roles;
        protected virtual void OnRolesChanged(DependencyPropertyChangedEventArgs e)
        {
            _roles = e.NewValue as List<string>;
        }

        #endregion

        #region AuthenticationMode

        AuthenticationMode _authenticationMode = AuthenticationMode.Forms;
        public static readonly DependencyProperty AuthenticationModeProperty =
                     DependencyProperty.Register(
                         "AuthenticationMode",
                         typeof(AuthenticationMode),
                         typeof(RoleListEditor),
                         new PropertyMetadata(AuthenticationMode.Forms, OnAuthenticationModeChangedChunk));

        public AuthenticationMode AuthenticationMode
        {
            get { return (AuthenticationMode)GetValue(AuthenticationModeProperty); }
            set { SetValue(AuthenticationModeProperty, value); }
        }

        private static void OnAuthenticationModeChangedChunk(DependencyObject sender, DependencyPropertyChangedEventArgs e)
        {
            (sender as RoleListEditor).OnAuthenticationModeChanged(e);
        }
        protected virtual void OnAuthenticationModeChanged(DependencyPropertyChangedEventArgs e)
        {
            _authenticationMode = (AuthenticationMode)e.NewValue;
        }

        #endregion


        private void RoleListEditor_DataContextChanged(object sender, DependencyPropertyChangedEventArgs e)
        {
            if (this.DataContext == null)
            {
                return;
            }

            var propertySetting = this.DataContext as IEditorSettingsDataContext;
            if (propertySetting == null)
            {
                return;
            }
            var value = propertySetting.Value as List<string>;
            var viewModel = new RoleListEditorViewModel();
            viewModel.AuthenticationMode = this._authenticationMode;
            viewModel.CanVisitRoles = value;
            this.root.DataContext = viewModel;
        }

        public RoleListEditorViewModel ViewModel
        {
            get
            {
                return this.root.DataContext as RoleListEditorViewModel;
            }
        }

        private void Hyperlink_Click(object sender, RoutedEventArgs e)
        {
            var dialogWindow = new DialogWindow();
            var control = new RoleSelecotrDialog(ViewModel.CanVisitRoles, _roles, _authenticationMode);
            dialogWindow.DialogControl = control;
            dialogWindow.Width = 500;
            dialogWindow.Height = 300;
            dialogWindow.ResizeMode = ResizeMode.CanResize;
            dialogWindow.Title = Properties.Resources.NavMenuCellType_Permission;
            if (dialogWindow.ShowDialog() == true)
            {
                var propertySetting = this.DataContext as IEditorSettingsDataContext;
                if (propertySetting == null)
                {
                    return;
                }
                propertySetting.Value = control.ViewModel.Result;
                this.ViewModel.CanVisitRoles = control.ViewModel.Result;
            }
        }
    }
    public class RoleListEditorViewModel : ModelBase
    {
        private string _displayText = Properties.Resources.MenuItemsEditor_Anonymous;
        public string DisplayText
        {
            get
            {
                return this._displayText;
            }
            set
            {
                if (_displayText != value)
                {
                    this._displayText = value;
                    this.OnPropertyChanged();
                }
            }
        }

        public AuthenticationMode AuthenticationMode { get; set; }

        private List<string> _canVisitRoles;
        public List<string> CanVisitRoles
        {
            get
            {
                return this._canVisitRoles;
            }
            set
            {
                if (_canVisitRoles != value)
                {
                    this._canVisitRoles = value;
                    this.OnPropertyChanged();
                }

                var emptyStr = this.AuthenticationMode == AuthenticationMode.Windows ? Properties.Resources.MenuItemsEditor_LoginUser : Properties.Resources.MenuItemsEditor_Anonymous;
                if (value?.Any() == true)
                {
                    var list = new List<string>();
                    foreach (var item in _canVisitRoles)
                    {
                        if(item == DefaultRoleManager.FGC_LoginUser)
                        {
                            list.Add(Properties.Resources.MenuItemsEditor_LoginUser);
                        }
                        else if(item == DefaultRoleManager.FGC_Anonymous)
                        {
                            list.Add(emptyStr);
                        }
                        else
                        {
                            list.Add(item);
                        }
                    }
                    this.DisplayText = string.Join("\r\n", list.Distinct());
                }
                else
                {
                    this.DisplayText = emptyStr;
                }
            }
        }
    }
}
