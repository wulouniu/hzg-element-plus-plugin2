using ElementUI.WpfControls;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Commands;
using GrapeCity.Forguncy.Plugin;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using ElementUI.Properties;
using GrapeCity.Forguncy.Plugin.Attributes;

namespace ElementUI
{
    public class CascaderCellTypeDesigner : CellTypeDesigner<CascaderCellType>, ISupportPropertyInitialize, ISupportAutoSize
    {
        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var control = new InputBoxDrawingControl(cellInfo, drawingHelper, StyleHelper.CreateStyleViewModel(cellInfo, drawingHelper), this.CellType);
            return control;
        }

        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            var list = JsonConvert.DeserializeObject<List<TreeNode>>(Properties.Resources.DefaultTreeSource);
            this.CellType.options = list.OfType<ITreeNode>().ToList();
            this.CellType.placeholder = Resources.CascaderCellType_placeholder_DefaultValue;
            this.CellType.separator = "/";
        }

        public override Size DragDropDefaultSize { get; set; } = new Size(256, 32);

        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            width ??= 207;
            height ??= 22;
            return (width, height);
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Cascader.png")]
    [OrderWeight((int)Utils.OrderWeight.Cascader)]
    [SupportUsingScope(PageScope.AllPCPage, ListViewScope.ListViewInPCPage)]
    [Designer("ElementUI.CascaderCellTypeDesigner, ElementUI")]
    public class CascaderCellType : InputCellTypeBase, IExportCellTypeAsync
    {
        #region Override基类属性，仅仅是为了确保属性顺序
        public override List<Command> CommandList { get => base.CommandList; set => base.CommandList = value; }
        public override DataValidationLink DataValidationLink { get => base.DataValidationLink; set => base.DataValidationLink = value; }
        public override List<UIPermission> UIPermissions { get => base.UIPermissions; set => base.UIPermissions = value; }
        [FormulaProperty(CanSelectResource = false)]
        public override object DefaultValue { get => base.DefaultValue; set => base.DefaultValue = value; }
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
                    AutoCacheTextOnDemand = false
                };
            }
        }
        #endregion

        [SRDisplayName(nameof(Resources.CascaderCellType_useBinding))]
        [BoolProperty]
        [MergableProperty(false)]
        public bool useBinding { get; set; } = false;

        [SRTreeProperty(IndentLevel = 1, NodeType = typeof(TreeNode), DefaultNodeName = nameof(Resources.CascaderCellType_options_DefaultNodeName))]
        [SRDisplayName(nameof(Resources.CascaderCellType_options))]
        public List<ITreeNode> options { get; set; } = new List<ITreeNode>();

        [SRBindingDataSourceProperty(Columns = nameof(Resources.CascaderCellType_bindingOptions_Columns), IndentLevel = 1, IsIdPidStructure = true, TreeIdColumnName = "value", TreePidColumnName = "parentValue")]
        [SRDisplayName(nameof(Resources.CascaderCellType_bindingOptions))]
        public object bindingOptions { get; set; }
        [SRDisplayName(nameof(Resources.CascaderCellType_expandTrigger))]
        [DiffDefaultValueInclude]
        public ExpendTrigger expandTrigger { get; set; } = ExpendTrigger.Click;

        [SRDisplayName(nameof(Resources.CascaderCellType_placeholder))]
        [FormulaProperty]
        public object placeholder { get; set; }

        [SRDisplayName(nameof(Resources.CascaderCellType_separator))]
        [FormulaProperty(CanSelectResource = false)]
        public object separator { get; set; }

        [SRDisplayName(nameof(Resources.CascaderCellType_multiple))]
        [BoolProperty]
        public bool multiple { get; set; }

        [BoolProperty]
        [SRDisplayName(nameof(Resources.CascaderCellType_collapseTags))]
        public bool collapseTags { get; set; }

        [SRDisplayName(nameof(Resources.Cascader_TagType))]
        [SRComboProperty(ValueList = "success|info|warning|danger", DisplayList = nameof(Resources.Cascader_TagType_DisplayList))]
        public string tagType { get; set; } = "info";

        [SRCategoryHeader(nameof(Resources.Other))]
        [SRDisplayName(nameof(Resources.CascaderCellType_checkStrictly))]
        [SRDescription(nameof(Resources.CascaderCellType_checkStrictly_Description))]
        [DefaultValue(false)]
        public bool checkStrictly { get; set; } = false;

        [SRDisplayName(nameof(Resources.CascaderCellType_showAllLevels))]
        [DefaultValue(true)]
        public bool showAllLevels { get; set; } = true;

        [SRDisplayName(nameof(Resources.CascaderCellType_emitPath))]
        public bool emitPath { get; set; }

        [SRDisplayName(nameof(Resources.CascaderCellType_filterable))]
        public bool filterable { get; set; }

        [SRDisplayName(nameof(Resources.CascaderCellType_clearable))]
        public bool clearable { get; set; }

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
            if (propertyName == nameof(tagType))
            {
                return multiple;
            }
            if (propertyName == nameof(emitPath))
            {
                return !multiple;
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }

        public override string ToString()
        {
            return Resources.Cascader;
        }

        #region IExportCellTypeAsync
        public bool ExportPicture => false;

        private CascaderCellTypeExportHelper _exportHelper;
        private CascaderCellTypeExportHelper ExportHelper
        {
            get
            {
                if (_exportHelper == null)
                {
                    this._exportHelper = new CascaderCellTypeExportHelper(this);
                }
                return this._exportHelper;
            }
        }

        public async Task<ExportResultInfo> ExportToExcelAsync(ICellInfo targetCell, IExportContext context)
        {
            var result = await this.ExportHelper.ExportToExcelAsync(targetCell, context);
            return result;
        }

        #endregion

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
                [SRItemDisplayName(nameof(Resources.CascaderCellType_dataSource))]
                [Required]
                string dataSource,
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_valueProperty))]
                [Required]
                string valueProperty = "value",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_labelProperty))]
                [SRDescription(nameof(Resources.CascaderCellType_SetDataSourceByIdPidTable_labelProperty_Description))]
                string labelProperty = "label",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.CascaderCellType_parentValue))]
                [Required]
                string parentValue = "parentValue")
        {

        }

        [SRDisplayName(nameof(Resources.CascaderCellType_GetCheckedNodes))]
        [RunTimeMethod]
        public GetCheckedNodesResult GetCheckedNodes(
            [SRItemDisplayName(nameof(Resources.CascaderCellType_leafOnly))]
            bool leafOnly = false)
        {
            return null;
        }

        [SRDisplayName(nameof(Resources.MethodName_ReloadBindingItems))]
        [SRDescription(nameof(Resources.MethodName_ReloadBindingItems_Description))]
        [RunTimeMethod]
        public void ReloadBindingItems()
        {
        }
        public override bool GetRunTimeMethodVisible(string name)
        {
            if (name == nameof(GetCheckedNodes))
            {
                return multiple;
            }
            if (name == nameof(ReloadBindingItems))
            {
                return useBinding;
            }
            return base.GetRunTimeMethodVisible(name);
        }

        public class GetCheckedNodesResult
        {
            [FormulaProperty(CanSelectResource = false)]
            [SRDisplayName(nameof(Resources.CascaderCellType_CheckedItems))]
            public object CheckedItems { get; set; }
        }

    }

    public enum ExpendTrigger
    {
        [SRDescription(nameof(Resources.CascaderCellType_Click))]
        Click,
        [SRDescription(nameof(Resources.CascaderCellType_Hover))]
        Hover
    }

    public class CascaderBindingTreeItem : ICloneable
    {
        [SRDisplayName(nameof(Resources.CascaderCellType_value))]
        public string value { get; set; }
        [SRDisplayName(nameof(Resources.CascaderCellType_label))]
        public string label { get; set; }
        [SRDisplayName(nameof(Resources.CascaderCellType_parentValue))]
        public string parentValue { get; set; }

        public object Clone()
        {
            return PluginUtilities.CommonClone(this);
        }
    }

    public class TreeNode : TreeNodeBase<TreeNode>
    {

    }

    public class TreeNodeBase<T> : ITreeNode, ICloneable where T : ITreeNode
    {
        [SRDisplayName(nameof(Resources.CascaderCellType_value))]
        [Required]
        public virtual string value { get; set; }
        [SRDisplayName(nameof(Resources.CascaderCellType_label))]
        [Required]
        [TextProperty(CanSelectResource = true)]
        public virtual string label { get; set; }

        [SRDisplayName(nameof(Resources.Children_Diff))]
        public List<T> children { get; set; } = new List<T>();

        public bool ShouldSerializechildren()
        {
            return children.Count != 0;
        }

        string ITreeNode.Text
        {
            get
            {
                return label;
            }
            set
            {
                if (label == this.value)
                {
                    this.value = value;
                }
                label = value;
            }
        }

        IEnumerable<ITreeNode> ITreeNode.Children
        {
            get
            {
                return children as IEnumerable<ITreeNode>;
            }
            set
            {
                children = value.OfType<T>().ToList();
            }
        }

        public object Clone()
        {
            return PluginUtilities.CommonClone(this);
        }
    }

    internal class ParentAndLabel
    {
        public object Parent { get; set; }
        public object Label { get; set; }
    }

    internal class CascaderCellTypeExportHelper
    {
        private readonly CascaderCellType _cellType;

        public CascaderCellTypeExportHelper(CascaderCellType cellType)
        {
            _cellType = cellType;
        }

        private Dictionary<string, ParentAndLabel> _unbindingOptionsDic;
        private Dictionary<string, ParentAndLabel> GetUnbindingOptionsDic()
        {
            if (this._unbindingOptionsDic == null)
            {
                this._unbindingOptionsDic = new Dictionary<string, ParentAndLabel>();

                this._cellType.options?.ForEach(option =>
                {
                    this.FillUnbindingOptionsDic(option as TreeNode, this._unbindingOptionsDic, null);
                });
            }

            return this._unbindingOptionsDic;
        }

        private void FillUnbindingOptionsDic(TreeNode treeNode, Dictionary<string, ParentAndLabel> dic, object parentValue)
        {
            if (treeNode == null)
            {
                return;
            }

            var key = treeNode.value?.ToString() ?? "";
            if (!dic.ContainsKey(key))
            {
                dic.Add(key, new ParentAndLabel()
                {
                    Label = treeNode.label,
                    Parent = parentValue,
                });
            }

            if (treeNode.children != null)
            {
                foreach (var child in treeNode.children)
                {
                    FillUnbindingOptionsDic(child, dic, treeNode.value);
                }
            }
        }

        private Dictionary<string, ParentAndLabel> _bindingOptionsDic;
        private async Task<Dictionary<string, ParentAndLabel>> GetBindingOptionsDicAsync(IExportContext context)
        {
            if (this._bindingOptionsDic != null)
            {
                return this._bindingOptionsDic;
            }

            this._bindingOptionsDic = new Dictionary<string, ParentAndLabel>();

            var bindingDataSource = this._cellType.bindingOptions as IBindingDataSource;
            if (bindingDataSource?.Columns == null)
            {
                return this._bindingOptionsDic;
            }

            var valueBindingColumn = bindingDataSource.Columns.FirstOrDefault(c => c.ColumnName == "value")?.BindingInfo;
            var labelBindingColumn = bindingDataSource.Columns.FirstOrDefault(c => c.ColumnName == "label")?.BindingInfo;
            var parentBindingColumn = bindingDataSource.Columns.FirstOrDefault(c => c.ColumnName == "parentValue")?.BindingInfo;
            if (valueBindingColumn == null || labelBindingColumn == null)
            {
                return this._bindingOptionsDic;
            }

            var result = await context.ValueProvider.GetTableDataAsync(
                new List<object> { valueBindingColumn, labelBindingColumn, parentBindingColumn },
                null, true);

            foreach (var item in result.Select(r => r.Values))
            {
                var key = item.FirstOrDefault()?.ToString() ?? "";
                if (!this._bindingOptionsDic.ContainsKey(key))
                {
                    this._bindingOptionsDic.Add(key, new ParentAndLabel()
                    {
                        Label = item.ElementAt(1),
                        Parent = parentBindingColumn == null ? null : item.ElementAt(2),
                    });
                }
            }

            return this._bindingOptionsDic;
        }

        public async Task<ExportResultInfo> ExportToExcelAsync(ICellInfo targetCell, IExportContext context)
        {
            var separator = context.EvaluateFormula(this._cellType.separator?.ToString())?.ToString();
            var newValue = this._cellType.useBinding ?
                await this.GetExportBindingTextAsync(targetCell, context, separator) :
                this.GetExportTextByValue(targetCell.Value, this.GetUnbindingOptionsDic(), separator);
            if (newValue == targetCell.Value)
            {
                return null;
            }
            else
            {
                return new ExportResultInfo()
                {
                    ExportValue = newValue
                };
            }
        }

        private async Task<object> GetExportBindingTextAsync(ICellInfo targetCell, IExportContext context, string separator)
        {
            var dic = await this.GetBindingOptionsDicAsync(context);
            return this.GetExportTextByValue(targetCell.Value, dic, separator);
        }

        private object GetExportTextByValue(object value, Dictionary<string, ParentAndLabel> keyValues, string separator)
        {
            if (value is string text && !object.Equals(text, ""))
            {
                if (this._cellType.multiple)
                {
                    var texts = text.Split(",").Select(v => this.GetOneItemTextByValue(v, keyValues, separator));
                    return string.Join(",", texts);
                }
                else if (this._cellType.emitPath)
                {
                    value = text.Split(",").LastOrDefault();
                }
            }

            return this.GetOneItemTextByValue(value, keyValues, separator);
        }

        private object GetOneItemTextByValue(object value, Dictionary<string, ParentAndLabel> keyValues, string separator)
        {
            if (keyValues.TryGetValue(value?.ToString() ?? "", out ParentAndLabel node))
            {
                if (this._cellType.showAllLevels)
                {
                    var labels = new List<object>() { node.Label };
                    var parentValue = node.Parent;
                    var nodeValue = value;
                    while (parentValue != null && !object.Equals(parentValue, "") && !object.Equals(parentValue, nodeValue))
                    {
                        if (keyValues.TryGetValue(parentValue?.ToString() ?? "", out ParentAndLabel parentNode))
                        {
                            labels.Insert(0, parentNode.Label);
                            nodeValue = parentValue;
                            parentValue = parentNode.Parent;
                        }
                        else
                        {
                            break;
                        }
                    }
                    return string.Join(separator, labels);
                }
                else
                {
                    return node.Label;
                }
            }
            else
            {
                return value;
            }
        }
    }
}
