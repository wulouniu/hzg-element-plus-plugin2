using ElementUI.WpfControls;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Commands;
using GrapeCity.Forguncy.Plugin;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using ElementUI.Properties;
using System.ComponentModel.DataAnnotations;

namespace ElementUI
{
    public class SelectCellTypeDesigner : CellTypeDesigner<SelectCellType>, ISupportPropertyInitialize, ISupportAutoSize
    {
        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var control = new InputBoxDrawingControl(cellInfo, drawingHelper, StyleHelper.CreateStyleViewModel(cellInfo, drawingHelper), this.CellType);

            return control;
        }

        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            string[] defaults = Resources.SelectCellType_defaultSetting.Split(',');
            foreach (var item in defaults)
            {
                this.CellType.options.Add(new NormalItem()
                {
                    value = item,
                    label = item,
                });
            }
            this.CellType.placeholder = Resources.SelectCellType_placeholder_DefaultValue;
            this.CellType.noDataText = Resources.SelectCellType_noDataText_DefaultValue;
            this.CellType.noMatchText = Resources.SelectCellType_noMatchText_DefaultValue;
            this.CellType.filterInServerOptions.loadingText = Resources.SelectCellType_loadingText_DefaultValue;
        }

        public override Size DragDropDefaultSize { get; set; } = new Size(256, 32);

        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            width ??= 44;
            height ??= 22;
            return (width, height);
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Select.png")]
    [OrderWeight((int)Utils.OrderWeight.Select)]
    [SupportUsingScope(PageScope.AllPCPage, ListViewScope.ListViewInPCPage)]
    [Designer("ElementUI.SelectCellTypeDesigner, ElementUI")]
    public class SelectCellType : InputCellTypeBase, IExportCellTypeAsync, IItemsExportCellType
    {
        #region Override基类属性，仅仅是为了确保属性顺序
        public override List<Command> CommandList { get => base.CommandList; set => base.CommandList = value; }
        public override DataValidationLink DataValidationLink { get => base.DataValidationLink; set => base.DataValidationLink = value; }
        public override List<UIPermission> UIPermissions { get => base.UIPermissions; set => base.UIPermissions = value; }
        [FormulaProperty(CanSelectResource = false)]
        public override object DefaultValue { get => base.DefaultValue; set => base.DefaultValue = value; }
        public override bool NeedFormatDefaultValue => true;
        public override SupportFeatures SupportFeatures => base.SupportFeatures | SupportFeatures.AllowSetFormat | SupportFeatures.AllowSetTabOrder;
        #endregion

        [SRDisplayName(nameof(Resources.SelectCellType_useBinding))]
        [BoolProperty]
        [MergableProperty(false)]
        public bool useBinding { get; set; } = false;

        [ListProperty(IndentLevel = 1)]
        [SRDisplayName(nameof(Resources.SelectCellType_options))]
        public List<NormalItem> options { get; set; } = new List<NormalItem>();

        [SRBindingDataSourceProperty(Columns = nameof(Resources.SelectCellType_bindingOptions_Columns), IndentLevel = 1)]
        [SRDisplayName(nameof(Resources.SelectCellType_bindingOptions))]
        public object bindingOptions { get; set; }

        [SRDisplayName(nameof(Resources.Select_AllowAddEmptyItem))]
        [BoolProperty]
        public bool AllowAddEmptyItem { get; set; }

        [SRDisplayName(nameof(Resources.Select_EmptyItemText))]
        [TextProperty(CanSelectResource = true)]
        public string EmptyItemLabel { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_placeholder))]
        [FormulaProperty]
        public object placeholder { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_noDataText))]
        [FormulaProperty]
        public object noDataText { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_multiple))]
        [BoolProperty]
        public bool multiple { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_collapseTags))]
        [BoolProperty]
        public bool collapseTags { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_multipleLimit))]
        [SRIntProperty(AllowNull = true, Min = 1, Watermark = nameof(Resources.NoLimit))]
        public int? multipleLimit { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_filterable))]
        [BoolProperty]
        public bool filterable { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_filterInServer))]
        [BoolProperty]
        public bool filterInServer { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_filterInServerOptions))]
        [ObjectProperty(ObjType = typeof(FilterInServerOptions), IndentLevel = 2)]
        public FilterInServerOptions filterInServerOptions { get; set; } = new FilterInServerOptions();

        [SRDisplayName(nameof(Resources.SelectCellType_reserveKeyword))]
        [SRDescription(nameof(Resources.SelectCellType_reserveKeyword_Description))]
        [BoolProperty]
        public bool reserveKeyword { get; set; } = false;

        [SRDisplayName(nameof(Resources.SelectCellType_allowCreate))]
        [BoolProperty]
        public bool allowCreate { get; set; } = false;

        [SRDisplayName(nameof(Resources.SelectCellType_noMatchText))]
        [FormulaProperty]
        public object noMatchText { get; set; }

        [SRCategoryHeader(nameof(Resources.Other))]
        [SRDisplayName(nameof(Resources.SelectCellType_clearable))]
        public bool clearable { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_IsDisabled))]
        public override bool IsDisabled { get; set; }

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
            if (propertyName == nameof(allowCreate) || propertyName == nameof(noMatchText))
            {
                return filterable;
            }
            if (propertyName == nameof(collapseTags) ||
                propertyName == nameof(multipleLimit))
            {
                return multiple;
            }
            if (propertyName == nameof(reserveKeyword))
            {
                return multiple && filterable;
            }
            if (propertyName == nameof(filterInServer))
            {
                return useBinding && filterable;
            }
            if (propertyName == nameof(filterInServerOptions))
            {
                return useBinding && filterable && filterInServer;
            }
            if (propertyName == nameof(AllowAddEmptyItem))
            {
                return useBinding;
            }
            if (propertyName == nameof(EmptyItemLabel))
            {
                return useBinding && AllowAddEmptyItem;
            }
            if (propertyName == nameof(noDataText))
            {
                return !AllowAddEmptyItem || !useBinding;
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }

        public override string ToString()
        {
            return Resources.Selector;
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
                    var emptyItemLabel =
                        (this.AllowAddEmptyItem && !string.IsNullOrEmpty(this.EmptyItemLabel)) ?
                        this.EmptyItemLabel : null;
                    this._exportHelper = new ItemsCellTypeExportHelper(this, emptyItemLabel);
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
                    var key = item.value?.ToString() ?? "";
                    if (!this._unBindingOptionsDic.ContainsKey(key))
                    {
                        this._unBindingOptionsDic.Add(key, item.label);
                    }
                }
            }
            return this._unBindingOptionsDic;
        }

        public async Task<ExportResultInfo> ExportToExcelAsync(ICellInfo targetCell, IExportContext context)
        {
            var result = await this.ExportHelper.ExportToExcelAsync(targetCell, context);
            return result;
        }

        #endregion

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.SelectCellType_SetDataSourceByStringArray))]
        [SRDescription(nameof(Resources.SelectCellType_SetDataSourceByStringArray_Description))]
        public void SetDataSourceByStringArray(
            [FormulaProperty(CanSelectResource = false)]
            [SRItemDisplayName(nameof(Resources.SelectCellType_dataSource))]
            [Required]
            string dataSource)
        {

        }


        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.SelectCellType_SetDataSourceByObjArray))]
        [SRDescription(nameof(Resources.SelectCellType_SetDataSourceByObjArray_Description))]
        public void SetDataSourceByObjArray(
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.SelectCellType_dataSource))]
                [Required]
                string dataSource,
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.SelectCellType_valueProperty))]
                [Required]
                string valueProperty = "value",
                [FormulaProperty(CanSelectResource = false)]
                [SRItemDisplayName(nameof(Resources.SelectCellType_labelProperty))]
                [Required]
                [SRDescription(nameof(Resources.SelectCellType_SetDataSourceByObjArray_labelProperty_Description))]
                string labelProperty = "label")
        {

        }

        [SRDisplayName(nameof(Resources.SelectCellType_Focus))]
        [RunTimeMethod]
        [SRDescription(nameof(Resources.SelectCellType_Focus_Description))]
        public void Focus()
        {
        }

        [SRDisplayName(nameof(Resources.MethodName_ReloadBindingItems))]
        [SRDescription(nameof(Resources.MethodName_ReloadBindingItems_Description))]
        [RunTimeMethod]
        public void ReloadBindingItems()
        {
        }

        [RunTimeMethod]
        [SRDisplayName(nameof(Resources.GetDisplayText))]
        public GetSelectedTextResult GetSelectedText()
        {
            return null;
        }
        public class GetSelectedTextResult
        {
            [FormulaProperty(CanSelectResource = false)]
            [SRDisplayName(nameof(Resources.DisplayText))]
            public object SelectedText { get; set; }
        }

        public override bool GetRunTimeMethodVisible(string name)
        {
            if (name == nameof(ReloadBindingItems))
            {
                return useBinding;
            }
            return base.GetRunTimeMethodVisible(name);
        }
    }

    internal interface IItemsExportCellType
    {
        bool useBinding { get; set; }
        object bindingOptions { get; set; }
        bool multiple { get; set; }
        Dictionary<string, object> GetUnBindingOptionsDic();
    }

    internal class ItemsCellTypeExportHelper
    {
        private readonly string _emptyItemLabel;
        private readonly IItemsExportCellType _cellType;

        public ItemsCellTypeExportHelper(IItemsExportCellType cellType,
            string emptyItemLabel = null) 
        {
            _cellType = cellType;
            _emptyItemLabel = emptyItemLabel;
        }

        private Dictionary<string, object> _bindingOptionsDic;
        private async Task<Dictionary<string, object>> GetBindingOptionsDicAsync(ICellInfo targetCell, IExportContext context)
        {
            var bindingDataSource = this._cellType.bindingOptions as IBindingDataSource;
            var valueBindingColumn = bindingDataSource?.Columns?.FirstOrDefault(c => c.ColumnName == "value")?.BindingInfo;
            var labelBindingColumn = bindingDataSource?.Columns?.FirstOrDefault(c => c.ColumnName == "label")?.BindingInfo;
            if (valueBindingColumn == null || labelBindingColumn == null)
            {
                return new Dictionary<string, object>();
            }

            if (this._bindingOptionsDic != null && targetCell.ListViewInfo != null)
            {
                return this._bindingOptionsDic;
            }

            var valueList = this.GetRequestValues(targetCell, context);
            if (this._bindingOptionsDic != null)
            {
                //非表格，repeater会来多次
                valueList = valueList
                    .Where(v => !this._bindingOptionsDic.ContainsKey(v?.ToString() ?? ""))
                    .ToHashSet<object>();
                if (valueList.Count == 0)
                {
                    return this._bindingOptionsDic;
                }
            }
            else
            {
                this._bindingOptionsDic = new Dictionary<string, object>();
            }

            var qureyInfo = new Dictionary<object, object>()
            {
                { valueBindingColumn, valueList.Count == 1 ? valueList.First() : valueList.ToList() }
            };

            var result = await context.ValueProvider.GetTableDataAsync(
                new List<object> { valueBindingColumn, labelBindingColumn },
                qureyInfo, true);

            foreach (var item in result.Select(r => r.Values))
            {
                var key = item.FirstOrDefault()?.ToString() ?? "";
                if (!this._bindingOptionsDic.ContainsKey(key))
                {
                    this._bindingOptionsDic.Add(key, item.LastOrDefault());
                }
            }

            if (this._emptyItemLabel != null && !this._bindingOptionsDic.ContainsKey(""))
            {
                this._bindingOptionsDic.Add("", this._emptyItemLabel);
            }

            return this._bindingOptionsDic;
        }

        private HashSet<object> GetRequestValues(ICellInfo targetCell, IExportContext context)
        {
            var valueList = targetCell.ListViewInfo == null ?
                null :
                context.ValueProvider.GetListViewColumnData(targetCell)?.ToHashSet();
            valueList ??= new HashSet<object> { targetCell.Value };

            if (this._cellType.multiple)
            {
                var valueHashSet = new HashSet<object>();
                foreach (var value in valueList)
                {
                    if (value is string text)
                    {
                        foreach (var item in text.Split(","))
                        {
                            valueHashSet.Add(item);
                        }
                    }
                    else
                    {
                        valueHashSet.Add(value);
                    }
                }
                valueList = valueHashSet;
            }

            return valueList;
        }

        public async Task<ExportResultInfo> ExportToExcelAsync(ICellInfo targetCell, IExportContext context)
        {
            var newValue = this._cellType.useBinding ?
                await this.GetExportBindingTextAsync(targetCell, context) :
                this.GetExportTextByValue(targetCell.Value, this._cellType.GetUnBindingOptionsDic());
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

        private async Task<object> GetExportBindingTextAsync(ICellInfo targetCell, IExportContext context)
        {
            var value = targetCell.Value;
            Dictionary<string, object> dic = null;
            if ((value == null || object.Equals(value, "")))
            {
                if (targetCell.ListViewInfo != null)
                {
                    dic = await this.GetBindingOptionsDicAsync(targetCell, context);
                }

                if (this._cellType.multiple)
                {
                    return "";
                }
                else if (this._emptyItemLabel != null)
                {
                    return this._emptyItemLabel;
                }
            }

            if (dic == null)
            {
                dic = await this.GetBindingOptionsDicAsync(targetCell, context);
            }
            return this.GetExportTextByValue(targetCell.Value, dic);
        }

        private object GetExportTextByValue(object value, Dictionary<string, object> keyValues)
        {
            if (this._cellType.multiple && value is string text && !object.Equals(text, ""))
            {
                var texts = text.Split(",").Select(v => this.GetOneItemTextByValue(v, keyValues));
                return string.Join(",", texts);
            }
            else
            {
                return this.GetOneItemTextByValue(value, keyValues);
            }
        }

        private object GetOneItemTextByValue(object value, Dictionary<string, object> keyValues)
        {
            if (keyValues.TryGetValue(value?.ToString() ?? "", out object text))
            {
                return text;
            }
            else
            {
                return value;
            }
        }
    }

    public class FilterInServerOptions : ObjectPropertyBase
    {
        [SRDisplayName(nameof(Resources.SelectCellType_defaultMaxOptionsCount))]
        [DefaultValue(0)]
        public int defaultMaxOptionsCount { get; set; } = 0;

        [SRDisplayName(nameof(Resources.SelectCellType_maxFilterResultCount))]
        [DefaultValue(500)]
        public int maxFilterResultCount { get; set; } = 500;

        [SRDisplayName(nameof(Resources.SelectCellType_matchMethod))]
        [SRComboProperty(ValueList = "contains|startWith", DisplayList = nameof(Resources.SelectCellType_matchMethod_DisplayList))]
        public string matchMethod { get; set; } = "contains";

        [SRDisplayName(nameof(Resources.SelectCellType_loadingText))]
        [FormulaProperty]
        public object loadingText { get; set; }
    }

    public class NormalItem
    {
        [SRDisplayName(nameof(Resources.Common_Value))]
        public string value { get; set; }

        [SRDisplayName(nameof(Resources.SelectCellType_label))]
        [TextProperty(CanSelectResource = true)]
        public string label { get; set; }
    }
}
