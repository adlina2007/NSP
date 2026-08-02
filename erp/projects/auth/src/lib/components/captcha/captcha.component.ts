
import { Component, EventEmitter, forwardRef, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ApiMethods,globalization, LanguageService } from 'common-services';
import { ICaptchaModel } from '../../models/auth.model';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
    selector: 'dnt-captcha',
    standalone: false,
    templateUrl: 'captcha.component.html',
    styleUrl: 'captcha.component.scss',
    providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: forwardRef(() => DntCaptchaComponent),
        multi: true
    }]
})
export class DntCaptchaComponent implements OnInit, ControlValueAccessor, OnChanges {
g = globalization;
    captchaInfo: ICaptchaModel = null;
    value: string;

    onChange: any = () => { };
    onTouched: any = () => { };
    disabled: boolean = false;

    @Input() refresh: number = 0;

    @Output() captchaRecieved = new EventEmitter<any>();
    @Output() enterTriggered = new EventEmitter<any>();
    constructor(public _auth: AuthService, public _language: LanguageService) { }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['refresh'].currentValue != changes['refresh'].previousValue && !changes['refresh'].firstChange) {
            this.getCaptcha();
        }
    }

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

    ngOnInit() {
        this.getCaptcha();
    }

    async getCaptcha() {
        let resp = await this._auth.request<ICaptchaModel>({
            action: this._auth.actions.getCaptcha,
            method: ApiMethods.get
        });
        this.captchaInfo = resp;
        this.captchaRecieved.emit(this.captchaInfo);        
    }

    valueChange(e) {        
        this.onChange(e);
    }

    checkKey(e) {
        let key = e.which;
        if (key == 13) {
            e.preventDefault();
            e.stopPropagation();
            this.enterTriggered.emit(true);
        }
    }
}