import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { environment, ApiMethods, StorageService, globalization, SettingsService, LanguageService } from 'common-services';
import { ICaptchaModel } from '../../models/auth.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Router } from '@angular/router';
import { HttpParams } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { firstValueFrom, Subject } from 'rxjs';

@Component({
    selector: 'signup',
    templateUrl: 'signup.component.html',
    styleUrl: 'signup.component.scss',
    standalone: false
})
export class SignupComponent implements OnInit {
    g = globalization;
    appTitle: string = '';
    appCopyright: SafeHtml = '';
    appSubTitle: string = '';
    loading: boolean;
    @ViewChild('email') emailTag: ElementRef;

    email: FormControl = new FormControl('', [Validators.required]);
    captchaText: FormControl = new FormControl('', [Validators.required]);

    DNTCaptchaText: string = '';
    DNTCaptchaToken: string = '';
    refreshCaptcha: number = 0;

    loginForm: FormGroup = new FormGroup({
        email: this.email,
        captchaText: this.captchaText
    });
    theme: string = 'light';

    signupEnabled: boolean = false;

    constructor(private _Auth: AuthService
        , private _Message: NzMessageService
        , private _Router: Router
        , private _Storage: StorageService
        , private _dom: DomSanitizer
        , private _settings: SettingsService
        // , private _sw: SwUpdate
        , public _language: LanguageService
    ) {
        this._Auth.baseUrl = environment.loginPath;

        // this._sw.versionUpdates
        //     .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
        //     .subscribe((evt) => {
        //         if (confirm('A new version is detected. do you want to update?')) {
        //             // Reload the page to update to the latest version.
        //             window.location.reload();
        //         }
        //     });
    }
    readLanguage() {
        //  
        if ((this._Storage.read('language') == null)) {
            this._Storage.save('fa', 'language');
            //change attr
            document.body.attributes['dir'].nodeValue = 'rtl';
        }
        else if ((this._Storage.read('language') == 'fa') || (this._Storage.read('language') == 'ar')) {
            //change attr
            document.body.attributes['dir'].nodeValue = 'rtl';
        }
        else {//change attr
            document.body.attributes['dir'].nodeValue = 'ltr';
        }
        return this._Storage.read('language');
    }
    async ngOnInit() { 
        if ((this._Storage.read('language') == null)) { this._Storage.save('fa', 'language'); }
        if ((this._Storage.read('theme') == null)) { this._Storage.save('light', 'theme'); }
        /*********** */
        this.readLanguage();

        let settings = await this._settings.getSettings();
        this.appTitle = settings.appTitle;
        this.appSubTitle = settings.appSubTitle;
        this.appCopyright = this._dom.bypassSecurityTrustHtml(settings.copyright || '');

        document.head.querySelector('title').innerText = this.appTitle;
        this.checkSignupEnabled();
    }
    async ngAfterViewInit() {
         
        let isValid = await this.checkSystemKey();
        //  
        if (!isValid) {
            this._Router.navigateByUrl('activation');
            return;
        }

        this.emailTag.nativeElement.focus();

        let profile = JSON.parse(this._Storage.read('profile'));
        let expired = new Date(profile?.expireDate) < new Date();
        if (profile && profile.accessToken && !expired) {
            //this._Router.navigateByUrl('/panel/welcome');
            window.location.replace('/panel/welcome');
        }
    }

    captchaRecieved(e: ICaptchaModel) {
        this.DNTCaptchaToken = e.dntCaptchaTokenValue;
        this.DNTCaptchaText = e.dntCaptchaTextValue;
    }
    async signup() {
        this.loading = true;
        let data = new HttpParams({
            fromObject: {
                clientId: environment.clientId,
                clientSecret: environment.clientSecret,
                username: this.email.value,
                DNTCaptchaInputText: this.captchaText.value,
                DNTCaptchaToken: this.DNTCaptchaToken,
                DNTCaptchaText: this.DNTCaptchaText
            }
        });
         let resp = await  this._Auth.request({
            action: this._Auth.actions.signup,
            method: ApiMethods.post,
            body: data,
            contentType: 'application/x-www-form-urlencoded'
        });
        this.loading = false;
        if (resp.data) {
            this._Message.success(this.g[this._language.lang].signupSuccess).onClose.subscribe(e => {
                this._Router.navigateByUrl('');
            });
        }
        else {
            this._Message.error(this.g[this._language.lang][resp.message]);
            this.refreshCaptcha++;
            this.email.setValue('');
            this.captchaText.setValue('');
        }
    }


    checkKey(e) {
        let key = e.which;
        if (key == 13) {
            this.signup();
        }
    }

    async checkSystemKey() {
        let subject = new Subject<boolean>();

         let resp = await  this._Auth.request({
            action: this._Auth.actions.checkKey,
            method: ApiMethods.get
        });
        if (resp.succeed && resp.data) {
            subject.next(true);
        }
        else {
            subject.next(false);
        }
        
        return firstValueFrom(subject);
    }

    checkSignupEnabled() {
        let settings = window.localStorage.getItem('settings');
        let hasSignup = JSON.parse(settings).hasSignup;
        if (hasSignup) {
            this.signupEnabled = true;
        }
    }
}