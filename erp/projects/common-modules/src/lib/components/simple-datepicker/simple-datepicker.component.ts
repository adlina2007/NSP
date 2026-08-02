import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconSetComponent } from '../icon-set/icon-set.component';
import { globalization, LanguageService } from 'common-services';
//import { SharedPipesModule } from '../shared-pipes.module';
import { ToGregorianPipe } from '../../pipes/to-gregorian.pipe';
import { toJalaliPipe } from '../../pipes/to-jalali.pipe';

@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, IconSetComponent],
    selector: 'simple-datepicker',
    templateUrl: 'simple-datepicker.component.html',
    styleUrl: 'simple-datepicker.component.scss',
    providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: forwardRef(() => SimpleDatepickerComponent),
        multi: true
    }]
})

export class SimpleDatepickerComponent implements OnInit, ControlValueAccessor, OnChanges {
    value: string = '';
    onChange: any = () => { };
    onTouched: any = () => { };
    disabled: boolean = false;

    panelVisible: boolean = false;
    yearPart: number = 0;
    monthPart: number = 0;
    dayPart: number = 0;

    g = globalization;
    minYear: number = 0;
    maxYear: number = 2000;

    @Input() timeEnable: boolean = true;
    @Input() dateMin: string = '';
    @Input() dateMax: string = '';
    @Input() placeholder: string = '';
    @Input() inputClass: string = '';
    @Output() afterChange = new EventEmitter<any>();

    constructor(public _toGregorian: ToGregorianPipe, public _toJalali: toJalaliPipe
         , public _language: LanguageService
    ) { 
    }

    //---------------------------------------------support form control [begin]------------------------------------
    writeValue(value: string): void {
        this.value = value || '';
        this.parseValue();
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

    ngOnChanges(changes: SimpleChanges): void { }

    ngOnInit() {
        this.applySettings();
        //this.getToday();
    }

    applySettings() {
        let appSettings = window.localStorage.getItem('settings');
        if (appSettings) {
            let appSettingsObject = JSON.parse(appSettings);

            if (Number(appSettingsObject.minYear) >= 0) {
                this.minYear = Number(appSettingsObject.minYear);
            }
            if (Number(appSettingsObject.maxYear) >= 0) {
                this.maxYear = Number(appSettingsObject.maxYear);
            }
        }
    }

    valueChange(e) {
        this.onChange(this.value);
        this.afterChange.emit(e);
    }

    togglePanel(e) {
        this.panelVisible = !this.panelVisible;
        this.value = this._toGregorian.transform(`${this.yearPart}/${this.monthPart}/${this.dayPart}`);        
        this.valueChange(e);
    }
    increaseYear() {
        if (this.yearPart < this.maxYear) {
            this.yearPart++;            
        }
    }
    decreaseYear() {
        if (this.yearPart > this.minYear) {
            this.yearPart--;            
        }
    }
    increaseMonth() {
        if (this.monthPart < 12) {
            this.monthPart++;            
        }
    }
    decreaseMonth() {
        if (this.monthPart > 1) {
            this.monthPart--;            
        }
    }
    increaseDay() {
        if (this.dayPart < 31) {
            this.dayPart++;            
        }
    }
    decreaseDay() {
        if (this.dayPart > 1) {
            this.dayPart--;            
        }
    }

    getToday() {
        let today = new Date();
        this.value = `${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate()}`;
        this.parseValue();
    }

    parseValue() {
        try {
            if (this.value.split('/').length == 3) {
                let jalali = this._toJalali.transform(`${this.value.split('/')[0]}-${this.value.split('/')[1]}-${this.value.split('/')[2]}`);
        
                this.yearPart = Number(jalali.split('/')[0]);
                this.monthPart = Number(jalali.split('/')[1]);
                this.dayPart = Number(jalali.split('/')[2]);                            
            }
        } catch (error) {
            console.error('parse date error!', error);
        }
    }
}