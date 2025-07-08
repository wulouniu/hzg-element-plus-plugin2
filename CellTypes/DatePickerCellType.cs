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
using GrapeCity.Forguncy.Plugin.Attributes;
using System.Diagnostics.CodeAnalysis;
using System.Drawing;

namespace ElementUI
{
    public class DatePickerCellTypeDesigner : CellTypeDesigner<DatePickerCellType>, ISupportPropertyInitialize, IStyleTemplate, ISupportAutoSize
    {
        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var cellStyle = StyleHelper.CreateStyleViewModel(cellInfo, drawingHelper);

            if (CellType.type.Contains("range"))
            {
                var control = new DateTimePickerDrawingControl(this.CellType, cellStyle, drawingHelper);
                return control;
            }
            else
            {
                var control = new InputBoxDrawingControl(cellInfo, drawingHelper, cellStyle, this.CellType);
                return control;
            }
        }

        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            this.CellType.startPlaceholder = Resources.DatePickerCellType_startPlaceholder_DefaultValue;
            this.CellType.rangeSeparator = Resources.DatePickerCellType_rangeSeparator_DefaultValue;
            this.CellType.endPlaceholder = Resources.DatePickerCellType_endPlaceholder_DefaultValue;
            this.CellType.DefautWeekFormat = Resources.Data_DefautWeekFormat;
        }

        public override System.Windows.Size DragDropDefaultSize { get; set; } = new System.Windows.Size(256, 32);

        public List<ImageValue> GetImageValues()
        {
            return new List<ImageValue>() { this.CellType.prefixIcon as ImageValue };
        }
        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            width ??= 207;
            height ??= 22;
            return (width, height);
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/DatePicker.png")]
    [Designer("ElementUI.DatePickerCellTypeDesigner, ElementUI")]
    [OrderWeight((int)Utils.OrderWeight.DatePicker)]
    public class DatePickerCellType : InputCellTypeBase, ISupportReadOnly, IExportCellTypeAsync
    {
        #region Override基类属性，仅仅是为了确保属性顺序
        public override List<Command> CommandList { get => base.CommandList; set => base.CommandList = value; }
        public override DataValidationLink DataValidationLink { get => base.DataValidationLink; set => base.DataValidationLink = value; }
        public override List<UIPermission> UIPermissions { get => base.UIPermissions; set => base.UIPermissions = value; }
        [FormulaProperty(CanSelectResource = false)]
        public override object DefaultValue { get => base.DefaultValue; set => base.DefaultValue = value; }
        public override SupportFeatures SupportFeatures => base.SupportFeatures | SupportFeatures.AllowSetTabOrder;
        #endregion

        private const string _valueList = "1|2|3|4|5|6|7";

        [SRDisplayName(nameof(Resources.DatePickerCellType_type))]
        [SRComboProperty(ValueList = "year|month|date|week|datetime|monthrange|daterange|datetimerange", DisplayList = nameof(Resources.DatePickerCellType_type_DisplayList))]
        public string type { get; set; } = "date";

        [SRDisplayName(nameof(Resources.DatePickerCellType_placeholder))]
        [FormulaProperty]
        public object placeholder { get; set; }

        [SRDisplayName(nameof(Resources.DatePickerCellType_startPlaceholder))]
        [FormulaProperty]
        public object startPlaceholder { get; set; }

        [SRDisplayName(nameof(Resources.DatePickerCellType_rangeSeparator))]
        [FormulaProperty]
        public object rangeSeparator { get; set; }

        [SRDisplayName(nameof(Resources.DatePickerCellType_endPlaceholder))]
        [FormulaProperty]
        public object endPlaceholder { get; set; }

        [SRDisplayName(nameof(Resources.DatePickerCellType_format))]
        [SRComboProperty(ValueList = nameof(Resources.DatePickerCellType_format_ValueList), IsSelectOnly = false)]
        public string format { get; set; }

        [SRComboProperty(ValueList = _valueList, DisplayList = nameof(Resources.DatePickerCellType_firstDayWeek_DisplayList))]
        [SRDisplayName(nameof(Resources.DatePickerCellType_firstDayOfWeek))]
        [DiffJsonIgnore]
        [SuppressMessage("属性注解", "活字格插件:DefaultValue", Justification = "<Pending>")]
        public int firstDayOfWeek { get; set; } = 1;

        private object _prefixIcon;

        [SRDisplayName(nameof(Resources.DatePickerCellType_prefixIcon))]
        [IconProperty]
        public object prefixIcon
        {
            get
            {
                return _prefixIcon;
            }
            set
            {
                if (value is ImageValue || value is null)
                {
                    _prefixIcon = value;
                }
            }
        }

        [SRCategoryHeader(nameof(Resources.Other))]
        [SRDisplayName(nameof(Resources.DatePickerCellType_clearable))]
        public bool clearable { get; set; }

        [SRDisplayName(nameof(Resources.DatePickerCellType_editable))]
        public bool editable { get; set; }

        [SRDisplayName(nameof(Resources.DatePickerCellType_ReadOnly))]
        public bool ReadOnly { get; set; }

        public override bool IsDisabled { get; set; }

        [Browsable(false)]
        public string DefautWeekFormat { get; set; }

        public override string ToString()
        {
            return Resources.DatePicker;
        }

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(rangeSeparator) || propertyName == nameof(startPlaceholder) || propertyName == nameof(endPlaceholder))
            {
                return type.Contains("range");
            }

            if (propertyName == nameof(placeholder))
            {
                return !type.Contains("range");
            }
            if (propertyName == nameof(firstDayOfWeek))
            {
                return type.Contains("date") || type == "week";
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }

        [SRDisplayName(nameof(Resources.DatePickerCellType_GetSelectedRange))]
        [RunTimeMethod]
        public DatePickerRangeResult GetSelectedRange()
        {
            return null;
        }

        public class DatePickerRangeResult
        {
            [SRDisplayName(nameof(Resources.DatePickerCellType_StartValue))]
            public int StartValue { get; set; }

            [SRDisplayName(nameof(Resources.DatePickerCellType_EndValue))]
            public int EndValue { get; set; }
        }

        public override bool GetRunTimeMethodVisible(string name)
        {
            if (name == nameof(GetSelectedRange))
            {
                return type.Contains("range");
            }
            return base.GetRunTimeMethodVisible(name);
        }

        public override DiffUpdateInfo GetDiffUpdateInfo()
        {
            var result = base.GetDiffUpdateInfo();

            if (type.Contains("date") || type == "week")
            {
                result.Properties = result.Properties.Append(
                    new DiffAddPropertyInfo()
                    {
                        PropertyName = Resources.DatePickerCellType_firstDayOfWeek,
                        PropertyValue = GetSelectorDisplay(firstDayOfWeek.ToString(), _valueList, Resources.DatePickerCellType_firstDayWeek_DisplayList)
                    });
            }

            return result;
        }
        public bool ExportPicture
        {
            get
            {
                return false;
            }
        }
        public async Task<ExportResultInfo> ExportToExcelAsync(ICellInfo targetCell, IExportContext context)
        {
            ExportResultInfo result = new ExportResultInfo();
            var formatString = format;
            if (string.IsNullOrEmpty(formatString))
            {
                switch (type)
                {
                    case "year":
                        formatString = "yyyy";
                        break;
                    case "month":
                        formatString = "yyyy-MM";
                        break;
                    case "date":
                        formatString = "yyyy-MM-dd";
                        break;
                    case "datetime":
                        formatString = "yyyy-MM-dd hh:mm:ss";
                        break;
                    case "week":
                        break;
                    case "monthrange":
                        break;
                    case "daterange":
                        break;
                    case "datetimerange":
                        break;
                    default:
                        break;
                }
            }
            result.ExportStyleInfos.Add(StylePropertyName.Formatter, new ExportFormatter(formatString));
            return await Task.FromResult(result);
        }
    }
    public class ExportFormatter : IGeneralForguncyFormatter
    {
        string _formatterStr;
        public ExportFormatter(string formatterStr)
        {
            _formatterStr = formatterStr;
        }
        public string FormatString => _formatterStr;

        public string Format(object obj, out Color? conditionalForeColor)
        {
            conditionalForeColor = null;
            return null;
        }

        public string Format(object value)
        {
            return null;
        }

        public IForguncyFormatter GetPreferredEditingFormatter(object value)
        {
            return null;
        }
    }
}
