using System.Collections.Generic;
using GrapeCity.Forguncy.Plugin;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Windows;
using ElementUI.Properties;
using ElementUI.WpfControls;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Commands;
using Newtonsoft.Json;
using System.Threading.Tasks;

namespace ElementUI
{
    public class TreeSelectCellTypeDesigner : CellTypeDesigner<TreeSelectCellType>, ISupportPropertyInitialize, ISupportAutoSize
    {
        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var control = new InputBoxDrawingControl(cellInfo, drawingHelper,
                StyleHelper.CreateStyleViewModel(cellInfo, drawingHelper), this.CellType);
            return control;
        }

        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            var list = JsonConvert.DeserializeObject<List<TreeNode>>(Resources.DefaultTreeSource);
            CellType.options = list.OfType<ITreeNode>().ToList();
            CellType.placeholder = Resources.CascaderCellType_placeholder_DefaultValue;
        }

        public override Size DragDropDefaultSize { get; set; } = new Size(256, 32);

        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            width ??= 44;
            height ??= 22;
            return (width, height);
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/TreeSelect.png")]
    [OrderWeight((int)Utils.OrderWeight.TreeSelect)]
    [SupportUsingScope(PageScope.AllPCPage, ListViewScope.ListViewInPCPage)]
    [Designer("ElementUI.TreeSelectCellTypeDesigner, ElementUI")]
    public class TreeSelectCellType : InputCellTypeBase, IExportCellTypeAsync, IItemsExportCellType
    {
        #region Override基类属性，仅仅是为了确保属性顺序

        public override List<Command> CommandList
        {
            get => base.CommandList;
            set => base.CommandList = value;
        }

        public override DataValidationLink DataValidationLink
        {
            get => base.DataValidationLink;
            set => base.DataValidationLink = value;
        }

        public override List<UIPermission> UIPermissions
        {
            get => base.UIPermissions;
            set => base.UIPermissions = value;
        }

        [FormulaProperty(CanSelectResource = false)]
        public override object DefaultValue
        {
            get => base.DefaultValue;
            set => base.DefaultValue = value;
        }

        public override bool NeedFormatDefaultValue => true;

        public override SupportFeatures SupportFeatures => base.SupportFeatures | SupportFeatures.AllowSetFormat | SupportFeatures.AllowSetTabOrder;

        public override ListViewOptions ListViewOptions
        {
            get
            {
                return new ListViewOptions()
                {
                    AllowEdit = true,
                    AllowEnterEditMode = true,
                    AcceptsTextInput = true,
                    BindingDataSource = this.useBinding ? this.bindingOptions : null,
                    ValueFieldName = "value",
                    TextFieldName = "label",
                    ValueSeparator = this.multiple ? "," : null,
                    AutoCacheTextOnDemand = true
                };
            }
        }
        #endregion

        [SRDisplayName(nameof(Resources.SelectCellType_useBinding))]
        [BoolProperty]
        [MergableProperty(false)]
        public bool useBinding { get; set; } = false;

        [SRTreeProperty(IndentLevel = 1, NodeType = typeof(TreeNode),
            DefaultNodeName = nameof(Resources.CascaderCellType_options_DefaultNodeName))]
        [SRDisplayName(nameof(Resources.CascaderCellType_options))]
        public List<ITreeNode> options { get; set; } = new List<ITreeNode>();

        [SRBindingDataSourceProperty(Columns = nameof(Resources.CascaderCellType_bindingOptions_Columns),
            IndentLevel = 1, IsIdPidStructure = true, TreeIdColumnName = "value", TreePidColumnName = "parentValue")]
        [SRDisplayName(nameof(Resources.CascaderCellType_bindingOptions))]
        public object bindingOptions { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_placeholder))]
        [FormulaProperty]
        public object placeholder { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_multiple))]
        [BoolProperty]
        public bool multiple { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_collapseTags))]
        [BoolProperty]
        public bool collapseTags { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_multipleLimit))]
        [SRIntProperty(AllowNull = true, Min = 1, Watermark = nameof(Resources.NoLimit))]
        public int? multipleLimit { get; set; }

        [SRDisplayName(nameof(Resources.TreeSelect_TreeSettings))]
        [ObjectProperty(ObjType = typeof(TreeSettings))]
        public TreeSettings TreeSettings { get; set; } = new TreeSettings();

        [SRCategoryHeader(nameof(Resources.Other))]
        [SRDisplayName(nameof(Resources.CascaderCellType_checkStrictly))]
        [SRDescription(nameof(Resources.CascaderCellType_checkStrictly_Description))]
        [DefaultValue(false)]
        public bool checkStrictly { get; set; } = false;

        [SRDisplayName(nameof(Resources.SelectCellType_filterable))]
        public bool filterable { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_clearable))]
        public bool clearable { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_IsDisabled))]
        public override bool IsDisabled { get; set; }

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(options))
            {
                return !useBinding;
            }

            if (propertyName == nameof(bindingOptions))
            {
                return useBinding;
            }

            if (propertyName == nameof(collapseTags))
            {
                return multiple;
            }

            // element's bug: multipleLimit cannot work properly while show checkbox.
            // https://github.com/element-plus/element-plus/issues/11952
            if (propertyName == nameof(multipleLimit))
            {
                return multiple && !TreeSettings.showCheckBox;
            }

            return base.GetDesignerPropertyVisible(propertyName);
        }

        public override string ToString()
        {
            return Resources.TreeSelect;
        }

        #region IExportCellTypeAsync
        public bool ExportPicture => false;

        private ItemsCellTypeExportHelper _exportHelper;
        private ItemsCellTypeExportHelper ExportHelper
        {
            get
            {
                if (_exportHelper == null)
                {
                    this._exportHelper = new ItemsCellTypeExportHelper(this);
                }
                return this._exportHelper;
            }
        }

        private Dictionary<string, object> _unBindingOptionsDic;
        public Dictionary<string, object> GetUnBindingOptionsDic()
        {
            if (this._unBindingOptionsDic == null)
            {
                this._unBindingOptionsDic = new Dictionary<string, object>();
                foreach (var item in this.options)
                {
                    FillUnBindingOptionsDic(this._unBindingOptionsDic, item as TreeNode);
                }
            }
            return this._unBindingOptionsDic;
        }

        private void FillUnBindingOptionsDic(Dictionary<string, object> dic, TreeNode treeNode)
        {
            if (treeNode == null)
            {
                return;
            }

            var key = treeNode.value?.ToString() ?? "";
            if (!this._unBindingOptionsDic.ContainsKey(key))
            {
                this._unBindingOptionsDic.Add(key, treeNode.label);
            }
            
            if (treeNode.children != null)
            {
                foreach (var child in treeNode.children)
                {
                    FillUnBindingOptionsDic(dic, child);
                }
            }
        }

        public async Task<ExportResultInfo> ExportToExcelAsync(ICellInfo targetCell, IExportContext context)
        {
            var result = await this.ExportHelper.ExportToExcelAsync(targetCell, context);
            return result;
        }

        #endregion

        #region Run Time Method

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.CascaderCellType_SetDataSourceByObjTree))]
        [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByObjTree_Description))]
        public void SetDataSourceByObjTree(
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))] [Required]
            string dataSource,
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
            [SRDescription(nameof(Resources.CascaderCellType_valueProperty_Description))]
            [Required]
            string valueProperty = "value",
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
            [SRDescription(nameof(Resources.CascaderCellType_labelProperty_Description))]
            string labelProperty = "label",
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_childrenProperty))]
            [SRDescription(nameof(Resources.CascaderCellType_childrenProperty_Description))]
            [Required]
            string childrenProperty = "children")
        {
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable))]
        [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_Description))]
        public void SetDataSourceByIdPidTable(
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))] [Required]
            string dataSource,
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))] [Required]
            string valueProperty = "value",
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
            [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_labelProperty_Description))]
            string labelProperty = "label",
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.CascaderCellType_parentValue))] [Required]
            string parentValue = "parentValue")
        {
        }

        [SRDisplayName(nameof(Resources.MethodName_ReloadBindingItems))]
        [SRDescription(nameof(Resources.MethodName_ReloadBindingItems_Description))]
        [RunTimeMethod]
        public void ReloadBindingItems()
        {
        }

        public override bool GetRunTimeMethodVisible(string name)
        {
            if (name == nameof(ReloadBindingItems))
            {
                return useBinding;
            }

            return base.GetRunTimeMethodVisible(name);
        }

        #endregion
    }

    public class TreeSettings : ObjectPropertyBase
    {
        [SRDisplayName(nameof(Resources.TreeSelect_indent))]
        [DefaultValue(16)]
        public int indent { get; set; } = 16;

        [SRDisplayName(nameof(Resources.TreeSelect_highlightCurrent))]
        [DefaultValue(true)]
        public bool highlightCurrent { get; set; } = true;

        [SRDisplayName(nameof(Resources.TreeSelect_defaultExpandAll))]
        public bool defaultExpandAll { get; set; }

        [SRDisplayName(nameof(Resources.TreeSelect_expandOnClickNode))]
        [SRDescription(nameof(Resources.TreeSelect_expandOnClickNode_Desc))]
        [DefaultValue(true)]
        public bool expandOnClickNode { get; set; } = true;

        [SRDisplayName(nameof(Resources.TreeSelect_accordion))]
        public bool accordion { get; set; }

        [SRDisplayName(nameof(Resources.TreeSelect_showCheckbox))]
        public bool showCheckBox { get; set; }
    }
}