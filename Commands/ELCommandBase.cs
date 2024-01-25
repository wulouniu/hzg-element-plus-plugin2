using ElementUI.Properties;
using GrapeCity.Forguncy.Commands;
using GrapeCity.Forguncy.Plugin;
using GrapeCity.Forguncy.CellTypes;

namespace ElementUI
{
    [DependenceRuntimeModule("vue3")]
    [SRCategory(nameof(Resources.ElementUI_DisplayName))]
    [CommandSupportUsingScope(CommandPageScope.AllPCPage)]
    [SupportLanguageScope(LanguageScope.Chinese | LanguageScope.English | LanguageScope.Korean)]
    public abstract class ELCommandBase : Command
    {
        public override CommandScope GetCommandScope()
        {
            return CommandScope.Cell | CommandScope.ListView | CommandScope.PageLoad | CommandScope.ShareCommand | 
                CommandScope.ValueChangedCommandInListview | CommandScope.ValidateCommand;
        }
    }


    public class CommandDesignerBase<TCommand> : CommandDesigner<TCommand> where TCommand : ELCommandBase
    {
        protected bool IsValidNumberFormula(object value, double? minValue = null)
        {
            var stringValue = value?.ToString();

            if (stringValue is null)
            {
                return true;
            }

            if (stringValue.StartsWith("="))
            {
                return true;
            }

            if (double.TryParse(stringValue, out var result))
            {
                if (minValue != null)
                {
                    return result >= minValue;
                }

                return true;
            }

            return false;
        }
    }
}
