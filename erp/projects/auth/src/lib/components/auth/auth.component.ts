import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import {
  ApiMethods,
  StorageService,
  globalization,
  environment,
  TestService,
  SettingsService,
  LanguageService,
} from 'common-services';
import { ICaptchaModel } from '../../models/auth.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Router } from '@angular/router';
import { HttpParams } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
// import { SwUpdate, VersionEvent, VersionReadyEvent } from '@angular/service-worker';
import { firstValueFrom, ReplaySubject } from 'rxjs';
import { UdtService } from '../../services/formUdt.service';
// Define the shape
interface MdmItem {
  MDM_FiscalYear_Id: number;
  CreateDate: string;
  CreatorId: string;
  Code: string;
  Title: string; // "1404"
  CreatorFirstName: string;
  CreatorLastName: string;
  CreatorFullname: string;
}
@Component({
  selector: 'auth',
  templateUrl: 'auth.component.html',
  styleUrl: 'auth.component.scss',
  standalone: false,
})
export class AuthComponent implements OnInit, AfterViewInit {
  appTitle: string = '';
  appCopyright: SafeHtml = '';
  appSubTitle: string = '';
  loading: boolean;
  passwordVisible: boolean = false;
  @ViewChild('username') usernameTag: ElementRef;
  fiscalYearList: any;
  username: FormControl = new FormControl('', [Validators.required]);
  password: FormControl = new FormControl('', [Validators.required]);
  captchaText: FormControl = new FormControl('', [Validators.required]);

  DNTCaptchaText: string = '';
  DNTCaptchaToken: string = '';
  refreshCaptcha: number = 0;
  loadCapcha: boolean = false;
  loginForm: FormGroup = new FormGroup({
    username: this.username,
    password: this.password,
    captchaText: this.captchaText,
  });
  theme: string = 'light';
  signupEnabled: boolean = false;
  g = globalization;
  systemPrompt: string;
  constructor(
    private _Auth: AuthService,
    private _Message: NzMessageService,
    private _Router: Router,
    private _Storage: StorageService,
    private _dom: DomSanitizer,
    private _test: TestService,
    private _settings: SettingsService,
    public _language: LanguageService,
    private _UdtService: UdtService
  ) {
    this._Auth.baseUrl = environment.loginPath;
  }

  async ngOnInit() {
    let settings = await this._settings.getSettings();

    this.appTitle = settings.appTitle;
    this.appSubTitle = settings.appSubTitle;
    this.appCopyright = this._dom.bypassSecurityTrustHtml(
      settings.copyright || ''
    );

    document.head.querySelector('title').innerText = this.appTitle;
    this.checkSignupEnabled();
  }
  passwordClick() {
    this.passwordVisible = !this.passwordVisible
  }
  async ngAfterViewInit() {
    let isValid = await this.checkSystemKey();
    if (!isValid) {
      this._Router.navigateByUrl('activation');
      return;
    }
    this.usernameTag.nativeElement.focus();
    let profile = JSON.parse(this._Storage.read('profile'));
    let expired = new Date(profile?.expireDate) < new Date();
    if (profile && profile.accessToken && !expired) {
      window.location.replace('/panel');
    }
  }
  captchaRecieved(e: ICaptchaModel) {
    this.DNTCaptchaToken = e.dntCaptchaTokenValue;
    this.DNTCaptchaText = e.dntCaptchaTextValue;
  }
  async login() {
     

    this.loading = true;
    let data = new HttpParams({
      fromObject: {
        clientId: environment.clientId,
        clientSecret: environment.clientSecret,
        username: this.username.value,
        password: this.password.value,
        DNTCaptchaInputText: this.captchaText.value,
        DNTCaptchaToken: this.DNTCaptchaToken,
        DNTCaptchaText: this.DNTCaptchaText,
      },
    });
    let resp = await this._Auth.request({
      action: this._Auth.actions.login,
      method: ApiMethods.post,
      body: data,
      contentType: 'application/x-www-form-urlencoded',
    });

    if (resp.succeed) {
      // let currentProfile = JSON.parse(await this._idbCoreTable.readData('Profile'));
      // if (currentProfile && currentProfile.length > 0) {
      //   await this._idbCoreTable.truncate('Profile');
      // }
      this._Storage.save(JSON.stringify(resp.data), 'profile');
      if (this._Storage.read('theme') == null) {
        this._Storage.save('light', 'theme');
      }
      //set system prompt
      let _sp = await this._UdtService.request({
        action: this._UdtService.actions.queryOnUdt,
        method: ApiMethods.post,
        body: {
          entityName: 'core.CFG_adminSetting',
          pageSize: 9999999,
          pageIndex: 0,
          sorts: [],
          allCols: true,
          hasChildren: false,
          filters: [],
        },
      });
      if (_sp.succeed) {
        let r = JSON.parse(_sp.data?.list || '[]');
        this.systemPrompt = r.filter(c => c.Code == '001')[0]?.systemPrompt;
      }
      window.localStorage.setItem('systemPrompt', this.systemPrompt);
      window.location.replace('/panel?IsDefult=true');
    } else {

      this.loadCapcha = true;
      if (resp.message.substring(0, 3) == 'msg') {
        this._Message.error(this.g[this._language.lang][resp.message]);
      }
      else if (resp.message.substring(0, 3) == '') {
        this._Message.success(this.g[this._language.lang].ErrorMessage);
      }
      else {
        this._Message.info(resp.message);
      }
      //this._Message.error(this.g[this._language.lang][resp.message]);
      this.refreshCaptcha++;
      this.loading = false;
    }
  }
  checkKey(e) {
    let key = e.which;
    if (key == 13) {
      this.login();
    }
  }
  async checkSystemKey() {
    let subject = new ReplaySubject<boolean>();
    let _ = await this._test.serverHeartbit(environment.loginPath);
    if (_) {
      let resp = await this._Auth.request({
        action: this._Auth.actions.checkKey,
        method: ApiMethods.get,
      });
      if (resp.succeed && resp.data) {
        subject.next(true);
      } else {
        subject.next(false);
      }
    } else {
      subject.next(false);
    }

    return firstValueFrom(subject);
  }
  checkSignupEnabled() {
    let settings = window.localStorage.getItem('settings');
    let appSettingsObject = JSON.parse(settings);

    if (appSettingsObject.hasSignup) {
      this.signupEnabled = true;
    }
    if (appSettingsObject.defaultLang) {
      window.localStorage.setItem('language', appSettingsObject.defaultLang);
    }
  }
}
