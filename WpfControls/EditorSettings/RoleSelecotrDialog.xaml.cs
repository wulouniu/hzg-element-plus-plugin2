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
    /// Interaction logic for RoleSelecotrDialog.xaml
    /// </summary>
    public partial class RoleSelecotrDialog : DialogUserControl
    {
        public RoleSelecotrDialog(List<string> canVisitroleList, List<string> allRoles, AuthenticationMode authenticationMode)
        {
            InitializeComponent();
            var viewModel = new RoleSelecotrDialogViewModel(canVisitroleList, allRoles, authenticationMode);

            this.DataContext = viewModel;
        }

        public RoleSelecotrDialogViewModel ViewModel
        {
            get
            {
                return this.DataContext as RoleSelecotrDialogViewModel;
            }
        }
        public override bool Validate()
        {
            if(ViewModel.Result.Count == 0)
            {
                MessageBox.Show(Properties.Resources.AtLeastSelectOneItem);
                return false;
            }
            return base.Validate();
        }
    }
    public class RoleSelecotrDialogViewModel : ModelBase
    {
        public RoleSelecotrDialogViewModel(List<string> canVisitroleList, List<string> allRoles, AuthenticationMode authenticationMode)
        {
            var roleList = this.RoleList;
            if (canVisitroleList?.Any() != true)
            {
                canVisitroleList = new List<string>() { DefaultRoleManager.FGC_Anonymous };
            }
            if (authenticationMode == AuthenticationMode.Forms || authenticationMode == AuthenticationMode.SecurityProvider)
            {
                roleList.Add(new RoleInfoViewModel(this)
                {
                    RoleValue = DefaultRoleManager.FGC_Anonymous,
                    RoleName = Properties.Resources.MenuItemsEditor_Anonymous,
                    CanVisit = canVisitroleList.FirstOrDefault(item => item == DefaultRoleManager.FGC_Anonymous) != null
                });
            }
            roleList.Add(new RoleInfoViewModel(this)
            {
                RoleValue = DefaultRoleManager.FGC_LoginUser,
                RoleName = Properties.Resources.MenuItemsEditor_LoginUser,
                CanVisit = canVisitroleList.FirstOrDefault(item => item == DefaultRoleManager.FGC_LoginUser || (authenticationMode == AuthenticationMode.Windows && item == DefaultRoleManager.FGC_Anonymous)) != null
            });

            foreach (var role in allRoles)
            {
                bool canVisit = true;
                if (canVisitroleList.FirstOrDefault(item => item == role) == null)
                {
                    canVisit = false;
                }
                roleList.Add(new RoleInfoViewModel(this)
                {
                    RoleValue = role,
                    RoleName = role,
                    CanVisit = canVisit
                });
            }
            UpdateCheckBoxStatus();
        }

        public List<RoleInfoViewModel> RoleList { get; set; } = new List<RoleInfoViewModel>();

        private bool? _allRoleCanVisit;
        public bool? AllRoleCanVisit
        {
            get
            {
                return _allRoleCanVisit;
            }
            set
            {
                if (_allRoleCanVisit != value)
                {
                    _allRoleCanVisit = value;
                    this.OnPropertyChanged();
                    foreach (var role in RoleList)
                    {
                        role.CanVisit = (bool)value;
                    }
                }
            }
        }

        internal void UpdateCheckBoxStatus()
        {
            var allCanVisit = RoleList.All(role => role.CanVisit);
            if (allCanVisit)
            {
                AllRoleCanVisit = true;
            }
            else
            {
                var allCantVisit = RoleList.All(role => !role.CanVisit);
                if (allCantVisit)
                {
                    _allRoleCanVisit = false;
                }
                else
                {
                    _allRoleCanVisit = null;
                }
            }
            this.OnPropertyChanged(nameof(AllRoleCanVisit));
        }

        public List<string> Result
        {
            get
            {
                return this.RoleList.Where(i => i.CanVisit).Select(i => i.RoleValue).ToList();
            }
        }
    }

    public class RoleInfoViewModel : ModelBase
    {
        RoleSelecotrDialogViewModel _owner;
        public RoleInfoViewModel(RoleSelecotrDialogViewModel owner)
        {
            _owner = owner;
        }

        private string _roleName;
        public string RoleName
        {
            get
            {
                return _roleName;
            }
            set
            {
                if (_roleName != value)
                {
                    _roleName = value;
                    this.OnPropertyChanged();
                }
            }
        }

        private string _roleValue;
        public string RoleValue
        {
            get
            {
                return _roleValue;
            }
            set
            {
                if (_roleValue != value)
                {
                    _roleValue = value;
                    this.OnPropertyChanged();
                }
            }
        }

        private bool _canVisit;
        public bool CanVisit
        {
            get
            {
                return _canVisit;
            }
            set
            {
                if (_canVisit != value)
                {
                    _canVisit = value;
                    this.OnPropertyChanged();
                    _owner.UpdateCheckBoxStatus();
                }
            }
        }
    }
}
