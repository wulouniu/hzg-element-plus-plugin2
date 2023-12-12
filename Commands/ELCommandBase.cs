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
            return CommandScope.Cell | CommandScope.ListView | CommandScope.PageLoad | CommandScope.ShareCommand | CommandScope.ValueChangedCommandInListview;
        }
    }
}
