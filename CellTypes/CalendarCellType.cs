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

namespace ElementUI
{
    public class CalendarCellTypeDesigner : CellTypeDesigner<CalendarCellType>, ISupportAutoSize
    {
        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var control = new CalendarCellTypeDrawingControl(drawingHelper, this.CellType);
            return control;
        }

        public override Size DragDropDefaultSize { get; set; } = new Size(512, 320);

        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            width ??= 550;
            height ??= 230;
            return (width, height);
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Calendar.png")]
    [Designer("ElementUI.CalendarCellTypeDesigner, ElementUI")]
    [OrderWeight((int)Utils.OrderWeight.Calendar)]
    public class CalendarCellType : ElementCellTypeBase, ICommandCellType, ISupportDefaultValue
    {
        private const string _valueList = "1|2|3|4|5|6|7";

        [Browsable(false)]
        [DiffJsonIgnore]
        public List<Command> CommandList
        {
            get
            {
                return ((CustomCommandObject)ValueChangedCommand)?.Commands;
            }
            set { }
        }

        [SRDisplayName(nameof(Resources.Common_DefaultValue))]
        [FormulaProperty(CanSelectResource = false)]
        public object DefaultValue { get; set; }

        [SRCategoryHeader(nameof(Resources.CalendarProjectCommand))]
        [SRDisplayName(nameof(Resources.CalendarCellType_CommandList))]
        [CustomCommandObject(IndentLevel = 1)]
        public object ValueChangedCommand { get; set; }

        public CommandExcuteKind CommandExcuteKind => CommandExcuteKind.OnValueChanged;

        [SRDisplayName(nameof(Resources.CalendarCellType_DBClickCommand))]
        [SRCustomCommandObject(InitParamProperties = "date", IndentLevel = 1, InitParamValues = nameof(Resources.CalendarCellType_DBClickCommand_InitParamValues))]
        public object DBClickCommand { get; set; }

        [SRCategoryHeader(nameof(Resources.CalendarScheduleCommand))]
        [SRDisplayName(nameof(Resources.CalendarCellType_ClickCommand))]
        [SRCustomCommandObject(InitParamProperties = "value|date|text", IndentLevel = 1, InitParamValues = nameof(Resources.CalendarCellType_Schedul_InitParamValues))]
        public object ScheduleClickCommand { get; set; }

        [SRDisplayName(nameof(Resources.CalendarCellType_DBClickCommand))]
        [SRCustomCommandObject(InitParamProperties = "value|date|text", IndentLevel = 1, InitParamValues = nameof(Resources.CalendarCellType_Schedul_InitParamValues))]
        public object ScheduleDBClickCommand { get; set; }

        [SRBindingDataSourceProperty(Columns = nameof(Resources.CalendarCellType_bindingOptions_Columns))]
        [SRDisplayName(nameof(Resources.CalendarCellType_bindingOptions))]
        public object bindingOptions { get; set; }

        [SRDisplayName(nameof(Resources.CalendarCellType_firstDayOfWeek))]
        [SRComboProperty(ValueList = _valueList, DisplayList = nameof(Resources.DatePickerCellType_firstDayWeek_DisplayList))]
        [DiffJsonIgnore]
        [SuppressMessage("属性注解", "活字格插件:DefaultValue", Justification = "<Pending>")]
        public int firstDayOfWeek { get; set; } = 1;

        public bool NeedFormatDefaultValue => true;

        public override string ToString()
        {
            return Resources.Calendar;
        }
        public override DiffUpdateInfo GetDiffUpdateInfo()
        {
            var result = base.GetDiffUpdateInfo();

            result.Properties = result.Properties.Append(
                new DiffAddPropertyInfo()
                {
                    PropertyName = Resources.DatePickerCellType_firstDayOfWeek,
                    PropertyValue = GetSelectorDisplay(firstDayOfWeek.ToString(), _valueList, Resources.DatePickerCellType_firstDayWeek_DisplayList)
                });

            return result;
        }
    }

    public class CalendarOptionItem
    {
        [SRDisplayName(nameof(Resources.CalendarCellType_date))]
        public string date { get; set; }

        [SRDisplayName(nameof(Resources.CalendarCellType_text))]
        public string text { get; set; }

    }
}
