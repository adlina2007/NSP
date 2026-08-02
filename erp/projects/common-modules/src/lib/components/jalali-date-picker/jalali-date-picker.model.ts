
export interface IJalaliDatePicker {
    hide(): any;
    show(input: any): any;
    startWatch(options: IJalaliDatePickerOptions): any;
    updateOptions(options: IJalaliDatePickerOptions): any;
}
export interface IJalaliDatePickerOptions {
    date?: boolean;
    time?: boolean;
    hasSecond?: boolean;
    autoShow?: boolean;
    autoHide?: boolean;
    hideAfterChange?: boolean;
    useDropDownYears?: boolean;
    persianDigits?: boolean;
    changeMonthRotateYear?: boolean;
    showTodayBtn?: boolean;
    showEmptyBtn?: boolean;
    showCloseBtn?: boolean;
    autoReadOnlyInput?: boolean;

    minDate?: 'today' | 'attr';
    maxDate?: 'today' | 'attr';

    initTime?: any;
    initDate?: any;
    today?: any;

    plusHtml?: string;
    minusHtml?: string;
    container?: string;
    selector?: string;
    zIndex?: number;
    days?: string[];
    months?: string[];
    topSpace?: number;
    bottomSpace?: number;

    separatorChars?(obj?: any): any;
    dayRendering?(options?: any, input?: any): any;
}