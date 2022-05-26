using GrapeCity.Forguncy.Plugin;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;

namespace ElementUI.WpfControls
{
    public class CanVisitRoleListEditorSetting : EditorSetting
    {
        IBuilderContextBase _contextBase;
        public CanVisitRoleListEditorSetting(IBuilderContextBase contextBase)
        {
            _contextBase = contextBase;
        }
        public override DataTemplate GetDataTemplate()
        {
            DataTemplate cardLayout = new DataTemplate();
            FrameworkElementFactory spFactory = new FrameworkElementFactory(typeof(RoleListEditor));
            spFactory.SetValue(RoleListEditor.MarginProperty, new Thickness(9, 0, 0, 0));
            spFactory.SetValue(RoleListEditor.RolesProperty, _contextBase.UserServiceInfo.AllRoles);
            spFactory.SetValue(RoleListEditor.AuthenticationModeProperty, _contextBase.AuthenticationMode);
            cardLayout.VisualTree = spFactory;
            return cardLayout;
        }
    }
}
