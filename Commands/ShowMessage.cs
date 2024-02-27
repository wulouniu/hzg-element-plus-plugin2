using GrapeCity.Forguncy.Plugin;
using System.ComponentModel;
using ElementUI.Properties;
using GrapeCity.Forguncy.CellTypes;

namespace ElementUI.Commands
{
    public class ShowMessageCommandDesigner : CommandDesignerBase<ShowMessage>
    {
        public override string Validate()
        {
            if (!IsValidNumberFormula(Command.Duration, 0))
            {
                return string.Format(Resources.NumberFormualValidMsg_GreaterThanOrEqualToZero,
                    Resources.ShowMessage_Duration);
            }

            if (!IsValidNumberFormula(Command.Offset))
            {
                return string.Format(Resources.NumberFormualValidMsg, Resources.ShowMessage_Offset);
            }

            return base.Validate();
        }
    }

    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Message.png")]
    [SRDisplayName(nameof(Resources.ShowMessage_ShowMessage))]
    [SupportLanguageScope(LanguageScope.All)]
    [Designer("ElementUI.Commands.ShowMessageCommandDesigner, ElementUI")]
    public class ShowMessage : ELCommandBase
    {
        [FormulaProperty]
        [SearchableProperty]
        [SRDisplayName(nameof(Resources.ShowMessage_Message))]
        [DefaultValue(null)]
        public object Message { get; set; }

        [SearchableProperty]
        [SRDisplayName(nameof(Resources.ShowMessage_Type))]
        [SRComboProperty(ValueList = "success|warning|info|error", DisplayList = nameof(Resources.Type_DisplayList))]
        public string Type { get; set; } = "info";

        [FormulaProperty(CanSelectResource = false)]
        [SearchableProperty]
        [SRDisplayName(nameof(Resources.ShowMessage_Duration))]
        [SRDescription(nameof(Resources.ShowMessage_Duration_Description))]
        public object Duration { get; set; }

        [FormulaProperty(CanSelectResource = false)]
        [SearchableProperty]
        [SRDisplayName(nameof(Resources.ShowMessage_Offset))]
        [SRDescription(nameof(Resources.ShowMessage_Offset_Description))]
        [DefaultValue(20)]
        public object Offset { get; set; } = 20;

        [SRDisplayName(nameof(Resources.ShowMessage_ShowClose))]
        [DefaultValue(false)]
        public bool ShowClose { get; set; }

        [SRDisplayName(nameof(Resources.ShowMessage_Center))]
        [DefaultValue(false)]
        public bool Center { get; set; }

        public override string ToString()
        {
            return Resources.ShowMessage;
        }

        public override void InitDefaultPropertyValues()
        {
            base.InitDefaultPropertyValues();
            this.Message = Resources.ShowMessage_Message_DefaultValue;
            this.Duration = 3000;
            this.Offset = 20;
        }
    }
}
