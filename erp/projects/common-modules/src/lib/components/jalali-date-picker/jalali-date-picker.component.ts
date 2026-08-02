import { Component, EventEmitter, forwardRef, input, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { IJalaliDatePicker } from './jalali-date-picker.model';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';

declare const jalaliDatepicker: IJalaliDatePicker;
@Component({
    standalone: true,
    imports: [CommonModule, FormsModule],
    selector: 'jalali-date-picker',
    templateUrl: 'jalali-date-picker.component.html',
    styleUrl: 'jalali-date-picker.component.scss',
    providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: forwardRef(() => JalaliDatePickerComponent),
        multi: true
    }]
})

export class JalaliDatePickerComponent implements OnInit, ControlValueAccessor, OnChanges {
    value: string;
    onChange: any = () => { };
    onTouched: any = () => { };
    disabled: boolean = false;

    @Input() timeEnable: boolean = true;
    @Input() dateMin: string = '';
    @Input() autoReadOnlyInput: boolean =true ;
    @Input() dateMax: string = '';
    @Input() placeholder: string = '';
    @Input() inputClass: string = '';
    @Output() afterChange = new EventEmitter<any>();

    constructor() {
        if (!window['jalaliDatepicker']) {
            import('@majidh1/jalalidatepicker/dist/jalalidatepicker.min.js').then(x => {
                this.render();
            });
        }
        else {
            this.render();
        }
    }
    ngOnChanges(changes: SimpleChanges): void {
        // if (window['jalaliDatepicker']) {
        //     this.render();            
        // }
    }

    //---------------------------------------------support form control [begin]------------------------------------
    writeValue(value: string): void {
        this.value = value;
    }
    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }
    setDisabledState?(isDisabled: boolean): void {
        this.disabled = isDisabled;
    }
    //---------------------------------------------support form control [end]------------------------------------

    ngOnInit() {

    }

    render() {
        jalaliDatepicker.startWatch({
            dayRendering: (dayOptions, input) => {
                return {
                    isHollyDay: (dayOptions.month == 1 && dayOptions.day <= 4) ||
                        (dayOptions.month == 1 && dayOptions.day >= 12 && dayOptions.day <= 13) ||
                        (dayOptions.month == 12 && dayOptions.day == 29) ||
                        (dayOptions.month == 11 && dayOptions.day == 22)
                    ,

                }
            },
            // time: this.timeEnable,
            autoReadOnlyInput: false,
            showCloseBtn: true,
            minDate: 'attr',
            maxDate: 'attr'
        });

        let inputs = document.querySelectorAll('input[data-jdp]');
        inputs.forEach((element, index) => {
            element.addEventListener('focus', e => {
                //  
                if (element.hasAttribute('data-jdp-only-date')) {
                    jalaliDatepicker.updateOptions({
                        time: false
                    });
                }
                else {
                    jalaliDatepicker.updateOptions({
                        time: true
                    });
                }
            });
        });
    }

 
    valueChange(e: string) {
       
        if (!this.autoReadOnlyInput) {
            e = this.autoInsertSlash(e);
        }
        this.value = e;
        this.onChange(e);
        this.afterChange.emit(e);
    }

    onBlur() {
        if (!this.autoReadOnlyInput && this.value) {
            const padded = this.padJalaliDate(this.value);
            if (padded !== this.value) {
                this.value = padded;
                this.onChange(padded);
                this.afterChange.emit(padded);
            }
        }
        this.onTouched();
    }

    private autoInsertSlash(raw: string): string {
        if (!raw) return raw;

        const digits = raw.replace(/[^\d]/g, '').substring(0, 8); // yyyy mm dd

        let result = digits.substring(0, 4);
        if (digits.length > 4) {
            result += '/' + digits.substring(4, 6);
        }
        if (digits.length > 6) {
            result += '/' + digits.substring(6, 8);
        }
        return result;
    }

    private padJalaliDate(value: string): string {
        const parts = value.split('/');
        if (parts.length !== 3) return value;

        const [y, m, d] = parts;
        if (!y || !m || !d) return value;

        return `${y}/${m.padStart(2, '0')}/${d.padStart(2, '0')}`;
    }
}