namespace ElementCellTypes {
    interface ConverTimeToDateOptions {
        year: number;
        /* 0-11 */
        month: number;
        day: number;
    }

    export class DateUtil {


        private static InteralConvertToDate(value: any) {
            if (!value) {
                return null;
            }
            if (value instanceof Date) {
                return value;
            }
            const numerValue = Number(value);

            const isOADate = !isNaN(numerValue);

            if (isOADate) {
                return Forguncy.ConvertOADateToDate(numerValue);
            }

            return new Date(value);
        }

        private static InteralConvertTimeToDate(value) {
            const date = DateUtil.InteralConvertToDate(value);
            const isInvalidDate = !date || !date.getTime();
            return isInvalidDate ? new Date(`1970/1/1 ${value}`) : date;
        }

        static ConvertToDate(value: any, effectiveValue: any = "Invalid Date") {
            const date = DateUtil.InteralConvertToDate(value);
            const isInvalidDate = !date || !date.getTime();
            return isInvalidDate ? effectiveValue : date;
        }

        static ConverTimeToDate(value: any, options?: ConverTimeToDateOptions, effectiveValue: any = "Invalid Date") {
            const date = DateUtil.InteralConvertToDate(value);
            const isInvalidDate = !date || !date.getTime();
            if (isInvalidDate) {
                return effectiveValue;
            }
            if (options.year) {
                date.setFullYear(options.year);
            }
            if (options.month || options.month === 0) {
                date.setMonth(options.month);
            }
            if (options.day) {
                date.setDate(options.day);
            }
            return date;
        }

    }
}