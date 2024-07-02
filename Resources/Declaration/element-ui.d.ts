interface ElementUI {
    $message(option: IMessage);

    $notify(option: INotification);

    $msgbox(option: IMessageBox);
}

interface IMessageBase {
    duration: any;
    message: any;
    offset: any;
    type: any;
    showClose: any;
}

interface IMessage extends IMessageBase {
    center: any;
}

interface INotification extends IMessageBase {
    title: any;
    position: any;
    onClick: any;
    customClass: string;
}

interface IMessageBox {
    title?: any;
    message?: any;
    type?: any;
    showConfirmButton?: boolean;
    confirmButtonText?: any;
    showCancelButton?: boolean;
    cancelButtonText?: any;
    showClose?: boolean;
    closeOnClickModal?: boolean;
    closeOnPressEscape?: boolean;
    showInput?: boolean;
    inputPlaceholder?: any;
    inputType?: string;
    center?: boolean;
    roundButton?: boolean;
    callback: any;
    distinguishCancelAndClose: boolean;
}

interface CSSProperties {
    // Color properties
    color?: string;
    backgroundColor?: string;
    borderColor?: string;

    // Box model properties
    margin?: string | number;
    padding?: string | number;
    border?: string;
    width?: string | number;
    height?: string | number;
    maxWidth?: string | number;
    maxHeight?: string | number;
    minWidth?: string | number;
    minHeight?: string | number;

    // Position properties
    position?: 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
    top?: string | number;
    right?: string | number;
    bottom?: string | number;
    left?: string | number;
    zIndex?: number;

    // Flex properties
    display?: 'block' | 'inline' | 'flex' | 'grid' | 'none' | 'inline-block' | 'inline-flex' | 'inline-grid';
    flexDirection?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
    flexWrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
    justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
    alignItems?: 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'baseline';
    alignContent?: 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around';

    // Text properties
    fontSize?: string | number;
    fontWeight?: 'normal' | 'bold' | 'bolder' | 'lighter' | number;
    lineHeight?: string | number;
    textAlign?: 'left' | 'right' | 'center' | 'justify' | 'start' | 'end';
    textDecoration?: string;
    fontFamily?: string;
    whiteSpace?: string;
    fontStyle?: string;

    // Misc properties
    opacity?: number;
    visibility?: 'visible' | 'hidden' | 'collapse';
    overflow?: 'visible' | 'hidden' | 'scroll' | 'auto';
    cursor?: string;
    [key: string]: any;  // Use this to allow any other CSS properties
}
