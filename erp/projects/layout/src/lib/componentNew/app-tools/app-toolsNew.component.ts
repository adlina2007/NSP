import { Component, EventEmitter, Input, input, OnInit, Output, ViewChild } from '@angular/core';
import { ApiMethods, StorageService, globalization, LanguageService, SettingsService, IUserDetail } from 'common-services';
import { UdtService } from '../../services/formUdt.service';
import { FlowsService } from 'forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ChatbotComponent } from 'chat';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { TabContainerNewComponent } from '../tab-container/tab-containerNew.component';

@Component({
  selector: 'app-toolsNew',
  templateUrl: 'app-toolsNew.component.html',
  styleUrl: 'app-toolsNew.component.scss',
  standalone: false,
})
export class AppToolsNewComponent implements OnInit {
  @ViewChild('tab-containerNew') tabContainer: TabContainerNewComponent
  @Output() onClosed = new EventEmitter<boolean>();
  @Output() tabTitle = new EventEmitter<string>();
  languageIcon: string = '../../../assets/icons/iran.png';
  @Input() toolsClosed: boolean;
  isLtr: boolean = false;
  fiscalYearList: any;
  isClosed: boolean = true;
  companyList: any;
  companyName: any;
  fiscalYearName: any;
  countInbox: number = 0;
  g = globalization;
  useChat: boolean = true;
  chatAccess: boolean = false;
  whichMemberHaveAccessToChat: string = '1';
  n: string;
  profileInfo: IUserDetail = {
    branchId: 0,
    email: '',
    firstName: '',
    id: '',
    imageUrl: '',
    lastName: '',
    phoneNumber: '',
    userName: '',
    userRoles: [],
    userRolesId: [],
    parentRoleId: '',
    userGroupsId: ''
  };
  constructor(
    public _Language: LanguageService,
    private _settingsService: SettingsService,
    private _udtService: UdtService,
    private _Storage: StorageService,
    private _flows: FlowsService,
    private _modal: NzModalService,
    private _Auth: LoginRegisterService
  ) { }

  async ngOnInit() {

    this.n = this.g[this._Language.lang].notification;
    await this.getData();
    await this.getInboxOutboxCount();
    await this.applaySetting();

  }
  async applaySetting() {
    // let settings = await this._settingsService.getSettings();

    // if (settings.useChat) {
    //   this.useChat = true;
    // }
    let _sp = await this._udtService.request({
      action: this._udtService.actions.queryOnUdt,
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
      this.whichMemberHaveAccessToChat = r.filter(c => c.Code == '001')[0]?.whichMemberHaveAccessToChat;

      //gain groupCode login
      let resp = await this._Auth.request({
        action: 'myProfile',
        method: ApiMethods.get
      });
      if (resp.succeed) {
        this.profileInfo = resp.data as IUserDetail;
      }
      let groupId = this.profileInfo.userGroupsId;

      //if you have access
      let access = false;
      if (this.profileInfo.userName == 'admin') { access = true; } else {
        if (this.whichMemberHaveAccessToChat) {
          let g = this.whichMemberHaveAccessToChat.split('.');
          for (let i = 0; i < groupId.length; i++) {
            if (g.includes('"' + groupId[i].toString()) + '"') {
              access = true;
            }
          }
        }
      }

      this.chatAccess = access;
    }
  }
  async getInboxOutboxCount() {
    //get from API

    let resp = await this._flows.request({
      action: this._flows.actions.InboxIsNotSeen,
      method: ApiMethods.get
    })

    if (resp.succeed) {
      this.countInbox = resp.data.length;
    }

  }
  aiAgent() {
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: ChatbotComponent,
      nzData: {
        inputData: null,
        widgetPrompt: null
      },
      nzTitle: this.g[this._Language.lang].chatbot,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: "70vw"
    });
    modal.afterClose.subscribe(() => { });
  }
  async getData() {
    let respFiscalYear = await this._udtService.request({
      action: this._udtService.actions.queryOnUdt,
      method: ApiMethods.post,
      body: {
        entityName: 'core.CFG_CodeStractureYear',
        pageSize: 100,
        pageIndex: 0,
        sorts: [],
        allCols: true,
        hasChildren: false,
        filters: [],
      }, //  query: this._Auth.encodeQueryData({EntityName: 'udt.MDM_FiscalYear', Schema: '' }),
    });
    if (respFiscalYear.succeed) {
      const parsed = JSON.parse(respFiscalYear.data.list || '[]');
      this.fiscalYearList = parsed;
      console.log(parsed);
      if (!this._Storage.read('fiscalYear')) {
        window.localStorage.setItem('fiscalYear', parsed[0]?.CFG_CodeStractureYear_Id);
      }
      this.fiscalYearName = this._Storage.read('fiscalYear');
      //fiscalYear = parsed[0]?.Title ?? null;
    }
    let company = ''; //give from DB
    let respCompany = await this._udtService.request({
      action: this._udtService.actions.queryOnUdt,
      method: ApiMethods.post,
      body: {
        entityName: 'core.ORG_Company',
        pageSize: 10,
        pageIndex: 0,
        sorts: [],
        allCols: true,
        hasChildren: false,
        filters: [],
      },
      // query: this._Auth.encodeQueryData({EntityName: 'udt.ORG_Company'}),
    });
    if (respCompany.succeed) {
      const parsed = JSON.parse(respCompany.data.list || '[]');
      this.companyList = parsed;
      company = parsed[0]?.ORG_Company_Id ?? null;
    }
    if (this._Storage.read('company') == null) {
      window.localStorage.setItem('company', company);
    }
    this.companyName = this._Storage.read('company');
  }
  companyClick(company: string) {
    //change local storag
    let companySelected = window.localStorage.getItem('company');
    if (!companySelected) {
      let settings = window.localStorage.getItem('company');
      if (!settings) {
        this._settingsService.getSettings().then((s) => {
          let settingCompany = s.company;
          this.saveCompany(settingCompany);
        });
      } else {
        let settingCompany = JSON.parse(settings).company;
        this.saveCompany(settingCompany);
      }
    }
    this.saveCompany(company);
  }
  saveCompany(company: string) {
    window.localStorage.setItem('company', company);
    this.companyName = this._Storage.read('company');
  }
  FiscalYearClick(fiscalYear: string) {
    let fiscalYearSelected = window.localStorage.getItem('fiscalYear');
    if (!fiscalYearSelected) {
      let settings = window.localStorage.getItem('fiscalYear');
      if (!settings) {
        this._settingsService.getSettings().then((s) => {
          let settingfiscalYear = s.fiscalYear;
          this.saveFiscalYear(settingfiscalYear);
        });
      } else {
        let settingfiscalYear = JSON.parse(settings).fiscalYear;
        this.saveFiscalYear(settingfiscalYear);
      }
    }
    this.saveFiscalYear(fiscalYear);
    console.log('fiscalYear', fiscalYear);


  }
  saveFiscalYear(FiscalYear: string) {
    window.localStorage.setItem('fiscalYear', FiscalYear);

    this.fiscalYearName = this._Storage.read('fiscalYear');
  }
  toggleTools() {
    this.isClosed = !this.isClosed;
    this.onClosed.emit(this.isClosed);
  }
  cartable() {
    this.tabTitle.emit('forms/inbox/اسناد دریافتی');
    console.log('this.tabTitle Output=>', this.tabTitle);
  }
  calendar() {
    this.tabTitle.emit('forms/task/فعالیت ها');
    console.log('this.tabTitle Output=>', this.tabTitle);

    this.toggleTools();
  }
  directionChanged(lang: 'fa' | 'en' | 'ar') {
    this._Language.save(lang);
    console.log('this._Language.lang', this._Language.lang);
    // //**********
    // this._Storage.save(lang, 'language');
    // let dirRtl: boolean = true;
    // if (!(lang == 'fa' || lang == 'ar')) {
    //   dirRtl = false;
    // } else { dirRtl = true; }
    // let el = document.getElementsByTagName("nz-layout");
    // let e2 = document.getElementsByTagName("nz-select");
    // let menu = document.querySelectorAll('[nz-menu],[nz-submenu],[nz-submenu-inline-child]');

    // if (!dirRtl) {
    //   for (let i = 0; i < el.length; i++) {
    //     el[i].classList.remove("ant-layout-rtl");
    //     el[i].classList.add("direction-ltr");
    //   }
    //   for (let i = 0; i < e2.length; i++) {
    //     e2[i].classList.remove("ant-select-rtl");
    //     e2[i].classList.add("ant-select-ltr");
    //   }
    //   for (let i = 0; i < menu.length; i++) {
    //     menu[i].classList.remove('ant-menu-rtl');
    //     menu[i].classList.remove('ant-menu-submenu-rtl');
    //   }
    //   this.isLtr = true;
    //   this.languageIcon == '../../../assets/icons/usa.png'
    //   //change attr
    //   document.body.attributes['dir'].nodeValue = 'ltr';
    // }
    // else {

    //   for (let i = 0; i < el.length; i++) {
    //     el[i].classList.remove("direction-ltr");
    //     el[i].classList.add("ant-layout-rtl");
    //   }
    //   for (let i = 0; i < e2.length; i++) {
    //     e2[i].classList.remove("ant-select-ltr");
    //     e2[i].classList.add("ant-select-rtl");
    //   }
    //   for (let i = 0; i < menu.length; i++) {
    //     menu[i].classList.add('ant-menu-rtl');
    //     menu[i].classList.add('ant-menu-submenu-rtl');
    //   }
    //   this.isLtr = false;
    //   this.languageIcon = '../../../assets/icons/iran.png'
    //   document.body.attributes['dir'].nodeValue = 'rtl';
    // }
  }
}
