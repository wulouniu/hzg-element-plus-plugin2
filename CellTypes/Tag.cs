using ElementUI.WpfControls.DrawingObject;
using GrapeCity.Forguncy.CellTypes;
using GrapeCity.Forguncy.Commands;
using GrapeCity.Forguncy.Plugin;
using System.Collections.Generic;
using System.ComponentModel;
using System.Windows;
using ElementUI.Properties;
using Newtonsoft.Json;

namespace ElementUI
{
    public class TagCellTypeDesigner : CellTypeDesigner<Tag>, ISupportPropertyInitialize, ISupportAutoSize
    {
        public override FrameworkElement GetDrawingControl(ICellInfo cellInfo, IDrawingHelper drawingHelper)
        {
            var control = new TagDrawingObject(drawingHelper, this.CellType, cellInfo);

            return control;
        }

        public void InitDefaultPropertyValues(IBuilderContext context)
        {
            for (int i = 0; i < 6; i++)
            {
                this.CellType.ColorList.Add(new ColorItem()
                {
                    color = "Accent " + (i + 1),
                });
            }
            if (context.Cell.ListViewInfo == null)
            {
                this.CellType.addButtonSettings.text = Resources.TagCellType_addButtonText_DefaultValue;
            }
            else
            {
                this.CellType.allowAdd = false;
                this.CellType.addButtonSettings = null;
            }
            
            this.CellType.separator = ",";
        }

        public override Size DragDropDefaultSize { get; set; } = new Size(512, 32);

        public (double? width, double? height) GetAutoSize(double? width, double? height, IMeasureContext measureContext)
        {
            var newWidth = 370;
            var newHeight = 32;
            switch (this.CellType.size)
            {
                case "default":
                    newWidth = 363;
                    newHeight = 26;
                    break;
                case "small":
                    newWidth = 337;
                    newHeight = 25;
                    break;
                default:
                    break;
            }

            if (!this.CellType.allowAdd)
            {
                newWidth -= this.CellType.addButtonSettings.width;
            }

            width ??= newWidth;
            height ??= newHeight;
            return (width, height);
        }
    }


    [Icon("pack://application:,,,/ElementUI;component/Resources/Images/Tag.png")]
    [OrderWeight((int)Utils.OrderWeight.Tag)]
    [SupportUsingScope(PageScope.AllPCPage, ListViewScope.ListViewInPCPage)]
    [Designer("ElementUI.TagCellTypeDesigner, ElementUI")]
    public class Tag : InputCellTypeBase, ISupportReadOnly
    {
        [SupportUsingScope(PageScope.AllPCPage, ListViewScope.None)]
        [SRDisplayName(nameof(Resources.Common_ValueChangeCommand))]
        public override List<Command> CommandList { get => base.CommandList; set => base.CommandList = value; }

        [SRDisplayName(nameof(Resources.Tag_ClickCommand))]
        [SRCustomCommandObject(InitParamProperties = "itemName", InitParamValues = nameof(Resources.TagCellType_ClickCommand_InitParamValues))]
        public object ClickCommand { get; set; }

        #region Override基类属性，仅仅是为了确保属性顺序

        [Browsable(false)]
        public override DataValidationLink DataValidationLink { get => base.DataValidationLink; set => base.DataValidationLink = value; }
        public override List<UIPermission> UIPermissions { get => base.UIPermissions; set => base.UIPermissions = value; }
        [Browsable(false)]
        public override bool IsDisabled { get; set; }
        #endregion

        [SRDisplayName(nameof(Resources.Tag_ColorList))]
        [ListProperty(MinCount = 1)]
        [SRDescription(nameof(Resources.TagCellType_ColorList_Description))]
        public List<ColorItem> ColorList { get; set; } = new List<ColorItem>();

        [SupportUsingScope(PageScope.AllPCPage, ListViewScope.None)]
        public override object DefaultValue { get => base.DefaultValue; set => base.DefaultValue = value; }

        [SRDisplayName(nameof(Resources.Tag_separator))]
        [ComboProperty(ValueList = ",|/|>", IsSelectOnly = false)]
        public string separator { get; set; }

        private string _size = "large";

        [SRDisplayName(nameof(Resources.Tag_size))]
        [SRComboProperty(ValueList = "large|default|small", DisplayList = nameof(Resources.TagCellType_size_DisplayList))]
        public string size
        {
            get
            {
                return _size;
            }
            set
            {
                /**
                 * 处理Element2 升级 Element Plus 兼容性问题
                 * Mini 变更为 Small
                 **/
                _size = value == "mini" ? "small" : value;
            }
        }

        [SRDisplayName(nameof(Resources.Tag_effect))]
        [SRComboProperty(ValueList = "dark|light|plain", DisplayList = nameof(Resources.TagCellType_effect_DisplayList))]
        public string effect { get; set; } = "light";

        [SRDisplayName(nameof(Resources.Tag_itemSpace))]
        [IntProperty(Min = 0)]
        [DefaultValue(10)]
        public int itemSpace { get; set; } = 10;

        [SRDisplayName(nameof(Resources.Tag_padding))]
        [PaddingProperty]
        [SupportUsingScope(PageScope.None, ListViewScope.ListViewInPCPage)]
        public ILayoutThickness padding { get; set; }

        [SRDisplayName(nameof(Resources.Tag_allowAdd))]
        [BoolProperty]
        [DefaultValue(true)]
        [SupportUsingScope(PageScope.AllPCPage, ListViewScope.None)]
        public bool allowAdd { get; set; } = true;

        [SRDisplayName(nameof(Resources.Tag_addButtonSettings))]
        [ObjectProperty(ObjType = typeof(AddButtonSettings), IndentLevel = 1)]
        [SupportUsingScope(PageScope.AllPCPage, ListViewScope.None)]
        public AddButtonSettings addButtonSettings { get; set; } = new AddButtonSettings();

        [SRCategoryHeader(nameof(Resources.Category_Options))]
        [SRDisplayName(nameof(Resources.Tag_distinct))]
        [SRDescription(nameof(Resources.TagCellType_distinct_Description))]
        [DefaultValue(true)]
        public bool distinct { get; set; } = true;

        [SRDisplayName(nameof(Resources.Tag_disableTransitions))]
        [SupportUsingScope(PageScope.AllPCPage, ListViewScope.None)]
        public bool disableTransitions { get; set; }

        [SRDisplayName(nameof(Resources.Tag_hit))]
        public bool hit { get; set; }

        [SRDisplayName(nameof(Resources.Tag_ReadOnly))]
        [SupportUsingScope(PageScope.AllPCPage, ListViewScope.None)]
        public bool ReadOnly { get; set; }

        public override bool GetDesignerPropertyVisible(string propertyName)
        {
            if (propertyName == nameof(hit))
            {
                return this.effect != "dark";
            }
            if (propertyName == nameof(addButtonSettings))
            {
                return this.allowAdd;
            }
            return base.GetDesignerPropertyVisible(propertyName);
        }

        public override string ToString()
        {
            return Resources.Tag;
        }

        public override ForguncyDisabledSettings GetDisabledPropertySettings(ForguncyPageKind pageType)
        {
            return ForguncyDisabledSettings.Bold |
                ForguncyDisabledSettings.Underline |
                ForguncyDisabledSettings.Italic |
                ForguncyDisabledSettings.TopAlignment |
                ForguncyDisabledSettings.MiddleAlignment |
                ForguncyDisabledSettings.BottomAlignment;
        }

        public override bool NeedFormatDefaultValue => false;
    }

    public class AddButtonSettings : ObjectPropertyBase, ISupportDeclareObjectEmpty
    {
        [SRDisplayName(nameof(Resources.Tag_width))]
        [IntProperty(Min = 10)]
        public int width { get; set; } = 100;

        [SRDisplayName(nameof(Resources.Tag_text))]
        [FormulaProperty]
        public object text { get; set; }

        [SRDisplayName(nameof(Resources.Tag_space))]
        [DefaultValue(20d)]
        [DoubleProperty(Min = 0)]
        public double space { get; set; } = 20;

        [SRDisplayName(nameof(Resources.Tag_InputMaxLength))]
        [FormulaProperty(CanSelectResource = false)]
        public object InputMaxLength { get; set; }

        [SRDisplayName(nameof(Resources.Tag_InputPlaceholder))]
        [FormulaProperty]
        public object InputPlaceHolder { get; set; }

        public bool IsObjectEmpty()
        {
            var empty = new AddButtonSettings();
            empty.text = Resources.TagCellType_addButtonText_DefaultValue;

            return JsonConvert.SerializeObject(empty) == JsonConvert.SerializeObject(this);
        }
    }
}
