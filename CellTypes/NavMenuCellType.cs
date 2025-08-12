using ElementUI.WpfControls.DrawingObject;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Commands;
using GrapeCity.Forguncy.Plugin;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Windows;
using ElementUI.Properties;
using ElementUI.WpfControls;
using GrapeCity.Forguncy.Plugin.Attributes;

namespace ElementUI
{
    public class NavMenuCellTypeDesigner : CellTypeDesigner<NavMenuCellType>, ISupportPropertyInitialize, IStyleTemplate, ISupportAutoSize
    {
        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var control = new NavMenuDrawingControl(this.CellType, drawingHelper);

            return control;
        }

        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            var list = JsonConvert.DeserializeObject<List<MenuNode>>(Properties.Resources.DefaultTreeSource);
            foreach (var item in list)
            {
                item.expend = true; // 默认展开一层
            }
            this.CellType.options = list.OfType<ITreeNode>().ToList();
            this.CellType.backgroundColor = "#ffffff";
            this.CellType.HideBorder = true;
        }

        public override Size DragDropDefaultSize { get; set; } = new Size(224, 384);

        private List<ImageValue> GetImageValues(IEnumerable<MenuNode> menuNodes)
        {
            var list = new List<ImageValue>();

            if (menuNodes?.Any() != true)
            {
                return list;
            }

            foreach (var item in menuNodes)
            {
                list.Add(item.icon);
                list.AddRange(GetImageValues(item.children?.OfType<MenuNode>()));
            }

            return list;
        }


        public List<ImageValue> GetImageValues()
        {
            return GetImageValues(CellType.options?.OfType<MenuNode>());
        }
        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            if(this.CellType.mode == "vertical")
            {
                width ??= 150;
                height ??= 300;
            }
            else
            {
                width ??= 300;
                height ??= 60;
            }
            return (width, height);
        }
    }

    public class MenuNodeDesigner : ObjectDesigner
    {
		public override bool GetDesignerPropertyVisible(string propertyName, IBuilderContextBase contextBase)
		{
            if (propertyName == nameof(MenuNode.CanVisitRoleList))
            {
                return contextBase.PermissionMode == PermissionMode.Role;
			}
			if (propertyName == nameof(MenuNode.CanVisitPermissionGroupList))
			{
				return contextBase.PermissionMode == PermissionMode.PermissionGroup;
			}
			return base.GetDesignerPropertyVisible(propertyName, contextBase);
		}

		public override EditorSetting GetEditorSetting(PropertyDescriptor property, IBuilderContextBase contextBase)
        {
            if (property.Name == nameof(MenuNode.CanVisitRoleList))
            {
                return new RolePermissionEditorSetting();
            }
			if (property.Name == nameof(MenuNode.CanVisitPermissionGroupList))
			{
				return new PermissionGroupEditorSetting();
			}
			return base.GetEditorSetting(property, contextBase);
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/NavMenu.png")]
    [OrderWeight((int)Utils.OrderWeight.NavMenu)]
    [Designer("ElementUI.NavMenuCellTypeDesigner, ElementUI")]
    public class NavMenuCellType : ElementCellTypeBase, ISupportUIPermission
    {
        [SRDisplayName(nameof(Resources.NavMenuCellType_SelectCommand))]
        [SRCustomCommandObject(
            InitParamProperties = "value|label|parentId",
            InitParamValues = nameof(Resources.NavMenuCellType_SelectCommand_InitParamValues),
            BindingDataSourceWithCustomColumnsPropertyName = nameof(bindingOptions))]
        public CustomCommandObject SelectCommand { get; set; }

        public bool HideBorder { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_ClicktCommand))]
        [SRCustomCommandObject(InitParamProperties = "value|label|parentId",
            InitParamValues = nameof(Resources.NavMenuCellType_SelectCommand_InitParamValues),
            BindingDataSourceWithCustomColumnsPropertyName = nameof(bindingOptions))]
        public CustomCommandObject ClickCommand { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_useBinding))]
        [BoolProperty]
        [MergableProperty(false)]
        public bool useBinding { get; set; } = false;

        [SRTreeProperty(IndentLevel = 1, NodeType = typeof(MenuNode), DefaultNodeName = nameof(Resources.NavMenuCellType_options_DefaultNodeName))]
        [SRDisplayName(nameof(Resources.NavMenuCellType_options))]
        public List<ITreeNode> options { get; set; } = new List<ITreeNode>();

        [SRBindingDataSourceProperty(
            Columns = nameof(Resources.NavMenuCellType_bindingOptions_Columns),
            IndentLevel = 1,
            IsIdPidStructure = true,
            TreeIdColumnName = "value",
            TreePidColumnName = "parentValue",
            AllowAddCustomColumns = true)]
        [SRDisplayName(nameof(Resources.NavMenuCellType_bindingOptions))]
        public object bindingOptions { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_mode))]
        [SRRadioGroupProperty(ValueList = "vertical|horizontal", DisplayList = nameof(Resources.NavMenuCellType_mode_DisplayList))]
        [DiffDefaultValueInclude]
        public string mode { get; set; } = "vertical";

        [SRDisplayName(nameof(Resources.NavMenuCellType_collapse))]
        [SRDescription(nameof(Resources.NavMenuCellType_Collapse_Description))]
        [BoolProperty]
        public bool collapse { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_collapseTransition))]
        [BoolProperty]
        public bool collapseTransition { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_uniqueOpened))]
        [BoolProperty]
        public bool uniqueOpened { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_DefaultExpansion))]
        [SRComboProperty(ValueList = "expand|collapse", DisplayList = nameof(Resources.NavMenuCellType_DefaultExpansion_DisplayName))]
        public string DefaultExpansion { get; set; } = "expand";

        [SRDisplayName(nameof(Resources.NavMenuCellType_menuTrigger))]
        [SRComboProperty(ValueList = "hover|click", DisplayList = nameof(Resources.NavMenuCellType_menuTrigger_DisplayList))]
        public string menuTrigger { get; set; } = "hover";

        string _theme = "light";
        [SRDisplayName(nameof(Resources.NavMenuCellType_theme))]
        [SRComboProperty(ValueList = "light|dark|custom", DisplayList = nameof(Resources.NavMenuCellType_theme_DisplayList))]
        public string theme
        {
            get
            {
                return _theme;
            }
            set
            {
                if (_theme != value)
                {
                    if (_theme == "custom")
                    {
                        lastCustomBackgroundColor = backgroundColor;
                        lastCustomTextColor = textColor;
                        lastCustomActiveTextColor = activeTextColor;
                    }

                    _theme = value;
                    if (_theme == "light")
                    {
                        backgroundColor = "#ffffff";
                        textColor = "#303133";
                        activeTextColor = "Accent 1";
                    }
                    else if (_theme == "dark")
                    {
                        backgroundColor = "#545c64";
                        textColor = "#fff";
                        activeTextColor = "#ffd04b";
                    }
                    else if (_theme == "custom")
                    {
                        backgroundColor = lastCustomBackgroundColor ?? backgroundColor;
                        textColor = lastCustomTextColor ?? textColor;
                        activeTextColor = lastCustomActiveTextColor ?? activeTextColor;
                    }
                }
            }
        }

        [Browsable(false)]
        public string lastCustomBackgroundColor { get; set; }
        [Browsable(false)]
        public string lastCustomTextColor { get; set; }
        [Browsable(false)]
        public string lastCustomActiveTextColor { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_backgroundColor))]
        [ColorProperty(SupportNoFill = true)]
        public string backgroundColor { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_textColor))]
        [ColorProperty]
        public string textColor { get; set; } = "#303133";

        [SRDisplayName(nameof(Resources.NavMenuCellType_activeTextColor))]
        [ColorProperty]
        public string activeTextColor { get; set; } = "Accent 1";

        [Browsable(false)]
        [SaveJsonIgnore]
        [PageMetadataJsonIgnore]
        public List<UIPermission> UIPermissions
        {
            get
            {
                if (useBinding)
                {
                    return new List<UIPermission>();
                }
                var permission = new UIPermission()
                {
                    Scope = UIPermissionScope.Visible,
                    Enabled = true,
                    Ignore = true,
                    AllowRoles = new List<string>() { DefaultRoleManager.FGC_Anonymous },
                    AllowPermissionGroups = [],
                    Children = GetSubUIPermisison(this.options.OfType<MenuNode>().ToList())
                };

                return new List<UIPermission>() { permission };
            }
            set
            {
                //When get server ui permissions will set values
                var visiblePermission = value?.FirstOrDefault(item => item.Scope == UIPermissionScope.Visible);
                if (visiblePermission == null)
                {
                    return;
                }
                SetSubUIPermission(this.options?.OfType<MenuNode>().ToList(), visiblePermission.Children);
            }
        }

        private void SetSubUIPermission(List<MenuNode> menuItems, List<SubUIPermission> uiPermissions)
        {
            if (menuItems == null || uiPermissions == null)
            {
                return;
            }

            var doMigratingList = new List<SubUIPermission>(uiPermissions);
            foreach (var item in menuItems)
            {
                var permission = doMigratingList.FirstOrDefault(p => p.Name == item.label);
                if (permission == null)
                {
                    continue;
                }

                // Because the menu has the same name, you need to remove it from the list each time you query the result
                doMigratingList.Remove(permission);
                //Find menu item with same name
                item.CanVisitRoleList.Clear();
                var allowRoles = permission.AllowRoles;
                if (allowRoles != null)
                {
                    item.CanVisitRoleList.AddRange(allowRoles);
                }
				item.CanVisitPermissionGroupList.Clear();
				var allowPermissionGroup = permission.AllowPermissionGroups;
				if (allowPermissionGroup != null)
				{
					item.CanVisitPermissionGroupList.AddRange(allowPermissionGroup);
				}

				SetSubUIPermission(item.children, permission.Children);
            }
        }

        private List<SubUIPermission> GetSubUIPermisison(List<MenuNode> items)
        {
            var list = new List<SubUIPermission>();
            foreach (var item in items)
            {
                var itemPermission = new SubUIPermission()
                {
                    Name = item.label,
                    AllowRoles = item.CanVisitRoleList.Select(r => r).ToList(),
                    AllowPermissionGroups = item.CanVisitPermissionGroupList.Select(r => r).ToList()
                };

                if (item.children?.Any() == true)
                {
                    itemPermission.Children = GetSubUIPermisison(item.children);
                }
                list.Add(itemPermission);
            }

            return list;
        }


        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(backgroundColor) ||
                propertyName == nameof(textColor) ||
                propertyName == nameof(activeTextColor))
            {
                return theme == "custom";
            }
            if (propertyName == nameof(options))
            {
                return !useBinding;
            }
            if (propertyName == nameof(menuTrigger))
            {
                return mode == "horizontal";
            }
            if (propertyName == nameof(collapseTransition))
            {
                return mode == "vertical";
            }
            if (propertyName == nameof(bindingOptions))
            {
                return useBinding;
            }
            if (propertyName == nameof(collapse) ||
                propertyName == nameof(uniqueOpened))
            {
                return mode == "vertical";
            }
            if (propertyName == nameof(DefaultExpansion))
            {
                return mode == "vertical" && !uniqueOpened && useBinding;
            }

            if (propertyName == nameof(HideBorder))
            {
                return false;
            }

            return base.GetDesignerPropertyVisible(propertyName);
        }

        public override string ToString()
        {
            return Resources.NavMenu;
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.CascaderCellType_SetDataSourceByObjTree))]
        [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByObjTree_Description))]
        public void SetDataSourceByObjTree(
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
                [Required]
                string dataSource,
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
                [Required]
                string valueProperty = "value",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
                [SRDescription(nameof(Resources.NavMenuCellType_labelProperty_Description))]
                string labelProperty = "label",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_childrenProperty))]
                [Required]
                string childrenProperty = "children",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.IconProperty))]
                string iconProperty = "icon"
                )
        {

        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable))]
        [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_Description))]
        public void SetDataSourceByIdPidTable(
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
                [Required]
                string dataSource,
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
                [Required]
                string valueProperty = "value",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
                string labelProperty = "label",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_parentValue))]
                [Required]
                string parentValue = "parentValue",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.IconProperty))]
                string iconProperty = "icon")
        {

        }

        [SRDisplayName(nameof(Resources.NavMenuCellType_GetSelectPath))]
        [RunTimeMethod]
        [SRDescription(nameof(Resources.NavMenuCellType_GetSelectPath_Description))]
        public GetSelectPathResult GetSelectPath(
            [SRComboProperty(ValueList ="valuePath|labelPath", DisplayList =nameof(Resources.NavMenuCellType_GetSelectPath_DisplayList))]
            [SRItemDisplayName(nameof(Resources.NavMenuCellType_type))]
            string type = "valuePath")
        {
            return null;
        }

        [SRDisplayName(nameof(Resources.MethodName_ReloadBindingItems))]
        [SRDescription(nameof(Resources.MethodName_ReloadBindingItems_Description))]
        [RunTimeMethod]
        public void ReloadBindingItems()
        {
        }
        [SRDisplayName(nameof(Resources.NavMenuCellType_SetCollapse))]
        [RunTimeMethod]
        public void SetCollapse([BoolProperty][SRItemDisplayName(nameof(Resources.NavMenuCellType_SetCollapse_Collapse))] bool collapse = true)
        {

        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.HideItems_Display))]
        public void HideItems(
            [SRItemDisplayName(nameof(Resources.HideItemsParam_Items))]
            [SRDescription(nameof(Resources.HideItemsParam_ItemsDescription))]
            [FormulaProperty(CanSelectResource = false)]
            object items)
        {
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.ShowItems_Display))]
        public void ShowItems(
            [SRItemDisplayName(nameof(Resources.HideItemsParam_Items))]
            [SRDescription(nameof(Resources.HideItemsParam_ItemsDescription))]
            [FormulaProperty(CanSelectResource = false)]
            object items)
        {
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.RunTimeMethod_SetBadge))]
        public void SetBadge(
            [SRItemDisplayName(nameof(Resources.RunTimeMethod_SetBadge_itemValue))]
            [FormulaProperty(CanSelectResource = false)]
            string itemValue,
            [SRItemDisplayName(nameof(Resources.RunTimeMethod_SetBadge_badgeValue))]
            string badgeValue)
        {

        }

        public override bool GetRunTimeMethodVisible(string name)
        {
            if (name == nameof(ReloadBindingItems))
            {
                return useBinding;
            }
            if (name == nameof(SetCollapse))
            {
                return mode == "vertical";
            }
            return base.GetRunTimeMethodVisible(name);
        }

        public class GetSelectPathResult
        {
            [FormulaProperty(CanSelectResource = false)]
            [SRDisplayName(nameof(Resources.NavMenuCellType_PathArray))]
            public object PathArray { get; set; }
        }
    }


    [Designer("ElementUI.MenuNodeDesigner, ElementUI")]
    public class MenuNode : TreeNodeBase<MenuNode>
    {
        public MenuNode()
        {
            CanVisitRoleList = new List<string>()
            {
                DefaultRoleManager.FGC_Anonymous
            };
		}

        public override string value { get => base.value; set => base.value = value; }
        [TextProperty(CanSelectResource = true)]
        public override string label { get => base.label; set => base.label = value; }


        [SRDisplayName(nameof(Resources.NavMenuCellType_icon))]
        [IconProperty(SupportUseCellColor = true)]
        public ImageValue icon { get; set; }

        [SRDisplayName(nameof(Resources.NavMenuCellType_notification))]
        [FormulaProperty]
        public object notification { get; set; }

        private List<string> _canVisitRoleList;

        [PageMetadataJsonIgnore]
        [SRDisplayName(nameof(Resources.Permission))]
        [JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
        [DiffRoleList]
        public List<string> CanVisitRoleList
        {
            get
            {
                if (_canVisitRoleList == null)
                {
                    _canVisitRoleList = new List<string>();
                }

                return _canVisitRoleList;
            }
            set
            {
                if (value == null)
                {
                    _canVisitRoleList = new List<string>()
                    {
                        DefaultRoleManager.FGC_Anonymous
                    };
                }
                else
                {
                    _canVisitRoleList = value;
                }
            }
        }


		private List<string> _canVisitPermissionGroupList;

		[PageMetadataJsonIgnore]
		[SRDisplayName(nameof(Resources.Permission))]
		[JsonProperty(ObjectCreationHandling = ObjectCreationHandling.Replace)]
		[DiffRoleList]
		public List<string> CanVisitPermissionGroupList
		{
			get
			{
				if (_canVisitPermissionGroupList == null)
				{
					_canVisitPermissionGroupList = new List<string>();
				}

				return _canVisitPermissionGroupList;
			}
			set
			{
				_canVisitPermissionGroupList = value;
			}
		}

		[SRDisplayName(nameof(Resources.NavMenuCellType_expend))]
        public bool expend { get; set; }
    }

    public class DefaultRoleManager
    {
        public static readonly string FGC_Anonymous = "FGC_Anonymous";
        public static readonly string FGC_LoginUser = "FGC_LoginUser";
    }
}
