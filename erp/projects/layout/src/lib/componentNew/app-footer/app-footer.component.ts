import { Component, OnInit } from '@angular/core';
import { ApiMethods, globalization, LanguageService, SettingsService, StorageService } from 'common-services';
import { PersianDateService } from '../../services/persianDate.Service';
import { format } from 'date-fns';
import { UdtService } from '../../services/formUdt.service';

@Component({
  selector: 'app-footer',
  templateUrl: './app-footer.component.html',
  styleUrl: './app-footer.component.scss',
  standalone: false
})
export class AppFooterComponent implements OnInit {
  g = globalization;
  companyList: any;
  companyListAll: any;
  companyName: any;
  selectedCompanyId: string;
  selectedYearId: string;
  fiscalYearName: any;
  fiscalYearList: any;
  persianDate: string = '';
  persianTime: string = '';
  constructor(
    public _Language: LanguageService,
    private persianDateService: PersianDateService
    , private _settingsService: SettingsService,
    private _udtService: UdtService,
    private _Storage: StorageService
  ) {

  }
  async ngOnInit() {
    this.updatePersianDate();
    // Update date every minute
    setInterval(() => this.updatePersianDate(), 600);
    await this.getData();
  }
  private updatePersianDate() {

    const now = new Date();
    if (this._Language.lang == 'fa') {
      this.persianDate = this.persianDateService.getFormattedPersianDate();
    }
    else {
      this.persianDate = format(now, 'yyyy-MM-dd');
    }
    this.persianTime = format(now, 'HH:mm');
  }
  async getData() {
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
      this.companyListAll = parsed;
      company = parsed[0]?.ORG_Company_Id ?? null;
      
      this.companyClick(parsed[0]?.ORG_Company_Id)
    }
    if (this._Storage.read('company') == null) {
      window.localStorage.setItem('company', company);
    }
    this.selectedCompanyId = this._Storage.read('company');
    //this.companyName = this.companyList.filter((x: { ORG_Company_Id: string; }) => x.ORG_Company_Id == this.selectedCompanyId)[0].Title;
    let clSelected = this.companyList.filter(x => x.ORG_Company_Id == this.selectedCompanyId);
    if (clSelected.length > 0) {
      this.companyName = clSelected[0].Title;
    }
    else { this.companyName = ''; window.localStorage.setItem('company', ''); }

    console.log('companyName => ' + this.companyName);
    //***************
    this.getFiscalYears(this.selectedCompanyId);
  }
  async getFiscalYears(companyId) {  
    if (companyId != '') {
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
        this.fiscalYearList = parsed.filter(x => x.ORG_Company_Id == companyId);
        console.log(parsed);
        if (this._Storage.read('fiscalYear') == null) {
          window.localStorage.setItem('fiscalYear', parsed[0]?.CFG_CodeStractureYear_Id);
        }
        this.selectedYearId = this._Storage.read('fiscalYear');
        //if (this.fiscalYearList)
        //this.fiscalYearName = this.fiscalYearList.filter(x => x.CFG_CodeStractureYear_Id == this.selectedYearId)[0].FiscalYear;
        let fySelected = this.fiscalYearList.filter(x => x.CFG_CodeStractureYear_Id == this.selectedYearId);
        if (fySelected.length > 0) {
          this.fiscalYearName = fySelected[0].FiscalYear;
        }
        else { this.fiscalYearName = ''; window.localStorage.setItem('fiscalYear', ''); }

        console.log('fiscalYearName => ' + this.fiscalYearName);
      }
    }
  }
  companyClick(company: string) {
    if (company == null) {
      let settings = window.localStorage.getItem('company');
      if (settings == null) {
        this._settingsService.getSettings().then((s) => {
          let settingCompany = s.company;
          this.saveCompany(settingCompany);
        });
      }
      else {
        this.saveCompany(settings);
      }
    } else { this.saveCompany(company); }
  }
  saveCompany(company: string) {
    window.localStorage.setItem('company', company);
    this.selectedCompanyId = this._Storage.read('company');
    this.companyList = this.companyListAll;

    //this.companyName == this.companyList.filter(x => x.ORG_Company_Id == this.selectedCompanyId)[0].Title;
    let clSelected = this.companyList.filter(x => x.ORG_Company_Id == this.selectedCompanyId);
    if (clSelected.length > 0) {
      this.companyName = clSelected[0].Title;
    }
    else { this.companyName = ''; window.localStorage.setItem('company', ''); }

    this.getFiscalYears(this.selectedCompanyId);

  }
  FiscalYearClick(fiscalYear: string) {
    if (fiscalYear == null) {
      let settings = window.localStorage.getItem('fiscalYear');
      if (settings == null) {
        this._settingsService.getSettings().then((s) => {
          let settingfiscalYear = s.fiscalYear;
          this.saveFiscalYear(settingfiscalYear);
        });
      }
      else {
        this.saveFiscalYear(settings);
      }
    } else { this.saveFiscalYear(fiscalYear); }
  }
  saveFiscalYear(FiscalYear: string) {
    window.localStorage.setItem('fiscalYear', FiscalYear);
    this.selectedYearId = this._Storage.read('fiscalYear');
    //this.fiscalYearName = this.fiscalYearList.filter(x => x.CFG_CodeStractureYear_Id == this.selectedYearId)[0].FiscalYear;
    let fySelected = this.fiscalYearList.filter(x => x.CFG_CodeStractureYear_Id == this.selectedYearId);
    if (fySelected.length > 0) {
      this.fiscalYearName = fySelected[0].FiscalYear;
    }
    else { this.fiscalYearName = ''; window.localStorage.setItem('fiscalYear', ''); }
  }
}
