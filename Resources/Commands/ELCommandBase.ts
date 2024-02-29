namespace ElementCommands {
    export class ElementCommandBase extends Forguncy.Plugin.CommandBase {
        constructor() {
            ElementTheme.updateCssAndAppend();
            (<any>window["elementUITheme"])?.UpdateCssAndAppend();
            super();
        }
    }
}
